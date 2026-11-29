import { roomHasFestival, roomCostume } from './festival-costumes';
import { firstInRoom } from './first-in-room';
import type { HostSnapshotInput } from '@kaki/platform';
import { createSessionAdapter } from './session-adapter';
import type { LoadedGame, SessionDisplay } from './session-adapter';
import { loadGame } from './game-registry';
import { selectionLevels } from '../../../games/tabao-rush/src/level-select';
import { readFileSync } from 'node:fs';
import { gameMetas } from './game-registry';
import { CLOSED_ROOM_REASON } from './team-setup';
import { describe, expect, it, vi } from 'vitest';
import { HOST_STORAGE_KEY } from '@kaki/platform';
import type { HostMessage } from '@kaki/protocol';
import type { HostCredentials } from '@kaki/platform';
import { PROTOCOL_VERSION as v } from '@kaki/protocol';
import { createHost } from './host';
import { localPlayer } from './local-player';
import type { DialCallbacks, HostDependencies } from './host';
import { lobbyView } from './view-model';
import type { LobbyView, LobbyInput } from './view-model';

function fixture() {
  let now = 100;
  let next = 0;
  const tasks = new Map<number, { callback(): void; at: number }>();
  const values = new Map<string, string>();
  let callbacks: DialCallbacks | undefined;
  let lifecycle: ((event?: 'pageshow' | 'pagehide' | 'hidden') => void) | undefined;
  let token = 0;
  const credentials = { code: 'H7KQ9MXR', hostToken: 'host-private-value-1234567890123456' };
  const stop = vi.fn();
  const dial = vi.fn<HostDependencies['dial']>((saved, cb, register) => {
    callbacks = cb; register(stop);
    return Promise.resolve({ credentials: saved ?? credentials, reopened: saved !== undefined, stop });
  });
  const deps: HostDependencies = {
    clock: { now: () => now, schedule: (callback, delay) => { const id = ++next; tasks.set(id, { callback, at: now + delay }); return id; }, cancel: handle => { if (typeof handle === 'number') tasks.delete(handle); } },
    storage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => { values.set(key, value); }, removeItem: key => { values.delete(key); } },
    mintToken: () => `seat-private-${String(++token).padStart(24, '0')}`,
    lifecycle: { subscribe: callback => { lifecycle = callback; return () => { lifecycle = undefined; }; } },
    dial,
  };
  function advance(ms: number): void {
    now += ms;
    for (const [id, task] of tasks) if (task.at <= now) { tasks.delete(id); task.callback(); }
  }
  const views: LobbyView[] = [];
  const make = (observe?: (input: Omit<LobbyInput, 'origin'>) => void) => createHost(deps, input => { views.push(lobbyView({ ...input, origin: 'https://arcade.example' })); observe?.(input); });
  const peer = () => ({ sendHost: vi.fn(() => true), bindIdentity: vi.fn(), close: vi.fn() });
  return { deps, dial, credentials, stop, views, make, peer, values, advance,
    get callbacks() { if (!callbacks) throw new Error('No dial'); return callbacks; },
    lifecycle: (event: 'pageshow' | 'pagehide' | 'hidden') => { lifecycle?.(event); },
  };
}
describe('host wiring (PLAT-001, PLAT-004, PLAT-009, PLAT-010)', () => {
  it('PLAT-009 flushes on disposal and never rewrites a subsequently cleared record', async () => {
    const f = fixture(); const host = f.make(); await host.start();
    f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei Ling' });
    // Clearing before passive route cleanup races its intentional final flush.
    f.values.delete(HOST_STORAGE_KEY);
    host.stop();
    expect(f.values.get(HOST_STORAGE_KEY)).toContain('Mei Ling');
    expect(f.stop).toHaveBeenCalled();
    f.values.delete(HOST_STORAGE_KEY);
    f.lifecycle('pagehide'); f.lifecycle('hidden'); f.lifecycle('pageshow');
    f.advance(120001);
    await host.start();
    expect(f.values.has(HOST_STORAGE_KEY)).toBe(false);
    const next = f.make(); await next.start();
    expect(f.dial.mock.calls.at(-1)?.[0]).toBeUndefined();
    next.stop();
  });
  it('creates a room, authenticates joins, measures quality and expires held seats', async () => {
    const f = fixture(); const host = f.make(); await host.start();
    expect(f.views.at(-1)?.codeGroups).toEqual(['H7KQ', '9MXR']);
    const peer = f.peer(); f.callbacks.peer('a', peer);
    f.callbacks.control('a', { v, t: 'hello', name: 'Mei Ling' });
    expect(peer.bindIdentity).toHaveBeenCalledOnce();
    f.callbacks.quality('a', { quality: 'weak', path: 'direct', medianMs: 120, p95Ms: 150, loss: 0 });
    expect(f.views.at(-1)?.seats[0]).toMatchObject({ name: 'Mei Ling', number: 1, leader: true, connection: 'Weak' });
    f.callbacks.dropped('a');
    expect(f.views.at(-1)?.seats[0]?.connection).toBe('Seat held');
    f.advance(120001);
    expect(f.views.at(-1)?.seats[0]?.occupied).toBe(false);
    host.stop();
  });
  it('accepts a shared unlock from a seated guest on the active cook picker only', async () => {
    const f = fixture();
    let picking = false;
    f.deps.session = { start: () => Promise.resolve(), inGamePhase: (id, phase) => id === 'tabao-rush' && phase === 'pick' && picking };
    const host = f.make();
    const names = ['Mei', 'Nur', 'Kavi', 'Jun', 'Sora', 'Rani', 'Yue', 'Mina'];
    const roster = Object.fromEntries(names.map((name, i) => [name, String(i + 1).repeat(64)]));
    let release!: (response: Response) => void;
    const fetch = vi.fn<typeof globalThis.fetch>().mockReturnValueOnce(new Promise(resolve => { release = resolve; }))
      .mockResolvedValueOnce(new Response(null, { status: 403 })).mockResolvedValueOnce(Response.json(roster));
    vi.stubGlobal('isSecureContext', false); vi.stubGlobal('fetch', fetch);
    const submit = (id: string) => { f.callbacks.control(id, { v, t: 'action', rev: 0, viewRev: null, data: { control: 'festival-unlock', code: 'example' } }); };
    try {
      await host.start();
      for (const [id, name] of [['a', 'Fern'], ['b', 'Sam'], ['c', 'Bo']] as const) {
        f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name });
      }
      submit('a'); expect(fetch).not.toHaveBeenCalled();
      host.leaderInput('a', 'open');
      for (let i = 0; i < gameMetas.length && host.picker.focus !== 'tabao-rush'; i++) { f.advance(200); host.leaderInput('a', 'next'); }
      host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
      submit('b'); expect(fetch).not.toHaveBeenCalled();
      picking = true;
      submit('unknown'); expect(fetch).not.toHaveBeenCalled();
      submit('a'); submit('a'); submit('b'); submit('c');
      expect(fetch).toHaveBeenCalledTimes(2);
      await new Promise(resolve => setTimeout(resolve, 0));
      submit('b'); await vi.waitFor(() => { expect(roomHasFestival()).toBe(true); });
      expect(fetch).toHaveBeenCalledTimes(3);
      release(new Response(null, { status: 403 }));
      expect(roomCostume('jun')).toBe(roster.Jun);
      f.callbacks.control('b', { v, t: 'leave' });
      expect(roomHasFestival()).toBe(true);
      expect(f.values.get(HOST_STORAGE_KEY) ?? '').not.toContain('example');
    } finally { host.stop(); vi.unstubAllGlobals(); }
  });
  it('restores seats, names, colours and leader on reload with the same credentials', async () => {
    const f = fixture(); const host = f.make(); await host.start();
    f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei Ling' });
    f.callbacks.peer('b', f.peer()); f.callbacks.control('b', { v, t: 'hello', name: 'Arjun' });
    f.lifecycle('hidden'); host.stop();
    const stored = f.values.get(HOST_STORAGE_KEY);
    expect(stored).toContain('Mei Ling');
    const restored = f.make(); await restored.start();
    expect(f.dial.mock.calls.at(-1)?.[0]).toEqual(f.credentials);
    expect(f.views.at(-1)?.seats.slice(0, 2).map(s => [s.number, s.name, s.colour, s.leader])).toEqual([
      [1, 'Mei Ling', f.views[2]?.seats[0]?.colour, true], [2, 'Arjun', f.views[2]?.seats[1]?.colour, false],
    ]);
    expect(f.views.at(-1)?.seats[0]?.connection).toBe('Seat held');
    const snapshot: unknown = JSON.parse(stored ?? '{}');
    const seatToken = (snapshot as { room: { players: { seatToken: string }[] } }).room.players[0]?.seatToken;
    const peer = f.peer(); f.callbacks.peer('returned', peer);
    f.callbacks.control('returned', { v, t: 'resume', seatToken });
    expect(peer.bindIdentity).toHaveBeenCalledWith(seatToken);
    expect(f.views.at(-1)?.seats[0]?.connection).toBe('Connected');
    restored.stop();
  });
  it('buffers peers and controls received during authenticated reopen', async () => {
    const f = fixture(); const host = f.make(); await host.start(); host.stop();
    f.dial.mockImplementationOnce((credentials, cb, register) => {
      register(f.stop); cb.peer('early', f.peer()); cb.control('early', { v, t: 'hello', name: 'Arjun' });
      return Promise.resolve({ credentials: credentials ?? f.credentials, reopened: true, stop: f.stop });
    });
    const restored = f.make(); await restored.start();
    expect(f.views.at(-1)?.seats[0]?.name).toBe('Arjun'); restored.stop();
  });
  it('keeps a snapshot after transient restore failure and retries it', async () => {
    const f = fixture(); const host = f.make(); await host.start(); host.stop();
    const stored = f.values.get(HOST_STORAGE_KEY);
    f.dial.mockRejectedValueOnce(new Error('offline'));
    const restored = f.make(); await restored.start();
    expect(f.views.at(-1)?.pairing).toBe('unreachable');
    expect(f.values.get(HOST_STORAGE_KEY)).toBe(stored);
    await restored.start(); expect(f.views.at(-1)?.pairing).toBe('ready'); restored.stop();
  });
  it('shows unreachable on failed creation, then retry creates one room', async () => {
    const f = fixture(); f.dial.mockRejectedValueOnce(new Error('offline'));
    const host = f.make(); await host.start();
    expect(f.views.at(-1)?.retry).toBe(true);
    await host.start(); expect(f.views.at(-1)?.pairing).toBe('ready'); host.stop();
  });
  it('shows definitive expiry rather than silently replacing the room', async () => {
    const f = fixture(); const host = f.make(); await host.start(); host.stop();
    f.dial.mockRejectedValueOnce(new Error('room-expired'));
    const restored = f.make(); await restored.start();
    expect(f.views.at(-1)?.pairing).toBe('expired');
    expect(f.values.has(HOST_STORAGE_KEY)).toBe(false);
    await restored.start(true); expect(f.views.at(-1)?.pairing).toBe('ready'); restored.stop();
  });
  it('refuses a restore whose acknowledgement names different credentials', async () => {
    const f = fixture(); const host = f.make(); await host.start(); host.stop();
    f.dial.mockResolvedValueOnce({ credentials: { ...f.credentials, code: '9MXRH7KQ' }, reopened: true, stop: f.stop });
    const restored = f.make(); await restored.start();
    expect(f.views.at(-1)?.pairing).toBe('expired');
    expect(f.views.at(-1)?.qrPayload).toBe('');
    expect(f.values.has(HOST_STORAGE_KEY)).toBe(false);
    restored.stop();
  });
  it('stops the replaced host without a final write, and ignores late peer events', async () => {
    const f = fixture(); const host = f.make(); await host.start();
    f.callbacks.state('replaced');
    expect(f.views.at(-1)?.pairing).toBe('replaced');
    f.callbacks.state('ready');
    expect(f.views.at(-1)?.pairing).toBe('replaced');
    expect(f.stop).toHaveBeenCalled();
    host.stop();
    f.callbacks.control('a', { v, t: 'hello', name: 'Late' });
    expect(f.values.has(HOST_STORAGE_KEY)).toBe(false);
  });
  it('stops a pending dial on disposal and does not publish its late result', async () => {
    const f = fixture();
    let finish: ((result: { credentials: HostCredentials; reopened: boolean; stop(): void }) => void) | undefined;
    f.dial.mockImplementationOnce((_saved, _cb, register) => { register(f.stop); return new Promise(resolve => { finish = resolve; }); });
    const host = f.make(); const starting = host.start();
    await Promise.resolve(); host.stop();
    const count = f.views.length;
    finish?.({ credentials: f.credentials, reopened: false, stop: f.stop }); await starting;
    expect(f.views).toHaveLength(count); expect(f.stop).toHaveBeenCalled();
  });
  it('never renders or logs secret credentials from creation, joins or restore', async () => {
    const log = vi.spyOn(console, 'log'); const error = vi.spyOn(console, 'error'); const warn = vi.spyOn(console, 'warn');
    try {
      const f = fixture(); const host = f.make(); await host.start();
      f.callbacks.peer('private-connection', f.peer()); f.callbacks.control('private-connection', { v, t: 'hello', name: 'Mei Ling' });
      host.stop(); const restored = f.make(); await restored.start(); restored.stop();
      const rendered = JSON.stringify(f.views);
      for (const secret of [f.credentials.hostToken, 'seat-private-', 'private-connection', 'seatToken', 'hostToken', 'roomToken']) expect(rendered).not.toContain(secret);
      expect(log).not.toHaveBeenCalled(); expect(error).not.toHaveBeenCalled(); expect(warn).not.toHaveBeenCalled();
    } finally { log.mockRestore(); error.mockRestore(); warn.mockRestore(); }
  });
  it('continues without storage when browser storage is denied', async () => {
    const f = fixture(); f.deps.storage.getItem = () => { throw new Error('denied'); };
    f.deps.storage.setItem = () => { throw new Error('denied'); };
    const host = f.make(); await host.start(); expect(f.views.at(-1)?.pairing).toBe('ready'); host.stop();
  });
});

it('requires three consecutive changed quality reports and publishes only label changes', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei Ling' });
  const report = (quality: 'good' | 'weak') => { f.callbacks.quality('a', { quality, path: 'direct', medianMs: 20, p95Ms: 30, loss: 0 }); };
  report('good'); const count = f.views.length;
  report('weak'); report('good'); report('weak'); report('weak');
  expect(f.views.length).toBe(count);
  report('weak'); expect(f.views.length).toBe(count + 1);
  expect(f.views.at(-1)?.seats[0]?.connection).toBe('Weak'); host.stop();
});
it('backs off at 1, 2, 4 seconds, honours Retry-After, resets on success and retries online', async () => {
  const f = fixture(); let online: (() => void) | undefined;
  f.deps.online = { subscribe(callback) { online = callback; return () => { online = undefined; }; } };
  const successful = f.dial.getMockImplementation();
  if (!successful) throw new Error('Missing dial');
  f.dial.mockRejectedValue(new Error('offline'));
  const host = f.make(); await host.start();
  const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
  for (const [delay, calls] of [[1000, 2], [2000, 3], [4000, 4]] as const) {
    f.advance(delay - 1); await settle(); expect(f.dial).toHaveBeenCalledTimes(calls - 1);
    f.advance(1); await settle(); expect(f.dial).toHaveBeenCalledTimes(calls);
  }
  f.dial.mockRejectedValueOnce(Object.assign(new Error('rate-limited'), { retryAfterMs: 120000 }));
  online?.(); await settle(); expect(f.dial).toHaveBeenCalledTimes(5);
  online?.(); await settle(); expect(f.dial).toHaveBeenCalledTimes(5);
  f.dial.mockImplementation(successful);
  f.advance(120000); await settle(); expect(f.views.at(-1)?.pairing).toBe('ready');
  const peer = f.peer(); f.callbacks.peer('a', peer);
  f.callbacks.control('a', { v, t: 'hello', name: 'Mei Ling' });
  f.callbacks.state('reconnecting'); f.advance(60000); await settle();
  expect(f.dial).toHaveBeenCalledTimes(6); expect(peer.close).not.toHaveBeenCalled();
  expect(f.views.at(-1)?.seats[0]?.name).toBe('Mei Ling');
  f.callbacks.state('ready'); host.stop();
});
it('keeps a not-allowed restore in replaced despite restore completion', async () => {
  const f = fixture(); const original = f.make(); await original.start(); original.stop();
  f.dial.mockImplementationOnce((_saved, callbacks) => { callbacks.state('replaced'); return Promise.reject(new Error('not-allowed')); });
  const host = f.make(); await host.start();
  expect(f.views.at(-1)?.pairing).toBe('replaced'); f.advance(60000);
  expect(f.dial).toHaveBeenCalledTimes(2); host.stop();
});
it('caps exponential retries at 30 seconds, then spaces creations after the eighth by a minute', async () => {
  const f = fixture(); f.dial.mockRejectedValue(new Error('offline'));
  const host = f.make(); await host.start();
  const settle = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
  for (const delay of [1000, 2000, 4000, 8000, 16000, 30000, 30000, 60000, 60000]) {
    const count = f.dial.mock.calls.length;
    f.advance(delay - 1); await settle(); expect(f.dial).toHaveBeenCalledTimes(count);
    f.advance(1); await settle(); expect(f.dial).toHaveBeenCalledTimes(count + 1);
  }
  host.stop();
});
it('retries a transient restore automatically and preserves the original credentials', async () => {
  const f = fixture(); const original = f.make(); await original.start(); original.stop();
  f.dial.mockRejectedValueOnce(new Error('offline'));
  const host = f.make(); await host.start();
  expect(f.views.at(-1)?.pairing).toBe('unreachable');
  f.advance(1000); for (let i = 0; i < 20; i++) await Promise.resolve();
  expect(f.dial.mock.calls.at(-1)?.[0]).toEqual(f.credentials);
  expect(f.views.at(-1)?.pairing).toBe('ready'); host.stop();
});
it('does not publish quality for an unseated or held connection', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer());
  const report = { quality: 'good' as const, path: 'direct' as const, medianMs: 20, p95Ms: 30, loss: 0 };
  let count = f.views.length;
  f.callbacks.quality('a', report); expect(f.views).toHaveLength(count);
  f.callbacks.control('a', { v, t: 'hello', name: 'Mei Ling' });
  expect(f.views.at(-1)?.seats[0]?.connection).toBe('Good');
  f.callbacks.dropped('a'); count = f.views.length;
  f.callbacks.quality('a', report); expect(f.views).toHaveLength(count); host.stop();
});

it('C-16 start rejection uses picker failure, results and picker retain the room players (PLAT-022)', async () => {
  const f = fixture(); f.deps.session = { start: vi.fn().mockRejectedValue(new Error('offline')), stop: vi.fn() };
  const host = f.make(); await host.start(); f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v: 1, t: 'hello', name: 'Fern' });
  for (const input of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', input); }
  await Promise.resolve(); await Promise.resolve();
  expect(host.picker.screen).toBe('start'); expect(host.picker.error).toContain('Could not load');
  const players = host.room.players;
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } }); expect(host.room.phase).toBe('results');
  host.sessionEvent({ type: 'picker' }); expect(host.picker.screen).toBe('picker'); expect(host.room.players).toEqual(players); expect(host.room.phase).toBe('lobby'); host.stop();
});

it('PLAT-022 any current seated player can return from results at the current picker revision', async () => {
  const f = fixture(); const stop = vi.fn(); f.deps.session = { start: vi.fn().mockResolvedValue(undefined), stop };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  for (const input of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', input); }
  await Promise.resolve(); const players = host.room.players;
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  host.leaderInput('stranger', 'open'); host.leaderInput('a', 'open', host.picker.revision - 1);
  expect(host.room.phase).toBe('results');
  host.leaderInput('b', 'open'); expect(host.room.phase).toBe('lobby'); expect(host.picker.screen).toBe('picker');
  expect(host.room.players).toEqual(players); expect(stop).toHaveBeenCalled(); host.stop();
});
it('retiring a pending start clears starting and ignores its late completion', async () => {
  const f = fixture(); let finish: () => void = () => undefined;
  f.deps.session = { start: () => new Promise<void>(resolve => { finish = resolve; }), stop: vi.fn() };
  const host = f.make(); await host.start(); f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const input of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', input); }
  expect(host.picker.screen).toBe('starting'); f.callbacks.state('expired');
  expect(host.picker.screen).toBe('start'); finish(); await Promise.resolve(); expect(host.room.phase).toBe('lobby'); host.stop();
});

it.each(['previous', 'next', 'select', 'back'] as const)('PLAT-022 results input %s cannot return to picker', async input => {
  const f = fixture(); f.deps.session = { start: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
  const host = f.make(); await host.start(); f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const action of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  await Promise.resolve(); host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  host.leaderInput('a', input); expect(host.room.phase).toBe('results'); expect(host.picker.screen).not.toBe('picker'); host.stop();
});
it('PLAT-022 play again starts the same game with the same room players', async () => {
  const f = fixture(); const start = vi.fn().mockResolvedValue(undefined); f.deps.session = { start, stop: vi.fn() };
  const host = f.make(); await host.start(); f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const action of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  await Promise.resolve(); const players = host.room.players;
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } }); host.leaderInput('a', 'start');
  await Promise.resolve(); expect(start).toHaveBeenCalledTimes(2);
  expect(start.mock.calls[1]?.[0]).toBe(start.mock.calls[0]?.[0]); expect(host.room.players).toEqual(players); expect(host.room.phase).toBe('playing'); host.stop();
});
it('PLAT-022 leaving starting when the last seat leaves cancels the pending session', async () => {
  const f = fixture(); let finish: () => void = () => undefined; const stop = vi.fn();
  f.deps.session = { start: () => new Promise<void>(resolve => { finish = resolve; }), stop };
  const host = f.make(); await host.start(); f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const action of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  stop.mockClear(); f.callbacks.dropped('a'); f.advance(120001); expect(host.picker.screen).toBe('lobby'); expect(stop).toHaveBeenCalled();
  finish(); await Promise.resolve(); expect(host.room.phase).toBe('lobby'); host.stop();
});

it('PLAT-024 stale results back action cannot interrupt a new start', async () => {
  const f = fixture(); const stop = vi.fn();
  f.deps.session = { start: () => new Promise(() => undefined), stop };
  const host = f.make(); await host.start(); f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const action of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  stop.mockClear(); host.returnToPicker(); expect(stop).not.toHaveBeenCalled(); expect(host.picker.screen).toBe('starting'); host.stop();
});

it('D-099 preserves linked players and session, refuses new peers and offers a new room after quit', async () => {
  const f = fixture(); const stop = vi.fn(); const command = vi.fn();
  f.deps.session = { start: vi.fn().mockResolvedValue(undefined), stop, command };
  const host = f.make(); await host.start(); const peer = f.peer();
  f.callbacks.peer('a', peer); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  stop.mockClear(); f.callbacks.state('expired');
  expect(stop).not.toHaveBeenCalled(); expect(peer.close).not.toHaveBeenCalled();
  expect(host.room.phase).toBe('playing'); expect(host.room.players).toHaveLength(1);
  expect(f.views.at(-1)?.codeGroups).toEqual([]); expect(f.views.at(-1)?.newRoom).toBe(false);
  const stranger = f.peer(); f.callbacks.peer('new', stranger); expect(stranger.close).toHaveBeenCalledOnce();
  f.callbacks.state('ready'); expect(f.views.at(-1)?.pairing).toBe('closed-room');
  host.keyboard('pause'); expect(command).toHaveBeenCalledWith('pause', 'seat-1');
  host.sessionEvent({ type: 'picker', returnToSetup: true });
  expect(host.picker.screen).toBe('lobby'); expect(f.views.at(-1)?.newRoom).toBe(true);
  expect(peer.sendHost).toHaveBeenCalledWith(expect.objectContaining({ t: 'picker-state', screen: 'lobby', reason: CLOSED_ROOM_REASON }));
  f.callbacks.control('new', { v, t: 'hello', name: 'Stranger' }); expect(host.room.players).toHaveLength(1);
  host.stop();
});
it('PLAT-023 phone pause is authenticated, and any connected player can use the pause controls', async () => {
  const f = fixture(); const command = vi.fn(); const control = vi.fn(); f.deps.session = { start: vi.fn().mockResolvedValue(undefined), command, control };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  control.mockClear();
  const action = (id: string, control: string) => { f.callbacks.control(id, { v, t: 'action', rev: 0, viewRev: 0, data: { control } }); };
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  action('stranger', 'console-pause'); expect(command).not.toHaveBeenCalled();
  action('b', 'console-pause'); expect(command).toHaveBeenLastCalledWith('pause', 'seat-2');
  host.sessionEvent({ type: 'paused', paused: true }); command.mockClear();
  action('b', 'console-resume'); expect(command).toHaveBeenCalledWith('resume', 'seat-2');
  action('b', 'console-setup'); expect(command).toHaveBeenCalledWith('setup', 'seat-2');
  action('a', 'console-resume'); expect(command).toHaveBeenCalledWith('resume', 'seat-1');
  command.mockClear(); action('b', 'console-quit'); expect(command).toHaveBeenCalledWith('quit', 'seat-2');
  action('a', 'console-quit'); expect(command).toHaveBeenCalledWith('quit', 'seat-1');
  expect(control).not.toHaveBeenCalled(); host.stop();
});
it('PLAT-009 checkpoints completed scores once and restores them after an interrupted round', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  const results = { mode: 'coop' as const, score: 16, players: [{ id: 'seat-1', score: 16, place: 1, joinedMidGame: false }] };
  host.sessionEvent({ type: 'results', results }); host.sessionEvent({ type: 'results', results });
  const firstGame = host.picker.focus;
  host.returnToPicker(); f.advance(1000); host.leaderInput('a', 'next');
  const secondGame = host.picker.focus;
  expect(secondGame).not.toBe(firstGame);
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  host.sessionEvent({ type: 'results', results: { ...results, players: [{ id: 'seat-1', score: 7, place: 1, joinedMidGame: false }] } });
  host.returnToPicker();
  // Another completed round of the second game accumulates only there.
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  host.sessionEvent({ type: 'results', results });
  host.returnToPicker(); host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  f.lifecycle('pagehide');
  const beforeReload = JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}') as { scores: unknown };
  expect(beforeReload.scores).toEqual({ 'seat-1': { [firstGame]: 16, [secondGame]: 23 } });
  host.stop();
  const restored = f.make(); await restored.start(); f.lifecycle('hidden');
  const saved = JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}') as { scores: unknown; results: unknown };
  expect(saved.scores).toEqual(beforeReload.scores); expect(saved.results).toEqual([results]);
  expect(restored.room.phase).toBe('lobby'); restored.stop();
});

it.each(['left', 'expired'])('PLAT-009 clears completed scores when a seat is %s', async reason => {
  const f = fixture(); const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  host.sessionEvent({ type: 'results', results: { mode: 'coop', score: 16, players: [{ id: 'seat-1', score: 16, place: 1, joinedMidGame: false }] } });
  host.returnToPicker(); f.advance(1000); host.leaderInput('a', 'next');
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [{ id: 'seat-1', score: 7, place: 1, joinedMidGame: false }] } });
  f.lifecycle('pagehide');
  expect(Object.keys((JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}') as { scores: Record<string, object> }).scores['seat-1'] ?? {})).toHaveLength(2);
  host.returnToPicker();
  if (reason === 'left') f.callbacks.control('a', { v, t: 'leave' });
  else { f.callbacks.dropped('a'); f.advance(120001); }
  f.callbacks.peer('new', f.peer()); f.callbacks.control('new', { v, t: 'hello', name: 'New player' });
  f.lifecycle('pagehide');
  expect(JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}')).toMatchObject({ scores: {} });
  host.stop();
});

it('PLAT-011 unauthorised removal bypasses session and team input', async () => {
  const f = fixture(); const control = vi.fn();
  f.deps.session = { start: vi.fn().mockResolvedValue(undefined), control };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  for (const action of ['open', 'next', 'next', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
  host.teamInput('a', 'teams-toggle');
  f.advance(200); host.leaderInput('a', 'start');
  const setup = host.teamSetup;
  expect(setup).not.toBeNull();
  if (!setup) throw new Error('Missing team setup');
  expect(setup).toMatchObject({ screen: 'teams', enabled: true, players: [{ seat: 1, team: 0 }, { seat: 2, team: 1 }] });
  control.mockClear();
  f.callbacks.control('b', { v, t: 'action', rev: 0, viewRev: setup.revision, data: { control: 'remove-player', seat: 1 } });
  expect(control).not.toHaveBeenCalled();
  expect(host.teamSetup).toMatchObject({ screen: setup.screen, enabled: setup.enabled, players: setup.players });
  expect(host.room.players).toHaveLength(2); host.stop();
});

it('PLAT-011 room-players and every shell outbound message keep all three phones’ identities private', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  const phones = [f.peer(), f.peer(), f.peer()];
  const ids = ['a', 'b', 'c']; const browsers = ids.map(id => `browser-private-${id}-123456789`);
  for (let i = 0; i < 3; i++) {
    const id = ids[i], peer = phones[i]; if (!id || !peer) throw new Error('Missing phone');
    f.callbacks.peer(id, peer); f.callbacks.control(id, { v, t: 'hello', name: `Phone ${String(i + 1)}`, browserId: browsers[i] });
  }
  const tokens = phones.map(peer => (peer.sendHost.mock.calls as unknown as [HostMessage][]).find(([m]) => m.t === 'seat')?.[0]).map(m => m?.t === 'seat' ? m.seatToken : '');
  for (const [index, peer] of phones.entries()) for (const [message] of peer.sendHost.mock.calls as unknown as [HostMessage][]) {
    const wire = JSON.stringify(message); expect(wire).not.toContain('browserId');
    for (const browser of browsers) expect(wire).not.toContain(browser);
    for (const [owner, token] of tokens.entries()) if (owner !== index || message.t !== 'seat') expect(wire).not.toContain(token);
  }
  expect(JSON.stringify(phones[0]?.sendHost.mock.calls)).toContain('room-players'); host.stop();
});
it('PLAT-035 waiting status never ends the match or returns the room to the lobby', async () => {
  const f = fixture(); const stopSession = vi.fn(); const updateRoom = vi.fn(); f.deps.session = { start: () => Promise.resolve(undefined), stop: stopSession, updateRoom };
  const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei' });
  host.sessionEvent({ type: 'paused', paused: true }); stopSession.mockClear();
  host.sessionEvent({ type: 'waiting', message: 'Waiting for Randy to rejoin', countdown: 3 });
  expect(stopSession).not.toHaveBeenCalled(); expect(updateRoom).toHaveBeenLastCalledWith(expect.objectContaining({ phase: 'paused' })); host.stop();
});

it('PLAT-034 publishes the exact claim notice for five seconds and never for same-browser return', async () => {
  const f = fixture(); const inputs: Omit<LobbyInput, 'origin'>[] = [];
  const host = createHost(f.deps, input => inputs.push(input)); await host.start();
  f.callbacks.peer('original', f.peer());
  f.callbacks.control('original', { v, t: 'hello', name: 'Mei', browserId: 'original-browser-123456' });
  f.callbacks.dropped('original'); f.callbacks.peer('fresh', f.peer());
  f.callbacks.control('fresh', { v, t: 'hello', name: 'New', browserId: 'fresh-browser-123456' });
  f.callbacks.control('fresh', { v, t: 'action', rev: 0, viewRev: null, data: { control: 'rejoin-seat', seat: 1 } });
  expect(inputs.at(-1)?.rejoinNotice).toEqual({ id: 1, text: 'Mei is back on a new phone' });
  f.advance(4999); expect(inputs.at(-1)?.rejoinNotice?.id).toBe(1);
  f.advance(1); expect(inputs.at(-1)?.rejoinNotice).toBeNull();
  f.callbacks.peer('return', f.peer());
  f.callbacks.control('return', { v, t: 'hello', name: 'Mei', browserId: 'original-browser-123456' });
  expect(inputs.at(-1)?.rejoinNotice).toBeNull(); host.stop();
});

it('PLAT-036 / PP-034 rotates only completed starts, menu results and Play again use the real host hand-off', async () => {
  const f = fixture(); const music = vi.fn(); f.deps.music = music;
  let finish = () => { /* Replaced by session start. */ };
  f.deps.session = { start: () => new Promise<void>(resolve => { finish = resolve; }), stop: vi.fn() };
  const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const action of ['open', 'next', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  expect(host.picker.focus).toBe('peek-poker');
  expect(music).not.toHaveBeenCalledWith('music-b-arcade');
  finish(); await Promise.resolve();
  expect(music).toHaveBeenLastCalledWith('music-b-arcade');
  host.sessionEvent({ type: 'paused', paused: true });
  host.sessionEvent({ type: 'paused', paused: false });
  expect(music).toHaveBeenLastCalledWith('music-b-arcade');
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  expect(music).toHaveBeenLastCalledWith('music-a-kopitiam');
  host.playAgain(); finish(); await Promise.resolve();
  expect(music).toHaveBeenLastCalledWith('music-c-gamelan');
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
  host.returnToPicker(); expect(music).toHaveBeenLastCalledWith('music-a-kopitiam');
  host.stop();
  const saved = JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}') as { musicRotation?: Record<string, number> };
  expect(saved.musicRotation?.['peek-poker']).toBe(0);
});

it('PLAT-036 a throwing music player cannot fail Start', async () => {
  const f = fixture(); const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  f.deps.music = () => { throw new Error('music scheduling'); };
  f.deps.session = { start: () => Promise.resolve(), stop: vi.fn() };
  const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  for (const action of ['open', 'next', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  await Promise.resolve(); await Promise.resolve();
  expect(host.room.phase).toBe('playing');
  expect(warning).toHaveBeenCalledTimes(1);
  host.stop(); warning.mockRestore();
});

it('PLAT-030 authenticates menu keys, forwards actor authority and rejects gameplay/stale menu presses', async () => {
  const f = fixture(); const menu = vi.fn(); f.deps.menuInput = menu;
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  const press = (id: string, key = 'Enter') => { f.callbacks.control(id, { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key } }); };
  press('b'); expect(menu).not.toHaveBeenCalled();
  host.roomInput({ type: 'phase', phase: 'paused', allowRunningJoin: false });
  press('stranger'); press('b', 'KeyJ'); expect(menu).not.toHaveBeenCalled();
  press('b', 'ArrowDown'); expect(menu).toHaveBeenLastCalledWith('ArrowDown', false);
  press('a'); expect(menu).toHaveBeenLastCalledWith('Enter', true);
  menu.mockClear(); host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  press('b'); expect(menu).not.toHaveBeenCalled(); host.stop();
});

it.each([0, 1, 2])('PLAT-006 / PLAT-020 real phone dispatch shares controls on picker, start, settings and results for game %i', async index => {
  const f = fixture(); const menu = vi.fn(); f.deps.menuInput = menu;
  const start = vi.fn().mockResolvedValue(undefined);
  f.deps.session = { start };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  const check = () => {
    for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape']) {
      menu.mockClear();
      f.callbacks.control('b', { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key } });
      expect(menu).toHaveBeenCalledExactlyOnceWith(key, false); menu.mockClear();
      f.callbacks.control('a', { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key } });
      expect(menu).toHaveBeenCalledExactlyOnceWith(key, true);
    }
  };
  host.settingsView({ kind: 'console-settings', screen: 'settings', selected: 0, detail: 'Auto', music: 50, effects: 50 });
  check();
  f.advance(200); host.leaderInput('a', 'open'); expect(host.picker.screen).toBe('picker'); check();
  for (let step = 0; step < index; step++) { f.advance(200); host.leaderInput('a', 'next'); }
  f.advance(200); host.leaderInput('a', 'select'); expect(host.picker.screen).toBe('start');
  const press = (id: string, key: string) => { f.callbacks.control(id, { v, t: 'action', rev: 0, viewRev: host.teamSetup?.revision ?? null, data: { control: 'console-menu', key } }); };
  const hasSetup = host.teamSetup !== null;
  if (hasSetup) {
    expect(host.teamSetup).toMatchObject({ screen: 'choice', enabled: false, focus: { row: 0, option: null } });
    press('b', 'ArrowDown'); expect(host.teamSetup.focus).toEqual({ row: 1, option: null });
    press('b', 'ArrowUp'); expect(host.teamSetup.focus).toEqual({ row: 0, option: null });
    expect(start).not.toHaveBeenCalled();
    press('a', 'ArrowDown'); expect(host.teamSetup.focus).toEqual({ row: 1, option: null });
    press('a', 'ArrowUp'); expect(host.teamSetup.focus).toEqual({ row: 0, option: null });
    press('a', 'ArrowRight'); expect(host.teamSetup.enabled).toBe(true);
    press('a', 'ArrowLeft'); expect(host.teamSetup.enabled).toBe(false);
    press('a', 'Enter'); expect(host.teamSetup.enabled).toBe(true);
    f.advance(200); press('a', 'Escape'); expect(host.picker.screen).toBe('picker');
    f.advance(200); host.leaderInput('a', 'select');
    expect(host.teamSetup.enabled).toBe(false);
    press('a', 'ArrowDown'); // Start follows the optional Teams row.
  } else check();
  f.advance(200);
  if (hasSetup) press('b', 'Enter');
  else {
    menu.mockClear(); press('a', 'Enter');
    expect(menu).toHaveBeenCalledExactlyOnceWith('Enter', true);
    host.leaderInput('a', 'start'); // The console menu maps Enter to Start.
  }
  expect(start).toHaveBeenCalledExactlyOnceWith(gameMetas[index]?.id, expect.anything(), undefined, expect.objectContaining({ firstInRoom: true }));
  await Promise.resolve();
  expect(host.room.phase).toBe('playing');
  host.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } }); check();
  host.stop();
});

it('PLAT-025 stale settings cannot admit console-menu keys during team assignment', async () => {
  const f = fixture(); const menu = vi.fn(); f.deps.menuInput = menu;
  f.deps.session = { start: vi.fn().mockResolvedValue(undefined), control: vi.fn() };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  host.settingsView({ kind: 'console-settings', screen: 'settings', selected: 0, detail: 'Auto', music: 50, effects: 50 });
  for (const action of ['open', 'next', 'next', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
  host.teamInput('a', 'teams-toggle'); f.advance(200); host.leaderInput('a', 'start');
  expect(host.teamSetup?.screen).toBe('teams');
  host.settingsView({ kind: 'console-settings', screen: 'lobby', selected: 0, detail: 'Auto', music: 50, effects: 50 });
  for (const key of ['Enter', 'Escape', 'ArrowLeft']) f.callbacks.control('a', { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key } });
  expect(menu).not.toHaveBeenCalled(); host.stop();
});

it('PLAT-020 clears stale Settings before returning on a starting screen', async () => {
  const f = fixture(); const menu = vi.fn(); f.deps.menuInput = menu;
  f.deps.session = { start: () => new Promise<void>(() => undefined), stop: vi.fn() };
  const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  host.settingsView({ kind: 'console-settings', screen: 'settings', selected: 0, detail: 'Auto', music: 50, effects: 50 });
  for (const action of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', action); }
  expect(host.picker.screen).toBe('starting');
  expect(host.room.phase).toBe('lobby');
  host.settingsView({ kind: 'console-settings', screen: 'lobby', selected: 0, detail: 'Auto', music: 50, effects: 50 });
  f.callbacks.control('a', { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key: 'Enter' } });
  expect(menu).not.toHaveBeenCalled(); host.stop();
});

it('TR-054 a pre-round back request returns to the existing setup with the same seats', async () => {
  const f = fixture(); f.deps.session = { start: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
  const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei' });
  for (const input of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', input); }
  await Promise.resolve(); await Promise.resolve();
  const players = host.room.players;
  host.sessionEvent({ type: 'picker', returnToSetup: true });
  expect(host.picker.screen).toBe('start'); expect(host.room.phase).toBe('lobby'); expect(host.room.players).toEqual(players);
  host.stop();
});

it('TR-063 selector Start and Back do not rotate; a prepared selected round rotates once', async () => {
  const f = fixture(), music = vi.fn(); f.deps.music = music;
  f.deps.session = { start: vi.fn().mockResolvedValue(undefined), stop: vi.fn() };
  const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei' });
  for (const input of ['open', 'select', 'start'] as const) { f.advance(200); host.leaderInput('a', input); }
  await Promise.resolve(); await Promise.resolve();
  expect(music).not.toHaveBeenCalledWith('music-b-arcade');
  host.sessionEvent({ type: 'picker', returnToSetup: true });
  f.advance(200); host.leaderInput('a', 'start');
  await Promise.resolve(); await Promise.resolve();
  expect(music).not.toHaveBeenCalledWith('music-c-gamelan');
  host.sessionEvent({ type: 'waiting', message: null, countdown: null, roundStarted: true });
  expect(music).toHaveBeenLastCalledWith('music-b-arcade');
  host.stop();
});

it('PLAT-006 routes TV commands through a connected participant when the local seat watches', async () => {
  const f = fixture(); const command = vi.fn();
  f.deps.session = { start: vi.fn().mockResolvedValue(undefined), command };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, {v,t:'hello',name:id}); }
  host.joinLocal(localPlayer());
  for (const action of ['open','next','next','select','start'] as const) { f.advance(200); host.leaderInput('a',action); }
  await Promise.resolve();
  f.callbacks.dropped('a');
  host.keyboard('pause');
  expect(command).toHaveBeenCalledWith('pause','seat-2');
  host.stop();
});

it('RZ-032 D-355 routes scoreboard Circle for authenticated seats', async () => {
  const control = vi.fn(), command = vi.fn();
  const f = fixture(); f.deps.session = { start: vi.fn().mockResolvedValue(undefined), control, command };
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  for (const action of ['open','next','next','select','start'] as const) { f.advance(150); host.leaderInput('a', action); }
  await Promise.resolve();
  control.mockClear();
  const press = (id: string, key: string) => { f.callbacks.control(id, { v, t: 'action', rev: 7, viewRev: 9, data: { control: 'console-menu', key } }); };
  press('b', 'Enter'); expect(control).toHaveBeenCalledExactlyOnceWith('b', expect.objectContaining({ data: { control: 'continue', value: 'next' } })); control.mockClear();
  press('unknown', 'Enter'); press('a', 'Escape');
  expect(control).not.toHaveBeenCalled();
  press('a', 'Enter'); expect(control).toHaveBeenCalledWith('a', expect.objectContaining({ rev: 7, viewRev: 9, data: { control: 'continue', value: 'next' } }));
  for (const id of ['a', 'b']) f.callbacks.control(id, {v, t:'action', rev:7, viewRev:9, data:{control:'console-pause'}});
  expect(command.mock.calls).toEqual([['pause','seat-1'],['pause','seat-2']]); host.stop();
});


it('PLAT-024 PLAT-025 TV keyboard arrows focus and move a held team marker', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  for (const id of ['a', 'b', 'c', 'd']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  for (const action of ['open', 'next', 'next', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
  host.teamInput('a', 'teams-toggle'); f.advance(200); host.leaderInput('a', 'start');
  expect(host.teamSetup?.screen).toBe('teams');
  expect(host.teamSetup?.markerFocus).toBeUndefined();
  expect(host.selectionKey('ArrowUp')).toBe(true);
  const target = host.teamSetup?.markerFocus;
  expect(target).toBe('seat-3');
  expect(host.teamSetup?.players.find(p => p.id === target)?.team).toBe(0);
  expect(host.selectionKey('Enter')).toBe(true);
  expect(host.teamSetup?.markerHeld).toBe(true);
  expect(host.selectionKey('ArrowRight')).toBe(true);
  expect(host.teamSetup?.players.find(p => p.id === target)?.team).toBe(1);
  host.stop();
});

it('PLAT-025 closing Teams before a refusal expires sends no timer view', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  const peer = f.peer(); f.callbacks.peer('a', peer); f.callbacks.control('a', { v, t: 'hello', name: 'a' });
  f.callbacks.peer('b', f.peer()); f.callbacks.control('b', { v, t: 'hello', name: 'b' });
  for (const action of ['open', 'next', 'next', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
  host.teamInput('a', 'teams-toggle'); f.advance(200); host.leaderInput('a', 'start');
  f.callbacks.control('a', { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key: 'Enter' } });
  expect(JSON.stringify(peer.sendHost.mock.calls)).toContain('"notice":"Press again"');
  host.selectionKey('Escape');
  expect(host.teamSetup).toBeNull();
  peer.sendHost.mockClear(); f.advance(3000);
  expect(peer.sendHost).not.toHaveBeenCalledWith(expect.objectContaining({ t: 'view' }));
  host.stop();
});

it('PLAT-024 reports seated phone presses before menu routing, including non-leaders', async () => {
  const f = fixture();
  const phonePress = vi.fn();
  f.deps.phonePress = phonePress;
  const host = f.make(); await host.start();
  for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  expect(phonePress).not.toHaveBeenCalled();
  const press = (id: string) => { f.callbacks.control(id, { v, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key: 'ArrowDown' } }); };
  press('unknown'); expect(phonePress).not.toHaveBeenCalled();
  press('a'); press('b'); expect(phonePress).toHaveBeenCalledTimes(2);
  f.callbacks.control('a', { v, t: 'picker-input', revision: host.picker.revision, input: 'open' });
  expect(phonePress).toHaveBeenCalledTimes(3);
  host.stop();
});


it.each(['started', 'second-seat', 'invalid-teams', 'throwing', 'production'] as const)('PLAT-025 PLAT-006 passive team Start receipt: %s', async scenario => {
  const f = fixture(); const start = vi.fn().mockResolvedValue(undefined);
  f.deps.session = { start };
  const receipt = vi.fn((value: Parameters<NonNullable<typeof globalThis.__kakiTeamStartReceipt>>[0]) => {
    if (scenario === 'throwing') throw new Error('Observer failed');
    // Observers receive copies, never the live setup players.
    value.players.length = 0;
  });
  vi.stubGlobal('__kakiTeamStartReceipt', receipt);
  vi.stubEnv('DEV', scenario !== 'production');
  const host = f.make();
  try {
    await host.start();
    for (const id of ['a', 'b']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
    for (const action of ['open', 'next', 'next', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
    host.teamInput('a', 'teams-toggle'); f.advance(200); host.leaderInput('a', 'start');
    const setup = host.teamSetup;
    if (setup?.screen !== 'teams') throw new Error('Missing team assignment');
    if (scenario === 'invalid-teams') setup.players.splice(0, setup.players.length, ...setup.players.map(player => ({ ...player, team: 0 as const })));
    const actor = scenario === 'second-seat' ? 'b' : 'a';
    f.callbacks.control(actor, { v, t: 'action', rev: 0, viewRev: setup.revision, data: { control: 'teams-start' } });
    const accepted = scenario !== 'invalid-teams';
    expect(start).toHaveBeenCalledTimes(accepted ? 1 : 0);
    if (scenario === 'production') expect(receipt).not.toHaveBeenCalled();
    else {
      expect(receipt).toHaveBeenCalledTimes(1);
      expect(receipt).toHaveBeenCalledWith(expect.objectContaining({ seq: 1,
        actorSeat: actor === 'a' ? 1 : 2, leaderSeat: 1, accepted,
        reason: accepted ? 'started' : 'invalid-teams', teamCount: 2 }));
    }
    if (!accepted) expect(setup.players).toHaveLength(2);
  } finally { host.stop(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); }
});

it('PLAT-025 team Start observation stays behind the production-eliminated DEV guard', () => {
  const source = readFileSync(new URL('./host.ts', import.meta.url), 'utf8');
  expect(source).toMatch(/if \(import.meta.env.DEV\) \{\s*try \{\s*globalThis\.__kakiTeamStartReceipt\?\./);
  expect(source.match(/globalThis\.__kakiTeamStartReceipt/g)).toHaveLength(1);
});

it('PLAT-025 production host bundle omits the team Start observer', async () => {
  const { build } = await import('vite');
  const result = await build({ configFile: false, logLevel: 'silent', define: { 'import.meta.env.DEV': 'false' },
    build: { write: false, minify: false, rolldownOptions: { input: 'apps/web/src/host.ts',
      external: id => !id.endsWith('/apps/web/src/host.ts') && id !== 'apps/web/src/host.ts', preserveEntrySignatures: 'strict' } } });
  if (!('output' in result)) throw new Error('Expected build output');
  expect(result.output.filter(chunk => chunk.type === 'chunk').map(chunk => chunk.code).join('\n')).not.toContain('__kakiTeamStartReceipt');
});

it('PLAT-025 TR-052 TR-058 four players can start Wok Kaki versus with the default hint setting', async () => {
  const f = fixture();
  let shown: SessionDisplay | null = null;
  const adapter = createSessionAdapter({
    load: async id => ({ game: await loadGame(id) as LoadedGame }),
    prepare: () => { throw new Error('Start must use the prepared setup'); },
    assets: () => Promise.resolve(), seed: () => 70,
    display: value => { shown = value; }, event: () => { /* Fixture. */ },
    frames: { subscribe: () => () => { /* Fixture. */ } },
    transport: { sendLayout: () => true, sendPrivateView: () => true, fence: () => undefined, status: () => undefined, subscribe: () => () => { /* Fixture. */ } },
  });
  f.deps.session = adapter;
  const host = f.make(); await host.start();
  for (const id of ['a', 'b', 'c', 'd']) { f.callbacks.peer(id, f.peer()); f.callbacks.control(id, { v, t: 'hello', name: id }); }
  for (const action of ['open', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
  await vi.waitFor(() => { expect(host.teamSetup?.settings?.loading).not.toBe(true); });
  expect(host.teamSetup?.settings?.fields[0]).toMatchObject({ id: 'stationHints', value: false });
  host.selectionKey('ArrowDown');
  host.selectionKey('ArrowRight');
  await vi.waitFor(() => { expect(host.teamSetup?.settings?.loading).not.toBe(true); });
  expect(host.teamSetup).toMatchObject({ screen: 'choice', enabled: true, settings: { fields: [{ id: 'stationHints', value: false }] } });
  host.selectionKey('ArrowDown'); f.advance(200); host.selectionKey('Enter');
  expect(host.teamSetup).toMatchObject({ screen: 'teams', teamCount: 2 });
  expect(host.teamSetup?.players.map(p => p.team).sort()).toEqual([0, 0, 1, 1]);
  host.teamInput('a', 'teams-start');
  await Promise.resolve(); await Promise.resolve();
  await vi.waitFor(() => { expect(shown?.view).toMatchObject({ phase: 'level-select', versus: true, levelSelect: { teams: true, index: 0 } }); });
  expect(selectionLevels(true)).toHaveLength(3);
  expect(host.room.players.map(p => p.team).sort()).toEqual(['blue', 'blue', 'red', 'red']);
  host.stop();
});


it('PLAT-025 reports only setup rejections as settings load failures', async () => {
  const f = fixture(); const failure = new Error('setup loader unavailable');
  const report = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  f.deps.session = { setup: () => Promise.reject(failure), start: vi.fn() };
  const host = f.make();
  try {
    await host.start();
    f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei' });
    for (const action of ['open', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
    await Promise.resolve(); await Promise.resolve();
    expect(host.teamSetup?.settings?.problem).toBe('Settings could not be loaded. Go back and try again.');
    expect(report).toHaveBeenCalledExactlyOnceWith('Game settings setup failed', failure);
  } finally { host.stop(); report.mockRestore(); }
});

it('PLAT-025 surfaces host follow-up exceptions without relabelling them as loader failures', async () => {
  const f = fixture(); const failure = new Error('host presentation failed');
  let surfaced: unknown;
  const pending = Promise.resolve({ context: { teams: true, data: {}, saved: null }, schema: { fields: [] } });
  const originalThen = pending.then.bind(pending);
  vi.spyOn(pending, 'then').mockImplementation((fulfilled, rejected) => {
    const result = originalThen(fulfilled, rejected);
    // Observe the host's otherwise unhandled rejection without changing its outcome.
    void result.catch((error: unknown) => { surfaced = error; });
    return result;
  });
  f.deps.session = { setup: () => pending, start: vi.fn() };
  let failPresentation = false;
  const host = f.make(input => { if (failPresentation && input.teamSetup?.settings === null) throw failure; });
  await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Mei' });
  for (const action of ['open', 'select'] as const) { f.advance(200); host.leaderInput('a', action); }
  failPresentation = true;
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  expect(surfaced).toBe(failure);
  expect(host.teamSetup?.settings).toBeNull();
  failPresentation = false; host.stop();
});

it.each([
  [false, true, true],
  [true, false, true],
])('TR-055 checkpoints first-run eligibility through round sequence %j', async (...signals) => {
  const f = fixture(); const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  const game = host.picker.focus;
  let cleared = false;
  for (const signal of signals) {
    host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
    host.sessionEvent({ type: 'results', results: { mode: 'players', clearsFirstRun: signal, players: [{ id: 'seat-1', place: 1, score: 1, joinedMidGame: false }] } });
    cleared ||= signal;
    f.advance(1000);
    const saved = JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}') as HostSnapshotInput;
    expect(saved.firstRunDone).toEqual(cleared ? [game] : []);
    expect(firstInRoom(saved, game)).toBe(!cleared);
    host.returnToPicker();
  }
  host.stop();
});
it('TR-055 restores versus-only first-run history alongside its scores', async () => {
  const f = fixture(); const host = f.make(); await host.start();
  f.callbacks.peer('a', f.peer()); f.callbacks.control('a', { v, t: 'hello', name: 'Fern' });
  const game = host.picker.focus;
  host.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
  host.sessionEvent({ type: 'results', results: { mode: 'players', clearsFirstRun: false, players: [{ id: 'seat-1', place: 1, score: 7, joinedMidGame: false }] } });
  host.stop();
  const restored = f.make(); await restored.start(); f.lifecycle('hidden');
  const saved = JSON.parse(f.values.get(HOST_STORAGE_KEY) ?? '{}') as HostSnapshotInput;
  expect(saved.scores).toEqual({ 'seat-1': { [game]: 7 } });
  expect(saved.firstRunDone).toEqual([]); expect(firstInRoom(saved, game)).toBe(true);
  restored.stop();
});
