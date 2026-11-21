import { describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import type { Harness } from './harness';
import { tvAction, rowDirection, valueDirection, waitSettingsSettled } from './tv-select';
describe('D-355 TV navigation decisions', () => {
  it('moves in reading order and stops on the target', () => {
    expect(rowDirection(['Questions', 'Teams', '○ Start'], 'Questions', '○ Start')).toBe('Down');
    expect(rowDirection(['Questions', 'Teams', '○ Start'], '○ Start', 'Teams')).toBe('Up');
    expect(rowDirection(['Teams'], 'Teams', 'Teams')).toBeNull();
  });
  it('rejects absent targets and stale focus rather than navigating blindly', () => {
    expect(() => rowDirection(['Teams'], 'Teams', 'Missing')).toThrow('Missing TV row');
    expect(() => rowDirection(['Teams'], 'Missing', 'Teams')).toThrow('Missing focused TV row');
  });
  it('changes numeric values in the correct direction', () => {
    expect(valueDirection(10, 30)).toBe('Right');
    expect(valueDirection(30, 10)).toBe('Left');
    expect(valueDirection(10, 10)).toBeNull();
    expect(() => valueDirection(NaN, 10)).toThrow('finite');
  });
});

// PLAT-020: stale outgoing phone lobby controls cannot trigger a second open.
it('acknowledges an already-open TV picker without touching the phone', async () => {
  const host = { getByRole: () => ({ count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true) }) };
  const phone = { getByRole: () => { throw new Error('Outgoing phone lobby must not be clicked'); } };
  await tvAction({ host } as unknown as Harness, phone as unknown as Page, 'Pick a game');
});

it('waits beyond provisional rows until the loading message clears (PLAT-020)', async () => {
  let loading = true;
  const tile = { count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true), locator: () => ({ allTextContents: () => Promise.resolve(loading ? ['Loading settings…'] : []) }) };
  const h = { host: { locator: () => tile }, until: async (done: () => Promise<boolean>) => {
    expect(await done()).toBe(false);
    loading = false;
    expect(await done()).toBe(true);
  } };
  await waitSettingsSettled(h as unknown as Harness);
});

it('starts a settled game without setup rows using Circle (PLAT-022)', async () => {
  let started = false;
  const absent = { count: () => Promise.resolve(0), isVisible: () => Promise.resolve(false) };
  const tile = { count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true), locator: (selector: string) => selector === '.setup-mirror-problem' ? { allTextContents: () => Promise.resolve([]) } : absent };
  const host = {
    locator: (selector: string) => selector.includes('.game-tile') ? tile : absent,
    getByText: () => absent,
    getByRole: () => ({ count: () => Promise.resolve(started ? 0 : 1), isVisible: () => Promise.resolve(!started) }),
  };
  const button = { count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true), click: () => { started = true; return Promise.resolve(); } };
  const phone = { locator: () => ({ locator: () => button }) };
  const h = { host, until: async (done: () => Promise<boolean>) => { expect(await done()).toBe(true); } };
  await tvAction(h as unknown as Harness, phone as unknown as Page, 'Start');
  expect(started).toBe(true);
});
