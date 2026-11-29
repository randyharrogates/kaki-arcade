/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous contracts. */
import { expect, it } from 'vitest';
import type { Harness } from './harness';
import { selectionHarnesses } from './tv-select';
import type { Page } from 'playwright';
import { enterLevelPlay, readyPhones, readyKeyboardCook } from './cook-picker';

function bind(host: Page, notes: unknown[] = [], faults: string[] = []) {
  selectionHarnesses.set(host, { step: (_label: string, action: () => Promise<void>) => action(), note: (label: string, n: number) => { notes.push([label, n]); }, check: async (_label: string, assertion: () => unknown) => { try { await assertion(); } catch (error) { faults.push(String(error)); } } } as unknown as Harness);
  return host;
}
function phone(initial: 'picker' | 'ready' | 'tutorial' | 'play', stuck = false) {
  let state = initial;
  let prompt = initial === 'tutorial';
  const calls: string[] = [];
  const circle = {
    or() { return this; }, first() { return this; },
    waitFor: async () => { calls.push('wait'); },
    isVisible: async () => state === 'picker' || state === 'ready',
    click: async () => { calls.push('Circle'); if (!stuck) state = 'ready'; },
  };
  const motion = {
    or() { return circle; },
    count: async () => prompt ? 1 : 0, isVisible: async () => prompt,
    getByRole: () => ({ click: async () => { calls.push('Not now'); prompt = false; } }),
    waitFor: async () => { calls.push('motion hidden'); },
  };
  const page = {
    locator: (selector: string) => { expect(selector).not.toContain('[data-selection-remote'); return selector.endsWith('.ka-motion-parts') ? motion : circle; },
    getByRole: () => circle,
    evaluate: async () => state !== 'picker',
    waitForFunction: async () => { if (stuck) throw new Error('not acknowledged'); },
  } as unknown as Page;
  return { page, calls, ready: () => state !== 'picker' };
}

it('TR-064 readies each picker seat and leaves an already-ready seat alone', async () => {
  const first = phone('picker'), second = phone('ready');
  await readyPhones([first.page, second.page], bind({ evaluate: async (_fn: unknown, seat: number) => seat === 1 ? first.ready() : second.ready(), waitForTimeout: async () => undefined } as unknown as Page));
  expect(first.calls).toEqual(['wait', 'Circle', 'wait']);
  expect(second.calls).toEqual(['wait', 'wait']);
});

it.each(['tutorial', 'play'] as const)('TR-064 soft-fails already-started %s without Circle and records zero presses', async state => {
  const p = phone(state);
  const notes: unknown[] = [], faults: string[] = [];
  await readyPhones([p.page], bind({ evaluate: async () => p.ready(), waitForTimeout: async () => undefined } as unknown as Page, notes, faults));
  expect(notes).toEqual([['seat 1 Circle presses', 0]]);
  expect(faults).toHaveLength(1);
  expect(faults[0]).toContain('seat 1 readied without its own Circle');
  expect(p.calls).toEqual(state === 'tutorial' ? ['wait', 'Not now', 'motion hidden', 'wait'] : ['wait', 'wait']);
});

it('TR-064 fails when picker input is never acknowledged', async () => {
  const p = phone('picker', true);
  await expect(readyPhones([p.page], bind({ evaluate: async () => p.ready(), waitForTimeout: async () => undefined } as unknown as Page))).rejects.toThrow('Circle must ready');
  expect(p.calls.filter(call => call === 'Circle')).toHaveLength(5);
});

it('TR-064 readies a seat when its phone heading is stale but the TV says choosing', async () => {
  const p = phone('picker');
  // Phone.evaluate would report the stale Ready heading; readiness must use host.evaluate.
  p.page.evaluate = (async () => true) as Page['evaluate'];
  await readyPhones([p.page], bind({ evaluate: async () => p.ready(), waitForTimeout: async () => undefined } as unknown as Page));
  expect(p.calls.filter(call => call === 'Circle')).toHaveLength(1);
});

it.each([true, false])('TR-055 enters level play with tutorial=%s using only leader skip', async tutorial => {
  const calls: string[] = [];
  const controller = { waitFor: async () => { calls.push('controller'); }, or() { return this; }, first() { return this; } };
  const leader = {
    getByRole: () => ({ waitFor: async () => { calls.push('skip visible'); }, click: async () => { calls.push('skip'); } }),
    locator: (selector: string) => selector === '.ka-layout-engine:not(.ka-layout-ghost) .ka-motion-parts' ? { count: async () => 0 } : controller,
  } as unknown as Page;
  const host = {
    locator: () => ({ first() { return this; }, waitFor: async () => { calls.push('phase wait'); }, isVisible: async () => tutorial }),
  } as unknown as Page;
  await enterLevelPlay([leader], host);
  expect(calls).toEqual(['phase wait', ...(tutorial ? ['skip visible', 'skip'] : []), 'phase wait', 'controller', 'controller']);
});

it.each([true, false])('CTRL-009 local cook waits for phases and skips tutorial=%s with K', async tutorial => {
  const calls: string[] = [];
  const host = {
    locator: (selector: string) => ({
      waitFor: () => { calls.push(selector); return Promise.resolve(); },
      isVisible: () => Promise.resolve(tutorial),
    }),
    keyboard: { press: (key: string) => { calls.push(key); return Promise.resolve(); } },
  } as unknown as Page;
  await readyKeyboardCook(host);
  expect(calls).toEqual(['.tr-cook-picker:not([hidden])', 'KeyE', '.tr-cook-picker[hidden]', ...(tutorial ? ['KeyK'] : []), '.tr-tutorial[hidden]']);
});

it('TR-064 missing Circle cannot use an unready TV seat as acknowledgement', async () => {
  const p = phone('play');
  const notes: unknown[] = [], faults: string[] = [];
  await readyPhones([p.page], bind({ evaluate: async () => false, waitForTimeout: async () => undefined } as unknown as Page, notes, faults));
  expect(faults).toHaveLength(2);
  expect(faults[0]).toContain('must be shown ready on TV');
  expect(faults[1]).toContain('seat 1 readied without its own Circle');
  expect(notes).toEqual([['seat 1 Circle presses', 0]]);
});
