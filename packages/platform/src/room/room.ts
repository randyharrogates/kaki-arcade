import type { GameMeta } from '../game/index';
import {
  canAskToJoin, checkNickname, MAX_PLAYERS, PROTOCOL_VERSION, ROOM_PHASES,
  TOKEN_PATTERN
} from '@kaki/protocol';
import type { Json, NameProblem, RefusalReason, RoomPhase, Seat } from '@kaki/protocol';
import { hasBlockedWord, nameSkeleton, storedName } from './blocked-words';
/** Reserved host transport identity; never supplied by a phone. */
export const LOCAL_CONNECTION = 'host-local-player';
export const isLocalSeat = (player: { connectionId: string }): boolean => player.connectionId === LOCAL_CONNECTION;
export function gamePlayers(meta: GameMeta, room: RoomState) {
  return room.players.filter(p => meta.localSeat === 'play' || !isLocalSeat(p));
}
/** The end of the watch-game refusal; the picker clears exactly this message on a room change. */
export const NEEDS_PHONE = ' needs a phone. Go back and scan the code in the lobby to join.';
export function startRefusal(meta: GameMeta, room: RoomState): string | null {
  const players = gamePlayers(meta, room);
  return meta.localSeat === 'watch' && players.length === 0 && room.players.some(isLocalSeat)
    ? `${meta.name}${NEEDS_PHONE}` : playerCountRefusal(meta, players.length);
}
export function playerCountRefusal(meta: GameMeta, count: number): string | null {
  return count < meta.players.min ? `Needs at least ${String(meta.players.min)} ${meta.players.min === 1 ? 'player' : 'players'}`
    : count > meta.players.max ? `Takes at most ${String(meta.players.max)} ${meta.players.max === 1 ? 'player' : 'players'}` : null;
}
export function selectionRefusal(meta: GameMeta, room: RoomState): string | null {
  return meta.localSeat === 'watch' && gamePlayers(meta, room).length === 0 && room.players.some(isLocalSeat)
    ? null : playerCountRefusal(meta, gamePlayers(meta, room).length);
}
export const RECONNECT_WINDOW_MS = 120000;
export const LEADER_GRACE_MS = 10000;
export interface RoomPlayer {
  readonly seat: number;
  readonly colour: number;
  readonly name: string;
  readonly seatToken: string;
  /** Admission identity; host-private and never rotated. */
  readonly seatKey?: string;
  readonly formerClaimers?: readonly string[];
  readonly tokenRotated?: boolean;
  readonly browserId?: string | undefined;
  /** Host-private browser currently claiming another browser’s seat. */
  readonly claimedBy?: string | undefined;
  readonly deviceId: string;
  readonly connectionId: string;
  readonly disconnectedAt: number | null;
  readonly midGameJoin: boolean;
  readonly awaitingRestore?: boolean;
  readonly restoreDeadline?: number | undefined;
  readonly team: null | 'red' | 'blue' | 'gold' | 'green';
  readonly quality: Json;
}
export interface RoomState {
  /** Host-private and durable across reloads; excluded from publicRoom. */
  readonly blocked?: readonly { browserId: string; claimedBy?: string | undefined; formerClaimers?: readonly string[]; seatToken: string }[];
  readonly players: readonly RoomPlayer[];
  readonly leader: number | null;
  readonly phase: RoomPhase;
  readonly allowRunningJoin: boolean;
  readonly clock: number;
}
export type HostEvent = {
  readonly type: 'remove';
  readonly seat: number;
} | {
  readonly type: 'expire';
} | {
  readonly type: 'restore';
} | {
  readonly type: 'disconnect';
  readonly seat: number;
} | {
  readonly type: 'phase';
  readonly phase: RoomPhase;
  readonly allowRunningJoin: boolean;
} | {
  readonly type: 'team';
  readonly seat: number;
  readonly team: null | 'red' | 'blue' | 'gold' | 'green';
} | {
  readonly type: 'quality';
  readonly seat: number;
  readonly quality: Json;
};
export type PhoneEvent = {
  readonly type: 'join';
  readonly name: string | null;
  readonly seatToken: string;
} | {
  readonly type: 'claim';
  readonly seat: number;
  readonly seatToken: string;
} | {
  readonly type: 'resume';
  readonly seatToken: string;
  readonly freshToken?: string;
} | {
  readonly type: 'rename';
  readonly name: string;
} | {
  readonly type: 'remove';
  readonly seat: number;
} | {
  readonly type: 'leave';
};
/** Trusted transport binding, never taken from the phone message. Tokens are host-minted. */
export interface PhoneIdentity {
  readonly browserId?: string | undefined;
  readonly deviceId: string;
  readonly connectionId: string;
  readonly seat?: number;
}
/** Non-protocol failures are explicitly host-internal and must not be sent as refused messages. */
export type RoomRefusal = RefusalReason | NameProblem
  | 'bad-event' | 'bad-clock' | 'token-in-use' | 'player-missing';
export type RoomEffect = Seat | {
  readonly type: 'close';
  readonly connectionId: string;
  readonly reason: 'replaced' | 'removed';
} | {
  readonly type: 'leader-changed';
  readonly leader: number | null;
} | {
  readonly type: 'seat-expired' | 'player-joined' | 'player-left';
  readonly seat: number;
} | {
  readonly type: 'name-replaced';
  readonly seat: number;
  readonly name: string;
} | {
  readonly type: 'name-suffixed';
  readonly seat: number;
  readonly name: string;
  readonly givenName: string;
  readonly nameSuffixed: true;
};
export interface RoomResult {
  readonly state: RoomState;
  readonly effects: readonly RoomEffect[];
  readonly result: {
    readonly ok: true;
  } | {
    readonly ok: false;
    readonly reason: RoomRefusal;
    readonly hostInternal: boolean;
  };
}
export function createRoom(): RoomState {
  return { players: [], leader: null, phase: 'lobby', allowRunningJoin: false, clock: 0 };
}
/** This is the only shareable room projection. Seat notices are private channel effects. */
export function publicRoom(state: RoomState) {
  return {
    leader: state.leader, phase: state.phase, allowRunningJoin: state.allowRunningJoin, clock: state.clock, players: state.players.map((p) => ({
      seat: p.seat, colour: p.colour,
      name: p.name, disconnectedAt: p.disconnectedAt, midGameJoin: p.midGameJoin, team: p.team,
      quality: p.quality
    }))
  };
}
export function isRoomLeader(state: RoomState, seat: number): boolean {
  return state.leader === seat && state.players.some((p) => p.seat === seat &&
    p.disconnectedAt === null);
}
export function elect(state: RoomState): RoomState {
  const phones = state.players.filter(p => !isLocalSeat(p));
  const connectedPhones = phones.filter(p => p.disconnectedAt === null);
  const candidates = connectedPhones.length ? connectedPhones : state.players.filter(p => p.disconnectedAt === null);
  const current = (phones.length ? phones : state.players).find((p) => p.seat === state.leader);
  if (current && ((current.awaitingRestore &&
    (current.restoreDeadline === undefined || state.clock < current.restoreDeadline)) ||
    (current.disconnectedAt === null && candidates.some(p => p.seat === current.seat)) ||
    (!current.awaitingRestore && current.disconnectedAt !== null && state.clock - current.disconnectedAt < LEADER_GRACE_MS)))
    return state;
  const connected = candidates.filter((p) => p.disconnectedAt === null).map((p) => p.seat);
  return { ...state, leader: connected[0] ?? null };
}
function safeName(name: string): boolean {
  return checkNickname(name) === 'ok' &&
    !hasBlockedWord(name);
}
function uniqueName(name: string, players: readonly RoomPlayer[], seat: number): string {
  const used = new Set(players.map((p) => nameSkeleton(p.name)));
  if (safeName(name) && !used.has(nameSkeleton(name)))
    return name;
  for (let suffix = 2; suffix < 100; suffix += 1) {
    const ending = ` ${String(suffix)}`;
    let base = Array.from(name);
    while (base.length && checkNickname(base.join('') + ending) !== 'ok')
      base = base.slice(0, -1);
    const candidate = base.join('') + ending;
    if (!safeName(candidate))
      break;
    if (!used.has(nameSkeleton(candidate)))
      return candidate;
  }
  for (let n = seat; ; n += 1) {
    const candidate = `Player ${String(n)}`;
    if (safeName(candidate) && !used.has(nameSkeleton(candidate)))
      return candidate;
  }
}
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function validEvent(value: unknown, host: boolean): boolean {
  if (!record(value))
    return false;
  const seat = typeof value.seat === 'number' && Number.isInteger(value.seat) &&
    value.seat >= 1 && value.seat <= MAX_PLAYERS;
  const token = typeof value.seatToken === 'string' && TOKEN_PATTERN.test(value.seatToken);
  if (host)
    switch (value.type) {
      case 'expire':
      case 'restore': return true;
      case 'remove':
      case 'disconnect': return seat;
      case 'phase': return ROOM_PHASES.some((p) => p === value.phase) &&
        typeof value.allowRunningJoin === 'boolean';
      case 'team': return seat && (value.team === null || value.team === 'red' ||
        value.team === 'blue' || value.team === 'gold' || value.team === 'green');
      case 'quality': return seat && isJson(value.quality);
      default: return false;
    }
  switch (value.type) {
    case 'join': return token && (value.name === null || typeof value.name === 'string');
    case 'resume': return token;
    case 'claim': return seat && token;
    case 'rename': return typeof value.name === 'string';
    case 'remove': return seat;
    case 'leave': return true;
    default: return false;
  }
}
function isJson(value: unknown, seen = new Set<unknown>()): value is Json {
  if (value === null || typeof value === 'string' || typeof value === 'boolean')
    return true;
  if (typeof value === 'number')
    return Number.isFinite(value);
  if (typeof value !== 'object' || seen.has(value))
    return false;
  seen.add(value);
  const valid = (Array.isArray(value) || Object.getPrototypeOf(value) === Object.prototype)
    && Object.values(value).every((v) => isJson(v, seen));
  seen.delete(value);
  return valid;
}
export function applyHostEvent(state: RoomState, event: unknown, now: number): RoomResult {
  return apply(state, event, now);
}
export function applyPhoneEvent(state: RoomState, identity: PhoneIdentity,
  event: unknown, now: number): RoomResult {
  return apply(state, event, now, identity);
}
function apply(state: RoomState, input: unknown, time: number,
  identity?: PhoneIdentity): RoomResult {
  let next = state;
  const effects: RoomEffect[] = [];
  const finish = (reason?: RoomRefusal): RoomResult => {
    next = elect(next);
    if (next.leader !== state.leader)
      effects.push({ type: 'leader-changed', leader: next.leader });
    return {
      state: next, effects, result: reason ? {
        ok: false, reason,
        hostInternal: [
          'bad-event',
          'bad-clock',
          'token-in-use',
          'player-missing',
        ].includes(reason)
      } : { ok: true }
    };
  };
  if (!Number.isFinite(time))
    return finish('bad-clock');
  // Snapshot untrusted data once to contain throwing or changing accessors.
  let event: HostEvent | PhoneEvent;
  try {
    if (!record(input))
      return finish('bad-event');
    const snapshot: unknown = { ...input };
    if (!validEvent(snapshot, !identity))
      return finish('bad-event');
    if (identity && (!identity.deviceId || !identity.connectionId))
      return finish('bad-event');
    event = snapshot as HostEvent | PhoneEvent;
  }
  catch {
    return finish('bad-event');
  }
  const now = Math.max(Math.floor(time), state.clock);
  const players = state.players.filter((p) => {
    const expired = state.phase !== 'playing' && state.phase !== 'paused' && p.disconnectedAt !== null && now - p.disconnectedAt > RECONNECT_WINDOW_MS;
    if (expired)
      effects.push({ type: 'seat-expired', seat: p.seat });
    return !expired;
  });
  // Prune expired holds before starting the restore wait for retained seats.
  next = {
    ...state, clock: now, players: event.type === 'restore'
      ? players.map((p) => ({
        ...p, disconnectedAt: p.disconnectedAt ?? now,
        awaitingRestore: true, restoreDeadline: undefined
      })) : players
  };
  if (event.type !== 'restore')
    next = elect(next);
  const notice = (p: RoomPlayer, replaced: boolean, resumed: boolean): void => {
    effects.push({
      v: PROTOCOL_VERSION, t: 'seat', seat: p.seat, colour: p.colour,
      name: p.name, seatToken: p.seatToken, nameReplaced: replaced, resumed
    });
    if (replaced)
      effects.push({ type: 'name-replaced', seat: p.seat, name: p.name });
  };
  if (event.type === 'expire' || event.type === 'restore')
    return finish();
  if (event.type === 'phase') {
    const endingMatch = (next.phase === 'playing' || next.phase === 'paused') && event.phase !== 'playing' && event.phase !== 'paused';
    next = { ...next, phase: event.phase, allowRunningJoin: event.allowRunningJoin,
      players: endingMatch ? next.players.map(p => p.disconnectedAt === null ? p : { ...p, disconnectedAt: now }) : next.players };
    return finish();
  }
  if (event.type === 'resume' || event.type === 'join' || event.type === 'claim') {
    if (event.type === 'claim' && !identity?.browserId) return finish('seat-expired');
    if (next.blocked?.some(p => ('seatToken' in event && p.seatToken === event.seatToken) || p.browserId !== '' && p.browserId === identity?.browserId || p.claimedBy !== undefined && p.claimedBy === identity?.browserId || p.formerClaimers?.some(id => id === identity?.browserId))) return finish('removed');
    const own = identity?.browserId ? next.players.find(p => !isLocalSeat(p) && p.browserId === identity.browserId) : undefined;
    const currentClaimer = identity?.browserId ? next.players.find(p => p.claimedBy === identity.browserId) : undefined;
    const existing = own ?? currentClaimer ?? (event.type === 'claim'
      ? next.players.find(p => p.seat === event.seat && p.disconnectedAt !== null && !isLocalSeat(p))
      : event.type === 'resume'
      ? next.players.find((p) => p.seatToken === event.seatToken)
      : next.players.find((p) => p.connectionId === identity?.connectionId
        || p.deviceId === identity?.deviceId));
    if (existing) {
      if (event.type === 'join' && existing.connectionId === identity?.connectionId) {
        notice(existing, false, true);
        return finish();
      }
      if (existing.disconnectedAt === null && existing.connectionId !== identity?.connectionId)
        effects.push({ type: 'close', connectionId: existing.connectionId, reason: 'replaced' });
      if (existing.seat !== next.leader) {
        next = {
          ...next,
          players: next.players.map((p) =>
            p.seat === next.leader && p.awaitingRestore && p.restoreDeadline === undefined
              ? { ...p, restoreDeadline: now + 20000 } : p)
        };
      }
      const retaking = Boolean(own && (existing.claimedBy !== undefined || existing.tokenRotated === true));
      const restored = {
        ...existing, disconnectedAt: null, awaitingRestore: false,
        browserId: existing.browserId ?? identity?.browserId,
        claimedBy: own ? undefined : event.type === 'claim' && existing.browserId
          ? identity?.browserId : existing.claimedBy,
        seatKey: existing.seatKey ?? existing.seatToken,
        formerClaimers: [...new Set([...(existing.formerClaimers ?? []), ...(existing.claimedBy ? [existing.claimedBy] : [])])],
        tokenRotated: (existing.tokenRotated ?? false) || event.type === 'claim' && !own,
        seatToken: retaking ? (event.type === 'resume' ? event.freshToken ?? event.seatToken : event.seatToken) : event.type === 'claim' && !own ? event.seatToken : existing.seatToken,
        deviceId: identity?.deviceId ?? existing.deviceId,
        connectionId: identity?.connectionId ?? existing.connectionId
      };
      next = { ...next, players: next.players.map((p) => p.seat === existing.seat ? restored : p) };
      notice(restored, false, true);
      return finish();
    }
    if (event.type === 'resume' || event.type === 'claim')
      return finish('seat-expired');
  }
  const seat = identity ? next.players.find((p) => p.seat === identity.seat &&
    p.connectionId === identity.connectionId
    && p.deviceId === identity.deviceId)?.seat
    : 'seat' in event ? event.seat : undefined;
  if (event.type === 'remove') {
    if (identity && (!isRoomLeader(next, seat ?? 0) || seat === event.seat)) return finish('bad-event');
    const removed = next.players.find(p => p.seat === event.seat);
    if (!removed) return finish('player-missing');
    if (isLocalSeat(removed)) return finish('bad-event');
    next = { ...next, players: next.players.filter(p => p !== removed), blocked: [...(next.blocked ?? []), { browserId: removed.browserId ?? '', ...(removed.claimedBy ? { claimedBy: removed.claimedBy } : {}), formerClaimers: removed.formerClaimers ?? [], seatToken: removed.seatToken }].slice(-64) };
    effects.push({ type: 'player-left', seat: removed.seat }, { type: 'close', connectionId: removed.connectionId, reason: 'removed' });
    return finish();
  }
  const player = event.type === 'join' ? undefined
    : next.players.find((p) => p.seat === seat);
  if (event.type === 'join' || event.type === 'rename') {
    if (event.type === 'rename' && (player?.disconnectedAt !== null))
      return finish('player-missing');
    if (event.type === 'join') {
      if (!canAskToJoin(next.phase) && !next.allowRunningJoin)
        return finish('game-running');
      if (next.players.length >= MAX_PLAYERS)
        return finish('room-full');
      if (next.players.some((p) => p.seatToken === event.seatToken))
        return finish('token-in-use');
    }
    const requested = event.name === null ? null : storedName(event.name);
    if (requested !== null) {
      const problem = checkNickname(requested);
      if (problem !== 'ok')
        return finish(problem);
    }
    let number = player?.seat ?? 1;
    if (!player)
      while (next.players.some((p) => p.seat === number))
        number += 1;
    const blocked = requested !== null && hasBlockedWord(requested);
    const name = uniqueName(requested === null || blocked ?
      `Player ${String(number)}` : requested, next.players.filter((p) => p !== player), number);
    const updated: RoomPlayer = player ? { ...player, name } : {
      seat: number,
      seatKey: event.type === 'join' ? event.seatToken : '',
      colour: number - 1, name,
      browserId: identity?.browserId,
      seatToken: event.type === 'join' ? event.seatToken : '', deviceId: identity?.deviceId ?? '',
      connectionId: identity?.connectionId ?? '', disconnectedAt: null,
      midGameJoin: !canAskToJoin(next.phase), team: null, quality: null
    };
    next = {
      ...next, players: player ? next.players.map((p) => p === player ? updated :
        p) : [...next.players, updated]
    };
    notice(updated, blocked, false);
    if (!blocked && requested !== null && name !== requested) {
      effects.push({
        type: 'name-suffixed', seat: number, name,
        givenName: requested, nameSuffixed: true
      });
    }
    if (!player)
      effects.push({ type: 'player-joined', seat: number });
    return finish();
  }
  if (!player)
    return finish('player-missing');
  if (event.type === 'leave') {
    next = { ...next, players: next.players.filter((p) => p !== player) };
    effects.push({ type: 'player-left', seat: player.seat });
  }
  else {
    const updated = event.type === 'disconnect' ? {
      ...player,
      disconnectedAt: player.disconnectedAt ?? now
    }
      : event.type === 'team' ? { ...player, team: event.team }
        : { ...player, quality: event.quality };
    next = { ...next, players: next.players.map((p) => p === player ? updated : p) };
  }
  return finish();
}
