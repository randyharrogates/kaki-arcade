/// <reference lib="dom" />

import { mkdir, writeFile, readFile, stat, rm, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import { devices } from 'playwright';
import type { Browser, Page, BrowserContext, Locator, Request, ConsoleMessage, Response, WebSocket } from 'playwright';
import { deadline, errorMessage, evidenceName, hostPresets, phonePresets, matchesError, reportSkeleton, safeName } from './core.js';
import type { ErrorRecord } from './core.js';
import { registerRoundDiagnostics } from './round-end';
import { waitForRoomRetry } from './room-retry.js';
import { prepareController } from './controller.js';
import { installViewportRestore } from './viewport.js';
import { thumbs } from './thumb.js';
import { installMenuSends, captureControlTraffic } from './tv-select';
import { trackClock, until, settleAnimations } from './helpers.js';
import type { UntilOptions } from './helpers.js';

import { softwareWebglFailure } from './webgl';

export class Harness {
  hostWebglRenderer?: string;
  async recordHostWebgl() {
    // Runs on about:blank before navigation; diagnostic failures must not stop the slice.
    try {
      this.hostWebglRenderer = await this.host.evaluate(() => {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
        if (!gl) return 'WebGL unavailable';
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        const renderer = String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return renderer;
      });
      if (softwareWebglFailure(process.platform, this.hostWebglRenderer)) this.softFailures.push({
        label: 'Host WebGL unavailable or uses SwiftShader', step: 'setup', error: `Unusable host WebGL: ${this.hostWebglRenderer ?? ''}`, screenshots: [],
      });
    } catch (error) {
      this.softFailures.push({ label: 'Host WebGL probe failed', step: 'setup', error: errorMessage(error), screenshots: [] });
    }
  }
  host!: Page;
  phones: Page[] = [];
  code = '';
  maxBytes = 12 * 1024 * 1024;
  engines?: { host: { engine: string; version: string }; phone: { engine: string; version: string } };
  coverage = '';
  nativeHostClock = false;
  command = '';
  commit = '';
  readonly viewports = new Set<string>();
  private joinUrl = '';
  readonly errors: ErrorRecord[] = [];
  readonly steps: { name: string; ms: number; status: string; error?: string; notes?: Record<string, number> }[] = [];
  readonly softFailures: { label: string; step: string; error: string; screenshots: string[] }[] = [];
  readonly independentFailures: { step: string; error: string }[] = [];
  readonly joins: { name: string; ms: number }[] = [];
  readonly screenshots: string[] = [];
  readonly roomFailures: { websockets: { url: string; event: 'open' | 'close' | 'frameerror'; ms: number; error?: string }[]; console: { type: string; text: string; url: string }[]; requests: { url: string; status: number | null; timing: ReturnType<Request['timing']>; failure: string | null }[] }[] = [];
  private expected: { pattern: string | RegExp; page: string; url?: string | RegExp }[] = [];
  keepFrames = false;
  signalOrigin = '';
  private rejectStep: ((error: Error) => void) | undefined;
  private labels = new Map<Page, string>();
  private hostStorage: Record<string, string> = {};
  private hostUrl = '';
  private motion = false;
  private sequence = 0;
  activeStep: string | undefined;
  evaluateTimeoutMs = 15000;
  private aborted = false;
  private stepStart = 0;
  private stepNotes: Record<string, number> = {};
  /** Record a per-call attempt count; repeated keys are preserved with a numeric suffix. */
  note(key: string, value: number) {
    let unique = key; let n = 2;
    while (unique in this.stepNotes) unique = `${key} #${String(n++)}`;
    this.stepNotes[unique] = value;
  }
  async confirmStable(predicate: () => Promise<boolean>) {
    let elapsed = 0;
    await this.until(() => { if (elapsed >= 300) return true; elapsed += 100; return false; },
      { label: 'Toggle stability', stepMs: 100, timeoutMs: 1000 });
    return predicate();
  }
  private isAborted() { return this.aborted; }
  abort(error: Error) {
    this.aborted = true; this.rejectStep?.(error);
    if (this.activeStep) this.steps.push({ name: this.activeStep, ms: performance.now() - this.stepStart, status: 'failed', error: errorMessage(error), notes: { ...this.stepNotes } });
  }
  private hostContext!: BrowserContext;
  readonly browser: Browser;
  readonly origin: string;
  readonly evidence: string;
  readonly slice: string;
  readonly maxPhones: number;
  readonly network: { stopSignal(): Promise<void>; startSignal(): Promise<void>; resetSignal(): Promise<void> };
  readonly phoneEngine: { browser: Browser; engine?: 'chromium' | 'webkit' } | undefined;
  constructor(browser: Browser, origin: string, evidence: string, slice: string, maxPhones: number,
    network: { stopSignal(): Promise<void>; startSignal(): Promise<void>; resetSignal(): Promise<void> },
    phoneEngine?: { browser: Browser; engine?: 'chromium' | 'webkit' }) {
    this.phoneEngine = phoneEngine;
    this.browser = browser; this.origin = origin; this.evidence = evidence; this.slice = slice; this.maxPhones = maxPhones; this.network = network;
  }

  async init() {
    await mkdir(this.evidence, { recursive: true });
    this.hostContext = await this.browser.newContext({ viewport: hostPresets['1080p'], deviceScaleFactor: 1 });
    // Auxiliary host tabs (C-24) use the same resize contract without slice changes.
    if ('on' in this.hostContext) this.hostContext.on('page', page => {
      this.observe(page, this.labels.size === 0 ? 'host' : `host-tab${String(this.labels.size + 1)}`);
    });
    this.host = await this.hostContext.newPage(); this.observe(this.host, 'host');
  }
  /** Return the error/evidence identity assigned when this page was observed. */
  pageLabel(page: Page): string {
    const label = this.labels.get(page);
    if (label === undefined) throw new Error('Page has not been observed');
    return label;
  }
  private observe(page: Page, label: string) {
    if (label === 'host') registerRoundDiagnostics(page, (key, value) => { this.note(key, value); });
    if (this.labels.has(page)) return;
    installViewportRestore(page);
    this.boundEvaluations(page);
    if ('clock' in page) trackClock(page);
    page.setDefaultTimeout(15000); page.setDefaultNavigationTimeout(30000); this.labels.set(page, label);
    const record = (kind: ErrorRecord['kind'], text: string, url = '') => {
      const favicon404 = kind === 'console' && url === new URL('/favicon.ico', this.origin).href &&
        text === 'Failed to load resource: the server responded with a status of 404 (Not Found)';
      this.errors.push({ page: label, kind, text, url, expected: favicon404 || kind !== 'crash' && !(kind === 'requestfailed' && new URL(url).origin === this.origin) && this.expected.some(e => { const where = e.url; return e.page === label && matchesError(text, e.pattern) && (!where || matchesError(url, where) || (text.match(/(?:https?|wss?):\/\/[^\s'"]+/g) ?? []).some(named => matchesError(named, where))); }) });
    };
    page.on('console', message => { if (message.type() === 'error') record('console', message.text(), message.location().url); });
    page.on('crash', () => { record('crash', 'Page crashed', page.url()); this.rejectStep?.(new Error(`${label} crashed`)); });
    page.on('requestfailed', request => { const url = request.url(); if ([this.origin, this.signalOrigin].includes(new URL(url).origin)) record('requestfailed', request.failure()?.errorText ?? 'Request failed', url); });
    page.on('pageerror', error => { record('pageerror', error.message, page.url()); });
  }
  /** Register before the action; match exact strings or narrowly scoped patterns. */
  expectError(pattern: string | RegExp, page: string, url?: string | RegExp) {
    if (!this.activeStep) throw new Error('Expected errors must be registered inside a step');
    this.expected.push({ pattern, page, ...(url ? { url } : {}) });
  }
  expectSignalError(pattern: string | RegExp, page = 'host') {
    this.expectError(pattern, page, new RegExp('^' + this.signalOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^http/, '(?:https?|wss?)') + '(?:/|$)'));
  }
  private boundEvaluations(page: Page) {
    const evaluate = page.evaluate.bind(page);
    page.evaluate = ((...args: Parameters<Page['evaluate']>) =>
      deadline(evaluate(...args), this.evaluateTimeoutMs, `page.evaluate (${this.activeStep ?? 'setup'})`)) as Page['evaluate'];
  }
  private failureShotsTaken = false;
  async failureShots(fresh = false) {
    if (fresh) this.failureShotsTaken = false;
    if (this.failureShotsTaken) return;
    this.failureShotsTaken = true;
    await captureControlTraffic(this, 'slice failure').catch((error: unknown) => { this.note(`Control traffic capture failed: ${String(error)}`, 1); });
    // Include pages opened directly by slices, even outside the host context.
    for (const browser of new Set([this.browser, this.phoneEngine?.browser])) {
      if (!browser || !('contexts' in browser)) continue;
      for (const context of browser.contexts()) for (const page of context.pages()) {
        if (!this.labels.has(page)) this.labels.set(page, `page${String(this.labels.size + 1)}`);
      }
    }
    await Promise.allSettled([...this.labels].filter(([page]) => !page.isClosed()).map(async ([page, label]) => {
      const file = evidenceName(++this.sequence, label, 'failure');
      await deadline(page.screenshot({ path: join(this.evidence, file), timeout: 5000 }), 6000, 'Failure screenshot');
      this.screenshots.push(file); await this.assertSize();
    }));
  }
  /** Assertion failures are deferred until slice completion; keep navigation outside checks. */
  async check(label: string, assertion: () => unknown): Promise<void> {
    if (!this.activeStep) throw new Error('Soft checks must run inside a step');
    if (this.aborted) throw new Error('UAT run already aborted');
    try { await assertion(); }
    catch (error) {
      if (this.isAborted()) throw error;
      const failure = { label, step: this.activeStep, error: errorMessage(error), screenshots: [] as string[] };
      this.softFailures.push(failure);
      const before = this.screenshots.length;
      await this.failureShots(true);
      failure.screenshots = this.screenshots.slice(before);
    }
  }
  async step<T>(name: string, action: () => Promise<T>, timeoutMs?: number, options?: { independent?: false }): Promise<T>;
  async step<T>(name: string, action: () => Promise<T>, timeoutMs: number | undefined, options: { independent: true }): Promise<T | undefined>;
  async step<T>(name: string, action: () => Promise<T>, timeoutMs = 60000, options: { independent?: boolean } = {}): Promise<T | undefined> {
    if (this.aborted) throw new Error('UAT run already aborted');
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error('Step timeout must be positive');
    if (!this.activeStep) this.failureShotsTaken = false;
    const outer = { stepNotes: this.stepNotes, activeStep: this.activeStep, rejectStep: this.rejectStep, expected: this.expected, stepStart: this.stepStart };
    this.expected = [...outer.expected];
    const softStart = this.softFailures.length;
    const start = performance.now(); this.stepStart = start; this.activeStep = name; this.stepNotes = {};
    try { const result = await deadline(Promise.race([Promise.resolve().then(action), new Promise<never>((_, reject) => { this.rejectStep = reject; })]), timeoutMs, `Step "${name}"`); this.assertBrowserErrors(); if (!this.isAborted()) this.steps.push({ name, ms: performance.now() - start, status: this.softFailures.length > softStart ? 'failed' : 'completed', ...(this.softFailures.length > softStart ? { error: this.softFailures.slice(softStart).map(f => `${f.step}: ${f.label}: ${f.error}`).join('\n') } : {}), notes: { ...this.stepNotes } }); return result; }
    catch (error) { if (!this.isAborted()) this.steps.push({ name, ms: performance.now() - start, status: 'failed', error: errorMessage(error), notes: { ...this.stepNotes } }); if (!this.isAborted() && !outer.activeStep) await this.failureShots(); if (options.independent && !this.isAborted()) { this.independentFailures.push({ step: name, error: errorMessage(error) }); return undefined; } throw error; }
    finally { this.expected = outer.expected; this.rejectStep = outer.rejectStep; this.activeStep = outer.activeStep; this.stepNotes = outer.stepNotes; this.stepStart = outer.stepStart; if (!this.isAborted()) await this.assertSize(this.steps.at(-1)?.status === 'failed' ? 'failed' : 'running'); }
  }
  async createRoom({ retryRateLimit = true }: { retryRateLimit?: boolean } = {}) {
    return this.step('Create room through host page', async () => {
      const started = performance.now();
      const websockets: { url: string; event: 'open' | 'close' | 'frameerror'; ms: number; error?: string }[] = [];
      const cleanSockets: (() => void)[] = [];
      const onWebSocket = (socket: WebSocket) => {
        const record = (event: 'open' | 'close' | 'frameerror', error?: string) => { websockets.push({ url: socket.url(), event, ms: performance.now() - started, ...(error === undefined ? {} : { error }) }); };
        record('open');
        const onClose = () => { record('close'); };
        const onError = (error: string) => { record('frameerror', error); };
        socket.on('close', onClose); socket.on('socketerror', onError);
        cleanSockets.push(() => { socket.off('close', onClose); socket.off('socketerror', onError); });
      };
      const consoleMessages: { type: string; text: string; url: string }[] = [];
      const requests = new Map<Request, { url: string; status: number | null }>();
      const onConsole = (message: ConsoleMessage) => { consoleMessages.push({ type: message.type(), text: message.text(), url: message.location().url }); };
      const onRequest = (request: Request) => { if (new URL(request.url()).origin === this.signalOrigin) requests.set(request, { url: request.url(), status: null }); };
      let refused: ((header: string | undefined) => void) | undefined;
      const roomUrl = `${this.signalOrigin}/rooms`;
      const onResponse = (response: Response) => {
        const record = requests.get(response.request()); if (record) record.status = response.status();
        if (response.status() === 429 && response.url() === roomUrl && response.request().method() === 'POST') {
          refused?.(response.headers()['retry-after']);
        }
      };
      this.host.on('websocket', onWebSocket); this.host.on('console', onConsole); this.host.on('request', onRequest); this.host.on('response', onResponse);
      try {
        // Recognise only this endpoint's resource-load 429; a second refusal still
        // fails the step. Wait outside the request: the app's fetch has a timeout.
        this.expectError(/^Failed to load resource: the server responded with a status of 429 \(.*\)$/, 'host', roomUrl);
        const stopRefusedPage = async () => {
          const before = this.expected.length;
          this.expectError('net::ERR_ABORTED', 'host', roomUrl);
          try { await this.host.goto('about:blank'); }
          finally { this.expected.splice(before); }
        };
        const code = this.host.getByLabel(/^Room code /);
        for (let attempt = 0; ; attempt++) {
          const refusal = new Promise<{ header: string | undefined }>(resolve => { refused = header => { resolve({ header }); }; });
          await this.host.goto(`${this.origin}/host`);
          const result = await Promise.race([code.waitFor({ timeout: 45000 }).then(() => null), refusal]);
          if (result === null) break;
          if (!retryRateLimit) { await stopRefusedPage(); throw new Error('POST /rooms rate-limited; caller disabled retry'); }
          if (attempt > 0) throw new Error('POST /rooms still rate-limited after pacing retry');
          // Stop the failed page's own reconnect timers while pacing.
          await stopRefusedPage();
          await waitForRoomRetry(result.header);
        }
        this.code = (await code.getAttribute('aria-label') ?? '').replace(/^Room code /, '').replace(/\s/g, '');
        if (!/^[A-Z0-9]{8}$/.test(this.code)) throw new Error('Host did not expose an eight-character room code');
        const qrLabel = await this.host.getByRole('img', { name: /^Join at / }).getAttribute('aria-label');
        this.joinUrl = /^Join at (.+)\. Room code /.exec(qrLabel ?? '')?.[1] ?? '';
        const joinLink = new URL(this.joinUrl);
        if (joinLink.origin !== this.origin || joinLink.pathname !== '/play' || joinLink.searchParams.get('code') !== this.code) throw new Error('Host QR join link does not match the local room');
        return this.code;
      } catch (error) {
        this.roomFailures.push({ websockets, console: consoleMessages, requests: [...requests].map(([request, record]) => ({ ...record, timing: request.timing(), failure: request.failure()?.errorText ?? null })) });
        throw error;
      } finally { this.host.off('websocket', onWebSocket); for (const clean of cleanSockets) clean(); this.host.off('console', onConsole); this.host.off('request', onRequest); this.host.off('response', onResponse); }
    }, 150000);
  }
  until<T>(predicate: () => T | Promise<T>, options: UntilOptions) { return until(this.host, predicate, options); }
  /** Callers own button labels. orWhen is valid only after this phone has completed a click. pressedLabel matches the whole button name in both states. */
  async pressUntilPressed(phone: Page, locatorOrName: Locator | string | RegExp, { orWhen, pressedLabel }: { orWhen?: () => boolean | Promise<boolean>; pressedLabel?: RegExp } = {}) {
    await prepareController(phone);
    const button = typeof locatorOrName === 'string' || locatorOrName instanceof RegExp
      ? phone.getByRole('button', { name: pressedLabel ?? locatorOrName, exact: true }) : locatorOrName;
    const label = `Dropped taps: ${this.labels.get(phone) ?? 'phone'} ${String(locatorOrName)} must acknowledge aria-pressed="true" on its own button`;
    const noteKey = `${this.labels.get(phone) ?? 'phone'} ${String(locatorOrName)} presses`;
    let tries = 0; let timeouts = 0;
    const done = async () => tries > 0 && !!orWhen && await orWhen();
    const acknowledged = async () => await done() || (await button.count() === 1 && await button.getAttribute('aria-pressed', { timeout: 500 }).catch(() => null) === 'true');
    try {
      await this.until(async () => await button.count() === 1 && await button.isVisible(), { label, page: phone, timeoutMs: 30000 });
      // Keep the retry sequence outside an outer predicate deadline, so no timed-out predicate
      // can continue issuing presses in the background.
      for (let cycle = 0; cycle < 5; cycle++) {
        if (await acknowledged() && await this.confirmStable(acknowledged)) return;
        if (await button.count() === 1 && await button.isVisible()) {
          try { await button.click({ timeout: 1000 }); tries++; }
          catch (error) { if (!(error instanceof Error) || error.name !== 'TimeoutError') throw error; timeouts++; continue; }
        }
        try {
          await this.until(acknowledged, { label, page: phone, stepMs: 100, timeoutMs: 2000 });
          if (await this.confirmStable(acknowledged)) return;
        } catch (error) { if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error; }
        if (tries === 0) throw new Error(`${label}; button disappeared before a press`);
      }
      throw new Error(`${label}; no acknowledgement after ${String(tries)} presses`);
    } finally { this.note(noteKey, tries); if (timeouts) this.note(`${noteKey} click timeouts`, timeouts); }
  }
  async readyAll(phones: readonly Page[], name: string | RegExp, options: { orWhen?: () => boolean | Promise<boolean>; pressedLabel?: RegExp } = {}) {
    for (const phone of phones) await this.pressUntilPressed(phone, name, options);
  }
  async newRoom(options: { retryRateLimit?: boolean } = {}) {
    const previous = this.code;
    const navigationAt = performance.now();
    await this.host.goto(this.origin, { waitUntil: 'domcontentloaded' });
    await this.host.waitForLoadState('load', { timeout: 15000 });
    const loadMs = performance.now() - navigationAt;
    this.note('newRoom load event ms (bound 15000)', loadMs);
    if (loadMs > 15000) throw new Error(`newRoom load event exceeded 15000 ms: ${String(loadMs)}`);
    await this.host.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
    const code = await this.createRoom(options);
    if (code === previous) throw new Error('Host reload restored the same room: clear kaki.host-reconnect.v1 in sessionStorage before creating a new room');
    return code;
  }
  async resetPhone(phone: Page) {
    await phone.goto(this.origin);
    await phone.evaluate(() => { sessionStorage.clear(); localStorage.clear(); });
  }
  async settleAnimations(page: Page = this.host, timeoutMs = 3000) { return settleAnimations(page, timeoutMs); }
  async one(locator: Locator, { label, timeoutMs = 15000 }: { label: string; timeoutMs?: number }) {
    const visible = locator.filter({ visible: true });
    await this.until(async () => await visible.count() === 1, { label: `Crossfade duplicate elements: ${label} (expected exactly one visible match)`, timeoutMs });
    return visible;
  }
  async newPhone(preset: keyof typeof phonePresets = 'landscape') {
    // Allow one overflow phone for the room-full test, also in an isolated context.
    if (this.phones.length >= this.maxPhones + 1) throw new Error('Phone context limit reached');
    const context = await (this.phoneEngine?.browser ?? this.browser).newContext({
      ...(this.phoneEngine?.engine ? devices[this.phoneEngine.engine === 'webkit' ? 'iPhone 13' : 'Pixel 7'] : {
        hasTouch: true, isMobile: true,
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
        deviceScaleFactor: 3,
      }),
      viewport: phonePresets[preset], reducedMotion: this.motion ? 'reduce' : 'no-preference',
    });
    // PLAT-023: timestamp controller layout commits before any Menu press can be dropped.
    await context.addInitScript(() => {
      new MutationObserver(records => {
        if (records.some(record => record.target instanceof Element &&
          (record.target.closest('.ka-layout-engine') !== null || [...record.addedNodes].some(node => node instanceof Element && (node.matches('.ka-layout-engine') || node.querySelector('.ka-layout-engine')))))) {
          Reflect.set(window, '__uatLastLayoutAt', performance.now());
        }
      }).observe(document, { childList: true, subtree: true });
    });
    // Capture before channel creation, including slices that bind their own send wrapper (R-08).
    await context.addInitScript(installMenuSends);
    const page = await context.newPage(); this.phones.push(page); this.observe(page, `phone${String(this.phones.length)}`); return page;
  }
  async joinPhone(name: string) {
    if (this.phones.length >= this.maxPhones) throw new Error('--phones limit exceeded');
    return this.step(`Join ${name}`, async () => {
      const page = await this.newPhone();
      await this.openJoin(page, name);
      const start = performance.now(); await page.getByRole('button', { name: /^Join$/ }).click();
      await this.waitSeated(page, name);
      const ms = performance.now() - start; this.joins.push({ name, ms }); return { page, ms };
    });
  }
  async openJoin(page: Page, name: string) {
    if (!this.joinUrl) throw new Error('Create a room before joining');
    await page.goto(this.joinUrl);
    await page.locator('input[name="nickname"]').fill(name);
    const input = page.locator('input[name="code"]'); if (await input.count() && await input.isVisible()) await input.fill(this.code);
  }
  async waitSeated(page: Page, name: string, timeout?: number) {
    // A host seat alone cannot prove that the phone received its acknowledgement.
    // D-355: the controller replaces the old join heading. Require its acknowledged shell.
    await page.locator('.phone-lobby[data-seated="true"], .phone-game-page').first().waitFor(timeout === undefined ? undefined : { timeout });
    await this.hostSeat(name).waitFor(timeout === undefined ? undefined : { timeout });
  }
  hostSeatContent() { return this.host.getByRole('list', { name: 'Player seats' }).locator('[data-held]:not([aria-hidden="true"]):not([aria-hidden="true"] *)'); }
  hostSeat(name: string) {
    const text = name.replace(/\s/g, '').split('').map(char => char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
    return this.hostSeatContent().filter({ has: this.host.locator('.nickname').filter({ hasText: new RegExp('^\\s*' + text + '\\s*$') }) });
  }
  hostText() { return this.host.locator('body').innerText(); }
  phoneText(page: Page | undefined = this.phones[0]) { if (!page) throw new Error('No phone'); return page.locator('body').innerText(); }
  thumbs(page: Page) { return thumbs(page); }
  readonly shotStates: { file: string; unsettled: boolean; liveAnimation?: boolean }[] = [];
  async shot(name: string, target: Page = this.host, clip?: { x: number; y: number; width: number; height: number }, settle = true, allowUnsettled = false) {
    // A still is taken once the page's transitions have ended, so it shows the state its name claims; strips pass settle = false.
    const unsettled = settle ? await this.settleAnimations(target) : false;
    const live = settle ? await target.evaluate(() => document.getAnimations().filter(a =>
      (a.playState === 'running' || a.pending) && (a.effect?.getComputedTiming().iterations === Infinity ||
      (a.effect instanceof KeyframeEffect && a.effect.target instanceof Element && a.effect.target.matches('[data-question-timer-bar], .ka-timer-fill')))).map(() => true)) : [];
    const liveAnimation = Array.isArray(live) && live.length > 0;
    const viewport = target.viewportSize(); if (viewport) this.viewports.add(`${String(viewport.width)}×${String(viewport.height)}`);
    // Preserve lossless 4K reference captures; compact the remaining evidence for git.
    const lossless = !clip && viewport?.width === hostPresets['4K'].width;
    const file = evidenceName(++this.sequence, this.labels.get(target) ?? 'page', name).replace(/\.png$/, lossless ? '.png' : '.jpg');
    await target.screenshot({ path: join(this.evidence, file), ...(lossless ? { type: 'png' as const } : { type: 'jpeg' as const, quality: 90 }), ...(clip ? { clip } : {}) });
    this.screenshots.push(file); this.shotStates.push({ file, unsettled, ...(liveAnimation ? { liveAnimation: true } : {}) }); await this.assertSize();
    if (unsettled && !allowUnsettled) throw new Error(`Screenshot ${file} unsettled after 3000 ms`);
    return { file, unsettled };
  }
  async frameStrip(name: string, target: Page = this.host, { frames = 6, everyMs = 100, clip, checkFrame, timestamps }: { timestamps?: number[]; checkFrame?: (index: number) => Promise<void>; frames?: number; everyMs?: number; clip?: { x: number; y: number; width: number; height: number } } = {}) {
    if (!Number.isInteger(frames) || frames < 2 || frames > 12 || everyMs < 0) throw new Error('Invalid frame strip');
    safeName(name); const images: string[] = []; const times: number[] = []; const start = performance.now();
    const background = await target.evaluate(() => getComputedStyle(document.body).backgroundColor);
    for (let i = 0; i < frames; i++) {
      await delay(Math.max(0, start + i * everyMs - performance.now()));
      await checkFrame?.(i);
      const timestamp = Math.round(performance.now() - start);
      times.push(timestamp); timestamps?.push(timestamp);
      const captureStart = this.screenshots.length;
      try {
        const { file } = await this.shot(`${name}-frame${String(i + 1).padStart(2, '0')}`, target, clip, false);
        images.push(`data:image/${file.endsWith('.png') ? 'png' : 'jpeg'};base64,${(await readFile(join(this.evidence, file))).toString('base64')}`);
      } finally {
        // Also discard a frame when the post-capture byte check rejects it.
        if (!this.keepFrames) for (const file of this.screenshots.splice(captureStart)) await rm(join(this.evidence, file), { force: true });
      }
    }
    // A separate page avoids disturbing or injecting anything into the app under test.
    const context = await this.browser.newContext(); const page = await context.newPage(); installViewportRestore(page);
    this.boundEvaluations(page);
    try {
      const data = await page.evaluate(async ({ sources, times, background }) => {
        const decoded = await Promise.all(sources.map(async source => { const image = new Image(); image.src = source; await image.decode(); return image; }));
        const first = decoded[0]; if (!first) throw new Error('No frames');
        // Keep captured pixels intact; choose fewer columns for wider frames.
        const columns = Math.max(1, Math.min(3, decoded.length, Math.floor(1920 / first.width)));
        const width = first.width; const height = first.height;
        const canvas = document.createElement('canvas'); canvas.width = width * columns; canvas.height = (height + 28) * Math.ceil(decoded.length / columns);
        const context = canvas.getContext('2d'); if (!context) throw new Error('No canvas context');
        context.fillStyle = background || 'white'; context.fillRect(0, 0, canvas.width, canvas.height);
        decoded.forEach((image, i) => { const x = (i % columns) * width; const y = Math.floor(i / columns) * (height + 28);
          context.drawImage(image, x, y, width, height);
          context.fillStyle = 'white'; context.fillRect(x, y + height, width, 28);
          context.fillStyle = 'black'; context.font = '18px sans-serif'; context.fillText(String(times[i]) + ' ms', x + 8, y + height + 21); }); return canvas.toDataURL('image/jpeg', 0.9).split(',')[1] ?? '';
      }, { sources: images, times, background });
      const file = evidenceName(++this.sequence, 'strip', name).replace(/\.png$/, '.jpg'); await writeFile(join(this.evidence, file), Buffer.from(data, 'base64'));
      this.screenshots.push(file); await this.assertSize(); return file;
    } finally { await context.close(); }
  }
  async reducedMotion(on: boolean) { this.motion = on; await Promise.all([this.host, ...this.phones].filter(p => !p.isClosed()).map(p => p.emulateMedia({ reducedMotion: on ? 'reduce' : 'no-preference' }))); }
  async slowMotion(factor: number, path = '/host?demo=0&change=join') {
    if (!Number.isFinite(factor) || factor < 1) throw new Error('Invalid slow motion factor');
    const url = new URL(path, this.origin); url.searchParams.set('slow', String(factor)); await this.host.goto(url.href);
  }
  async closeHost() {
    this.hostUrl = this.host.url();
    this.hostStorage = await this.host.evaluate(() => Object.fromEntries(Object.entries(sessionStorage)));
    await this.host.close();
  }
  async reopenHost(beforeNavigate?: () => void) {
    this.host = await this.hostContext.newPage(); this.observe(this.host, 'host');
    beforeNavigate?.();
    // New tabs have new sessionStorage. Restore the captured closed-tab storage before app code.
    await this.host.goto(this.origin);
    await this.host.evaluate(storage => { for (const [key, value] of Object.entries(storage)) sessionStorage.setItem(key, value); }, this.hostStorage);
    await this.host.goto(this.hostUrl || `${this.origin}/host`);
    return this.host;
  }
  reloadPhone(page: Page) { return page.reload(); }
  async fileSizes() {
    const names = (await readdir(this.evidence, { withFileTypes: true })).filter(file => file.isFile() && file.name !== 'run.json').map(file => file.name);
    const files = await Promise.all(names.map(async file => ({ file, bytes: await stat(join(this.evidence, file)).then(s => s.size).catch(() => 0) })));
    return files;
  }
  async assertSize(status = 'running', error?: unknown) {
    await this.save(status, error);
    const files = await this.fileSizes();
    const total = files.reduce((n, f) => n + f.bytes, 0) + (await stat(join(this.evidence, 'run.json'))).size;
    if (total > this.maxBytes) throw new Error(`Evidence size ${(total / 1048576).toFixed(2)} MB exceeds --max-mb ${String(this.maxBytes / 1048576)}; reduce captures or raise --max-mb`);
  }
  async save(status = 'running', error?: unknown) {
    const meta = { status, hostWebglRenderer: this.hostWebglRenderer, ...(error ? { error: errorMessage(error) } : {}), engines: this.engines, ...(this.coverage ? { coverage: this.coverage } : {}), command: this.command, commit: this.commit, viewports: [...this.viewports], steps: this.steps, joins: this.joins, errors: this.errors, shotStates: this.shotStates, roomFailures: this.roomFailures, softFailures: this.softFailures, independentFailures: this.independentFailures };
    await writeFile(join(this.evidence, 'REPORT.md'), reportSkeleton(this.slice, this.screenshots, meta).replace(
      'Automated execution only.',
      `Host browser: ${this.engines?.host.engine ?? 'unrecorded'} ${this.engines?.host.version ?? ''}\nPhone browser: ${this.engines?.phone.engine ?? 'unrecorded'} ${this.engines?.phone.version ?? ''}\n\n${this.coverage ? `${this.coverage}\n\n` : ''}Automated execution only.`));
    const files = await this.fileSizes();
    const manifest = { slice: this.slice, ...meta, screenshots: this.screenshots, files, totalBytes: 0, maxBytes: this.maxBytes };
    files.push({ file: 'run.json', bytes: 0 });
    for (let i = 0; i < 5; i++) {
      const own = files.at(-1); if (own) own.bytes = Buffer.byteLength(JSON.stringify(manifest, null, 2) + '\n');
      manifest.totalBytes = files.reduce((n, f) => n + f.bytes, 0);
    }
    await writeFile(join(this.evidence, 'run.json'), JSON.stringify(manifest, null, 2) + '\n');
  }
  assertNoUnexpectedErrors() {
    this.assertBrowserErrors();
    const failures = [...this.softFailures.map(f => `${f.step}: ${f.label}: ${f.error}`), ...this.independentFailures.map(f => `${f.step}: ${f.error}`)];
    if (failures.length) throw new AggregateError(failures.map(message => new Error(message)), `UAT recorded ${String(failures.length)} deferred failure(s):\n${failures.join('\n')}`);
  }
  private assertBrowserErrors() { const errors = this.errors.filter(e => !e.expected); if (errors.length) throw new Error(`Unexpected browser errors: ${JSON.stringify(errors)}`); }
}
