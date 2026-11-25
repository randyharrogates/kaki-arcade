import * as roomRetry from './room-retry';
import { stripTypeScriptTypes } from 'node:module';
import { readdir } from 'node:fs/promises';
import { devices } from 'playwright';
import { EventEmitter } from 'node:events';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { it, expect, vi } from 'vitest';
import type { Browser, Page } from 'playwright';
import { Harness } from './harness.js';

it('collects errors per page, scopes expectations, and persists failing steps without claiming review (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'kaki-uat-unit-'));
  class FakePage extends EventEmitter { url() { return 'http://localhost'; } evaluate() { return Promise.resolve(); } isClosed() { return false; } screenshot({ path }: { path: string }) { return writeFile(path, 'screenshot'); } setDefaultTimeout() { /* No browser in this test. */ } setDefaultNavigationTimeout() { /* No browser in this test. */ } }
  const host = new FakePage(); const phone = new FakePage();
  const pages = [host, phone];
  const fakeBrowser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(pages.shift()) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const harness = new Harness(fakeBrowser, 'http://localhost', folder, 'F-07', 1, network);
    await harness.init(); await harness.newPhone();
    const missing = 'Failed to load resource: the server responded with a status of 404 (Not Found)';
    for (const [url, text, expected] of [
      ['http://localhost/favicon.ico', missing, true],
      ['http://localhost/asset.png', missing, false],
      ['http://localhost:9001/favicon.ico', missing, false],
      ['http://localhost/favicon.ico', 'Failed to load resource: net::ERR_CONNECTION_REFUSED', false],
    ] as const) {
      host.emit('console', { type: () => 'error', text: () => text, location: () => ({ url }) });
      expect(harness.errors.at(-1)?.expected).toBe(expected);
    }
    harness.errors.splice(0);
    harness.maxBytes = 1; await expect(harness.assertSize()).rejects.toThrow('exceeds --max-mb');
    harness.maxBytes = 12 * 1024 * 1024;
    await harness.step('outage', async () => {
      await Promise.resolve();
      harness.expectError('deliberate outage', 'host', 'http://localhost:9001/rooms');
      host.emit('console', { type: () => 'error', text: () => 'deliberate outage', location: () => ({ url: 'http://localhost:9001/rooms' }) });
    });
    harness.maxBytes = 12 * 1024 * 1024;
    expect(() => { harness.assertNoUnexpectedErrors(); }).not.toThrow();
    host.emit('console', { type: () => 'log', text: () => 'ignored log', location: () => ({ url: '' }) });
    phone.emit('console', { type: () => 'error', text: () => 'deliberate outage', location: () => ({ url: '' }) });
    phone.emit('pageerror', new Error('render broke'));
    expect(harness.errors.map(e => [e.page, e.kind, e.expected])).toEqual([['host', 'console', true], ['phone1', 'console', false], ['phone1', 'pageerror', false]]);
    expect(() => { harness.assertNoUnexpectedErrors(); }).toThrow('render broke');
    await expect(harness.step('bad action', () => Promise.reject(new Error('failed action')))).rejects.toThrow('failed action');
    const run = JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as { steps: { name: string; status: string; ms: number }[]; files: { file: string; bytes: number }[]; totalBytes: number };
    const actual = await Promise.all(run.files.map(async file => { const bytes = (await stat(join(folder, file.file))).size; expect(file.bytes).toBe(bytes); return bytes; }));
    expect(run.totalBytes).toBe(actual.reduce((a, b) => a + b, 0));
    expect(run.steps[1]).toMatchObject({ name: 'bad action', status: 'failed' });
    expect(run.steps[1]?.ms).toBeGreaterThanOrEqual(0);
    const report = await readFile(join(folder, 'REPORT.md'), 'utf8');
    expect(report).toContain('Visual review and acceptance decisions are pending');
    expect(report).not.toMatch(/\n{3}/);
    expect(run).not.toHaveProperty('coverage');
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('uses separate browser contexts and landscape touch emulation for each phone (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'kaki-uat-context-'));
  const contexts: unknown[] = [];
  const fakeBrowser = { newContext: (options: unknown) => { contexts.push(options); return Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve({ evaluate: () => Promise.resolve(), setDefaultTimeout() { /* No browser in this test. */ }, setDefaultNavigationTimeout() { /* No browser in this test. */ }, on() { /* No browser events in this test. */ }, emulateMedia: () => Promise.resolve(), isClosed: () => false } as unknown as Page) }); } } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const harness = new Harness(fakeBrowser, '', folder, 'F-07', 2, network); await harness.init();
    const first = await harness.newPhone(); const second = await harness.newPhone('portrait');
    expect(first).not.toBe(second); expect(contexts).toHaveLength(3);
    const legacy = { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', deviceScaleFactor: 3, reducedMotion: 'no-preference' };
    expect(contexts[1]).toEqual({ viewport: { width: 844, height: 390 }, ...legacy });
    expect(contexts[2]).toEqual({ viewport: { width: 390, height: 844 }, ...legacy });
    await harness.reducedMotion(true);
    await harness.newPhone();
    expect(contexts[3]).toEqual({ viewport: { width: 844, height: 390 }, ...legacy, reducedMotion: 'reduce' });
  } finally { await rm(folder, { recursive: true, force: true }); }
});


it('bounds a never-resolving step and evaluation, captures every page, and persists the step name (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'kaki-uat-timeout-'));
  const captured: string[] = [];
  const fakeBrowser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve({
    evaluate: () => new Promise(() => { /* Deliberately hung browser promise. */ }),
    isClosed: () => false,
    screenshot: async ({ path }: { path: string }) => { captured.push(path); await import('node:fs/promises').then(fs => fs.writeFile(path, 'screenshot')); },
    setDefaultTimeout() { /* Fake page. */ }, setDefaultNavigationTimeout() { /* Fake page. */ }, on() { /* Fake page. */ },
  }) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(fakeBrowser, '', folder, 'F-07', 1, network);
    await h.init(); await h.newPhone(); h.evaluateTimeoutMs = 10;
    await expect(h.host.evaluate(() => new Promise(() => { /* Never resolves. */ }))).rejects.toThrow('page.evaluate (setup) timed out');
    await expect(h.step('stuck seat', () => new Promise(() => { /* Never resolves. */ }), 10)).rejects.toThrow('Step "stuck seat" timed out');
    expect(captured).toHaveLength(2);
    const run = JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as { steps: unknown[]; screenshots: string[] };
    expect(run.steps[0]).toMatchObject({ name: 'stuck seat', status: 'failed' });
    expect(run.screenshots).toHaveLength(2);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('expires step expectations and requires the page and location; records crashes and failed requests (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-errors-'));
  class FakePage extends EventEmitter {
    evaluate() { return Promise.resolve(); } isClosed() { return true; } url() { return 'http://localhost:8000/host'; }
    setDefaultTimeout() { /* Fake page. */ } setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const host = new FakePage(); const phone = new FakePage(); const pages = [host, phone];
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(pages.shift()) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  const consoleError = (url: string) => ({ type: () => 'error', text: () => 'offline', location: () => ({ url }) });
  const failed = (url: string) => ({ url: () => url, failure: () => ({ errorText: 'offline' }) });
  try {
    const h = new Harness(browser, 'http://localhost:8000', folder, 'F-07', 1, network); h.signalOrigin = 'http://localhost:8001';
    await h.init(); await h.newPhone();
    await h.step('expected outage', async () => {
      h.expectSignalError('offline');
      host.emit('console', consoleError('http://localhost:8001/rooms'));
      host.emit('requestfailed', failed('http://localhost:8001/rooms'));
      await Promise.resolve();
    });
    await expect(h.step('later fault', async () => {
      h.expectSignalError('offline');
      phone.emit('requestfailed', failed('http://localhost:8001/rooms'));
      host.emit('requestfailed', failed('http://localhost:8000/asset'));
      host.emit('console', consoleError('http://localhost:8000/404'));
      await Promise.resolve();
    })).rejects.toThrow('Unexpected browser errors');
    host.emit('console', consoleError('http://localhost:8001/rooms'));
    host.emit('crash');
    expect(h.errors.map(e => e.expected)).toEqual([true, true, false, false, false, false, false]);
    expect(h.errors.at(-1)?.kind).toBe('crash');
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('checks each capture against the cap and retains strip frames only on request (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-captures-'));
  const sources: string[] = [];
  const captionTimes: number[][] = [];
  const image = Buffer.from([255, 216, 255, 217]);
  const page = {
    evaluate: (_action: unknown, data?: { sources: string[]; times: number[] }) => { if (!data || typeof data === 'string') return Promise.resolve(false); sources.push(...data.sources); captionTimes.push([...data.times]); return Promise.resolve(image.toString('base64')); },
    viewportSize: () => ({ width: 390, height: 844 }),
    screenshot: ({ path }: { path: string }) => writeFile(path, image),
    setDefaultTimeout() { /* Fake page. */ }, setDefaultNavigationTimeout() { /* Fake page. */ }, on() { /* Fake page. */ },
  };
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(page), close: () => Promise.resolve() }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, '', folder, 'F-07', 1, network); await h.init();
    const timestamps: number[] = [];
    const sheet = await h.frameStrip('compact', h.host, { frames: 2, everyMs: 0, timestamps });
    expect(timestamps).toHaveLength(2);
    expect(timestamps).toEqual(captionTimes[0]);
    expect(timestamps.every(time => Number.isInteger(time) && time >= 0)).toBe(true);
    expect(sheet.endsWith('.jpg')).toBe(true); expect(h.screenshots).toEqual([sheet]);
    expect(sources.every(source => source.startsWith('data:image/jpeg;base64,'))).toBe(true);
    const fs = await import('node:fs/promises');
    expect((await fs.readdir(folder)).filter(file => file.includes('frame'))).toEqual([]);
    h.keepFrames = true; await h.frameStrip('retained', h.host, { frames: 2, everyMs: 0 });
    expect((await fs.readdir(folder)).filter(file => file.includes('frame'))).toHaveLength(2);
    h.keepFrames = false; h.maxBytes = 1;
    await expect(h.frameStrip('oversize-strip', h.host, { frames: 2, everyMs: 0 })).rejects.toThrow('exceeds --max-mb');
    expect((await fs.readdir(folder)).filter(file => file.includes('oversize-strip'))).toEqual([]);
    await expect(h.shot('oversize')).rejects.toThrow('exceeds --max-mb');
    await expect(h.assertSize('failed', new Error('capture failed'))).rejects.toThrow('exceeds --max-mb');
    expect(JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as unknown).toMatchObject({ status: 'failed', error: expect.stringContaining('capture failed') as unknown });
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('matches a pairing address named in console text but rejects an APP address (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-named-origin-'));
  class FakePage extends EventEmitter {
    evaluate() { return Promise.resolve(); } isClosed() { return true; }
    setDefaultTimeout() { /* Fake page. */ } setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const host = new FakePage();
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(host) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, 'http://localhost:8000', folder, 'F-07', 1, network);
    h.signalOrigin = 'http://localhost:8001'; await h.init();
    const emit = (address: string) => host.emit('console', { type: () => 'error', text: () => `WebSocket connection to '${address}' failed: Error in connection establishment: net::ERR_CONNECTION_REFUSED`, location: () => ({ url: 'http://localhost:8000/src/browser.ts' }) });
    await h.step('pairing named in message', async () => {
      h.expectSignalError(/^WebSocket connection to .* failed: Error in connection establishment: net::ERR_CONNECTION_REFUSED$/);
      emit('ws://localhost:8001/rooms/TEST/host'); await Promise.resolve();
    });
    await expect(h.step('APP named in message', async () => {
      h.expectSignalError(/^WebSocket connection to .* failed: Error in connection establishment: net::ERR_CONNECTION_REFUSED$/);
      emit('ws://localhost:8000/rooms/TEST/host'); await Promise.resolve();
    })).rejects.toThrow('Unexpected browser errors');
    expect(h.errors.map(e => e.expected)).toEqual([true, false]);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('records unsettled shots, fails their step, and permits explicit opt-in (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-unsettled-'));
  const page = {
    evaluate: () => Promise.resolve(true), viewportSize: () => ({ width: 100, height: 100 }), isClosed: () => true,
    screenshot: ({ path }: { path: string }) => writeFile(path, 'image'),
    on() { /* Fake page. */ }, setDefaultTimeout() { /* Fake page. */ }, setDefaultNavigationTimeout() { /* Fake page. */ },
  };
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(page) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, '', folder, 'F-07', 1, network); await h.init();
    vi.spyOn(h, 'settleAnimations').mockResolvedValue(true);
    await expect(h.step('unsettled still', async () => { await h.shot('moving'); })).rejects.toThrow('unsettled after 3000 ms');
    expect(await h.shot('allowed', h.host, undefined, true, true)).toMatchObject({ unsettled: true });
    const run = JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as { shotStates: { unsettled: boolean }[] };
    expect(run.shotStates).toHaveLength(2); expect(run.shotStates.every(s => s.unsettled)).toBe(true);
    expect(await readFile(join(folder, 'REPORT.md'), 'utf8')).toContain('UNSETTLED');
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it.each(['chromium', 'webkit'] as const)('uses explicit %s phone descriptors and records both versions (REL-004)', async engine => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-webkit-'));
  const contexts: unknown[] = [];
  const page = { evaluate: () => Promise.resolve(), setDefaultTimeout() { /* Fake page. */ }, setDefaultNavigationTimeout() { /* Fake page. */ }, on() { /* Fake page. */ } };
  const host = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(page) }) } as unknown as Browser;
  const phone = { newContext: (options: unknown) => { contexts.push(options); return Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(page) }); } } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(host, '', folder, 'X-05', 2, network, { browser: phone, engine });
    h.engines = { host: { engine: 'chrome', version: '123' }, phone: { engine: 'webkit', version: '456' } };
    h.coverage = 'REL-004 remains in progress.';
    await h.init(); await h.newPhone(); await h.newPhone();
    expect(contexts).toHaveLength(2);
    expect(contexts[0]).toEqual({ ...devices[engine === 'webkit' ? 'iPhone 13' : 'Pixel 7'], viewport: { width: 844, height: 390 }, reducedMotion: 'no-preference' });
    await h.save();
    expect(JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as unknown).toMatchObject({ engines: h.engines });
    const report = await readFile(join(folder, 'REPORT.md'), 'utf8');
    expect(report).toContain('Host browser: chrome 123');
    expect(report).toContain('Phone browser: webkit 456');
    expect(report).toContain(h.coverage);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('loads all UAT TypeScript sources with Node strip-only syntax (REL-004)', async () => {
  const folder = join(process.cwd(), 'tools/uat');
  for (const file of await readdir(folder)) {
    if (!file.endsWith('.ts')) continue;
    const source = await readFile(join(folder, file), 'utf8');
    expect(() => stripTypeScriptTypes(source, { mode: 'strip', sourceUrl: file }), file).not.toThrow();
  }
});


it.each([
  // No engine cancellation is excused (X-05 review 2): the app aborts its own fetches on timeout, and a
  // cancelled request is fixed at its cause in the slice.
  'cancelled', 'net::ERR_ABORTED', 'NS_BINDING_ABORTED', 'net::ERR_CONNECTION_REFUSED',
] as const)('a same-origin request failure %s stays unexpected and is kept in run.json (REL-004, REL-006)', async errorText => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-request-failure-'));
  class FakePage extends EventEmitter {
    evaluate() { return Promise.resolve(); }
    setDefaultTimeout() { /* Fake page. */ }
    setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const host = new FakePage();
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(host) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, 'http://localhost:8000', folder, 'X-05', 1, network);
    await h.init();
    const url = 'http://localhost:8000/src/local-player.ts';
    host.emit('requestfailed', { url: () => url, failure: () => ({ errorText }) });
    expect(() => { h.assertNoUnexpectedErrors(); }).toThrow('Unexpected browser errors');
    await h.save();
    const run = JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as { errors: unknown[] };
    expect(run.errors).toEqual([{
      page: 'host', kind: 'requestfailed', text: errorText, url, expected: false,
    }]);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('records host console and all pairing requests on room creation failure (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'kaki-room-failure-'));
  vi.useFakeTimers();
  const waitFor = vi.fn(() => new Promise((_, reject) => { setTimeout(() => { reject(new Error('room code timeout')); }, 45000); }));
  const socket = Object.assign(new EventEmitter(), { url: () => 'ws://localhost:4921/rooms/host' });
  class Host extends EventEmitter {
    evaluate() { return Promise.resolve(); }
    setDefaultTimeout() { /* Fake page. */ }
    setDefaultNavigationTimeout() { /* Fake page. */ }
    getByLabel() { return { waitFor }; }
    goto() {
      this.emit('websocket', socket);
      socket.emit('socketerror', 'socket frame failed'); socket.emit('close');
      this.emit('console', { type: () => 'log', text: () => 'Creating your room', location: () => ({ url: 'http://localhost/host' }) });
      for (const status of [201, null]) {
        const request = { url: () => 'http://localhost:4921/rooms', timing: () => ({ startTime: 123, responseEnd: status ? 40 : -1 }), failure: () => status ? null : { errorText: 'connection reset' } };
        this.emit('request', request);
        if (status) this.emit('response', { request: () => request, status: () => status });
      }
      return new Promise<void>(resolve => { setTimeout(resolve, 29000); });
    }
  }
  const host = new Host();
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(host) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, 'http://localhost', folder, 'F-11', 1, network);
    h.signalOrigin = 'http://localhost:4921'; await h.init();
    vi.spyOn(h, 'failureShots').mockResolvedValue();
    const failed = expect(h.createRoom()).rejects.toThrow('room code timeout');
    await vi.advanceTimersByTimeAsync(74000);
    await failed;
    expect(waitFor).toHaveBeenCalledWith({ timeout: 45000 });
    const run = JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as { roomFailures: unknown[] };
    expect(run.roomFailures).toEqual([{ websockets: [
      { url: socket.url(), event: 'open', ms: expect.any(Number) as unknown },
      { url: socket.url(), event: 'frameerror', ms: expect.any(Number) as unknown, error: 'socket frame failed' },
      { url: socket.url(), event: 'close', ms: expect.any(Number) as unknown },
    ], console: [{ type: 'log', text: 'Creating your room', url: 'http://localhost/host' }], requests: [
      { url: 'http://localhost:4921/rooms', status: 201, timing: { startTime: 123, responseEnd: 40 }, failure: null },
      { url: 'http://localhost:4921/rooms', status: null, timing: { startTime: 123, responseEnd: -1 }, failure: 'connection reset' },
    ] }]);
    const report = await readFile(join(folder, 'REPORT.md'), 'utf8');
    expect(report).toContain('Creating your room'); expect(report).toContain('connection reset'); expect(report).toContain('responseEnd');
    expect(host.listenerCount('request')).toBe(0); expect(host.listenerCount('response')).toBe(0);
    expect(host.listenerCount('websocket')).toBe(0); expect(socket.listenerCount('close')).toBe(0);
    expect(report).toContain('socket frame failed');
  } finally { vi.useRealTimers(); await rm(folder, { recursive: true, force: true }); }
});

async function nestedFixture() {
  class Host extends EventEmitter {
    evaluate() { return Promise.resolve(); } isClosed() { return true; } url() { return 'http://localhost/host'; }
    setDefaultTimeout() { /* Fake page. */ } setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const host = new Host();
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(host) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  const h = new Harness(browser, 'http://localhost', tmpdir(), 'F-11', 1, network);
  await h.init(); vi.spyOn(h, 'assertSize').mockResolvedValue();
  return { h, host };
}
it('restores outer notes after nested steps (NFR-TEST)', async () => {
  const { h } = await nestedFixture();
  await h.step('outer', async () => {
    h.note('before', 1);
    await h.step('inner', () => { h.note('inner', 2); return Promise.resolve(); });
    h.note('after', 3);
    expect(h.activeStep).toBe('outer');
  });
  expect(h.steps.map(step => step.notes)).toEqual([{ inner: 2 }, { before: 1, after: 3 }]);
});
it('restores outer expectations and accepts expectError after nested steps (NFR-TEST)', async () => {
  const { h, host } = await nestedFixture();
  const emit = (text: string) => host.emit('console', { type: () => 'error', text: () => text, location: () => ({ url: '' }) });
  await h.step('outer', async () => {
    h.expectError('before', 'host');
    await h.step('inner', () => Promise.resolve());
    h.expectError('after', 'host'); emit('before'); emit('after');
  });
  expect(h.errors.map(error => error.expected)).toEqual([true, true]);
});
it('rejects the outer step immediately on a crash after a nested step (NFR-TEST)', async () => {
  const { h, host } = await nestedFixture();
  await expect(h.step('outer', async () => {
    await h.step('inner', () => Promise.resolve());
    host.emit('crash');
    await new Promise(() => { /* Outer action hangs after crash. */ });
  }, 100)).rejects.toThrow('host crashed');
  expect(h.steps.at(-1)).toMatchObject({ name: 'outer', status: 'failed' });
});

it('inherits outer expected errors inside nested steps (NFR-TEST)', async () => {
  const { h, host } = await nestedFixture();
  await h.step('outer', async () => {
    h.expectError('expected inside inner', 'host');
    await expect(h.step('inner', () => {
      host.emit('console', { type: () => 'error', text: () => 'expected inside inner', location: () => ({ url: '' }) });
      return Promise.resolve();
    })).resolves.toBeUndefined();
  });
  expect(h.errors.map(error => error.expected)).toEqual([true]);
});
it('keeps inner expected-error registrations inside the nested step (NFR-TEST)', async () => {
  const { h, host } = await nestedFixture();
  await expect(h.step('outer', async () => {
    await h.step('inner', () => { h.expectError('inner only', 'host'); return Promise.resolve(); });
    host.emit('console', { type: () => 'error', text: () => 'inner only', location: () => ({ url: '' }) });
  })).rejects.toThrow();
  expect(h.errors.map(error => error.expected)).toEqual([false]);
});
it('takes failure shots once in the outermost failing step (NFR-TEST)', async () => {
  const { h } = await nestedFixture();
  const shots = vi.spyOn(h, 'failureShots').mockImplementation(() => {
    expect(h.activeStep).toBe('outer');
    return Promise.resolve();
  });
  await expect(h.step('outer', () => h.step('middle', () => h.step('inner', () => {
    throw new Error('nested failure');
  })))).rejects.toThrow('nested failure');
  expect(shots).toHaveBeenCalledTimes(1);
  expect(h.steps.map(step => step.status)).toEqual(['failed', 'failed', 'failed']);
});


it.each([true, false])('DATA-005 room 429 retry policy: %s', async retryRateLimit => {
  const visits: string[] = [];
  let attempts = 0;
  class Host extends EventEmitter {
    evaluate() { return Promise.resolve(); }
    setDefaultTimeout() { /* Fake page. */ }
    setDefaultNavigationTimeout() { /* Fake page. */ }
    getByLabel() { return { waitFor: () => attempts === 1 ? new Promise<void>(() => undefined) : Promise.resolve(), getAttribute: () => Promise.resolve('Room code ABCD1234') }; }
    getByRole() { return { getAttribute: () => Promise.resolve('Join at http://localhost/play?code=ABCD1234. Room code ABCD1234') }; }
    goto(url: string) {
      visits.push(url);
      if (url.endsWith('/host') && ++attempts === 1) {
        const request = { url: () => 'http://localhost:4921/rooms', method: () => 'POST' };
        this.emit('response', { request: () => request, url: request.url, status: () => 429, headers: () => ({ 'retry-after': '60' }) });
        this.emit('console', { type: () => 'error', text: () => 'Failed to load resource: the server responded with a status of 429 ()', location: () => ({ url: request.url() }) });
      }
      if (url === 'about:blank') this.emit('requestfailed', { url: () => 'http://localhost:4921/rooms', failure: () => ({ errorText: 'net::ERR_ABORTED' }) });
      return Promise.resolve();
    }
  }
  const host = new Host();
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(host) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  const wait = vi.spyOn(roomRetry, 'waitForRoomRetry').mockImplementation(() => {
    expect(visits).toEqual(['http://localhost/host', 'about:blank']);
    return Promise.resolve();
  });
  try {
    const h = new Harness(browser, 'http://localhost', tmpdir(), 'F-11', 1, network);
    h.signalOrigin = 'http://localhost:4921'; await h.init();
    vi.spyOn(h, 'assertSize').mockResolvedValue();
    if (retryRateLimit) {
      expect(await h.createRoom()).toBe('ABCD1234');
      await expect(h.step('later step', () => Promise.resolve())).resolves.toBeUndefined();
      vi.spyOn(h, 'failureShots').mockResolvedValue();
      await expect(h.step('different 429 URL', () => {
        host.emit('console', { type: () => 'error', text: () => 'Failed to load resource: the server responded with a status of 429 ()', location: () => ({ url: 'http://localhost:4921/other' }) });
        return Promise.resolve();
      })).rejects.toThrow();
      expect(wait).toHaveBeenCalledExactlyOnceWith('60');
      expect(visits).toEqual(['http://localhost/host', 'about:blank', 'http://localhost/host']);
    } else {
      vi.spyOn(h, 'failureShots').mockResolvedValue();
      await expect(h.createRoom({ retryRateLimit: false })).rejects.toThrow('caller disabled retry');
      expect(wait).not.toHaveBeenCalled();
      expect(visits).toEqual(['http://localhost/host', 'about:blank']);
      expect(h.roomFailures).toHaveLength(1);
    }
    expect(h.errors.map(error => error.expected)).toEqual(retryRateLimit ? [true, true, false] : [true, true]);
    expect(host.listenerCount('response')).toBe(0);
  } finally { wait.mockRestore(); }
});

it('takes failure images once when a step failure reaches the runner catch (NFR-TEST)', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'kaki-uat-failure-'));
  class FakePage extends EventEmitter {
    url() { return 'http://localhost'; }
    evaluate() { return Promise.resolve(); }
    isClosed() { return false; }
    screenshot({ path }: { path: string }) { return writeFile(path, 'image'); }
    setDefaultTimeout() { /* Fake page. */ }
    setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const page = new FakePage();
  const screenshot = vi.spyOn(page, 'screenshot');
  const browser = { newContext: () => Promise.resolve({ addInitScript: () => Promise.resolve(), newPage: () => Promise.resolve(page) }) } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const harness = new Harness(browser, 'http://localhost', folder, 'F-07', 1, network);
    await harness.init();
    await expect(harness.step('fails', () => Promise.reject(new Error('step failure')))).rejects.toThrow('step failure');
    await harness.failureShots();
    expect(screenshot).toHaveBeenCalledTimes(1);
    expect(harness.screenshots).toHaveLength(1);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('NFR-TEST observes auxiliary host tabs and captures them on failure without duplicate listeners', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'kaki-extra-tab-'));
  class FakePage extends EventEmitter {
    evaluate() { return Promise.resolve(); }
    goto = vi.fn(() => Promise.resolve());
    isClosed() { return false; }
    screenshot({ path }: { path: string }) { return writeFile(path, 'image'); }
    setDefaultTimeout() { /* Fake page. */ }
    setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const context = Object.assign(new EventEmitter(), {
    newPage: () => { const page = new FakePage(); context.emit('page', page); return Promise.resolve(page); },
  });
  const outside = new FakePage();
  const browser = { newContext: () => Promise.resolve(context), contexts: () => [{ pages: () => [outside] }] } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, 'http://localhost', folder, 'C-24', 1, network);
    await h.init(); const direct = await context.newPage(); const closed = await context.newPage();
    closed.isClosed = () => true;
    expect(h.pageLabel(h.host)).toBe('host');
    expect(h.pageLabel(direct as unknown as Page)).toBe('host-tab2');
    expect(() => h.pageLabel(outside as unknown as Page)).toThrow('Page has not been observed');
    const beforeNavigate = vi.fn(() => {
      expect(h.pageLabel(h.host)).toBe('host-tab4');
      expect((h.host as unknown as FakePage).goto).not.toHaveBeenCalled();
    });
    await h.reopenHost(beforeNavigate);
    expect(beforeNavigate).toHaveBeenCalledTimes(1);
    expect(h.pageLabel(h.host)).toBe('host-tab4');
    expect(direct.listenerCount('pageerror')).toBe(1);
    await expect(h.step('extra TV failed', () => Promise.reject(new Error('direct failed')))).rejects.toThrow('direct failed');
    await h.failureShots();
    expect(h.screenshots).toHaveLength(4);
    expect(h.screenshots.some(name => name.includes('host-tab2'))).toBe(true);
    expect((h.host as unknown as FakePage).listenerCount('pageerror')).toBe(1);
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('NFR-TEST defers every soft failure, captures host and phone at each check, and lists faults in reports', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-soft-'));
  class FakePage extends EventEmitter {
    evaluate() { return Promise.resolve(); }
    isClosed() { return false; }
    screenshot({ path }: { path: string }) { return writeFile(path, 'image'); }
    setDefaultTimeout() { /* Fake page. */ }
    setDefaultNavigationTimeout() { /* Fake page. */ }
  }
  const host = new FakePage(); const phone = new FakePage();
  const browser = { newContext: () => Promise.resolve({ newPage: () => Promise.resolve(host) }), contexts: () => [{ pages: () => [host, phone] }] } as unknown as Browser;
  const network = { stopSignal: () => Promise.resolve(), startSignal: () => Promise.resolve(), resetSignal: () => Promise.resolve() };
  try {
    const h = new Harness(browser, 'http://localhost', folder, 'X-14', 1, network);
    await h.init();
    const reached: string[] = [];
    await h.step('inspect', async () => {
      await h.check('first label', () => { throw new Error('first fault'); });
      reached.push('between');
      await h.check('passing', () => { expect(true).toBe(true); });
      await h.check('second label', () => Promise.reject(new Error('second fault')));
      reached.push('after');
    });
    await h.step('later', () => { reached.push('later'); return Promise.resolve(); });
    expect(reached).toEqual(['between', 'after', 'later']);
    expect(h.softFailures.map(f => [f.step, f.label, f.screenshots.length])).toEqual([
      ['inspect', 'first label', 2], ['inspect', 'second label', 2],
    ]);
    expect(new Set(h.softFailures.flatMap(f => f.screenshots)).size).toBe(4);
    expect(h.steps[0]?.status).toBe('failed');
    expect(h.steps[0]?.error).toContain('inspect: first label: Error: first fault');
    expect(h.steps[0]?.error).toContain('inspect: second label: Error: second fault');
    expect(h.steps[0]?.error).not.toContain('passing');
    expect(h.steps[1]).toMatchObject({ name: 'later', status: 'completed' });
    expect(h.steps[1]?.error).toBeUndefined();
    expect(() => { h.assertNoUnexpectedErrors(); }).toThrow('2 deferred failure(s)');
    await h.save('failed');
    const run = JSON.parse(await readFile(join(folder, 'run.json'), 'utf8')) as { status: string; softFailures: unknown[] };
    expect(run.status).toBe('failed'); expect(run.softFailures).toEqual(h.softFailures);
    const report = await readFile(join(folder, 'REPORT.md'), 'utf8');
    for (const f of h.softFailures) {
      expect(report).toContain(f.label); expect(report).toContain(f.step); expect(report).toContain(f.error);
      for (const file of f.screenshots) expect(report).toContain(`](${file})`);
    }
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('NFR-TEST hard failures stop the action and reject by default', async () => {
  const { h } = await nestedFixture();
  const after = vi.fn();
  await expect(h.step('hard', async () => {
    await h.check('soft first', () => { throw new Error('soft'); });
    throw new Error('navigation failed');
  }).then(after)).rejects.toThrow('navigation failed');
  expect(after).not.toHaveBeenCalled();
  expect(h.steps.at(-1)).toMatchObject({ name: 'hard', status: 'failed' });
});

it('NFR-TEST independent steps defer hard failures without resetting state and list them in reports', async () => {
  const { h } = await nestedFixture();
  const folder = await mkdtemp(join(tmpdir(), 'uat-independent-'));
  const save = new Harness(h.browser, h.origin, folder, h.slice, 1, h.network);
  try {
    h.code = 'UNCHANGED';
    await h.step('independent failure', () => Promise.reject(new Error('phase failed')), 100, { independent: true });
    await h.step('next scenario', () => { expect(h.code).toBe('UNCHANGED'); return Promise.resolve(); });
    expect(h.steps.map(s => s.status)).toEqual(['failed', 'completed']);
    expect(() => { h.assertNoUnexpectedErrors(); }).toThrow('phase failed');
    save.independentFailures.push(...h.independentFailures);
    await save.save('failed');
    expect(JSON.parse(await readFile(join(folder, 'run.json'), 'utf8'))).toMatchObject({ independentFailures: h.independentFailures });
    expect(await readFile(join(folder, 'REPORT.md'), 'utf8')).toContain('independent failure: Error: phase failed');
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('NFR-TEST independent steps cannot swallow an overall abort', async () => {
  const { h } = await nestedFixture();
  await expect(h.step('aborted', () => {
    h.abort(new Error('overall timeout'));
    return Promise.resolve();
  }, 100, { independent: true })).rejects.toThrow('overall timeout');
});


it('NFR-TEST reports a fatal abort even when every recorded step completed', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'uat-aborted-report-'));
  const { h } = await nestedFixture();
  const save = new Harness(h.browser, h.origin, folder, 'X-21', 1, h.network);
  try {
    save.steps.push({ name: 'Setup completed', ms: 1, status: 'completed' });
    const fatal = new Error('overall timeout');
    fatal.stack = 'Error: overall timeout\n    at aborted | runner';
    await save.save('failed', fatal);
    expect(JSON.parse(await readFile(join(folder, 'run.json'), 'utf8'))).toMatchObject({ status: 'failed', error: fatal.stack });
    const report = await readFile(join(folder, 'REPORT.md'), 'utf8');
    expect(report).toContain('Status: **failed**');
    expect(report).toContain('| Fatal / aborted: Error: overall timeout<br>    at aborted \\| runner | 0.0 | failed |');
    expect(report).toContain('Independent step failures:\n- Fatal / aborted: Error: overall timeout');
  } finally { await rm(folder, { recursive: true, force: true }); }
});

it('TR-052 persists the host renderer and records CPU WebGL as a soft failure on macOS', async () => {
  const folder=await mkdtemp(join(tmpdir(),'uat-webgl-'));
  const h=new Harness({} as Browser,'http://localhost',folder,'T-45',1,{stopSignal:()=>Promise.resolve(),startSignal:()=>Promise.resolve(),resetSignal:()=>Promise.resolve()});
  h.host={evaluate:()=>Promise.resolve('ANGLE SwiftShader Device')} as unknown as Page;
  try {
    vi.stubGlobal('process',new Proxy(process,{get:(target,key)=>key==='platform'?'darwin':Reflect.get(target,key) as unknown}));
    await h.recordHostWebgl();
    expect(h.softFailures).toEqual([expect.objectContaining({label:'Host WebGL unavailable or uses SwiftShader',step:'setup'})]);
    await h.save('failed');
    const run=JSON.parse(await readFile(join(folder,'run.json'),'utf8')) as {hostWebglRenderer:string;softFailures:unknown[]};
    expect(run.hostWebglRenderer).toBe('ANGLE SwiftShader Device');
    expect(run.softFailures).toHaveLength(1);
  } finally {vi.unstubAllGlobals();await rm(folder,{recursive:true,force:true});}
});

it('TR-052 records WebGL probe exceptions without stopping the run', async () => {
  const h = Object.create(Harness.prototype) as Harness;
  Object.assign(h, { softFailures: [], host: { evaluate: () => Promise.reject(new Error('probe rejected')) } });
  await expect(h.recordHostWebgl()).resolves.toBeUndefined();
  expect(h.softFailures).toEqual([expect.objectContaining({ step: 'setup', label: 'Host WebGL probe failed' })]);
  expect(h.softFailures[0]?.error).toContain('probe rejected');
});
