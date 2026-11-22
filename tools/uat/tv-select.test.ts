import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous method contracts. */
import { describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import type { Harness } from './harness';
import type { UntilOptions } from './helpers';
import { tvAction, rowDirection, valueDirection, waitSettingsSettled } from './tv-select';
const clockHost = () => ({ clock: { runFor: async () => undefined, install: async () => undefined, pauseAt: async () => undefined, resume: async () => undefined }, evaluate: async () => 100 });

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
    ...clockHost(),
    locator: (selector: string) => selector.includes('.game-tile') ? tile : absent,
    getByText: () => absent,
    getByRole: () => ({ count: () => Promise.resolve(started ? 0 : 1), isVisible: () => Promise.resolve(!started) }),
  };
  const button = { count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true), click: () => { started = true; return Promise.resolve(); } };
  const phone = { locator: () => ({ count: async () => 0, locator: () => button }) };
  const h = { host, until: async (done: () => Promise<boolean>) => { expect(await done()).toBe(true); } };
  await tvAction(h as unknown as Harness, phone as unknown as Page, 'Start');
  expect(started).toBe(true);
});

it.each(['question', 'results'])('does not press Continue after the scoreboard already left for %s (RZ-032)', async phase => {
  const { trackClock } = await import('./helpers');
  let paused = false;
  const host = {
    clock: { runFor: async () => undefined, install: async () => undefined, pauseAt: async () => { paused = true; }, resume: async () => { paused = false; } },
    evaluate: async () => { expect(paused).toBe(true); return phase; },
  } as unknown as Page;
  trackClock(host); await host.clock.install(); await host.clock.pauseAt(0);
  const phone = { locator: () => { throw new Error('must not press the next question'); } } as unknown as Page;
  await tvAction({ host } as unknown as Harness, phone, 'Continue');
  expect(paused).toBe(true);
});

it('acknowledges progress while waiting for a scoreboard remote (RZ-032)', async () => {
  const { remotePress } = await import('./tv-select');
  let moved = false;
  const button = { count: async () => 0, isVisible: async () => false, click: async () => { throw new Error('stale remote'); } };
  const phone = { locator: () => ({ locator: () => button }) } as unknown as Page;
  const h = { host: clockHost(), until: async (done: () => Promise<boolean>) => {
    expect(await done()).toBe(false); moved = true; expect(await done()).toBe(true);
  } } as unknown as Harness;
  await remotePress(h, phone, 'Circle', async () => moved, 'Continue');
});

it('advances a paused TV while marker focus and the remote are absent (PLAT-025)', async () => {
  const { trackClock, until } = await import('./helpers');
  const { focusedMarkerSeat, remotePress } = await import('./tv-select');
  let seat: string | null = null;
  let steps = 0;
  const host = {
    clock: {
      install: async () => undefined, pauseAt: async () => undefined, resume: async () => undefined,
      runFor: async () => { steps++; seat = '2'; },
    },
    locator: () => ({ evaluateAll: async () => seat }),
  } as unknown as Page;
  trackClock(host); await host.clock.pauseAt(0);
  const absent = { count: async () => 0, getByRole: () => absent };
  const phone = { locator: () => ({ locator: () => absent }) } as unknown as Page;
  const h = { host, until: (predicate: () => Promise<boolean>, options: UntilOptions) => until(host, predicate, options) } as unknown as Harness;
  expect(await focusedMarkerSeat(h)).toBeNull();
  // No phone click is possible: progress arrives during the remote-mounted wait.
  await remotePress(h, phone, 'Down', async () => await focusedMarkerSeat(h) !== null, 'Focus team marker 2');
  expect(steps).toBe(1);
  expect(await focusedMarkerSeat(h)).toBe('2');
});

// Non-DOM double checks the serialised phase predicate against outgoing layers.
it('requires an incoming game node to acknowledge team Start (PLAT-022, PLAT-025)', async () => {
  const { teamMatchStarted } = await import('./tv-select');
  let layers: boolean[] = [];
  const host = { locator: () => ({ evaluateAll: async (predicate: (nodes: unknown[]) => boolean) =>
    predicate(layers.map(outgoing => ({ closest: () => outgoing ? {} : null }))) }) };
  const h = { host } as unknown as Harness;
  expect(await teamMatchStarted(h)).toBe(false);
  layers = [true];
  expect(await teamMatchStarted(h)).toBe(false);
  layers = [true, false];
  expect(await teamMatchStarted(h)).toBe(true);
});

it.each([2, 6])('PLAT-023 reports every dropped Menu press and bounds retries (ack on %s)', async ackOn => {
  const evidence = await mkdtemp(join(tmpdir(), 'menu-receipts-'));
  let presses = 0;
  const snapshot = (key: unknown) => typeof key === 'string' ? { sequence: presses, entries: [{ sequence: presses, receipt: { stage: 'host-drop', reason: 'view-revision-unmapped' }, raw: 'console-pause' }] } : { phase: 'playing', age: 123, layoutRevision: '7' };
  const notes: string[] = [];
  const ack = { count: async () => 1, isVisible: async () => presses >= ackOn };
  const phone = {
    evaluate: async (_fn: unknown, key: unknown) => snapshot(key),
    url: () => 'http://phone',
    locator: (selector: string) => selector.includes('phone-game-page') ? ack : { count: async () => 0 },
    getByRole: () => ({ click: async () => { presses++; } }),
  } as unknown as Page;
  const host = { ...clockHost(), evaluate: async (_fn: unknown, key: unknown) => snapshot(key), getByRole: () => ack } as unknown as Page;
  const h = { host, evidence, step: (_label: string, action: () => Promise<void>) => action(), note: (key: string) => { notes.push(key); }, until: async (done: () => Promise<boolean>) => {
    if (!await done()) throw new Error('phase wait timed out');
  } } as unknown as Harness;
  const action = tvAction(h, phone, 'Menu');
  if (ackOn <= 5) await action; else await expect(action).rejects.toThrow('five presses');
  expect(presses).toBe(Math.min(ackOn, 5));
  expect(notes.map(note => note.slice(0, note.indexOf(' {')))).toEqual(Array.from({ length: Math.min(ackOn - 1, 5) }, (_, index) =>
    `dropped press: Menu (attempt ${String(index + 1)}, playing, 123 ms since last layout)`));
  expect(notes.every(note => note.includes('view-revision-unmapped') && note.includes('console-pause'))).toBe(true);
  const windows = JSON.parse(await readFile(join(evidence, 'menu-press-receipts.json'), 'utf8')) as { acknowledged: boolean }[];
  expect(windows).toHaveLength(Math.min(ackOn, 5));
  expect(windows.at(-1)?.acknowledged).toBe(ackOn <= 5);
  await rm(evidence, { recursive: true });
});
