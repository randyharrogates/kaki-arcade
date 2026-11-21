import { expect, it } from 'vitest';
import type { Page } from 'playwright';
import { joinKeyboard } from './keyboard.js';
it('CTRL-009 focuses and waits for lobby readiness, presses J once, then waits for a seat', async () => {
  const calls: string[] = [];
  const page = {
    locator: () => ({ waitFor: () => { calls.push('lobby'); return Promise.resolve(); }, filter: () => ({ waitFor: () => { calls.push('seat'); return Promise.resolve(); } }) }),
    bringToFront: () => { calls.push('front'); return Promise.resolve(); },
    evaluate: () => { calls.push('effects'); return Promise.resolve(); },
    keyboard: { press: (key: string) => { calls.push(key); return Promise.resolve(); } },
  } as unknown as Page;
  await joinKeyboard(page);
  expect(calls).toEqual(['lobby','front','effects','KeyJ','seat']);
});
