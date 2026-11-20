/* eslint-disable @typescript-eslint/unbound-method -- Assertions inspect mocked methods without invoking them. */
import { expect, it, vi } from 'vitest';
import type { Browser, Locator, Page } from 'playwright';
import { Harness } from './harness.js';
import { animationsUnsettled, settleAnimations, trackClock, until } from './helpers.js';

function fixture() {
  const clock = { install: vi.fn(() => Promise.resolve(undefined)), pauseAt: vi.fn(() => Promise.resolve(undefined)), resume: vi.fn(() => Promise.resolve(undefined)), runFor: vi.fn((ms: number) => Promise.resolve(ms).then(() => undefined)) };
  const page = { clock, evaluate: vi.fn(() => Promise.resolve(false)), goto: vi.fn(() => Promise.resolve(undefined)) } as unknown as Page;
  trackClock(page);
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
  const phone = { getByRole: vi.fn((_role: string, options: { name: string | RegExp }) => { expect(typeof options.name === 'string' ? options.name === 'Ready' : options.name.test('Ready ✓')).toBe(true); return button; }) } as unknown as Page;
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
  const { h } = fixture(); const { phone, button } = toggle();
  vi.spyOn(h, 'confirmStable').mockResolvedValueOnce(false).mockImplementation(predicate => predicate());
  button.getAttribute.mockImplementation(() => Promise.resolve(button.click.mock.calls.length >= 2 ? 'true' : 'false'));
  const poll = h.until.bind(h);
  vi.spyOn(h, 'until').mockImplementation((predicate, options) => poll(predicate, { ...options, timeoutMs: options.timeoutMs === 2000 ? 5 : options.timeoutMs }));
  await h.pressUntilPressed(phone, 'Ready');
  expect(button.click).toHaveBeenCalledTimes(2);
});
it('handles a vanished attribute and a click timeout as a dropped tap (NFR-TEST)', async () => {
  const { h } = fixture(); const { phone, button } = toggle();
  button.getAttribute.mockRejectedValueOnce(new Error('detached'));
  button.click.mockRejectedValueOnce(Object.assign(new Error('click timeout'), { name: 'TimeoutError' }));
  const poll = h.until.bind(h);
  vi.spyOn(h, 'until').mockImplementation((predicate, options) => poll(predicate, { ...options, timeoutMs: options.timeoutMs === 2000 ? 5 : options.timeoutMs }));
  await h.pressUntilPressed(phone, 'Ready'); expect(button.click).toHaveBeenCalledTimes(2);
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
