import { installLiveSoak, sampleAgreement, saveLiveReplay } from './soak-live.mjs';
import { openSync, writeSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { FACE_SHAPE, PAD_BUTTON_BIT } from '../../packages/platform/src/game/layout.js';
import { meta as wokMeta } from '../../games/tabao-rush/src/rules/meta.js';
import { meta as aliMeta } from '../../games/peek-poker/src/rules/meta.js';
import { meta as rabakzMeta } from '../../games/rabakz/src/meta.js';
import { watchSoakPage, releaseSkippedAtPhaseEnd, classifyPress, correlatePress, gameplayTargetRejection, phoneInputTimes, pairViewReceipt, needsTeamSetup, settleViewSends, continueSoak, cycleHeapBoundary, retryGameplayChoice } from '../../tools/perf/soak.js';
import { chooseLevel, view as cookView } from '../slices/T-17-one-level.mjs';
/** @typedef {import('playwright').Page} Page */
/** @typedef {{game:string,elapsedMs:number,main:string|null,phase:string|null,cookPickerHidden:boolean|null}} HostChange */
/** @typedef {import('../../tools/perf/soak.ts').SoakBrowserState} State */
/** @type {import('../../tools/perf/browser.ts').Scenario} */
const scenario = {
  name: 'X-08-soak',
  frameReason: 'D-385 development stability soak; frame budgets assessed separately in production',
  inputReason: 'NFR-REL, NET-005, PLAT-032, PERF-030 records every scripted press/release separately',
  feedbackReason: 'PERF-030 stability soak does not assess visual feedback',
  async afterCapture(h) { await h.shot('soak-host'); if (h.phones[0]) await h.shot('soak-phone', h.phones[0]); },
  async run(h, capture) {
    /** @template T @param {string} label @param {() => Promise<T>} operation @param {number} [timeoutMs] @returns {Promise<T>} */
    async function bounded(label, operation, timeoutMs = 5000) {
      /** @type {ReturnType<typeof setTimeout>|undefined} */
      let timer;
      try { return await Promise.race([operation(), /** @type {Promise<never>} */ (new Promise(/** @param {(reason:Error) => void} reject */ (_, reject) => { timer = setTimeout(() => { reject(Error(`Timeout: ${step}: ${label}`)); }, timeoutMs); }))]); }
      finally { clearTimeout(timer); }
    }
    const minutes = Number(process.env.KAKI_SOAK_MIN ?? 30);
    if (!Number.isFinite(minutes) || minutes <= 0 || capture.build !== 'development' || h.maxPhones !== 8) throw Error('X-08 requires development, eight phones and positive KAKI_SOAK_MIN');
    const result = { elapsedMs: 0, warmupComplete: false, cycleBoundaries: true, allGames: process.env.KAKI_SOAK_GAMES === 'all', phones: 8, completedGames: /** @type {string[]} */ ([]), heap: /** @type {import('../../tools/perf/soak.ts').HeapSample[]} */ ([]), crashes: /** @type {string[]} */ ([]), inputs: Array.from({ length: 8 }, () => /** @type {import('../../tools/perf/soak.ts').InputObservation[]} */ ([])), views: Array.from({ length: 8 }, () => /** @type {import('../../tools/perf/soak.ts').ViewObservation[]} */ ([])) };
    capture.soak = result;
    const liveChecks = { requirements: ['NFR-REL', 'NET-005', 'PLAT-032', 'PERF-030'], agreement: /** @type {{seat:number,phase:string,matches:boolean,scoreChecked:boolean,gamePhase:string|null}[]} */ ([]), loss: /** @type {import('../../tools/perf/live-soak.ts').LossState[]} */ ([]), releases: /** @type {{seat:number,latencyMs:number|null,limitMs:number,hostSequenceAdvanced:boolean}[]} */ ([]), replay: /** @type {Awaited<ReturnType<typeof saveLiveReplay>>|null} */ (null) };
    Object.assign(result, { liveChecks });
    let step = 'NFR-REL / PERF-030 initialise', currentGame = 'initialise';
    const started = performance.now();
    const origin = performance.timeOrigin + started;
    // PERF-030: retain the epoch/elapsed mapping even for failed observations.
    Object.assign(result, { epochOriginMs: origin });
    /** @type {{elapsedMs:number,step:string,phoneIndex:number|null,control:string}[]} */
    const pressLog = [];
    const inputsSkippedAtPhaseEnd = /** @type {{phone:number,step:string,control?:string,target?:string,revision?:number|null,reason?:string,endedMs?:number|undefined}[]} */ ([]);
    const inputsRejectedByRule = /** @type {{phone:number,step:string,control:string,reason:string}[]} */ ([]);
    Object.assign(result, { inputsSkippedAtPhaseEnd, inputsRejectedByRule });
    /** @type {HostChange[]} */
    const timeline = [];
    Object.assign(result, { timeline, pressLog });
    /** @param {string} key */
    async function keyPress(key) {
      pressLog.push({ elapsedMs: performance.now() - started, step, phoneIndex: null, control: key });
      await h.host.keyboard.press(key);
    }
    async function readTimeline() {
      const entries = await bounded('read host timeline', () => h.host.evaluate(() => {
        /** @type {unknown} */ const stored = Reflect.get(window, '__soakHostTimeline');
        return (/** @type {HostChange[]|undefined} */ (stored))?.splice(0);
      }));
      if (Array.isArray(entries)) timeline.push(...entries);
    }
    let seed = 808;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    let began = 0;
    let watching = true;
    /** @type {ReturnType<typeof setInterval>|undefined} */
    let progress;
    const enabledPhones = new Set();
    h.host.setDefaultTimeout(10000);
    h.host.setDefaultNavigationTimeout(30000);
    /** @type {Parameters<typeof watchSoakPage>[3] extends (event: infer E, failure: string|null) => void ? E[] : never} */
    const lifecycle = [];
    Object.assign(result, { lifecycle });
    /** @type {(() => void)[]} */
    const stopLifecycle = [];
    /** @param {Page} page @param {string} name */
    function watch(page, name) {
      page.on('console', message => { if (watching && message.type() === 'error') result.crashes.push(`${name}: console error: ${message.text()}`); });
      stopLifecycle.push(watchSoakPage(page, name,
        () => ({ elapsedMs: performance.now() - started, step, game: currentGame }),
        (event, failure) => { if (watching) { lifecycle.push(event); if (failure) result.crashes.push(`${failure}; lifecycle=${JSON.stringify(event)}`); } }));
      page.on('pageerror', error => { if (watching) result.crashes.push(`${name}: ${error.message}`); });
    }
    watch(h.host, 'host');
    const disconnected = () => { if (watching) result.crashes.push('browser disconnected'); };
    h.browser.on('disconnected', disconnected);
    for (let i = 0; i < 8; i++) {
      const { page } = await h.joinPhone(`Soak ${String(i + 1)}`); watch(page, `phone ${String(i + 1)}`);
      page.setDefaultTimeout(10000); page.setDefaultNavigationTimeout(30000);
      await page.exposeFunction('__soakPress', (/** @type {string} */ control) => {
        pressLog.push({ elapsedMs: performance.now() - started, step, phoneIndex: i + 1, control });
      });
      await page.addScriptTag({ content: `window.__soakTargetRejection = ${gameplayTargetRejection.toString()}` });
      await bounded('install phone observers', () => page.evaluate(() => {
        for (const type of ['pointerdown', 'pointerup', 'pointercancel']) document.addEventListener(type, event => {
          const target = event.target instanceof Element ? event.target : null;
          if (type === 'pointerdown') {
            const button = target?.closest('[data-control], .ka-stick');
            /** @type {unknown} */ const raw_guard = Reflect.get(window, '__soakTargetRejection');
            const guard = /** @type {typeof gameplayTargetRejection} */ (raw_guard);
            /** @type {unknown} */ const raw_state = Reflect.get(window, '__kakiSoakPhone');
            const state = /** @type {{phase?:string,layout?:{revision?:number,controls:{id:string,kind:string,cells?:{state?:string}[]}[]}}|undefined} */ (raw_state);
            const rect = button?.getBoundingClientRect();
            const expected = /** @type {unknown} */ (Reflect.get(window, '__soakExpectedTarget'));
            const reason = Reflect.get(window, '__soakGameplay') ? guard(state,
              button?.closest('[data-part]')?.getAttribute('data-part') ?? '', button?.getAttribute('data-control') ?? '', {
                expected: button === expected,
                visible: !!button?.isConnected && !!rect && rect.width > 0 && rect.height > 0 && getComputedStyle(button).visibility !== 'hidden',
                enabled: !!button && !button.matches(':disabled, [aria-disabled="true"]'),
                active: !!button && !button.closest('[inert], [aria-hidden="true"], .ka-layout-ghost'),
              }) : null;
            // This capture task checks the exact dispatch layout before any phone handler.
            // A cancelled attempt never enters gameplay; valid dispatches remain accountable.
            if (reason) { event.preventDefault(); event.stopImmediatePropagation(); }
            Reflect.set(window, '__soakDispatch', { reason, revision: state?.layout?.revision ?? null });
            window.__soakPressState = { control: button?.closest('[data-part]')?.getAttribute('data-part') ?? '', id: button?.getAttribute('data-control') ?? '', reason };
            Reflect.set(window, '__soakPressLayout', state?.layout);
          }
          const control = target?.closest('[data-part]')?.getAttribute('data-part') ?? target?.closest('button')?.textContent ?? 'pointer';
          /** @type {unknown} */ const binding = Reflect.get(window, '__soakPress');
          const report = /** @type {(control:string) => Promise<void>} */ (binding);
          void report(`${type}: ${control}`);
        }, { capture: true });
        Reflect.set(window, '__soakTimes', { down: null, up: null });
        for (const type of ['pointerdown', 'pointerup', 'pointercancel']) document.addEventListener(type, () => {
          const times = window.__soakTimes;
          times[type === 'pointerdown' ? 'down' : 'up'] = performance.timeOrigin + performance.now();
        }, { capture: true });
        const history = /** @type {{layout:string|null, view:string|null, phase:string|null, at:number, privateAt:number, layoutAt:number}[]} */ ([]);
        Reflect.set(window, '__soakHistory', history);
        Reflect.set(window, '__soakPressReceipts', []);
        Reflect.set(window, '__kakiSoakPressReceipt', (/** @type {import('../../tools/perf/soak.ts').PressReceipt} */ receipt) => {
          const raw = /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts'));
          const records = /** @type {import('../../tools/perf/soak.ts').PressReceipt[]} */ (raw);
          records.push(receipt); if (records.length > 256) records.shift();
        });
        window.__kakiSoakReceipt = (kind, revision, at) => {
          history.push({ layout: kind === 'layout' ? String(revision) : null, view: kind === 'view' ? String(revision) : null,
            phase: 'playing', at, privateAt: at, layoutAt: at });
          if (history.length > 20000) history.shift();
        };
        let lastPhase = '';
        const phaseObserver = new MutationObserver(() => {
          /** @type {unknown} */ const stored = Reflect.get(window, '__kakiSoakPhone');
          const state = /** @type {{phase?:string}|undefined} */ (stored);
          const phase = state?.phase ?? document.querySelector('[data-soak-phase]')?.getAttribute('data-soak-phase') ?? 'unknown';
          if (phase === lastPhase) return;
          lastPhase = phase;
          history.push({ layout: null, view: null, phase, at: performance.timeOrigin + performance.now(), privateAt: 0, layoutAt: 0 });
          if (history.length > 20000) history.shift();
        });
        phaseObserver.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-soak-phase'] });
      }));
    }
    await bounded('install live soak', () => installLiveSoak(h.host, h.phones));
    await h.host.exposeFunction('__soakSessionError', (/** @type {string} */ message) => { if (watching) result.crashes.push(`host session error: ${message}`); });
    await bounded('install host DEV observer', () => h.host.evaluate(() => {
      const state = /** @type {State} */ ({ arm: null, sends: [], layouts: {}, views: {}, layoutTimes: {}, viewTimes: {}, completed: [], disconnected: false, offsetMs: 0 });
      Reflect.set(window, '__soak', state);
      Reflect.set(window, '__soakPressReceipts', []);
      Reflect.set(window, '__kakiSoakPressReceipt', (/** @type {import('../../tools/perf/soak.ts').PressReceipt} */ receipt) => {
        const raw = /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts'));
          const records = /** @type {import('../../tools/perf/soak.ts').PressReceipt[]} */ (raw);
        records.push(receipt); if (records.length > 256) records.shift();
      });
      const peers = window.__kakiPerfPeers;
      // tools/perf/browser.ts keeps WeakRefs so the soak never retains a closed connection.
      for (const peer of peers.flatMap(ref => { const live = ref.deref(); return live ? [live] : []; })) peer.addEventListener('connectionstatechange', () => { if (['disconnected', 'failed', 'closed'].includes(peer.connectionState)) state.disconnected = true; });
      Reflect.set(window, '__kakiSoakControlReceipt', /** @param {{seat:number,control:string,seq:number,held:boolean,at:number}} receipt */ receipt => {
        const arm = state.arm, at = receipt.at + state.offsetMs;
        if (!arm?.continuous || arm.player !== `seat-${String(receipt.seat)}` || arm.control !== receipt.control || arm.pressedMs === null || at < arm.pressedMs) return;
        const previous = arm.heldReceiptSequence;
        const newer = previous === undefined || ((receipt.seq - previous) & 65535) > 0 && ((receipt.seq - previous) & 65535) < 32768;
        if (!newer) return;
        if (receipt.held) arm.heldReceiptSequence = receipt.seq;
        else if (previous !== undefined && arm.hostReleaseReceiptMs === undefined) arm.hostReleaseReceiptMs = at;
      });
      Reflect.set(window, '__kakiSoakTapReceipt', /** @param {{connectionId:string,seat:number,control:string,value?:string|number,reason:string,at:number}} receipt */ receipt => {
        const arm = state.arm;
        if (arm && !arm.continuous && arm.player === `seat-${String(receipt.seat)}` && arm.control === receipt.control && arm.value === receipt.value && arm.pressedMs !== null && receipt.at + state.offsetMs >= arm.pressedMs && !arm.refusal) arm.refusal = { ...receipt, at: receipt.at + state.offsetMs };
      });
      Reflect.set(window, '__kakiSoak', /** @param {{kind:'step', inputs:{frames:ReadonlyMap<string,{held:number,axes:readonly number[]}>,actions:readonly {player:string,control:string,value?:string|number}[]}} | {kind:'layout'|'view',seat:number,revision:number|null} | {kind:'complete',gameId:string} | {kind:'error',message:string} | {kind:'connection',connected:boolean}} event */ event => {
        const now = performance.timeOrigin + performance.now() + state.offsetMs;
        if (event.kind === 'error') {
          /** @type {unknown} */ const binding = Reflect.get(window, '__soakSessionError');
          const report = /** @type {(message:string) => Promise<void>} */ (binding);
          void report(event.message); return;
        }
        if (event.kind === 'layout') { state.layouts[String(event.seat)] = event.revision; state.layoutTimes[String(event.seat)] = now; }
        if (event.kind === 'view') { state.views[String(event.seat)] = event.revision; state.viewTimes[String(event.seat)] = now; }
        if ((event.kind === 'layout' || event.kind === 'view') && event.revision !== null) state.sends.push({ kind: event.kind, seat: event.seat, revision: event.revision, sentMs: now });
        if (event.kind === 'complete') {
          state.completed.push(event.gameId);
          if (state.arm) state.arm.endedMs = now;
        }
        if (event.kind === 'connection' && !event.connected) state.disconnected = true;
        if (event.kind !== 'step' || !state.arm) return;
        const arm = state.arm, frame = event.inputs.frames.get(arm.player);
        const held = !!frame && (arm.buttonMask ? (frame.held & arm.buttonMask) !== 0 : frame.held !== 0 || frame.axes.some(axis => axis !== 0));
        // A recovered press and release can reach the same simulation step.
        const pressed = !!frame && !!arm.buttonMask && (frame.pressed & arm.buttonMask) !== 0;
        if (arm.pressedMs !== null && arm.appliedMs === null && (arm.continuous ? held || pressed : event.inputs.actions.some(a => a.player === arm.player && a.control === arm.control && a.value === arm.value))) arm.appliedMs = now;
        // A neutral frame is host evidence independently of the later driver release marker.
        if (arm.continuous && arm.appliedMs !== null && frame && !held) arm.hostReleaseEvidenceMs = now;
        if (arm.releasedMs !== null && arm.clearedMs === null && frame && !held) arm.clearedMs = now;
      });
    }));
    const clocks = /** @type {Record<string,{offsetMs:number,uncertaintyMs:number}>} */ ({});
    Object.assign(result, { clocks, seed: 808 });
    /** @param {Page} page @param {string} name */
    async function calibrate(page, name) {
      let offsetMs = 0, uncertaintyMs = Infinity;
      for (let i = 0; i < 5; i++) {
        const before = performance.timeOrigin + performance.now();
        const remote = await bounded('calibrate clock', () => page.evaluate(() => performance.timeOrigin + performance.now()));
        const after = performance.timeOrigin + performance.now(), uncertainty = (after - before) / 2;
        if (uncertainty < uncertaintyMs) { offsetMs = (before + after) / 2 - remote; uncertaintyMs = uncertainty; }
      }
      clocks[name] = { offsetMs, uncertaintyMs };
      return offsetMs;
    }
    await bounded('set host clock', async () => h.host.evaluate(offset => { window.__soak.offsetMs = offset; }, await calibrate(h.host, 'host')));
    const cdp = await h.host.context().newCDPSession(h.host);
    await bounded('enable heap metrics', () => cdp.send('Performance.enable'));
    /** @type {ReturnType<typeof setInterval>|undefined} */
    let heapTimer;
    let heapPending = Promise.resolve();
    const phoneHeaps = Array.from({ length: 8 }, () => /** @type {{elapsedMs:number,bytes:number}[]} */ ([]));
    Object.assign(result, { phoneHeaps });
    const diagnosticNotes = /** @type {string[]} */ ([]);
    Object.assign(result, { diagnosticNotes });
    // Diagnostic only: stream directly to disk; never retain a V8 snapshot in Node's heap.
    /** @param {string} label */
    async function snapshotDiagnostic(label) {
      // Outside the evidence folder: a V8 snapshot is far larger than the evidence size budget (soak30e).
      const file = join(tmpdir(), `kaki-soak-${label}-${String(Date.now())}.heapsnapshot`);
      diagnosticNotes.push(`Host heap snapshot (diagnostic, not evidence): ${file}`);
      const cap = 256 * 1024 * 1024;
      let size = 0;
      /** @type {number|undefined} */ let fd;
      /** @type {unknown} */ let writeError;
      /** @param {{chunk:string}} event */
      const receive = event => {
        size += Buffer.byteLength(event.chunk);
        if (size > cap || writeError || fd === undefined) return;
        try {
          const chunk = Buffer.from(event.chunk);
          let offset = 0;
          while (offset < chunk.length) offset += writeSync(fd, chunk, offset);
        } catch (error) { writeError = error; }
      };
      try {
        fd = openSync(file, 'w');
        cdp.on('HeapProfiler.addHeapSnapshotChunk', receive);
        await bounded('stream final host snapshot', () => cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false, captureNumericValue: false }), 60000);
        diagnosticNotes.push(size > cap ? `Host snapshot exceeded ${String(cap)} byte diagnostic cap; ${file} is incomplete (${String(size)} bytes emitted)` : writeError ? `Host snapshot write failed: ${writeError instanceof Error ? writeError.message : 'unknown write error'}; ${file} is incomplete` : `Host snapshot: ${file} (${String(size)} bytes); constructor analysis is offline`);
      } catch (error) {
        diagnosticNotes.push(`Host snapshot unavailable/incomplete: ${String(error)}`);
      } finally {
        cdp.off('HeapProfiler.addHeapSnapshotChunk', receive);
        if (fd !== undefined) {
          try { closeSync(fd); } catch (error) { diagnosticNotes.push(`Host snapshot close: ${String(error)}`); }
        }
      }
    }
    /** @param {'baseline'|'cycle-end'|undefined} [boundary] */
    async function heap(boundary) {
      await bounded('refresh heap clock', async () => h.host.evaluate(offset => { window.__soak.offsetMs = offset; }, await calibrate(h.host, 'host')));
      await capture.quiesceFrames?.(boundary);
      await bounded('collect host garbage', () => cdp.send('HeapProfiler.collectGarbage'));
      const metrics = await bounded('read host heap', () => cdp.send('Performance.getMetrics'));
      const bytes = metrics.metrics.find(m => m.name === 'JSHeapUsedSize')?.value;
      if (!bytes) throw Error('Missing Chromium JS heap metric');
      result.heap.push({ elapsedMs: performance.now() - (began || started), bytes, ...(boundary ? { boundary } : {}) });
      await Promise.all(h.phones.map(async (phone, i) => {
        const bytes = await bounded('read phone heap', () => phone.evaluate(() => /** @type {{memory?:{usedJSHeapSize:number}}} */ (performance).memory?.usedJSHeapSize ?? null));
        if (bytes !== null) phoneHeaps[i]?.push({ elapsedMs: performance.now() - (began || started), bytes });
      }));
    }
    async function startSetup() {
      await h.until(async () => !(await h.host.locator('.setup-mirror-problem').allTextContents()).some(text => text.includes('Loading settings…')), { label: 'settings loaded', timeoutMs: 30000 });
      const row = h.host.locator('.game-tile[data-expanded="true"] .setup-mirror-row[data-focused="true"]');
      for (let i = 0; i < 12 && await row.count() && await row.locator('dt').innerText() !== '○ Start'; i++) {
        const before = await row.locator('dt').innerText();
        await keyPress('ArrowDown');
        await h.until(async () => await row.locator('dt').innerText() !== before, { label: 'focus Start row', timeoutMs: 2000 });
      }
      if (await row.count() && await row.locator('dt').innerText() !== '○ Start') throw Error('Cannot focus Start row');
      // Games with no setup rows start directly with Enter.
      await keyPress('Enter');
    }
    /** @param {string} game */
    async function start(game) {
      await views();
      await readTimeline();
      currentGame = game;
      await bounded('reset game revisions', () => h.host.evaluate(() => { const s = window.__soak; s.sends = []; s.layouts = {}; s.views = {}; s.layoutTimes = {}; s.viewTimes = {}; }));
      await bounded('install game timeline', () => h.host.evaluate(({ game, origin }) => {
        /** @type {unknown} */ const previousStop = Reflect.get(window, '__soakHostStop');
        (/** @type {(() => void)|undefined} */ (previousStop))?.();
        Reflect.set(window, '__soakHostTimeline', []);
        let last = '', frame = 0;
        const readPhase = () => {
          const root = document.querySelector('[data-tr-texture-bytes]');
          /** @type {unknown} */ const snapshot = Reflect.get(root ?? {}, '__trView');
          const view = /** @type {{phase?:string}|undefined} */ (snapshot);
          const picker = document.querySelector('.tr-cook-picker');
          const state = { main: [...document.querySelectorAll('main')].find(node => !node.closest('.outgoing, [inert], [data-prepared]'))?.getAttribute('aria-label') ?? null, phase: view?.phase ?? null, cookPickerHidden: picker ? picker.hasAttribute('hidden') : null };
          const pokerPhase = document.querySelector('.pp-table')?.getAttribute('data-phase');
          const rabakzOver = !!document.querySelector('.rz-results[data-final="true"]');
          if (game === 'peek-poker') state.phase = pokerPhase ?? null;
          if (game === 'rabakz') state.phase = rabakzOver ? 'over' : document.querySelector('.rz-viewport') ? 'playing' : null;
          return state;
        };
        Reflect.set(window, '__soakPlaying', () => {
          const state = readPhase();
          return state.main !== 'Results' && !window.__soak.completed.includes(game) &&
            (game === 'tabao-rush' ? state.phase === 'play' : state.phase !== null && state.phase !== 'over');
        });
        const sample = () => {
          const state = readPhase();
          const signature = JSON.stringify(state);
          if (signature !== last) {
            /** @type {unknown} */ const stored = Reflect.get(window, '__soakHostTimeline');
            const changes = /** @type {HostChange[]} */ (stored);
            changes.push({ game, elapsedMs: performance.timeOrigin + performance.now() - origin, ...state });
            last = signature;
          }
        };
        const tick = () => { sample(); frame = requestAnimationFrame(tick); };
        const observer = new MutationObserver(sample);
        observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label', 'hidden'] });
        Reflect.set(window, '__soakHostStop', () => { observer.disconnect(); cancelAnimationFrame(frame); });
        tick();
      }, { game, origin }));
      step = `${game}: picker`;
      for (const phone of h.phones) await bounded('clear phone revision history', () => phone.evaluate(() => { window.__soakHistory.splice(0); }));
      if (await h.host.getByRole('main', { name: 'Host lobby', exact: true }).count()) await keyPress('Enter');
      await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
      for (let i = 0; i < 4 && !await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count(); i++) {
        await keyPress('ArrowRight');
      }
      await h.host.locator(`[data-game="${game}"][data-focused="true"]`).waitFor();
      await keyPress('Enter');
      await h.host.locator('.game-tile[data-expanded="true"]').waitFor();
      step = `${game}: setup Start`;
      await startSetup();
      const meta = [wokMeta, aliMeta, rabakzMeta].find(meta => meta.id === game);
      if (!meta) throw Error(`Unknown game ${game}`);
      if (needsTeamSetup(meta, h.maxPhones)) {
        step = `${game}: team setup`;
        await h.host.locator('.team-screen').waitFor();
        const footer = h.host.locator('.team-screen footer button[data-focused="true"]');
        for (let i = 0; i < 12 && !await footer.count(); i++) {
          const before = await h.host.locator('.team-player[data-focused="true"]').getAttribute('data-seat');
          await keyPress('ArrowDown');
          await h.until(async () => await footer.count() === 1 || await h.host.locator('.team-player[data-focused="true"]').getAttribute('data-seat') !== before, { label: 'focus team Start', timeoutMs: 2000 });
        }
        await footer.waitFor();
        await keyPress('Enter');
      }
      if (game === 'tabao-rush') {
        const leader = h.phones[0]; if (!leader) throw Error('Missing leader');
        step = `${game}: level or cook picker`;
        await h.host.locator('.tr-level-select:not([hidden]), .tr-cook-picker:not([hidden])').first().waitFor({ timeout: 60000 });
        if (await h.host.locator('.tr-level-select:not([hidden])').isVisible()) await chooseLevel(h, leader, 0);
        step = `${game}: cook confirmations`;
        await h.host.locator('[data-tr-texture-bytes] .tr-cook-picker:not([hidden])').waitFor();
        for (const [i, phone] of h.phones.entries()) {
          step = `${game}: cook confirmations phone ${String(i + 1)}`;
          const circle = phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button');
          await circle.waitFor({ timeout: 30000 });
          const acknowledged = () => bounded('cook acknowledgement', async () => {
            const view = await cookView(h.host);
            const player = view.players.find(player => player.seat === i + 1);
            return view.phase === 'tutorial' || view.phase === 'play' ||
              Boolean(player && view.picks?.find(pick => pick.player === player.id)?.ready);
          });
          for (let attempt = 0; attempt < 5 && !await acknowledged(); attempt++) {
            // Never send Circle to the game-picker remote after a host transition.
            await h.host.locator('.tr-cook-picker:not([hidden]) .tr-cook-person:not([hidden])')
              .filter({ has: h.host.getByLabel(`Seat ${String(i + 1)}`, { exact: true }) }).waitFor({ timeout: 30000 });
            await circle.click();
            await h.until(acknowledged, { label: 'cook ready on TV', timeoutMs: 2000 }).catch(() => undefined);
          }
          if (!await acknowledged()) throw Error(`Phone ${String(i + 1)} Circle did not ready the seat or leave selection remote`);
        }
        await h.host.locator('.tr-cook-picker[hidden]').waitFor({ state: 'attached' });
        step = `${game}: tutorial or play`;
        await h.until(async () => await bounded('read Wok phase', () => h.host.evaluate(() => {
          /** @type {unknown} */
          const snapshot = Reflect.get(document.querySelector('[data-tr-texture-bytes]') ?? {}, '__trView');
          const view = /** @type {{phase?:string}|undefined} */ (snapshot);
          return view?.phase === 'tutorial' || view?.phase === 'play';
        })), { label: step, timeoutMs: 30000 });
        if (await h.host.locator('.tr-tutorial:not([hidden])').isVisible()) await leader.getByRole('button', { name: 'Skip tutorial', exact: true }).click();
      }
      step = `${game}: ready for play`;
      if (game === 'tabao-rush') await h.host.waitForFunction(() => {
        const root = document.querySelector('[data-tr-texture-bytes]');
        /** @type {unknown} */
        const snapshot = Reflect.get(root ?? {}, '__trView');
        const view = /** @type {{phase?:string}|undefined} */ (snapshot);
        return view?.phase === 'play';
      }, undefined, { timeout: 10000 });
      else await h.host.locator(game === 'peek-poker' ? '.pp-table' : '.rz-question').waitFor({ timeout: 60000 });
    }
    async function inPlay() {
      return bounded('read gameplay phase', () => h.host.evaluate(() => {
        /** @type {unknown} */ const stored = Reflect.get(window, '__soakPlaying');
        const test = /** @type {() => boolean} */ (stored);
        return test();
      }));
    }
    /** @param {Page} phone @param {number} i */
    async function input(phone, i) {
      await retryGameplayChoice(async () => (await inputAttempt(phone, i)) === true);
    }
    /** @param {Page} phone @param {number} i @returns {Promise<boolean|void>} */
    async function inputAttempt(phone, i) {
      if (!await inPlay()) return;
      await phone.evaluate(() => { Reflect.set(window, '__soakGameplay', true); });
      let targetProbe = false;
      /** @type {import('../../tools/perf/soak.ts').InputObservation|null} */
      let pending = null;
      /** @type {import('playwright').ElementHandle<Element>|null} */
      let targetHandle = null;
      try {
        const root = phone.locator('.ka-layout-engine:not(.ka-layout-ghost)');
        const buttons = root.locator('[data-part] button:not([aria-disabled="true"]):not(:disabled)').filter({ visible: true });
        const decline = phone.locator('.ka-motion-parts').getByRole('button', { name: 'Not now', exact: true }).filter({ visible: true }).first();
        const deadline = performance.now() + 100;
        // Recheck on every probe: a new game or controller remount can prompt again.
        while (performance.now() < deadline) {
          if (await decline.isVisible()) {
            const gameplayStep = step;
            step = `${step.split(':')[0] ?? 'gameplay'}: motion prompt phone ${String(i + 1)}`;
            pressLog.push({ elapsedMs: performance.now() - started, step, phoneIndex: i + 1, control: 'Not now' });
            try {
              await decline.click({ timeout: Math.max(1, deadline - performance.now()) });
            } finally { step = gameplayStep; }
            // Dismissal is setup only; arm and record gameplay after controls render.
            continue;
          }
          if (await root.locator('.ka-stick').count() || await buttons.count()) break;
          await phone.waitForTimeout(Math.min(50, Math.max(1, deadline - performance.now())));
        }
        // Select and retain the actual node in one page task. No count/nth race.
        const selection = await phone.evaluateHandle(draw => {
          const root = document.querySelector('.ka-layout-engine:not(.ka-layout-ghost)');
          /** @type {unknown} */ const raw = Reflect.get(window, '__soakTargetRejection');
          const guard = /** @type {typeof gameplayTargetRejection} */ (raw);
          /** @type {unknown} */ const rawState = Reflect.get(window, '__kakiSoakPhone');
          const state = /** @type {{phase?:string,layout?:{controls:{id:string,kind:string,cells?:{state?:string}[]}[]}}|undefined} */ (rawState);
          const nodes = [...(root?.querySelectorAll('[data-part] button, .ka-stick') ?? [])].filter(node => {
            const rect = node.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && getComputedStyle(node).visibility !== 'hidden' &&
              !node.matches(':disabled, [aria-disabled="true"]') &&
              guard(state, node.closest('[data-part]')?.getAttribute('data-part') ?? '', node.getAttribute('data-control') ?? '') === null;
          });
          return nodes[Math.floor(draw * nodes.length)] ?? null;
        }, random());
        const handle = selection.asElement();
        if (!handle) { await selection.dispose(); return false; }
        const target = handle; targetHandle = handle;
        const moving = await target.evaluate(node => node.matches('.ka-stick'));
        enabledPhones.add(i);
        targetProbe = true;
        const detail = await bounded('describe gameplay target', () => target.evaluate(node => ({ control: node.closest('[data-part]')?.getAttribute('data-part') ?? '', kind: node.closest('[data-kind]')?.getAttribute('data-kind'), id: node.getAttribute('data-control') ?? '', question: [...document.querySelectorAll('.ka-layout-engine:not(.ka-layout-ghost) [data-part="answer"] button')].map(button => button.textContent).join('|') })));
        targetProbe = false;
        // Game buttons send continuous frames; options and grid send discrete actions.
        const face = detail.kind === 'button' ? Object.entries(FACE_SHAPE).find(([, shape]) => shape === detail.id)?.[0] : undefined;
        const buttonMask = face ? 1 << PAD_BUTTON_BIT[/** @type {keyof typeof FACE_SHAPE} */ (face)] : 0;
        const arm = { buttonMask, player: `seat-${String(i + 1)}`, control: detail.control, value: detail.kind === 'grid' ? Number(detail.id.split(':').at(-1)) : detail.id.slice(detail.control.length + 1), continuous: moving || detail.kind === 'button' || detail.kind === 'dpad', pressedMs: null, appliedMs: null, releasedMs: null, clearedMs: null };
        const offset = await calibrate(phone, `phone-${String(i + 1)}`);
        await bounded('arm host input', () => h.host.evaluate(arm => { const state = window.__soak; state.arm = arm; }, arm));
        // Trusted input timestamps are copied back without putting timing in the protocol.
        await bounded('reset phone timestamps', () => phone.evaluate(() => { Reflect.set(window, '__soakTimes', { down: null, up: null }); window.__soakPressState = null; }));
        // Arm before pointerdown; host times are epoch timestamps on the same machine.
        await bounded('mark host press', () => h.host.evaluate(() => { const s = window.__soak; if (s.arm) s.arm.pressedMs = performance.timeOrigin + performance.now(); }));
        targetProbe = true;
        // One browser task reads geometry, eligibility and question identity together.
        const probe = await bounded('probe gameplay target at press', () => target.evaluate((node, question) => {
          const root = document.querySelector('.ka-layout-engine:not(.ka-layout-ghost)');
          const answer = root?.querySelector('[data-part="answer"]');
          const options = answer ? [...answer.querySelectorAll('button')] : [];
          const locked = options.length > 0 && options.every(option => option.matches(':disabled, [aria-disabled="true"]'));
          const moved = options.length > 0 && options.map(option => option.textContent).join('|') !== question;
          /** @type {unknown} */ const storedState = Reflect.get(window, '__kakiSoakPhone');
          const state = /** @type {{phase?:string,layout?:{controls:{id:string,kind:string,options?:{state?:string}[]}[]},privateView?:{blocks:{kind:string,text?:string,tone?:string}[]}}|undefined} */ (storedState);
          const titles = state?.privateView?.blocks.filter(block => block.kind === 'text' && block.tone === 'title').map(block => block.text) ?? [];
          const closed = titles.some(title => ['Locked in', 'Locked out', 'Right', 'Wrong', 'No answer', 'Skipped', 'Final round · Double points', 'You join at the next question'].includes(title ?? '')) || state?.layout?.controls.some(control => control.id === 'answer') === false;
          /** @type {unknown} */ const raw_guard = Reflect.get(window, '__soakTargetRejection');
          const guard = /** @type {(state: {phase?:string,layout?:{controls:{id:string,kind:string,cells?:{state?:string}[]}[]}}|undefined, control:string, target:string) => string|null} */ (raw_guard);
          const rejection = guard(state, node.closest('[data-part]')?.getAttribute('data-part') ?? '', node.getAttribute('data-control') ?? '');
          const rect = node.getBoundingClientRect();
          const visible = node.isConnected && rect.width > 0 && rect.height > 0 && getComputedStyle(node).visibility !== 'hidden';
          const inactive = !!node.closest('[inert], [aria-hidden="true"], .ka-layout-ghost');
          const disabled = node.matches(':disabled, [aria-disabled="true"]');
          return { box: visible ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null,
            rejection, locked: locked || moved || (options.length === 0 && closed), inactive, disabled, phase: state?.phase ?? document.querySelector('[data-soak-phase]')?.getAttribute('data-soak-phase') ?? null };
        }, detail.question));
        const box = probe.box;
        targetProbe = false;
        const playing = probe.phase === 'playing';
        if (!box && playing && !(currentGame === 'rabakz' && detail.control === 'answer' && (probe.locked || probe.disabled || probe.phase !== 'playing'))) {
          return true;
        }
        const rejection = probe.rejection ?? (!box || !playing ? 'target gone at press' : probe.inactive ? 'controller inactive at press time' : probe.disabled ? 'control disabled at press time' : null);
        if (rejection) {
          inputsRejectedByRule.push({ phone: i + 1, step, control: detail.control, reason: rejection });
          return true;
        }
        if (!box) throw Error('Missing bounds after press probe');
        pressLog.push({ elapsedMs: performance.now() - started, step, phoneIndex: i + 1, control: `gameplay: ${detail.control}` });
        // Persist the attempt before sending: failures and missing observations must survive.
        const observation = /** @type {import('../../tools/perf/soak.ts').InputObservation} */ ({ interrupted: true, uncertaintyMs: Math.max(2, clocks[`phone-${String(i + 1)}`]?.uncertaintyMs ?? NaN), hostPressedMs: /** @type {number|null} */ (null), hostReleasedMs: /** @type {number|null} */ (null), pressedMs: NaN, appliedMs: /** @type {number|null} */ (null), releasedMs: NaN, clearedMs: /** @type {number|null} */ (null) });
        await phone.evaluate(() => { Reflect.set(window, '__soakPressReceipts', []); });
        await h.host.evaluate(() => { Reflect.set(window, '__soakPressReceipts', []); });
        pending = observation;
        result.inputs[i]?.push(observation);
        const beforeLossSeq = await bounded('read sequence before loss', () => h.host.evaluate(seat => {
          const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLive'));
          return /** @type {import('../../tools/perf/live-soak.ts').LiveBrowserState} */ (raw).frames[`seat-${String(seat)}`]?.seq ?? null;
        }, i + 1));
        await target.evaluate(node => { Reflect.set(window, '__soakExpectedTarget', node); Reflect.set(window, '__soakDispatch', null); });
        const thumb = await h.thumbs(phone);
        try {
          await thumb.down({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
          if (moving) await thumb.move([{ x: box.x + box.width / 2 + (random() < 0.5 ? -34 : 34), y: box.y + box.height / 2 + (random() < 0.5 ? -21 : 21) }], { steps: 1, everyMs: 0 });
          await phone.waitForTimeout(89);
        } finally { try { await thumb.up(); } finally { await thumb.dispose(); } }
        const dispatch = /** @type {{reason:string|null,revision:number|null}|null} */ (await phone.evaluate(() => /** @type {unknown} */ (Reflect.get(window, '__soakDispatch'))));
        if (dispatch?.reason) {
          // Only an explicitly cancelled pre-handler dispatch is removed. Missing dispatch
          // evidence and valid controls without receipts still fail the normal assessment.
          result.inputs[i]?.splice(result.inputs[i].indexOf(observation), 1);
          pending = null;
          inputsSkippedAtPhaseEnd.push({ phone: i + 1, step, control: detail.control, target: detail.id,
            revision: dispatch.revision, reason: dispatch.reason });
          return true;
        }
        await bounded('mark host release', () => h.host.evaluate(() => { const s = window.__soak; if (s.arm) s.arm.releasedMs = performance.timeOrigin + performance.now(); }));
        // Bound observation separately from the 250 ms stuck-input budget.
        await h.host.waitForFunction(() => {
          const arm = window.__soak.arm;
          return !!arm && (arm.refusal !== undefined || arm.endedMs !== undefined || (arm.appliedMs !== null && arm.clearedMs !== null));
        }, undefined, { timeout: 1000 }).then(() => false).catch((/** @type {unknown} */ error) => {
          if (!(error instanceof Error) || error.name !== 'TimeoutError') throw error;
          return true;
        });
        const pressState = await bounded('read press-time state', () => phone.evaluate(() => window.__soakPressState));
        Object.assign(observation, { pressLayout: await phone.evaluate(() => /** @type {unknown} */ (Reflect.get(window, '__soakPressLayout'))), game: currentGame, control: detail.control, target: detail.id, pressState });
        const times = await bounded('read phone timestamps', () => phone.evaluate(() => window.__soakTimes));
        const observed = await bounded('read host acknowledgement', () => h.host.evaluate(() => window.__soak.arm));
        if (!observed?.refusal && observed !== null && observed.appliedMs !== null && arm.continuous && currentGame === 'tabao-rush' && i < 3 && (observed.endedMs === undefined || times.up !== null && times.up + offset < observed.endedMs)) {
          const latencyMs = observed.clearedMs === null ? null : observed.clearedMs - (times.up === null ? Infinity : times.up + offset);
          const afterSeq = await bounded('read sequence after loss', () => h.host.evaluate(seat => {
            const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLive'));
            return /** @type {import('../../tools/perf/live-soak.ts').LiveBrowserState} */ (raw).frames[`seat-${String(seat)}`]?.seq ?? null;
          }, i + 1));
          const delta = beforeLossSeq === null || afterSeq === null ? 0 : (afterSeq - beforeLossSeq) & 65535;
          liveChecks.releases.push({ seat: i + 1, latencyMs, limitMs: 8 * 1000 / 60, hostSequenceAdvanced: delta > 0 && delta < 32768 });
        }
        Object.assign(observation, { interrupted: false, ...phoneInputTimes(times, offset), hostPressedMs: observed?.pressedMs ?? null, hostReleasedMs: observed?.releasedMs ?? null, hostReleaseEvidenceMs: observed?.hostReleaseEvidenceMs, hostReleaseReceiptMs: observed?.hostReleaseReceiptMs, endedMs: observed?.endedMs, ...(observed?.refusal ? { refusal: observed.refusal } : {}), appliedMs: observed?.appliedMs ?? null, clearedMs: observed?.clearedMs ?? null });
        if (releaseSkippedAtPhaseEnd(observation, observed?.endedMs)) {
          // Preserve the actual timings in skip evidence; never manufacture a clear receipt.
          result.inputs[i]?.splice(result.inputs[i].indexOf(observation), 1);
          pending = null;
          inputsSkippedAtPhaseEnd.push({ phone: i + 1, step, control: detail.control, target: detail.id,
            revision: dispatch?.revision ?? null, reason: 'round completed before release',
            ...observation, endedMs: observed?.endedMs });
          return true;
        }
        if (observation.appliedMs === null) await phone.waitForFunction(control => {
          const raw = /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts'));
          const records = /** @type {import('../../tools/perf/soak.ts').PressReceipt[]} */ (raw);
          return records.some(r => r.stage === 'phone-receipt' && r.controlId === control && r.at >= (window.__soakTimes.down ?? Infinity));
        }, detail.control, { timeout: 1000 }).catch((/** @type {unknown} */ error) => {
          if (!(error instanceof Error) || error.name !== 'TimeoutError') throw error;
        });
        const rawPhoneTrace = await phone.evaluate(() => /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts')));
        const phoneTrace = /** @type {import('../../tools/perf/soak.ts').PressReceipt[]} */ (rawPhoneTrace);
        const rawHostTrace = await h.host.evaluate(() => /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts')));
        const hostTrace = /** @type {import('../../tools/perf/soak.ts').PressReceipt[]} */ (rawHostTrace);
        const rawLayout = /** @type {unknown} */ (Reflect.get(observation, 'pressLayout'));
        const layout = /** @type {{revision?:number}|undefined} */ (rawLayout);
        Object.assign(observation, classifyPress(phoneTrace.map(r => ({ ...r, at: r.at + offset })), {
          control: detail.control, target: detail.id, value: arm.value, revision: layout?.revision ?? -1,
          seat: i + 1, start: observation.pressedMs - (observation.uncertaintyMs ?? 2),
          end: await phone.evaluate(() => performance.timeOrigin + performance.now()) + offset,
        }, observation.appliedMs !== null, observation.refusal));
        Object.assign(observation, { pressPath: correlatePress([
          ...phoneTrace.map(r => ({ ...r, at: r.at + offset })), ...hostTrace.map(r => ({ ...r, at: r.at + (clocks.host?.offsetMs ?? 0) })),
        ], { control: detail.control, target: detail.id, value: arm.value, revision: layout?.revision ?? -1,
          seat: i + 1, start: observation.pressedMs - (observation.uncertaintyMs ?? 2), end: Infinity }, observation.appliedMs !== null) });

      } catch (error) {
        if (!targetProbe) throw error;
        if (await inPlay()) return true;
        inputsSkippedAtPhaseEnd.push({ phone: i + 1, step });
      } finally {
        // Preserve any receipt already obtained even when later scenario work failed.
        if (pending?.interrupted) {
          const observed = await h.host.evaluate(() => window.__soak.arm).catch(() => null);
          if (observed) Object.assign(pending, { appliedMs: observed.appliedMs, clearedMs: observed.clearedMs,
            ...(observed.refusal ? { refusal: observed.refusal } : {}) });
          const phoneTrace = await phone.evaluate(() => /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts'))).catch(() => null);
          const hostTrace = await h.host.evaluate(() => /** @type {unknown} */ (Reflect.get(window, '__soakPressReceipts'))).catch(() => null);
          Object.assign(pending, { interruptedPressReceipts: { phone: phoneTrace, host: hostTrace, phoneOffsetMs: clocks[`phone-${String(i + 1)}`]?.offsetMs ?? null, hostOffsetMs: clocks.host?.offsetMs ?? null } });
        }
        await phone.evaluate(() => { Reflect.set(window, '__soakGameplay', false); });
        await targetHandle?.dispose();
        await bounded('clear host arm', () => h.host.evaluate(() => { window.__soak.arm = null; }));
      }
    }
    const phoneReceipts = Array.from({ length: 8 }, () => /** @type {{game:string,history:import('../../tools/perf/soak.ts').SoakPhoneRevision[]}[]} */ ([]));
    Object.assign(result, { phoneReceipts });
    async function views() {
      liveChecks.agreement.push(...await bounded('sample agreement', () => sampleAgreement(h.host, h.phones)));
      const sends = await bounded('drain host sends', () => h.host.evaluate(() => window.__soak.sends.splice(0)));
      await Promise.all(h.phones.map(async (phone, i) => {
        const offset = await calibrate(phone, `phone-${String(i + 1)}`);
        const history = await bounded('read phone revision history', () => phone.evaluate(() => window.__soakHistory));
        const batches = phoneReceipts[i];
        const previous = batches?.at(-1);
        if (previous?.game === currentGame) previous.history = history;
        else batches?.push({ game: currentGame, history });
        const uncertainty = (clocks[`phone-${String(i + 1)}`]?.uncertaintyMs ?? 0) + (clocks.host?.uncertaintyMs ?? 0);
        for (const send of sends.filter(s => s.seat === i + 1)) {
          result.views[i]?.push({ game: currentGame, kind: send.kind, revision: send.revision, sentMs: send.sentMs,
            convergedMs: pairViewReceipt(history, send.kind, send.revision, send.sentMs, offset, uncertainty) });
        }
        for (const send of result.views[i] ?? []) if (send.game === currentGame && send.convergedMs === null && send.kind && send.revision !== undefined) {
          send.convergedMs = pairViewReceipt(history, send.kind, send.revision, send.sentMs, offset, uncertainty);
        }
        for (const send of result.views[i] ?? []) if (send.game === currentGame && send.convergedMs === null) {
          const left = history.find(entry => (entry.phase === 'results' || entry.phase === 'lobby') && entry.at + offset >= send.sentMs);
          if (left) send.leftViewMs = left.at + offset;
        }
        result.views[i] = settleViewSends(result.views[i] ?? []);
      }));
    }

    try {
      progress = setInterval(() => {
        result.elapsedMs = performance.now() - (began || started);
      }, 250);
      await heap();
      heapTimer = setInterval(() => {
        heapPending = heapPending.then(() => heap()).catch((/** @type {unknown} */ error) => { result.crashes.push(`Heap sampling: ${String(error)}`); });
      }, 30000);
      let gameIndex = 0, warmed = false, nextViews = 0, measuredCycles = 0;
      result.warmupComplete = false;
      const allGames = process.env.KAKI_SOAK_GAMES === 'all';
      const cycled = new Set();
      Object.assign(result, { cycleCompletedGames: [], consoleErrorAllowList: [] });
      const expired = () => minutes < 30 ? performance.now() - started >= minutes * 60000 : !!began && performance.now() - began >= minutes * 60000;
      const games = ['tabao-rush', 'peek-poker', 'rabakz'];
      while (continueSoak(allGames, measuredCycles, expired(), gameIndex)) {
        const game = games[gameIndex++ % games.length];
        if (!game) throw Error('Missing game');
        await start(game);
        step = `NFR-REL / PERF-030 / NET-005 / PLAT-032 ${game}: gameplay`;
        for (const [i, phone] of h.phones.entries()) await bounded('enable loss', () => phone.evaluate(active => {
          const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLoss'));
          const loss = /** @type {import('../../tools/perf/live-soak.ts').LossState} */ (raw); loss.active = active;
        }, game === 'tabao-rush' && i < 3));
        enabledPhones.clear();
        const gameStart = performance.now(), counts = result.inputs.map(samples => samples.length);
        let completed = false;
        while (performance.now() - gameStart < 900000) {
          completed = await bounded('read game completion', () => h.host.evaluate(game => window.__soak.completed.includes(game), game));
          if (completed) break;
          // Give seats with fewer observed inputs first access to each new question.
          // One host observation is armed at a time, so presses stay sequential.
          const seats = Array.from(h.phones.entries()).sort(([a], [b]) =>
            ((result.inputs[a]?.length ?? 0) - (counts[a] ?? 0)) -
            ((result.inputs[b]?.length ?? 0) - (counts[b] ?? 0)));
          for (const [i, phone] of seats) {
            if (!await inPlay()) break;
            await input(phone, i);
          }
          liveChecks.agreement.push(...await bounded('sample agreement', () => sampleAgreement(h.host, h.phones)));
          if (!await inPlay()) {
            await h.until(async () => await bounded('wait for completion after play', () => h.host.evaluate(game => window.__soak.completed.includes(game), game)), { label: 'game completion after final screen', timeoutMs: 10000 });
            completed = true; break;
          }
          if (performance.now() >= nextViews && !await bounded('check completion before views', () => h.host.evaluate(() => window.__soak.completed.length > 0))) { await views(); nextViews = performance.now() + 10000; }
          await h.host.waitForTimeout(100);
        }
        for (const phone of h.phones) await bounded('disable loss', () => phone.evaluate(() => { const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLoss')); /** @type {import('../../tools/perf/live-soak.ts').LossState} */ (raw).active = false; }));
        if (!completed) throw Error(`Game ${game} did not complete in 15 minutes`);
        if (enabledPhones.size !== 8) throw Error(`Game ${game}: no controller for whole play phase on phones ${h.phones.map((_, i) => enabledPhones.has(i) ? null : i + 1).filter(i => i !== null).join(', ')}`);
        if (result.inputs.some((samples, i) => samples.length === counts[i])) throw Error(`Game ${game} completed without inputs from every phone`);
        cycled.add(game); Object.assign(result, { cycleCompletedGames: [...cycled] });
        if (game === 'peek-poker' && !liveChecks.replay) await bounded('save completed replay', () => saveLiveReplay(h.host, h.evidence), 30000).then(replay => { liveChecks.replay = replay; }).catch((/** @type {unknown} */ e) => { diagnosticNotes.push(`PLAT-032: ${String(e)}`); });
        if (warmed) result.completedGames.push(game);
        step = `${game}: results`;
        if (!await h.host.getByRole('main', { name: 'Results', exact: true }).isVisible()) await keyPress('Enter');
        await h.host.getByRole('main', { name: 'Results', exact: true }).waitFor();
        await keyPress('Escape');
        await h.host.getByRole('main', { name: 'Game picker', exact: true }).waitFor();
        await bounded('clear completion', () => h.host.evaluate(() => { window.__soak.completed = []; }));
        await h.host.waitForTimeout(1000);
        await views();
        if (gameIndex % games.length === 0) {
          heapPending = heapPending.then(async () => {
            if (!warmed) {
              began = performance.now(); result.heap.splice(0);
              phoneHeaps.forEach(samples => samples.splice(0));
              result.inputs.forEach(samples => samples.splice(0)); result.views.forEach(samples => samples.splice(0));
              await bounded('clear warm-up sends', () => h.host.evaluate(() => { window.__soak.sends.splice(0); }));
              await heap(cycleHeapBoundary(gameIndex / games.length)); if (result.heap[0]) result.heap[0].elapsedMs = 0;
              result.warmupComplete = true;
            } else { measuredCycles++; await heap(cycleHeapBoundary(gameIndex / games.length)); if (measuredCycles === 1) await snapshotDiagnostic('first-measured-cycle'); if (!continueSoak(allGames, measuredCycles, expired(), gameIndex)) await snapshotDiagnostic('last-measured-cycle'); }
          });
          await heapPending;
          warmed = true;
        }
      }
    } catch (error) {
      await readTimeline().catch(() => undefined);
      result.crashes.push(`Scenario failed at ${step}: ${error instanceof Error ? error.message : String(error)}; timeline=${JSON.stringify(timeline)}; pressLog=${JSON.stringify(pressLog)}`);
      await h.shot('soak-failed-host', h.host, undefined, false).catch(() => undefined);
      for (const [i, phone] of h.phones.entries()) await h.shot(`soak-failed-phone-${String(i + 1)}`, phone, undefined, false).catch(() => undefined);
    }
    finally {
      if (!liveChecks.replay) await bounded('save replay', () => saveLiveReplay(h.host, h.evidence), 30000).then(replay => { liveChecks.replay = replay; }).catch((/** @type {unknown} */ error) => { diagnosticNotes.push(`PLAT-032: ${String(error)}`); });
      clearInterval(progress);
      clearInterval(heapTimer);
      await heapPending.catch((/** @type {unknown} */ error) => { result.crashes.push(`Pending heap: ${String(error)}`); });
      result.elapsedMs = performance.now() - (began || started);
      await readTimeline().catch(() => undefined);
      await bounded('stop host timeline', () => h.host.evaluate(() => {
        /** @type {unknown} */ const stop = Reflect.get(window, '__soakHostStop');
        (/** @type {(() => void)|undefined} */ (stop))?.();
      })).catch(() => undefined);
      await bounded('read transport status', () => h.host.evaluate(() => window.__soak.disconnected)).then(disconnected => { if (disconnected) result.crashes.push('Phone transport disconnected'); }).catch((/** @type {unknown} */ error) => { result.crashes.push(`Final transport check: ${String(error)}`); });
      result.elapsedMs = performance.now() - (began || started);
      await views().catch((/** @type {unknown} */ error) => { result.crashes.push(`Final views: ${String(error)}`); });
      await heap().catch((/** @type {unknown} */ error) => { result.crashes.push(`Final heap: ${String(error)}`); });
      for (const page of [h.host, ...h.phones]) await bounded('read unhandled rejections', () => page.evaluate(() => { const raw = /** @type {unknown} */ (Reflect.get(window, '__soakUnhandled')); return /** @type {string[]|undefined} */ (raw) ?? []; })).then(rows => result.crashes.push(...rows)).catch((/** @type {unknown} */ e) => { result.crashes.push(`Unhandled capture: ${String(e)}`); });
      for (const phone of h.phones.slice(0, 3)) await bounded('read loss counters', () => phone.evaluate(() => { const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLoss')); const loss = /** @type {import('../../tools/perf/live-soak.ts').LossState|undefined} */ (raw); return loss ? [loss] : []; })).then(rows => liveChecks.loss.push(...rows)).catch((/** @type {unknown} */ e) => { result.crashes.push(`Loss capture: ${String(e)}`); });
      watching = false;
      stopLifecycle.forEach(stop => { stop(); });
      h.browser.off('disconnected', disconnected); await bounded('detach heap session', () => cdp.detach()).catch((/** @type {unknown} */ error) => { diagnosticNotes.push(`CDP detach: ${String(error)}`); });
    }
  },
};
export default scenario;
