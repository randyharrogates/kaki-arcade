import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import type { Harness } from './harness';
import { coopResults, postconditions } from './postconditions';

it('NFR-TEST retains independent sync and async faults and runs the following check', async () => {
  const faults: Error[] = [], soft: unknown[] = [], steps: string[] = [];
  const harness = {
    activeStep: undefined as string | undefined,
    async check(_label: string, assertion: () => unknown) {
      try { await assertion(); } catch (error) { soft.push(error); }
    },
    async step(label: string, action: () => Promise<void>) {
      steps.push(label); this.activeStep = label;
      try { await action(); } finally { this.activeStep = undefined; }
    },
  };
  const check = postconditions(harness as unknown as Harness, faults);
  const sync = new Error('missing score'), asyncFault = new Error('clipped status');
  await check('score', () => { throw sync; });
  harness.activeStep = 'results';
  await check('status', () => Promise.reject(asyncFault));
  let reached = false;
  await check('next phone', () => { reached = true; });
  expect(reached).toBe(true);
  expect(faults.map(fault => fault.cause)).toEqual([sync, asyncFault]);
  expect(faults.map(fault => fault.message)).toEqual(['score: missing score', 'status: clipped status']);
  expect(soft).toEqual([sync, asyncFault]);
  expect(steps).toEqual(['score']);
});


it.each(['empty', 'text', 'aria', 'pseudo', 'image', 'name'])('D-430 applies the same strict column rule: %s', async variant => {
  const style = { display: 'block', visibility: 'visible', backgroundImage: 'none', content: 'normal' };
  const element = {
    textContent: variant === 'text' ? ' 1 ' : '  ',
    getAttribute: (name: string) => name === 'aria-hidden' ? (variant === 'aria' ? null : 'true')
      : name === 'aria-label' && variant === 'name' ? 'score' : null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ width: 34, height: 21 }),
    matches: () => variant === 'image',
  };
  const columns: string[] = [], failures: string[] = [];
  vi.stubGlobal('getComputedStyle', (_node: unknown, pseudo?: string) => ({
    ...style, content: variant === 'pseudo' && pseudo === '::before' ? '"1"' : 'normal',
  }));
  const locator = (selector: string) => ({
    innerText: () => Promise.resolve(selector === 'h1' ? 'No stars this time' : '5 points · 0 of 3 stars'),
    count: () => Promise.resolve(1),
    locator,
    evaluateAll: (callback: (rows: unknown[], column: string) => unknown, column: string) => {
      columns.push(column);
      return Promise.resolve(callback([{ querySelectorAll: () => [element] }], column));
    },
  });
  const results = { locator, getByRole: () => ({ locator }) };
  try {
    await coopResults({ getByRole: () => results } as unknown as Page, 1, async (label, assertion) => {
      try { await assertion(); } catch { failures.push(label); }
    });
    expect(columns).toEqual([':scope > strong', ':scope > span:first-child']);
    expect(failures).toEqual(variant === 'empty' ? [] : ['D-430 no per-cook scores', 'D-430 no place numerals']);
  } finally { vi.unstubAllGlobals(); }
});
