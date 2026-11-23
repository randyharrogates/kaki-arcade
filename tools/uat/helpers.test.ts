/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous method contracts. */
/* eslint-disable @typescript-eslint/unbound-method -- Assertions inspect mocked methods without invoking them. */
import { expect, it, vi } from 'vitest';
import type { Browser, Locator, Page } from 'playwright';
import { Harness } from './harness.js';
import { animationsUnsettled, settleAnimations, trackClock, until } from './helpers.js';

function fixture() {
  const clock = { install: vi.fn(() => Promise.resolve(undefined)), pauseAt: vi.fn(() => Promise.resolve(undefined)), resume: vi.fn(() => Promise.resolve(undefined)), runFor: vi.fn((ms: number) => Promise.resolve(ms).then(() => undefined)) };
  const page = { clock, evaluate: vi.fn(() => Promise.resolve(false)), waitForLoadState: vi.fn(() => Promise.resolve(undefined)), goto: vi.fn(() => Promise.resolve(undefined)) } as unknown as Page;
  trackClock(page);
  vi.spyOn(clock, 'runFor'); vi.spyOn(clock, 'install'); vi.spyOn(clock, 'resume');
  const network = { stopSignal: () => Promise.resolve(undefined), startSignal: () => Promise.resolve(undefined), resetSignal: () => Promise.resolve(undefined) };
  const h = new Harness({} as Browser, 'http://localhost', '', 'F-11', 3, network); h.host = page;
  return { h, page, clock };
}
it('advances only a paused installed host clock, including with a phone page (NFR-TEST)', async () => {
  const { h, page, clock } = fixture();
  for (const state of ['absent', 'installed', 'paused', 'resumed']) {
    if (state === 'installed') await page.clock.install();
    if (state === 'paused') await page.clock.pauseAt(0);
    if (state === 'resumed') await page.clock.resume();
    clock.runFor.mockClear(); let calls = 0;
    expect(await h.until(() => ++calls === 2, { label: state, page: {} as Page, stepMs: 1, timeoutMs: 100 })).toBe(true);
    expect(clock.runFor).toHaveBeenCalledTimes(state === 'paused' ? 1 : 0);
  }
});
it('reports phase label, real and simulated budget and last value; bounds a hung predicate (NFR-TEST)', async () => {
  const { page } = fixture(); await page.clock.pauseAt(0);
  await expect(until(page, () => false, { label: 'reveal', stepMs: 5, timeoutMs: 10 })).rejects.toThrow(/reveal:.*real \d+ ms .*simulated 10 ms; last predicate value: false/);
  await expect(until(page, () => new Promise(() => { /* Hung predicate. */ }), { label: 'stuck', timeoutMs: 5 })).rejects.toThrow(/stuck:.*real.*simulated.*last predicate/);
});
function toggle(accept = true) {
  let pressed = false;
  const button = { count: vi.fn(() => Promise.resolve(1)), isVisible: vi.fn(() => Promise.resolve(true)), getAttribute: vi.fn(() => Promise.resolve(pressed ? 'true' : 'false')), click: vi.fn(() => { pressed = accept; return Promise.resolve(); }) };
  const phone = { locator: () => ({ count: async () => 0 }), getByRole: vi.fn((_role: string, options: { name: string | RegExp; exact?: boolean }) => { expect(typeof options.name === 'string' ? (options.exact ? (pressed ? 'Ready ✓' : 'Ready') === options.name : (pressed ? 'Ready ✓' : 'Ready').includes(options.name)) : options.name.test('Ready ✓')).toBe(true); return button; }) } as unknown as Page;
  return { button, phone };
}
it('acknowledges each phone own Ready state and accepts a locator (NFR-TEST)', async () => {
  const { h } = fixture(); const first = toggle(), second = toggle();
  await h.readyAll([first.phone, second.phone], 'Ready', { pressedLabel: /^Ready(\s*✓)?$/ });
  expect(first.button.click).toHaveBeenCalledTimes(1); expect(second.button.click).toHaveBeenCalledTimes(1);
  await h.pressUntilPressed(first.phone, first.button as unknown as Locator);
  expect(first.button.click).toHaveBeenCalledTimes(1);
});
it('bounds dropped taps and never treats a missing button as acknowledgement (NFR-TEST)', async () => {
  const { h } = fixture(); const { phone, button } = toggle(false);
  // Keep the outer retry logic real while shortening each acknowledgement window.
  const poll = h.until.bind(h);
  vi.spyOn(h, 'until').mockImplementation((predicate, options) => poll(predicate, { ...options, stepMs: 1, timeoutMs: options.timeoutMs === 2000 ? 2 : 1000 }));
  await expect(h.pressUntilPressed(phone, 'Ready')).rejects.toThrow(/Dropped taps:.*5 presses/);
  expect(button.click).toHaveBeenCalledTimes(5);
  button.count.mockResolvedValue(0);
  await expect(h.pressUntilPressed(phone, 'Ready')).rejects.toThrow(/Dropped taps/);
});
it('clears both stores before creating a different room and resets phones before joining (NFR-TEST)', async () => {
  const { h, page } = fixture(); const events: string[] = [];
  const stores = { clear: () => { events.push('clear'); } };
  vi.stubGlobal('sessionStorage', stores); vi.stubGlobal('localStorage', stores);
  vi.spyOn(page, 'evaluate').mockImplementation(action => { if (typeof action === 'function') action(undefined); return Promise.resolve(undefined); });
  h.code = 'OLDROOM1';
  vi.spyOn(h, 'createRoom').mockImplementation(() => { expect(events).toEqual(['clear', 'clear']); h.code = 'NEWROOM1'; return Promise.resolve(h.code); });
  try {
    expect(await h.newRoom()).toBe('NEWROOM1');
    await h.resetPhone(page); expect(events).toHaveLength(4);
    vi.mocked(h.createRoom).mockResolvedValue('NEWROOM1');
    await expect(h.newRoom()).rejects.toThrow(/Host reload restored the same room.*sessionStorage/);
  } finally { vi.unstubAllGlobals(); }
});
it('waits through crossfade duplicates and returns only visible matches (NFR-TEST)', async () => {
  const { h, page } = fixture(); await page.clock.pauseAt(0);
  const visible = { count: vi.fn().mockResolvedValueOnce(2).mockResolvedValueOnce(0).mockResolvedValue(1) };
  const locator = { filter: vi.fn(() => visible) } as unknown as Locator;
  expect(await h.one(locator, { label: 'Continue' })).toBe(visible);
  expect(locator.filter).toHaveBeenCalledWith({ visible: true });
  visible.count.mockResolvedValue(2);
  await expect(h.one(locator, { label: 'Continue', timeoutMs: 1 })).rejects.toThrow(/Crossfade duplicate elements: Continue/);
});
it('settles Web Animations on real time without advancing the fake clock; bounds unfinished animations (NFR-TEST)', async () => {
  const { page, clock } = fixture(); await page.clock.pauseAt(0);
  vi.mocked(page.evaluate).mockResolvedValue(false);
  expect(await settleAnimations(page, 200)).toBe(false);
  vi.mocked(page.evaluate).mockImplementation(() => new Promise(() => { /* Animation never quiet. */ }));
  expect(await settleAnimations(page, 5)).toBe(true);
  expect(clock.runFor).not.toHaveBeenCalled();
});

it.each([false, true])('requires a press before orWhen acknowledgement, initially %s (NFR-TEST)', async early => {
  const { h } = fixture(); const { phone, button } = toggle(false);
  await h.pressUntilPressed(phone, 'Ready', { orWhen: () => early || button.click.mock.calls.length > 0 });
  expect(button.click).toHaveBeenCalledTimes(1);
});
it('retries a toggle that flips back during the stability window (NFR-TEST)', async () => {
  const { h, page, clock } = fixture(); const { phone, button } = toggle();
  await page.clock.pauseAt(0);
  let state = false; let readsTrue = 0; let flipped = false;
  button.click.mockImplementation(() => { state = button.click.mock.calls.length >= 2; return Promise.resolve(); });
  button.getAttribute.mockImplementation(() => { if (state) readsTrue++; return Promise.resolve(state ? 'true' : 'false'); });
  clock.runFor.mockImplementation(() => {
    // The ignored first press arrives late after the second press has acknowledged.
    if (button.click.mock.calls.length === 2 && readsTrue > 0 && !flipped) { state = false; flipped = true; }
    return Promise.resolve(undefined);
  });
  const poll = h.until.bind(h);
  vi.spyOn(h, 'until').mockImplementation((predicate, options) => poll(predicate, { ...options, timeoutMs: options.timeoutMs === 2000 ? 100 : options.timeoutMs }));
  await h.pressUntilPressed(phone, 'Ready');
  expect(flipped).toBe(true);
  expect(button.click).toHaveBeenCalledTimes(3);
  expect(await button.getAttribute()).toBe('true');
});
it('handles a vanished attribute and a click timeout as a dropped tap (NFR-TEST)', async () => {
  const { h } = fixture(); const { phone, button } = toggle();
  button.getAttribute.mockRejectedValueOnce(new Error('detached'));
  button.click.mockRejectedValueOnce(Object.assign(new Error('click timeout'), { name: 'TimeoutError' }));
  const poll = h.until.bind(h);
  vi.spyOn(h, 'until').mockImplementation((predicate, options) => poll(predicate, { ...options, timeoutMs: options.timeoutMs === 2000 ? 5 : options.timeoutMs }));
  await h.pressUntilPressed(phone, 'Ready', { orWhen: () => true }); expect(button.click).toHaveBeenCalledTimes(2);
});
it('excludes paused-clock yields from the work budget and reports wall time (NFR-TEST)', async () => {
  const { page, clock } = fixture(); await page.clock.pauseAt(0);
  await expect(until(page, () => false, { label: 'yield', stepMs: 10, timeoutMs: 30 })).rejects.toThrow(/real \d+ ms .*simulated 30 ms/);
  expect(clock.runFor).toHaveBeenCalledTimes(3);
});
it('only running or pending animations are unsettled (NFR-TEST)', () => {
  expect(animationsUnsettled([{ playState: 'paused', pending: false }, { playState: 'finished', pending: false }, { playState: 'idle', pending: false }])).toBe(false);
  expect(animationsUnsettled([{ playState: 'running', pending: false }])).toBe(true);
  expect(animationsUnsettled([{ playState: 'paused', pending: true }])).toBe(true);
});
it('surfaces the actual page evaluation error when settling (NFR-TEST)', async () => {
  const { page } = fixture(); vi.mocked(page.evaluate).mockRejectedValue(new Error('page crashed'));
  await expect(settleAnimations(page)).rejects.toThrow('page crashed');
});

it('advances 300 ms before rechecking toggle stability (NFR-TEST)', async () => {
  const { h, page, clock } = fixture(); await page.clock.pauseAt(0);
  const predicate = vi.fn(() => Promise.resolve(false));
  expect(await h.confirmStable(predicate)).toBe(false);
  expect(clock.runFor.mock.calls.reduce((total, [ms]) => total + ms, 0)).toBe(300);
  expect(predicate).toHaveBeenCalledTimes(1);
});

it('preserves repeated note keys and keeps timed-out clicks separate from presses (NFR-TEST)', async () => {
  const { h } = fixture();
  vi.spyOn(h, 'assertSize').mockResolvedValue();
  await h.step('notes', () => { h.note('seat-1 cross presses', 1); h.note('seat-1 cross presses', 2); h.note('seat-1 cross presses', 3); return Promise.resolve(); });
  expect(h.steps[0]?.notes).toEqual({ 'seat-1 cross presses': 1, 'seat-1 cross presses #2': 2, 'seat-1 cross presses #3': 3 });
  const { phone, button } = toggle(false);
  button.click.mockRejectedValueOnce(Object.assign(new Error('timeout'), { name: 'TimeoutError' }));
  await h.step('press', () => h.pressUntilPressed(phone, 'Ready', { orWhen: () => true }));
  expect(button.click).toHaveBeenCalledTimes(2);
  expect(h.steps[1]?.notes).toEqual({ 'phone Ready presses': 1, 'phone Ready presses click timeouts': 1 });
});
it('polls animations from Node and stops polling after timeout on a paused page (NFR-TEST)', async () => {
  const { page, clock } = fixture(); await page.clock.pauseAt(0);
  vi.mocked(page.evaluate).mockResolvedValueOnce(true).mockResolvedValue(false);
  expect(await settleAnimations(page, 200)).toBe(false);
  expect(page.evaluate).toHaveBeenCalledTimes(3);
  vi.mocked(page.evaluate).mockClear().mockResolvedValue(true);
  expect(await settleAnimations(page, 5)).toBe(true);
  const calls = vi.mocked(page.evaluate).mock.calls.length;
  await new Promise(resolve => setTimeout(resolve, 40));
  expect(page.evaluate).toHaveBeenCalledTimes(calls);
  expect(clock.runFor).not.toHaveBeenCalled();
});

it('reports already-pressed Ready with zero presses after checking stability (NFR-TEST)', async () => {
  const { h } = fixture(); const { phone, button } = toggle();
  button.getAttribute.mockResolvedValue('true');
  vi.spyOn(h, 'assertSize').mockResolvedValue();
  const stable = vi.spyOn(h, 'confirmStable');
  await h.step('already Ready', () => h.pressUntilPressed(phone, button as unknown as Locator));
  expect(button.click).not.toHaveBeenCalled(); expect(stable).toHaveBeenCalledTimes(1);
  const { reportSkeleton } = await import('./core.js');
  expect(reportSkeleton('F-11', [], { command: '', commit: '', viewports: [], joins: [], errors: [], steps: h.steps })).toContain('presses: 0 — no press needed, already in state');
});

it.each(['holding', 'ended'])('reports T-10 cross already in state via %s with zero presses (NFR-TEST)', async path => {
  const { reportSkeleton } = await import('./core.js');
  const { crossUntil } = await import('../../uat/slices/T-10-tutorial.mjs');
  const { h } = fixture(); vi.spyOn(h, 'assertSize').mockResolvedValue();
  vi.mocked(h.host.evaluate).mockResolvedValue({ items: path === 'holding' ? [{ place: { kind: 'held', cook: 'seat-1' } }] : [] });
  // Any attempted press would fail: this fake page has no mouse or button locator.
  await h.step('already cross', () => crossUntil(h, h.host, 'seat-1', true, 'pickup', () => Promise.resolve(path === 'ended')));
  expect(reportSkeleton('F-11', [], { command: '', commit: '', viewports: [], joins: [], errors: [], steps: h.steps })).toContain('cross presses: 0 — no press needed, already in state');
});

it('settles the static layer while keeping finite transitions blocking (RZ-032)', () => {
  expect(animationsUnsettled([{ playState: 'running', pending: false, live: true }])).toBe(false);
  expect(animationsUnsettled([{ playState: 'running', pending: false, live: true }, { playState: 'running', pending: false }])).toBe(true);
});

it('holds a phase read/press pair and restores only clocks it paused (RZ-032)', async () => {
  const { page } = fixture();
  const paused = vi.spyOn(page.clock, 'pauseAt'), resumed = vi.spyOn(page.clock, 'resume');
  const { withClockPaused } = await import('./helpers');
  await withClockPaused(page, async () => { expect(paused).toHaveBeenCalledTimes(1); });
  expect(resumed).toHaveBeenCalledTimes(1);
  await page.clock.pauseAt(0);
  await expect(withClockPaused(page, async () => { throw new Error('input failed'); })).rejects.toThrow('input failed');
  expect(resumed).toHaveBeenCalledTimes(1);
});

it.each([false, true])('D-405 restores the previous clock state after a real-time sample (paused=%s)', async paused => {
  const { withClockRunning } = await import('./helpers');
  const { page, clock } = fixture();
  await page.clock.install();
  if (paused) await page.clock.pauseAt(0);
  const pause = vi.spyOn(clock, 'pauseAt'), resume = vi.spyOn(clock, 'resume');
  await expect(withClockRunning(page, () => Promise.reject(new Error('sample failed')))).rejects.toThrow('sample failed');
  expect(resume).toHaveBeenCalledTimes(1);
  expect(pause).toHaveBeenCalledTimes(paused ? 1 : 0);
});
it('D-405 does not install a fake clock to sample a fresh page', async () => {
  const { withClockRunning } = await import('./helpers');
  const { page, clock } = fixture();
  const install = vi.spyOn(clock, 'install'), resume = vi.spyOn(clock, 'resume');
  await withClockRunning(page, () => Promise.resolve());
  expect(install).not.toHaveBeenCalled();
  expect(resume).not.toHaveBeenCalled();
});

it('tracks implicit installation and resumes capture clocks without installing fresh clocks (TR-052)', async () => {
  const { resumeClock, assertClockRunning } = await import('./helpers');
  const { page, clock } = fixture();
  await resumeClock(page);
  expect(clock.install).not.toHaveBeenCalled(); expect(clock.resume).not.toHaveBeenCalled();
  await page.clock.runFor(100);
  await resumeClock(page);
  expect(clock.resume).toHaveBeenCalledTimes(1);
  await page.clock.pauseAt(0);
  await expect(assertClockRunning(page, 'finish')).rejects.toThrow(/finish: TV clock is paused.*resume/);
  expect(page.evaluate).not.toHaveBeenCalled();
  await resumeClock(page);
  vi.mocked(page.evaluate).mockResolvedValueOnce(100).mockResolvedValueOnce(201);
  await expect(assertClockRunning(page, 'finish')).resolves.toBeUndefined();
});
it('detects an untracked frozen page timer and labels a running-clock timeout accurately (TR-052)', async () => {
  const { assertClockRunning } = await import('./helpers');
  const { page } = fixture();
  vi.mocked(page.evaluate).mockResolvedValue(100);
  await expect(assertClockRunning(page, 'finish')).rejects.toThrow(/TV clock is paused/);
  await expect(until(page, () => false, { label: 'natural', timeoutMs: 5 })).rejects.toThrow(/^natural: phase wait timed out/);
});

it('NFR-TEST rejects a new-room load event beyond the stated 15000 ms bound', async () => {
  const { h } = fixture();
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(15001);
  const create = vi.spyOn(h, 'createRoom');
  try {
    await expect(h.newRoom()).rejects.toThrow('newRoom load event exceeded 15000 ms: 15001');
    expect(create).not.toHaveBeenCalled();
  } finally { now.mockRestore(); }
});

it('TR-005 reports installation without installing a fresh host clock', async () => {
  const { clockInstalled } = await import('./helpers');
  const { page } = fixture();
  expect(clockInstalled(page)).toBe(false);
  await page.clock.runFor(1);
  expect(clockInstalled(page)).toBe(true);
  await page.clock.resume();
  expect(clockInstalled(page)).toBe(true);
});
