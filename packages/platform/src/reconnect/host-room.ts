import { canAskToJoin, PROTOCOL_VERSION as v, validatePhoneMessage } from '@kaki/protocol';
import type { HostMessage } from '@kaki/protocol';
import type { GameModule, JsonValue, Results } from '../game/types';
import { findSecret } from '../game/json';
import { applyHostEvent, applyPhoneEvent, LEADER_GRACE_MS, RECONNECT_WINDOW_MS } from '../room/room';
import type { HostEvent, RoomResult, RoomState } from '../room/room';
import type { HostSnapshotInput } from './host-store';
import { safeJson } from './storage';
import type { ReconnectClock } from './storage';
/** Saves exactly what the game author permits. Never serialises simulation state/recordings. */
export function savedSelection<State, Settings extends object, View>(
  game: GameModule<State, Settings, View>, state: State, settings: Settings,
): NonNullable<HostSnapshotInput['selection']> {
  const saved = game.save?.(state) ?? null;
  if (!safeJson(settings) || !safeJson(saved)) throw new Error('Invalid game progress');
  return { id: game.meta.id, settings: settings as JsonValue, saved };
}
/** Optional capture guard for current results: declared secrets may only enter via save(). */
export function safeSessionResults<State, Settings extends object, View>(
  game: GameModule<State, Settings, View>, state: State, results: readonly Results[],
): readonly Results[] {
  for (const secret of game.secrets(state))
    if (findSecret(secret, results, 'results') !== null) throw new Error('Unsafe game results');
  return results;
}
export interface ReconnectHostPeer {
  sendHost(message: HostMessage): boolean;
  bindIdentity(deviceId: string): void;
  close(): void;
}
/** Authenticates tokens before binding input; connection ids always come from transport. */
export function createReconnectRoom(o: {
  room: RoomState;
  clock: ReconnectClock;
  mintToken(): string;
  session?: { updateRoom(room: RoomState): void };
  changed?(room: RoomState): void;
  claimed?(name: string): void;
  seated?(connectionId: string, seat: number, peer: ReconnectHostPeer): void;
}) {
  let room = o.room;
  let timer: unknown;
  let stopped = false;
  const peers = new Map<string, ReconnectHostPeer>();
  // Keep the original request: admission must not depend on a second phone send.
  const waiting = new Map<string, { name: string | null; browserId?: string | undefined }>();
  function schedule(): void {
    o.clock.cancel(timer);
    if (stopped) return;
    let due = Infinity;
    for (const p of room.players) {
      if (p.disconnectedAt === null) continue;
      if (room.phase !== 'playing' && room.phase !== 'paused') due = Math.min(due, p.disconnectedAt + RECONNECT_WINDOW_MS + 1);
      if (p.seat === room.leader) {
        if (p.awaitingRestore) due = Math.min(due, p.restoreDeadline ?? Infinity);
        else if (room.clock < p.disconnectedAt + LEADER_GRACE_MS) due = Math.min(due, p.disconnectedAt + LEADER_GRACE_MS);
      }
    }
    if (Number.isFinite(due)) timer = o.clock.schedule(() => {
      commit(applyHostEvent(room, { type: 'expire' }, o.clock.now()));
    }, Math.max(0, due - o.clock.now()));
  }
  const choosing = new Map<string, { name: string | null; browserId?: string | undefined }>();
  const choices = () => room.players.filter(p => p.disconnectedAt !== null && p.connectionId !== 'host-local-player').map(p => ({ seat: p.seat, colour: p.colour, name: p.name }));
  function offer(id: string): void { peers.get(id)?.sendHost({ v, t: 'view', rev: 0, view: { kind: 'rejoin-seats', players: choices() } }); }
  function commit(result: RoomResult, id?: string): void {
    room = result.state;
    for (const effect of result.effects) {
      if ('t' in effect) {
        if (id) peers.get(id)?.sendHost(effect);
      } else if (effect.type === 'close') {
        const old = peers.get(effect.connectionId);
        // Remove before close: synchronous stale disconnect callbacks cannot affect the winner.
        peers.delete(effect.connectionId);
        waiting.delete(effect.connectionId);
        old?.sendHost(effect.reason === 'removed' ? { v, t: 'refused', reason: 'removed' } : { v, t: 'close', reason: 'replaced' }); old?.close();
      }
    }
    if (id && !result.result.ok && !result.result.hostInternal) {
      const reason = result.result.reason;
      if (reason === 'removed' || reason === 'seat-expired' || reason === 'room-full' || reason === 'game-running')
        peers.get(id)?.sendHost({ v, t: 'refused', reason });
      else if (reason === 'blank' || reason === 'too-long' || reason === 'bad-characters') {
        peers.get(id)?.sendHost({ v, t: 'name-refused', reason });
      }
    }
    // Immediate update invalidates the runner's output/input caches on a new connection (D-079).
    o.session?.updateRoom(room);
    for (const [connection, peer] of peers) {
      const seat = room.players.find(p => p.connectionId === connection);
      peer.sendHost({ v, t: 'room', phase: room.phase, players: room.players.length,
        leader: seat?.seat === room.leader,
        team: seat?.team ? { id: ['red', 'blue', 'gold', 'green'].indexOf(seat.team),
          name: seat.team.charAt(0).toUpperCase() + seat.team.slice(1) } : null });
    }
    for (const id of choosing.keys()) offer(id);
    o.changed?.(room); schedule();
  }
  schedule();
  const adapter = {
    get room(): RoomState { return room; },
    attach(id: string, peer: ReconnectHostPeer): void {
      if (stopped || peers.has(id)) return;
      peers.set(id, peer);
    },
    receive(id: string, input: unknown): void {
      if (stopped) return;
      const peer = peers.get(id);
      const checked = validatePhoneMessage(input);
      if (!peer || !checked.ok) return;
      const message = checked.value;
      const seat = room.players.find(p => p.connectionId === id);
      const identity = { browserId: message.t === 'hello' || message.t === 'resume' ? message.browserId : seat?.browserId, connectionId: id, deviceId: seat?.deviceId ?? id,
        ...(seat ? { seat: seat.seat } : {}) };
      let result: RoomResult;
      if (message.t === 'hello' && !seat && !room.blocked?.some(p => p.browserId && p.browserId === message.browserId || p.claimedBy !== undefined && p.claimedBy === message.browserId || p.formerClaimers?.some(id => id === message.browserId)) && !room.players.some(p => message.browserId && (p.browserId === message.browserId || p.claimedBy === message.browserId)) && choices().length) {
        choosing.set(id, { name: message.name, browserId: message.browserId }); offer(id); return;
      }
      if (message.t === 'action' && message.data && typeof message.data === 'object' && !Array.isArray(message.data) && message.data.control === 'rejoin-seat') {
        const request = choosing.get(id);
        if (!request || seat) return;
        if (message.data.seat !== null && request.browserId === undefined) {
          choosing.delete(id); peer.sendHost({ v, t: 'refused', reason: 'seat-expired' }); return;
        }
        const actor = { ...identity, browserId: request.browserId };
        result = message.data.seat === null
          ? applyPhoneEvent(room, actor, { type: 'join', name: request.name, seatToken: o.mintToken() }, o.clock.now())
          : applyPhoneEvent(room, actor, { type: 'claim', seat: message.data.seat, seatToken: o.mintToken() }, o.clock.now());
        if (!result.result.ok && message.data.seat !== null && result.result.reason !== 'removed') { offer(id); return; }
        if (result.result.ok && message.data.seat !== null) {
          const claimed = result.state.players.find(p => p.connectionId === id);
          if (claimed && claimed.seatToken !== room.players.find(p => p.seat === claimed.seat)?.seatToken) o.claimed?.(claimed.name);
        }
        choosing.delete(id);
        if (!result.result.ok && result.result.reason === 'game-running') waiting.set(id, request);
      } else
      if (message.t === 'resume') result = applyPhoneEvent(room, identity,
        { type: 'resume', seatToken: message.seatToken, freshToken: o.mintToken() }, o.clock.now());
      else if (message.t === 'hello') result = applyPhoneEvent(room, identity,
        { type: 'join', name: message.name, seatToken: o.mintToken() }, o.clock.now());
      else if (message.t === 'action' && message.data && typeof message.data === 'object' && !Array.isArray(message.data) && message.data.control === 'remove-player') result = applyPhoneEvent(room, identity, { type: 'remove', seat: message.data.seat }, o.clock.now());
      else if (message.t === 'leave') result = applyPhoneEvent(room, identity,
        { type: 'leave' }, o.clock.now());
      else if (message.t === 'set-name') result = applyPhoneEvent(room, identity,
        { type: 'rename', name: message.name }, o.clock.now());
      else return;
      if (message.t === 'hello' && !result.result.ok && result.result.reason === 'game-running')
        waiting.set(id, { name: message.name, browserId: message.browserId });
      else if (result.result.ok || message.t === 'leave') waiting.delete(id);
      if (result.result.ok) {
        const accepted = result.state.players.find(p => p.connectionId === id);
        if (accepted) {
          peer.bindIdentity(accepted.seatToken);
          if (seat?.seatToken !== accepted.seatToken)
            o.seated?.(id, accepted.seat, peer);
        }
      }
      commit(result, id);
    },
    dropped(id: string): void {
      if (stopped || !peers.delete(id)) return;
      waiting.delete(id); choosing.delete(id);
      const seat = room.players.find(p => p.connectionId === id);
      if (seat) commit(applyHostEvent(room, { type: 'disconnect', seat: seat.seat },
        o.clock.now()));
    },
    host(event: HostEvent): void {
      if (stopped) return;
      commit(applyHostEvent(room, event, o.clock.now()));
      if (canAskToJoin(room.phase) || room.allowRunningJoin) {
        for (const [id, request] of [...waiting]) {
          // Broadcasts and changed callbacks can synchronously admit/cancel requests.
          if (!waiting.has(id)) continue;
          if (!(canAskToJoin(room.phase) || room.allowRunningJoin)) break;
          waiting.delete(id);
          if (room.players.some(player => player.connectionId === id)) continue;
          const result = applyPhoneEvent(room, { connectionId: id, deviceId: id, browserId: request.browserId }, { type: 'join', name: request.name, seatToken: o.mintToken() }, o.clock.now());
          const accepted = result.state.players.find(p => p.connectionId === id);
          const peer = peers.get(id);
          if (accepted && peer) { peer.bindIdentity(accepted.seatToken); o.seated?.(id, accepted.seat, peer); }
          commit(result, id);
        }
      }
    },
    stop(): void {
      stopped = true; o.clock.cancel(timer);
      const old = [...peers.values()]; peers.clear(); waiting.clear(); choosing.clear();
      for (const peer of old) peer.close();
    },
  };
  return adapter;
}
