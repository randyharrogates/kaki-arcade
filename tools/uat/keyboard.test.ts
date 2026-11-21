import { expect, it } from 'vitest';
import type { Page } from 'playwright';
import { joinKeyboard, focusKeyboardStart } from './keyboard.js';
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

it.each([false, true])('CTRL-009 focuses optional keyboard Start rows: %s', async hasRows => {
  const calls: string[] = []; let focused = false;
  const start = { waitFor: () => Promise.resolve(), getAttribute: () => Promise.resolve(String(focused)) };
  const rows = { count: () => Promise.resolve(hasRows ? 2 : 0), filter: () => start };
  const expanded = { waitFor: () => Promise.resolve(), locator: (selector: string) => selector.includes('data-focused') ? { textContent: () => Promise.resolve('Difficulty') } : rows };
  const page = {
    locator: (selector: string) => selector === '.host-hints' ? { innerText: () => Promise.resolve('Enter: select/start') } : expanded,
    getByText: () => ({ waitFor: () => Promise.resolve() }),
    keyboard: { press: (key: string) => { calls.push(key); focused = true; return Promise.resolve(); } },
    waitForFunction: () => { calls.push('focus acknowledged'); return Promise.resolve(); },
  } as unknown as Page;
  await focusKeyboardStart(page);
  expect(calls).toEqual(hasRows ? ['ArrowDown', 'focus acknowledged'] : []);
});

it('CTRL-009 reports hidden team settings as an app fault without navigating them', async () => {
  const page = {
    locator: (selector: string) => selector === '.host-hints'
      ? { innerText: () => Promise.resolve('T: teams') }
      : { waitFor: () => Promise.resolve(), locator: () => ({ count: () => Promise.resolve(0) }) },
    getByText: () => ({ waitFor: () => Promise.resolve() }),
  } as unknown as Page;
  await expect(focusKeyboardStart(page)).rejects.toThrow('App fault: team setup has no visible Start row');
});
