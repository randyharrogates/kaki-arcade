import { markerFocusDestination } from '../../apps/web/src/tv-selection';
import { transpileModule, ModuleKind } from 'typescript';
import { readFileSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous method contracts. */
import { describe, expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import type { Harness } from './harness';
import type { UntilOptions } from './helpers';
import { installMenuSends, captureControlTraffic, tvAction, categoryLabels, rowDirection, valueDirection, waitSettingsSettled, assertRemoteEffect, remotePress, remoteStep, settingNotch, canContinue, markerHighlight } from './tv-select';
/** CTRL-001: directional remotes deflect a stick; one release is one press. */
function stickPhone(step: () => void): Page {
  const stick = {count:async () => 1,isVisible:async () => true,boundingBox:async () => ({x:0,y:0,width:178,height:178})};
  return {locator: (selector: string) => selector === '.ka-layout-engine:not(.ka-layout-ghost) .ka-motion-parts' ? {count:async () => 0} : {locator: (selector: string) => {
    expect(selector).toBe('[data-part="console-menu-stick"] .ka-stick'); return stick;
  }},mouse:{move:async () => undefined,down:async () => undefined,up:async () => { step(); }}} as unknown as Page;
}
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

it.each([false,true])('starts a settled game without setup rows using Circle (PLAT-022, native clock %s)', async nativeHostClock => {
  let started = false;
  const absent = { count: () => Promise.resolve(0), isVisible: () => Promise.resolve(false) };
  const tile = { count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true), locator: (selector: string) => selector === '.setup-mirror-problem' ? { allTextContents: () => Promise.resolve([]) } : absent };
  const host = {
    ...clockHost(),
    evaluate: async () => null,
    locator: (selector: string) => selector.includes('.game-tile') ? tile : absent,
    getByText: () => absent,
    getByRole: () => ({ count: () => Promise.resolve(started ? 0 : 1), isVisible: () => Promise.resolve(!started) }),
  };
  const button = { count: () => Promise.resolve(1), isVisible: () => Promise.resolve(true), click: () => { started = true; return Promise.resolve(); } };
  const phone = { locator: () => ({ count: async () => 0, locator: () => button }) };
  const install=vi.spyOn(host.clock,'install');
  const h = { nativeHostClock, step: (_label: string, action: () => Promise<void>) => action(), note: () => undefined, confirmStable: async () => true, check: async (_label: string, action: () => Promise<void>) => action(), host, until: async (done: () => Promise<boolean>) => { expect(await done()).toBe(true); } };
  await tvAction(h as unknown as Harness, phone as unknown as Page, 'Start');
  expect(started).toBe(true);
  expect(install).toHaveBeenCalledTimes(nativeHostClock ? 0 : 1);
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
  const h = { step: (_label: string, action: () => Promise<void>) => action(), note: () => undefined, host: clockHost(), until: async (done: () => Promise<boolean>) => {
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
    evaluate: async () => null,
    locator: () => ({ evaluateAll: async () => seat }),
  } as unknown as Page;
  trackClock(host); await host.clock.pauseAt(0);
  const absent = { count: async () => 0, getByRole: () => absent };
  const phone = { locator: () => ({ locator: () => absent }) } as unknown as Page;
  const h = { step: (_label: string, action: () => Promise<void>) => action(), note: () => undefined, host, until: (predicate: () => Promise<boolean>, options: UntilOptions) => until(host, predicate, options) } as unknown as Harness;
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
  const snapshot = (key: unknown) => typeof key === 'string' ? { sequence: presses, entries: [{ sequence: presses, receipt: { connection: 'pressing', stage: 'host-drop', reason: 'view-revision-unmapped' }, raw: 'console-pause' }, { sequence: presses, receipt: { connection: 'follower', stage: 'host-drop' } }] } : { phase: 'playing', age: 123, layoutRevision: '7' };
  const notes: string[] = [];
  const ack = { count: async () => 1, isVisible: async () => presses >= ackOn };
  const phone = {
    evaluate: async (_fn: unknown, key: unknown) => snapshot(key),
    url: () => 'http://phone',
    locator: (selector: string) => selector.includes('phone-game-page') ? ack : { count: async () => 0 },
    getByRole: () => ({ click: async () => { presses++; } }),
  } as unknown as Page;
  const host = { ...clockHost(), evaluate: async (_fn: unknown, key: unknown) => snapshot(key), getByRole: () => ack } as unknown as Page;
  const h = { host, phones: [], evidence, step: (_label: string, action: () => Promise<void>) => action(), note: (key: string) => { notes.push(key); }, until: async (done: () => Promise<boolean>) => {
    if (!await done()) throw new Error('phase wait timed out');
  } } as unknown as Harness;
  const action = tvAction(h, phone, 'Menu');
  if (ackOn <= 5) await action; else await expect(action).rejects.toThrow('five presses');
  expect(presses).toBe(Math.min(ackOn, 5));
  expect(notes.map(note => note.slice(0, note.indexOf(' {')))).toEqual(Array.from({ length: Math.min(ackOn - 1, 5) }, (_, index) =>
    `dropped press: Menu (attempt ${String(index + 1)}, playing, 123 ms since last layout)`));
  expect(notes.every(note => note.includes('view-revision-unmapped') && note.includes('console-pause') && note.includes('follower'))).toBe(true);
  const windows = JSON.parse(await readFile(join(evidence, 'menu-press-receipts.json'), 'utf8')) as { acknowledged: boolean }[];
  expect(windows).toHaveLength(Math.min(ackOn, 5));
  expect(windows.at(-1)?.acknowledged).toBe(ackOn <= 5);
  await rm(evidence, { recursive: true });
});


it('NFR-TEST counts every channel and payload kind in real-second buckets and expires old traffic', () => {
  let now = 0;
  class Channel {
    label: string;
    constructor(label: string) { this.label = label; }
    send(data: unknown) { if (data === 'throw') throw new Error('native error'); }
  }
  const window = {};
  runInNewContext(`(${installMenuSends.toString()})()`, { window, RTCDataChannel: Channel, performance: { now: () => now }, Reflect, Blob, ArrayBuffer });
  const control = new Channel('kaki-control'), other = new Channel('other');
  control.send(JSON.stringify({ t: 'action', data: { control: 'console-pause' } }));
  control.send(JSON.stringify({ t: 'action', data: { control: 'console-pause' } }));
  other.send(JSON.stringify({ t: 'ping' }));
  other.send(new ArrayBuffer(1));
  expect(() => { other.send('throw'); }).toThrow('native error');
  const state = Reflect.get(window, '__uatControlTraffic') as { buckets: Map<number, Map<string, number>> };
  expect([...(state.buckets.get(0)?.values() ?? [])]).toEqual([2, 1, 1, 1]);
  now = 29000;
  other.send('{}');
  expect(state.buckets.size).toBe(2);
  now = 30000;
  other.send('{}');
  expect(state.buckets.has(0)).toBe(false);
});

it('NFR-TEST saves follower traffic, unavailable phones and top three kinds on failure', async () => {
  const evidence = await mkdtemp(join(tmpdir(), 'traffic-'));
  const counts = [{ second: 12, channel: 'other', t: 'ping', control: null, count: 900 }];
  const phones = [
    { url: () => 'follower', evaluate: async () => ({ second: 12, counts }) },
    { url: () => 'closed', evaluate: async () => { throw new Error('closed'); } },
  ];
  const h = { phones, evidence } as unknown as Harness;
  expect(await captureControlTraffic(h, 'slice failure')).toEqual([{ phone: 1, ...counts[0], ratePerSecond: 900 }]);
  const saved = await readFile(join(evidence, 'control-traffic.json'), 'utf8');
  expect(saved).toContain('follower');
  expect(saved).toContain('closed');
  expect(saved).toContain('slice failure');
  await rm(evidence, { recursive: true });
});

it.each([0, 1, 2])('PLAT-020 records %s presses and rejects a two-step highlight as a soft failure', async moves => {
  const { remotePress } = await import('./tv-select');
  let presses = 0;
  const notes: unknown[] = [], faults: string[] = [];
  const before = { group: 'games', index: 0, count: 4, wrap: true };
  const host = { ...clockHost(), evaluate: async () => presses ? { ...before, index: moves } : before } as unknown as Page;
  const phone = stickPhone(() => { presses++; });
  const h = { step: (_label: string, action: () => Promise<void>) => action(), host, confirmStable: (predicate: () => Promise<boolean>) => predicate(), note: (label: string, n: number) => notes.push([label, n]),
    check: async (_label: string, assertion: () => Promise<void>) => { try { await assertion(); } catch (error) { faults.push(String(error)); } },
    until: async (done: () => Promise<boolean>) => { if (!await done()) throw new Error('phase wait timed out'); },
  } as unknown as Harness;
  await remotePress(h, phone, 'Right', async () => moves === 0 || presses > 0, 'One game', { expect: 'move', delta: 1 });
  expect(notes).toEqual([['One game presses', moves === 0 ? 0 : 1]]);
  expect(faults).toHaveLength(moves === 2 ? 1 : 0);
});

it.each([2, 6])('PLAT-020 reports all remote retries including exhaustion (ack on %s)', async ackOn => {
  const { remotePress } = await import('./tv-select');
  let presses = 0;
  const notes: unknown[] = [];
  const button = { count: async () => 1, isVisible: async () => true, click: async () => { presses++; } };
  const phone = { locator: () => ({ count: async () => 0, locator: () => button }) } as unknown as Page;
  const h = { host: clockHost(), step: (_label: string, action: () => Promise<void>) => action(),
    note: (label: string, n: number) => { notes.push([label, n]); },
    until: async (done: () => Promise<boolean>) => { if (!await done()) throw new Error('phase wait timed out'); },
  } as unknown as Harness;
  const result = remotePress(h, phone, 'Circle', async () => presses >= ackOn, 'Choose');
  if (ackOn > 5) await expect(result).rejects.toThrow('five presses'); else await result;
  expect(notes).toEqual([['Choose: undeclared effect; done predicate only (Circle)', 1], ['Choose presses', Math.min(ackOn, 5)]]);
});


describe('PLAT-020/025 declared remote effects', () => {
  const before = { group: 'rows', index: 1, count: 4, wrap: false };
  it('accepts exactly one highlight move', () => {
    expect(() => { assertRemoteEffect({ expect: 'move', delta: 1 }, before, { ...before, index: 2 }, null, null, true); }).not.toThrow();
  });
  it('rejects highlight overshoot', () => {
    expect(() => { assertRemoteEffect({ expect: 'move', delta: 1 }, before, { ...before, index: 3 }, null, null, true); }).toThrow('overshot');
  });
  it('accepts one value notch with stationary focus', () => {
    expect(() => { assertRemoteEffect({ expect: 'value', delta: 1 }, before, before, 1, 2, true); }).not.toThrow();
  });
  it('accepts only the Crew count row changing while Teams retains focus in either direction', () => {
    const toggle = {expect:'value',delta:'toggle'} as const;
    const off = {...before,liftRows:['Job','Teams','Start','Back']};
    const on = {...before,count:5,index:2,liftRows:['Job','Crew count','Teams','Start','Back']};
    expect(() => { assertRemoteEffect(toggle,off,on,0,1,true); }).not.toThrow();
    expect(() => { assertRemoteEffect(toggle,on,off,1,0,true); }).not.toThrow();
    expect(() => { assertRemoteEffect(toggle,off,{...on,index:1},0,1,true); }).toThrow('off Teams');
    expect(() => { assertRemoteEffect(toggle,off,{...on,liftRows:['Job','Other','Teams','Start','Back']},0,1,true); }).toThrow('Only Crew count');
    expect(() => { assertRemoteEffect(toggle,before,on,0,1,true); }).toThrow('membership change');
  });
  it('rejects two value notches and focus drift', () => {
    expect(() => { assertRemoteEffect({ expect: 'value', delta: 1 }, before, before, 1, 3, true); }).toThrow('one notch');
    expect(() => { assertRemoteEffect({ expect: 'value', delta: 1 }, before, { ...before, index: 2 }, 1, 2, true); }).toThrow('moved the highlight');
  });
  it.each(['group', 'open'] as const)('accepts an expected %s and rejects a missing destination', kind => {
    expect(() => { assertRemoteEffect({ expect: kind }, before, null, null, null, true); }).not.toThrow();
    expect(() => { assertRemoteEffect({ expect: kind }, before, null, null, null, false); }).toThrow('remain present');
  });
  it('rejects unexpected group changes during navigation', () => {
    expect(() => { assertRemoteEffect({ expect: 'move', delta: 1 }, before, { ...before, group: 'other', index: 2 }, null, null, true); }).toThrow('group change');
  });
  it('records a retry double move as a soft failure before returning', async () => {
    let presses = 0;
    const faults: string[] = [];
    const host = { ...clockHost(), evaluate: async () => ({ ...before, index: 1 + presses }) };
    const phone = stickPhone(() => { presses++; });
    const h = { host, step: (_label: string, action: () => Promise<void>) => action(), note: () => undefined,
      confirmStable: async (done: () => Promise<boolean>) => { expect(await done()).toBe(true); },
      check: async (_label: string, action: () => Promise<void>) => { try { await action(); } catch (error) { faults.push(String(error)); } },
      until: async (done: () => Promise<boolean>) => { if (!await done()) throw new Error('phase wait timed out'); },
    } as unknown as Harness;
    await remotePress(h, phone, 'Down', async () => presses >= 2, 'retry', { expect: 'move', delta: 1 });
    expect(presses).toBe(2);
    expect(faults).toHaveLength(1);
    expect(faults[0]).toContain('overshot');
  });
});

it.each([false, true])('PLAT-020 late open retry detects option mutation: %s', async toggled => {
  let presses = 0;
  const faults: string[] = [];
  const host = { ...clockHost(), evaluate: async () => presses === 0 ? null : JSON.stringify([
    { focused: 'true', value: presses > 1 && toggled ? '✓ Life' : 'Life' },
  ]) };
  const button = { count: async () => 1, isVisible: async () => true, click: async () => { presses++; } };
  const phone = { locator: () => ({ count: async () => 0, locator: () => button }) } as unknown as Page;
  const h = { host, step: (_label: string, action: () => Promise<void>) => action(), note: () => undefined,
    confirmStable: async () => true,
    check: async (_label: string, action: () => Promise<void>) => { try { await action(); } catch (error) { faults.push(String(error)); } },
    until: async (done: () => Promise<boolean>) => { if (!await done()) throw new Error('phase wait timed out'); },
  } as unknown as Harness;
  // Destination appears during the first expired wait; acknowledgement arrives after retry.
  await remotePress(h, phone, 'Circle', async () => presses >= 2, 'Open categories', { expect: 'open' });
  expect(presses).toBe(2);
  expect(faults).toHaveLength(toggled ? 1 : 0);
  if (toggled) expect(faults[0]).toContain('retry acted inside the opened group');
});

it('RZ-007 refusal requires the original row notch', () => {
  const focus = { group: 'rows', index: 1, count: 4, wrap: false };
  expect(() => { assertRemoteEffect({ expect: 'state' }, focus, focus, 1, 1, true); }).not.toThrow();
  expect(() => { assertRemoteEffect({ expect: 'state' }, focus, focus, 1, 2, true); }).toThrow('changed row value');
});

it.each([1, 2])('RZ-007 remote refusal reads before/after notch %s', async afterNotch => {
  let presses = 0, reads = 0;
  const faults: string[] = [];
  const focus = { group: 'rows', index: 1, count: 4, wrap: false };
  const host = { ...clockHost(), evaluate: async (_fn: unknown, key: unknown) => {
    if (key === 'Down') return focus;
    if (!String(_fn).includes('querySelector')) return 100;
    reads++;
    return presses ? afterNotch : 1;
  } };
  const phone = stickPhone(() => { presses++; });
  const h = { host, step: (_label: string, action: () => Promise<void>) => action(), note: () => undefined,
    confirmStable: async () => true,
    check: async (_label: string, action: () => Promise<void>) => { try { await action(); } catch (error) { faults.push(String(error)); } },
    until: async (done: () => Promise<boolean>) => { expect(await done()).toBe(true); },
  } as unknown as Harness;
  await remotePress(h, phone, 'Right', async () => presses > 0, 'Hard is refused', { expect: 'state' });
  expect(reads).toBe(2);
  expect(faults).toHaveLength(afterNotch === 1 ? 0 : 1);
});

 it('qualifies D-424 titles by tab and excludes aggregate rows (RZ-007)', () => {
  expect(categoryLabels('Singapore', ['✓ All of Singapore', '□ Food', '✓ Life'])).toEqual(['Singapore · Food', 'Singapore · Life']);
  expect(categoryLabels('Around the world', ['□ Mixed', '✓ Life'])).toEqual(['Around the world · Life']);
  expect(() => categoryLabels('Singapore', ['□ Life'])).toThrow('aggregate');
  expect(() => categoryLabels('Singapore', ['□ All of Singapore', '□ Singapore · Life'])).toThrow('unqualified');
});

// DATA-002 / PLAT-006: step 10 visits two volume rows then the cyclic Detail select.
it('reads 5% volume notches and Detail option indices without treating a wrap as one signed notch', async () => {
  const focus = { group: 'rows', index: 0, count: 3, wrap: true };
  const read = async (select: { selectedIndex: number } | null, output: string) => {
    const row = { querySelector: (selector: string) => selector === 'select' ? select : { textContent: output } };
    const document = { querySelector: (selector: string) => selector.includes('tv-setting-option') ? null : row };
    const host = { evaluate: (fn: () => number) => runInNewContext(`(${fn.toString()})()`, { document }) as number } as unknown as Page;
    return settingNotch(host);
  };
  expect(await read(null, '50%')).toBe(10);
  expect(await read(null, '45%')).toBe(9);
  expect(await read({ selectedIndex: 0 }, '')).toBe(0);
  expect(await read({ selectedIndex: 2 }, '')).toBe(2);
  expect(() => { assertRemoteEffect({ expect: 'value', delta: -1 }, focus, focus, 0, 2, true); }).toThrow('one notch');
  expect(() => { assertRemoteEffect({ expect: 'value', delta: 1 }, focus, focus, 0, 1, true); }).not.toThrow();
  expect(() => { assertRemoteEffect({ expect: 'value', delta: 1 }, focus, focus, 0, 2, true); }).toThrow('one notch');
});

it('PERF-030 Continue phase probes ignore prepared, inert and outgoing results', async () => {
  for (const ancestor of ['[inert]', '[data-prepared]', '.outgoing', '.rz-results-outgoing']) {
    const hidden = { closest: (selector: string) => selector.includes(ancestor) ? {} : null };
    const board = { closest: () => null, querySelector: () => ({ textContent: 'Round complete' }) };
    const document = { querySelectorAll: (selector: string) => selector.startsWith('main') ? [hidden] : selector === '.rz-results' ? [board] : [] };
    const h = { host: { evaluate: (fn: () => unknown) => Promise.resolve(runInNewContext(`(${fn.toString()})()`, { document })) } };
    expect(await canContinue(h as unknown as Harness)).toBe(true);
  }
});
it('PERF-030 soak phase probe ignores prepared Results and keeps live play', () => {
  const source = readFileSync(new URL('../../uat/perf/X-08-soak.mjs', import.meta.url), 'utf8');
  const body = source.slice(source.indexOf('const readPhase = () => {') + 'const readPhase = () => {'.length, source.indexOf("Reflect.set(window, '__soakPlaying'"));
  const probe = body.slice(0, body.lastIndexOf('};'));
  for (const ancestor of ['[inert]', '[data-prepared]', '.outgoing']) {
    const prepared = { closest: (selector: string) => selector.includes(ancestor) ? {} : null, getAttribute: () => 'Results' };
    const game = { closest: () => null, getAttribute: () => 'Game screen' };
    const document = { querySelectorAll: () => [prepared, game], querySelector: (selector: string) => selector === '[data-tr-texture-bytes]' ? { __trView: { phase: 'play' } } : null };
    expect(runInNewContext(`(() => {${probe}})()`, { document, game: 'tabao-rush' })).toMatchObject({ main: 'Game screen', phase: 'play' });
  }
});

it.each([['Up',0,-1],['Down',0,1],['Left',-1,0],['Right',1,0]] as const)('CTRL-001 remote %s deflects and releases the stick once', async (key,x,y) => {
  const phone = stickPhone(() => undefined);
  const move = vi.fn(), down = vi.fn(), up = vi.fn();
  Object.assign(phone.mouse,{move,down,up});
  await remoteStep(phone,key);
  expect(move.mock.calls).toEqual([[89,89],[89+x*178/3,89+y*178/3,{steps:3}]]);
  expect(down).toHaveBeenCalledOnce(); expect(up).toHaveBeenCalledOnce();
});

it.each(['Up','Down', 'CrossColumnUp', 'CrossColumnDown'] as const)('PLAT-025 %s marker focus is acknowledged through the leader phone', async key => {
  const source = readFileSync(new URL('./tv-select.ts', import.meta.url), 'utf8');
  const start = source.indexOf('export async function focusMarker(');
  const body = source.slice(start, source.indexOf('export async function moveMarker(', start)).replace('export ', '');
  const direction = key.endsWith('Up') ? 'Up' : 'Down';
  let seat = direction === 'Up' ? 2 : 1;
  const wanted = direction === 'Up' ? 1 : 2;
  const calls: string[] = [];
  const marker = {getAttribute: async (name: string) => name === 'data-team' ? (key === 'CrossColumnDown' ? '1' : '0') : String(seat === wanted)};
  const focus = {count: async () => 1, getAttribute: async (name: string) => name === 'data-team' ? (key === 'CrossColumnUp' ? '1' : '0') : String(seat)};
  const h = {host:{locator:(selector:string) => selector.includes('data-seat') ? marker : focus}};
  const phone = {};
  const invoke = runInNewContext(transpileModule(body + '\nfocusMarker;', {compilerOptions:{module:ModuleKind.ESNext}}).outputText, {
    assert: {ok: (value: unknown) => { expect(value).toBeTruthy(); }, fail: (message: string) => { throw Error(message); }},
    focusedMarkerSeat: () => Promise.resolve(String(seat)),
    remotePress: async (received: unknown, device: unknown, direction: string, done: () => Promise<boolean>) => {
      expect(received).toBe(h); expect(device).toBe(phone); calls.push(direction); seat = wanted; expect(await done()).toBe(true);
    },
  }) as (h:unknown, phone:unknown, seat:number) => Promise<void>;
  await invoke(h, phone, wanted);
  expect(calls).toEqual([direction]);
});

it.each([[3, 1], [3, 1, 2], [1, 3, 2, 1], [5, 1, 1, 1]])('PLAT-025 D-466 UAT and app agree on every vertical marker destination for %j', (...counts: number[]) => {
  const players = counts.flatMap((count, team) => Array.from({ length: count }, (_, row) => ({ id: `${String(team)}-${String(row)}`, team, seat: row + 1 })));
  for (const player of players) for (const key of ['Up', 'Down'] as const) {
    const markers = players.map(p => ({ ...p, focused: p.id === player.id }));
    const expected = markerHighlight(markers, key).expected;
    expect(expected === undefined || expected < 0 ? null : players[expected]?.id,
      `${counts.join('/')} ${player.id} ${key}`).toBe(markerFocusDestination(players, player.id, `Arrow${key}`));
  }
});
