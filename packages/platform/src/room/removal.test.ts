import { expect, it } from 'vitest';
import { applyHostEvent, applyPhoneEvent, createRoom, publicRoom, LOCAL_CONNECTION } from './room';
import { createHostSnapshotStore, restoreHost } from '../reconnect/host-store';
import { Clock, CODE, MemoryStorage, SECRET } from '../reconnect/testing.fixture';
const token = (n: number) => String(n).repeat(32);
const identity = (n: number) => ({ connectionId: `c${String(n)}`, deviceId: `d${String(n)}`, browserId: token(n), seat: n });
function room() {
  let state = createRoom();
  for (let n = 1; n <= 3; n++) state = applyPhoneEvent(state, identity(n), { type: 'join', name: null, seatToken: token(n + 3) }, 1000).state;
  return state;
}
it('PLAT-011 host removes leader, frees seat and elects the next leader through the leave path', () => {
  const result = applyHostEvent(room(), { type: 'remove', seat: 1 }, 1000);
  expect(result.state.players.map(p => p.seat)).toEqual([2, 3]);
  expect(result.state.leader).toBe(2);
  expect(result.effects).toContainEqual({ type: 'player-left', seat: 1 });
  expect(result.effects).toContainEqual({ type: 'close', connectionId: 'c1', reason: 'removed' });
});
it('PLAT-011 only the connected leader can remove another player', () => {
  const state = room();
  for (const [actor, target] of [[2, 3], [1, 1]]) {
    expect(applyPhoneEvent(state, identity(actor ?? 0), { type: 'remove', seat: target }, 1000).result.ok).toBe(false);
  }
  const removed = applyPhoneEvent(state, identity(1), { type: 'remove', seat: 3 }, 1000).state;
  expect(removed.players).toHaveLength(2);
  expect(JSON.stringify(publicRoom(removed))).not.toContain('blocked');
  expect(JSON.stringify(publicRoom(removed))).not.toContain('browserId');
});
it('PLAT-011 allows a removed browser to join and resume its new seat, while refusing its old token', () => {
  const state = applyHostEvent(room(), { type: 'remove', seat: 3 }, 1000).state;
  const fresh = { ...identity(3), connectionId: 'new', deviceId: 'new' };
  const joined = applyPhoneEvent(state, fresh, { type: 'join', name: null, seatToken: token(8) }, 1001);
  expect(joined.result.ok).toBe(true);
  expect(joined.state.players.at(-1)?.seatToken).toBe(token(8));
  const dropped = applyHostEvent(joined.state, { type: 'disconnect', seat: 3 }, 1002).state;
  expect(applyPhoneEvent(dropped, fresh, { type: 'resume', seatToken: token(8) }, 1003).result.ok).toBe(true);
  expect(applyPhoneEvent(dropped, fresh, { type: 'resume', seatToken: token(6) }, 1003).result).toMatchObject({ reason: 'removed' });
});
it('PLAT-011 keeps blocked identities and seated browser ids through host snapshot restore', async () => {
  const clock = new Clock(); const storage = new MemoryStorage();
  const store = createHostSnapshotStore({ clock, storage, validateSelection: () => true });
  let held = applyHostEvent(room(), { type: 'disconnect', seat: 3 }, clock.now()).state;
  held = applyPhoneEvent(held, identity(8), { type: 'claim', seat: 3, seatToken: token(9) }, clock.now()).state;
  const state = applyHostEvent(held, { type: 'remove', seat: 3 }, clock.now()).state;
  expect(store.write({ credentials: { code: CODE, hostToken: SECRET }, createdAt: 1000, room: state, scores: {}, results: [], selection: null })).toBe(true);
  const restored = await restoreHost({ clock, store, reopen: () => Promise.resolve({ code: CODE, hostToken: SECRET, reopened: true, link: { stop() { /* No live link in this fake. */ } } }) });
  if (!restored || restored.retryable) throw new Error('Expected restored room');
  expect(restored.room.blocked).toEqual(state.blocked);
  expect(applyPhoneEvent(restored.room, identity(8), { type: 'join', name: null, seatToken: token(7) }, clock.now()).result.ok).toBe(true);
  expect(restored.room.players[0]?.browserId).toBe(token(1));
  expect(applyPhoneEvent(restored.room, identity(3), { type: 'resume', seatToken: token(6) }, clock.now()).result).toMatchObject({ reason: 'seat-expired' });
});

it('PLAT-011 retains only the last 64 revoked seat tokens', () => {
  let state = createRoom();
  for (let n = 1; n <= 65; n++) {
    state = applyPhoneEvent(state, identity(n), { type: 'join', name: null, seatToken: token(n) }, 1000).state;
    state = applyHostEvent(state, { type: 'remove', seat: 1 }, 1000).state;
  }
  expect(state.blocked).toHaveLength(64);
  expect(state.blocked?.[0]?.seatToken).toBe(token(2));
  expect(state.blocked?.at(-1)?.seatToken).toBe(token(65));
});

it('PLAT-011 elects a connected phone ahead of an earlier local seat after removal', () => {
  const initial = room();
  const state = { ...initial, players: initial.players.map(p => p.seat === 2 ? { ...p, connectionId: LOCAL_CONNECTION } : p) };
  expect(applyHostEvent(state, { type: 'remove', seat: 1 }, 1000).state.leader).toBe(3);
  const offline = { ...state, players: state.players.map(p => p.seat === 3 ? { ...p, disconnectedAt: 1000 } : p) };
  expect(applyHostEvent(offline, { type: 'remove', seat: 1 }, 1000).state.leader).toBe(2);
});

it.each(['host', 'leader'] as const)('PLAT-011 PLAT-034 %s removal permits owner and claimer to join afresh and revokes the claim token', actor => {
  let state = applyHostEvent(room(), { type: 'disconnect', seat: 3 }, 1000).state;
  state = applyPhoneEvent(state, identity(8), { type: 'claim', seat: 3, seatToken: token(9) }, 1001).state;
  expect(state.players.find(p => p.seat === 3)?.claimedBy).toBe(token(8));
  state = applyPhoneEvent(state, identity(8), { type: 'resume', seatToken: token(9) }, 1002).state;
  expect(state.players.find(p => p.seat === 3)?.claimedBy).toBe(token(8));
  state = (actor === 'host' ? applyHostEvent(state, { type: 'remove', seat: 3 }, 1003)
    : applyPhoneEvent(state, identity(1), { type: 'remove', seat: 3 }, 1003)).state;
  for (const id of [identity(3), identity(8)]) {
    expect(applyPhoneEvent(state, id, { type: 'join', name: null, seatToken: token(7) }, 1004).result.ok).toBe(true);
  }
  expect(applyPhoneEvent(state, identity(7), { type: 'resume', seatToken: token(9) }, 1004).result).toMatchObject({ ok: false, reason: 'removed' });
});
it('PLAT-011 PLAT-034 owner takeover rotates the token and allows both browsers to return after removal', () => {
  let state = applyHostEvent(room(), { type: 'disconnect', seat: 3 }, 1000).state;
  state = applyPhoneEvent(state, identity(8), { type: 'claim', seat: 3, seatToken: token(9) }, 1001).state;
  state = applyPhoneEvent(state, identity(3), { type: 'join', name: null, seatToken: token(7) }, 1002).state;
  expect(state.players.find(p => p.seat === 3)?.claimedBy).toBeUndefined();
  expect(state.players.find(p => p.seat === 3)?.seatToken).toBe(token(7));
  expect(applyPhoneEvent(state, identity(8), { type: 'resume', seatToken: token(9) }, 1002).result).toMatchObject({ reason: 'seat-expired' });
  state = applyHostEvent(state, { type: 'remove', seat: 3 }, 1003).state;
  expect(state.blocked?.at(-1)).toEqual({ browserId: '', seatToken: token(7) });
  expect(applyPhoneEvent(state, identity(3), { type: 'join', name: null, seatToken: token(7) }, 1004).result.ok).toBe(true);
  expect(applyPhoneEvent(state, identity(8), { type: 'join', name: null, seatToken: token(7) }, 1004).result.ok).toBe(true);
});

it('PLAT-011 rejects a stale owner tab after a claimed seat is removed and its owner joins anew', () => {
  const owner = identity(3);
  let state = applyHostEvent(room(), { type: 'disconnect', seat: 3 }, 1000).state;
  state = applyPhoneEvent(state, identity(8), { type: 'claim', seat: 3, seatToken: token(9) }, 1001).state;
  state = applyHostEvent(state, { type: 'remove', seat: 3 }, 1002).state;
  state = applyPhoneEvent(state, owner, { type: 'join', name: null, seatToken: token(7) }, 1003).state;
  const stale = applyPhoneEvent(state, { ...owner, connectionId: 'old-tab' }, { type: 'resume', seatToken: token(6) }, 1004);
  expect(stale.result).toMatchObject({ ok: false, reason: 'seat-expired' });
  expect(stale.state.players.find(p => p.seat === 3)?.connectionId).toBe(owner.connectionId);
});
