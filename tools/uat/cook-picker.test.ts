/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous contracts. */
import { expect, it } from 'vitest';
import type { Page } from 'playwright';
import { readyPhones } from './cook-picker';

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
    count: async () => prompt ? 1 : 0, isVisible: async () => prompt,
    getByRole: () => ({ click: async () => { calls.push('Not now'); prompt = false; } }),
    waitFor: async () => { calls.push('motion hidden'); },
  };
  const page = {
    locator: (selector: string) => selector === '.ka-motion-parts' ? motion : circle,
    getByRole: () => circle,
    evaluate: async () => state !== 'picker',
    waitForFunction: async () => { if (stuck) throw new Error('not acknowledged'); },
  } as unknown as Page;
  return { page, calls };
}

it('TR-064 readies each picker seat and leaves an already-ready seat alone', async () => {
  const first = phone('picker'), second = phone('ready');
  await readyPhones([first.page, second.page]);
  expect(first.calls).toEqual(['wait', 'Circle']);
  expect(second.calls).toEqual(['wait']);
});

it.each(['tutorial', 'play'] as const)('TR-064 accepts already-started %s without Circle', async state => {
  const p = phone(state);
  await readyPhones([p.page]);
  expect(p.calls).toEqual(state === 'tutorial' ? ['wait', 'Not now', 'motion hidden'] : ['wait']);
});

it('TR-064 fails when picker input is never acknowledged', async () => {
  const p = phone('picker', true);
  await expect(readyPhones([p.page])).rejects.toThrow('Circle must ready');
  expect(p.calls.filter(call => call === 'Circle')).toHaveLength(5);
});
