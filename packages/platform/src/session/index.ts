import { developmentTapDrop } from './tap-receipt';
import { gamePlayers } from '../room/room';
import { cloneState, copyInputFrame, createInputFrame, createSimLoop, resetClock } from '@kaki/sim-core';
import type { InputBuffer, InputFrame, SimLoopOptions, SimLoop } from '@kaki/sim-core';
import { BUTTON, STEP_MS, stepModeOf } from '../game/types';
import { TEAM_KEYS, validTeams, teamsRequired } from '../teams';
import type { GameModule, InitContext, PlayerAction, PlayerInfo, Results, TeamId } from '../game/types';
import { createTick, driveStep } from '../game/drive';
import type { Tick } from '../game/drive';
import { layoutFor, privateViewFor, PAD_BUTTON_BIT, rejectAction, tapSignature } from '../game/layout';
import type { ControllerLayout, PrivateView } from '../game/layout';
import { sameLayout, sameView } from './compare';
import { RECONNECT_WINDOW_MS } from '../room/room';
import { mergeSettings, settingsSchema, validateSettings } from '../game/settings';
import type { MatchEvent } from '../harness/match';
import type { RoomPlayer, RoomState } from '../room/room';

/** Platform admission window with delivery margin; only the immediately previous layout. */
export const RETIRED_TAP_WINDOW_MS = 500;
export function enabledTap(layout: ControllerLayout | undefined, action: Omit<PlayerAction, 'player'>, leader: boolean): boolean {
  return !!layout && rejectAction(layout, { ...action, revision: layout.revision, player: '' }, leader) === null;
}

/** Conservative stale-tap check shared by the wire bridge and game revision mapping. */
export function unchangedTap(old: ControllerLayout | undefined, current: ControllerLayout, action: Omit<PlayerAction, 'player'>, ignoreLabels = false): boolean {
  const before = old?.controls.find(c => c.id === action.control);
  const after = current.controls.find(c => c.id === action.control);
  if (!before || !after || old?.inputEpoch !== current.inputEpoch) return false;
  if (before.kind !== after.kind) return false;
  return tapSignature({ revision: 0, controls: [before] }, ignoreLabels) === tapSignature({ revision: 0, controls: [after] }, ignoreLabels) &&
    rejectAction(current, { ...action, revision: current.revision, player: '' }, after.audience !== 'not-leader') === null;
}

/** Bounded by current controls: last label-sensitive change and same-view cosmetic boundary. */
export interface TapContinuity { wire: number; view: number | null; cosmeticSince: number; cosmeticView: number | null }
export function tapContinuity(previous: ControllerLayout | undefined, current: ControllerLayout, since: ReadonlyMap<string, TapContinuity>, revision: number, view: number | null = current.revision): Map<string, TapContinuity> {
  return new Map(current.controls.map(control => {
    const before = previous?.controls.find(c => c.id === control.id);
    const prior = since.get(control.id);
    const same = (ignoreLabels: boolean): boolean => previous?.inputEpoch === current.inputEpoch && before?.kind === control.kind &&
      tapSignature({ revision: 0, controls: [before] }, ignoreLabels) === tapSignature({ revision: 0, controls: [control] }, ignoreLabels);
    return [control.id, {
      wire: same(false) ? prior?.wire ?? revision : revision,
      view: same(false) ? prior?.view ?? view : view,
      cosmeticView: view,
      cosmeticSince: prior && previous?.revision === current.revision && same(true) ? prior.cosmeticSince : revision,
    }];
  }));
}

/** Bound to an authenticated connection by the shell; never trust a seat inside phone JSON. */
export type SessionTransportEvent =
  | { type: 'tap'; connectionId: string; action: Omit<PlayerAction, 'player'>; receivedAt?: number }
  | { type: 'connection'; connectionId: string; connected: boolean }
  | { type: 'acknowledge-resume'; connectionId: string; generation: number; nextSequence: number };
export interface SessionTransport {
  receipt?(connectionId: string, action: Omit<PlayerAction, 'player'>, reason: string | null): void;
  sendLayout(connectionId: string, layout: ControllerLayout): boolean;
  sendPrivateView(connectionId: string, view: PrivateView | null): boolean;
  /** Optional tightening only. Default pause/resume keeps HostInput feeding the buffer. */
  fence(connectionId: string, nextSequence: number | null): void;
  /** Shell draws pause state and forwards it through its room-state message. */
  status(connectionId: string, paused: boolean, generation: number): void;
  waiting?(connectionId: string, message: string | null, countdown: number | null): void;
  subscribe(receive: (event: SessionTransportEvent) => void): () => void;
}
/** Elapsed frame time is supplied externally. No timers or clock reads in platform. */
export interface SessionFrames { subscribe(frame: (elapsedMs: number, hostTime?: number) => void): () => void }
export type SessionEvent =
  | { type: 'results'; results: Results }
  | { type: 'error'; seed: number; step: number; operation: string }
  | { type: 'picker' }
  | { type: 'paused'; paused: boolean }
  | { type: 'clock-resync'; droppedMs: number; sequence: number }
  | { type: 'waiting'; message: string | null; countdown: number | null };
/** Host-only lifecycle log supplements sampled ticks for replay across room and pause changes. */
export type SessionInput = MatchEvent;
export interface SessionOptions<State, Settings extends object, View> {
  game: GameModule<State, Settings, View>;
  settings: Settings;
  seed: number;
  room: RoomState;
  context: InitContext;
  buffer: InputBuffer<string>;
  transport: SessionTransport;
  frames?: SessionFrames;
  loop?: (options: SimLoopOptions<State, Tick>) => SimLoop<State>;
  publicView(view: View, step: number): void;
  event(event: SessionEvent): void;
  /** Borrowed, pre-validation tick. Copy here if retaining a recording. No harness dependency. */
  record?(tick: Tick, step: number): void;
  assignTeam?(seat: number, team: TeamId): void;
  resumeFenceSteps?: number;
  tapReceipt?(connectionId: string, action: Omit<PlayerAction, 'player'>, reason: string): void;
  recordInput?(input: SessionInput, step: number): void;
}
interface Seat {
  room: RoomPlayer;
  player: PlayerInfo;
  frame: InputFrame;
  connected: boolean;
  blocked: boolean;
  generation: number;
  layout: ControllerLayout | undefined;
  view: PrivateView | null | undefined;
  sourceLayout?: ControllerLayout;
  sourceView?: PrivateView | null;
  audienceLeader?: boolean;
  viewLeader?: boolean;
  wire: number;
  replacedAt?: number;
  revisions: Map<number, ControllerLayout>;
  tapSince: Map<string, TapContinuity>;
  buttons: number;
  axes: number;
  transportConnected: boolean | undefined;
  joinedMidGame: boolean;
  fenceRemaining: number;
}
function playerInfo(p: RoomPlayer): PlayerInfo {
  return { id: `seat-${String(p.seat)}`, seat: p.seat, name: p.name,
    colour: `seat-${String(p.seat)}` as PlayerInfo['colour'],
    ...(p.team === null ? {} : { team: (['red', 'blue', 'gold', 'green'] as const).indexOf(p.team) as TeamId }) };
}
/** Preserve the source object when omitted paused already means false. */
export function timerPauseLayout(layout: ControllerLayout, paused: boolean): ControllerLayout {
  return layout.controls.some(c => c.kind === 'timer' && (c.paused ?? false) !== paused)
    ? { ...layout, controls: layout.controls.map(c => c.kind === 'timer' && (c.paused ?? false) !== paused ? { ...c, paused } : c) }
    : layout;
}
const INTERRUPTED = new Error('Session interrupted');

/** One match. Room snapshots must come from the authoritative room reducer. */
export function createSession<State, Settings extends object, View>(o: SessionOptions<State, Settings, View>) {
  let seats: Seat[] = [];
  let room = o.room;
  let paused = false;
  let userPaused = false;
  let disconnectPaused = false;
  let countdownAt: number | null = null;
  let waitingMessage: string | null = null;
  let waitingCount: number | null = null;
  const sentWaiting = new Map<string, { message: string | null; countdown: number | null }>();
  const resyncWaiting = new Set<string>();
  let missingMask = 0;
  const drops = new Map<string, number>();
  const ignoredDrops = new Map<string, number>();
  let ended = false;
  let operation = 'init';
  let generation = 0;
  let elapsed = o.room.clock;
  let pendingDroppedMs = 0;
  let pendingPhoneResync = false;
  let resyncSequence = 0;
  let lastResyncAt = -Infinity;
  let shortSince: number | null = null;
  let pickerSent = false;
  let loop: SimLoop<State> | undefined;
  const taps: PlayerAction[] = [];
  const tapDrops = { superseded: 0 };
  const frames = new Map<string, InputFrame>();
  const connected = new Map<string, boolean>();
  const disconnected: string[] = [];
  const tick = createTick({ frames, connected, disconnected, actions: taps });
  let leader: string | null = null;
  let stopFrames = (): void => { /* Not subscribed yet. */ };
  let stopTransport = (): void => { /* Not subscribed yet. */ };
  const origins = new WeakMap<object, { connection: string; action: Omit<PlayerAction, 'player'> }>();
  const receipted = new WeakSet<object>();
  function receipt(action: Omit<PlayerAction, 'player'>, reason: string | null): void {
    if (receipted.has(action)) return;
    receipted.add(action);
    const origin = origins.get(action);
    if (origin) o.transport.receipt?.(origin.connection, origin.action, reason?.replace(/^game-filter:/, '') ?? null);
  }
  function dropTap(action: Omit<PlayerAction, 'player'>, reason: string, player?: string): void {
    receipt(action, reason); developmentTapDrop(action, reason, player);
  }
  // X-08 soak: one observer for game-filter refusals, plus the soak's per-connection receipt when asked for.
  const refusedTap = o.tapReceipt ? (action: PlayerAction, reason: string, player: string) => {
    dropTap(action, reason, player);
    const seat = seats.find(s => s.player.id === player);
    if (seat) try { o.tapReceipt?.(seat.room.connectionId, action, reason.replace(/^game-filter:/, '')); } catch { /* Diagnostics cannot affect delivery. */ }
  } : dropTap;
  function clearTaps(reason: string): void {
    for (const action of taps) dropTap(action, reason, action.player);
    taps.length = 0;
  }
  function fail(): void {
    if (ended) return;
    clearTaps('session-error'); ended = true;
    stopFrames(); stopTransport();
    try { o.event({ type: 'error', seed: o.seed, step: loop?.tick ?? 0, operation }); } catch { /* Subscriber failure is contained. */ }
  }
  function guard(fn: () => void): void { try { fn(); } catch { fail(); } }
  const initialTeams = [...new Set(gamePlayers(o.game.meta, room).map(p => p.team).filter(team => team !== null))];
  function enough(): boolean {
    if (seats.length < o.game.meta.players.min) return false;
    // Room team edits apply next match; availability follows the seated teams (D-082).
    return !o.context.teams || initialTeams.every(team => seats.some(s => s.player.team === TEAM_KEYS.indexOf(team)));
  }
  // An in-place game may change and hand back the same layout or view object, so identity
  // proves nothing there: always compare against the clone that was sent (D-082).
  const inPlace = stepModeOf(o.game) === 'in-place';
  function outputsDelivered(id: string): boolean {
    const seat = seats.find(s => s.player.id === id);
    if (!loop || !seat?.connected || seat.blocked || paused) return false;
    const isLeader = id === leader;
    const layout = layoutFor(o.game.controllerLayout(loop.state, id), isLeader);
    return sameLayout(seat.layout, timerPauseLayout(layout, paused))
      && sameView(seat.view, privateViewFor(o.game.privateView(loop.state, id), isLeader));
  }
  function output(): void {
    if (!loop) return;
    operation = 'publicView';
    o.publicView(o.game.publicView(loop.state), loop.tick);
    for (const s of seats) {
      if (!s.connected) continue;
      operation = 'controllerLayout';
      const isLeader = s.player.id === leader;
      const sourceLayout = o.game.controllerLayout(loop.state, s.player.id);
      if (inPlace || sourceLayout !== s.sourceLayout || s.audienceLeader !== isLeader || !s.layout) {
        const visible = layoutFor(sourceLayout, isLeader);
        const layout = timerPauseLayout(visible, paused);
        if (!sameLayout(s.layout, layout)) {
          const revision = s.wire + 1;
          if (o.transport.sendLayout(s.room.connectionId, { ...layout, revision })) {
            s.tapSince = tapContinuity(s.layout, layout, s.tapSince, revision);
            s.replacedAt = elapsed;
            s.wire = revision;
            s.revisions.set(revision, cloneState(layout));
            for (const wire of s.revisions.keys()) if (wire < revision - 3) s.revisions.delete(wire);
            s.layout = cloneState(layout);
            s.buttons = 0; s.axes = 0;
            for (const c of layout.controls) {
              if (c.kind === 'button') s.buttons |= 1 << PAD_BUTTON_BIT[c.button];
              if (c.kind === 'dpad') s.buttons |= 15;
              if (c.kind === 'shake') s.buttons |= (1 << BUTTON.SHAKE) | (1 << PAD_BUTTON_BIT[c.button]);
              if (c.kind === 'stick') s.axes |= 3;
              if (c.kind === 'tilt') s.axes |= 12;
            }
          }
        }
        if (sameLayout(s.layout, layout)) { s.sourceLayout = sourceLayout; s.audienceLeader = isLeader; }
      }
      operation = 'privateView';
      const sourceView = o.game.privateView(loop.state, s.player.id);
      if (inPlace || sourceView !== s.sourceView || s.viewLeader !== isLeader || s.view === undefined) {
        const view = privateViewFor(sourceView, isLeader);
        if (!sameView(s.view, view) && o.transport.sendPrivateView(s.room.connectionId, view)) s.view = cloneState(view);
        if (sameView(s.view, view)) { s.sourceView = sourceView; s.viewLeader = isLeader; }
      }
    }
  }
  function finish(): void {
    if (!loop || ended) return;
    operation = 'results';
    const result = o.game.results(loop.state);
    const results = { ...result, players: result.players.map(p => ({ ...p,
      joinedMidGame: seats.find(s => s.player.id === p.id)?.joinedMidGame ?? p.joinedMidGame })) };
    clearTaps('session-results'); ended = true; stopFrames(); stopTransport();
    o.event({ type: 'results', results });
  }
  function setPaused(value: boolean): void {
    if (!loop || ended || value === paused) return;
    operation = value ? 'pause' : 'resume';
    if (value && o.game.pause) loop.state = o.game.pause(loop.state);
    if (!value && o.game.resume) loop.state = o.game.resume(loop.state);
    if (!value) { pendingDroppedMs = 0; pendingPhoneResync = false; }
    paused = value; clearTaps('session-pause-change');
    o.recordInput?.({ kind: value ? 'pause' : 'resume' }, loop.tick);
    resetClock(loop.clock);
    o.buffer.discardEdges();
    for (const s of seats) if (s.connected) {
      s.layout = undefined; delete s.sourceLayout;
      s.generation = ++generation;
      if (!value && Number.isSafeInteger(o.resumeFenceSteps) && (o.resumeFenceSteps ?? 0) > 0) {
        s.blocked = true; s.fenceRemaining = (o.resumeFenceSteps ?? 0);
        o.transport.fence(s.room.connectionId, null);
      }
      o.transport.status(s.room.connectionId, paused, s.generation);
    }
    o.event({ type: 'paused', paused });
    output();
  }
  function sync(next: RoomState): void {
    if (ended) return;
    const old = seats;
    const updated: Seat[] = [];
    for (const s of old) if (!next.players.some(p => (p.seatKey ?? p.seatToken) === (s.room.seatKey ?? s.room.seatToken))) {
      if (loop) { operation = 'leave'; loop.state = o.game.leave(loop.state, s.player.id); o.recordInput?.({ kind: 'leave', player: s.player.id }, loop.tick); }
      o.buffer.remove(s.player.id);
      drops.delete(s.player.id); ignoredDrops.delete(s.player.id);
    }
    for (const p of gamePlayers(o.game.meta, next).sort((a, b) => a.seat - b.seat)) {
      let s = old.find(s => (s.room.seatKey ?? s.room.seatToken) === (p.seatKey ?? p.seatToken));
      if (!s && o.context.teams && p.team === null) continue;
      if (!s) {
        const player = playerInfo(p);
        s = { room: p, player, frame: createInputFrame(o.buffer.axisCount), connected: p.disconnectedAt === null,
          blocked: false, generation: 0, layout: undefined, view: undefined, wire: -1, revisions: new Map(), tapSince: new Map(), buttons: 0, axes: 0, transportConnected: undefined,
          fenceRemaining: 0, joinedMidGame: (loop?.tick ?? 0) > 0 };
        o.buffer.add(player.id); o.buffer.reset(player.id);
        if (loop) { operation = 'join'; loop.state = o.game.join(loop.state, player); o.recordInput?.({ kind: 'join', player }, loop.tick); }
      } else {
        const changedConnection = p.connectionId !== s.room.connectionId;
        const reconnect = changedConnection || (!s.connected && s.transportConnected === undefined && p.disconnectedAt === null);
        const details = playerInfo(p);
        s.player = { ...s.player, name: details.name, colour: details.colour };
        s.room = p;
        if (changedConnection) s.transportConnected = undefined;
        s.connected = s.transportConnected ?? p.disconnectedAt === null;
        if (reconnect) {
          resyncWaiting.add(p.connectionId);
          s.blocked = false; o.buffer.reset(s.player.id); s.layout = undefined; s.view = undefined;
        }
      }
      updated.push(s);
    }
    for (const id of sentWaiting.keys()) if (!updated.some(s => s.room.connectionId === id)) sentWaiting.delete(id);
    for (const id of resyncWaiting) if (!updated.some(s => s.room.connectionId === id)) resyncWaiting.delete(id);
    seats = updated; room = next; elapsed = Math.max(elapsed, room.clock);
    leader = seats.find(s => s.player.seat === room.leader)?.player.id ?? null;
    frames.clear(); connected.clear();
    for (const s of seats) if (s.connected) frames.set(s.player.id, s.frame);
    for (let i = taps.length - 1; i >= 0; i--) {
      const action = taps[i];
      if (action && !seats.some(s => s.player.id === action.player && s.connected && !s.blocked)) { dropTap(action, 'session-membership-change', action.player); taps.splice(i, 1); }
    }
    if (loop) { if (seats.length === 0) { finish(); return; } if (!enough()) { shortSince ??= elapsed; setPaused(true); } else shortSince = null; output(); }
    // Request one seat at a time, after normal joins and output have completed. A
    // synchronous room update can then join it before selecting the next team.
    // A team event should land synchronously. Retry on the next sync if it did
    // not, so a lost request cannot permanently block subsequent newcomers.
    if (loop && o.context.teams && o.game.joinTeam && o.assignTeam) {
      const newcomer = gamePlayers(o.game.meta, next).find(p => p.team === null && !seats.some(s => (s.room.seatKey ?? s.room.seatToken) === (p.seatKey ?? p.seatToken)));
      if (newcomer) {
        operation = 'joinTeam';
        const team = o.game.joinTeam(loop.state);
        o.assignTeam(newcomer.seat, team);
      }
    }
  }
  guard(() => {
    // Setup must hand over a complete split; never initialise a partial team match.
    const initialPlayers = gamePlayers(o.game.meta, room);
    const required = o.game.meta.teams === 'required' || teamsRequired(initialPlayers.length, o.game.meta);
    const count = initialTeams.length;
    if ((required && !o.context.teams) || (o.context.teams && (count < 2 || count > (o.game.meta.maxTeams ?? 2) ||
      !validTeams(initialPlayers.map(p => ({ id: String(p.seat), seat: p.seat, name: p.name, colour: 'seat-1',
        ...(p.team === null ? {} : { team: TEAM_KEYS.indexOf(p.team) as TeamId }) })), count, o.game.meta)))) {
      operation = 'teams'; throw new Error('Invalid team setup');
    }
    sync(room);
    const schema = settingsSchema(o.game, o.context);
    const checked = validateSettings(schema, mergeSettings(schema, o.settings));
    if (!checked.ok) { operation = 'settings: ' + checked.errors.join('; '); throw new Error(operation); }
    const initialState = o.game.init(o.seed, seats.map(s => s.player), checked.settings, o.context);
    loop = (o.loop ?? createSimLoop)({ initialState, stepMs: STEP_MS, retainBacklog: true, maxBacklogMs: 1000,
      sampleInputs(_tick, hostTime) {
        (tick as { hostTime?: number | undefined }).hostTime = hostTime;
        if (ended || paused || !enough()) throw INTERRUPTED;
        operation = 'sample';
        const sampled = o.buffer.sample();
        disconnected.length = 0; frames.clear();
        for (const s of seats) {
          const frame = sampled.get(s.player.id);
          if (frame) copyInputFrame(s.frame, frame);
          connected.set(s.player.id, s.connected);
          if (!s.connected) { disconnected.push(s.player.id); continue; }
          if (s.blocked && --s.fenceRemaining <= 0) { s.blocked = false; o.transport.fence(s.room.connectionId, (s.frame.seq + 1) % 65536); }
          if (s.blocked) { s.frame.held = 0; s.frame.pressed = 0; s.frame.released = 0; s.frame.axes.fill(0); }
          frames.set(s.player.id, s.frame);
          const start = s.frame.pressed & (1 << BUTTON.START);
          s.frame.held &= s.buttons; s.frame.pressed &= s.buttons; s.frame.released &= s.buttons;
          for (let i = 0; i < s.frame.axes.length; i++) if (!(s.axes & (1 << i))) s.frame.axes[i] = 0;
          if (start !== 0) { userPaused = true; setPaused(true); throw INTERRUPTED; }
        }
        // Stable object, frames and arrays are borrowed by the game/recording subscriber.
        return tick;
      },
      step(state, input, dt) {
        const hostData = o.game.sampleHostData?.(state, outputsDelivered);
        if (hostData !== undefined) input = { ...input, gameData: hostData };
        operation = 'record'; o.record?.(input, loop?.tick ?? 0); o.recordInput?.({ kind: 'tick', tick: input }, loop?.tick ?? 0);
        operation = 'step'; const next = driveStep(o.game, state, input, dt, refusedTap);
        for (const action of input.actions) {
          if (receipted.has(action)) continue;
          const reason = o.game.actionOutcome?.(state, next, action) ?? null;
          if (reason === null) receipt(action, null); else refusedTap(action, `game-filter:${reason}`, action.player);
        }
        return next;
      },
      onStep() { taps.length = 0; output(); operation = 'isOver'; if (loop && o.game.isOver(loop.state)) finish(); },
    });
    // Tick's leader is updated by the accessor without allocating a tick per step.
    Object.defineProperty(tick, 'leader', { get: () => leader });
    output(); operation = 'isOver'; if (o.game.isOver(loop.state)) finish();
    if (!enough()) { shortSince = elapsed; setPaused(true); }
  });
  function sendWaiting(): void {
    for (const s of seats) if (s.connected) {
      const id = s.room.connectionId;
      const previous = sentWaiting.get(id);
      // New phones start clear; reconnects may still display a wait they missed clearing.
      const force = resyncWaiting.delete(id);
      if (!force && (previous?.message ?? null) === waitingMessage && (previous?.countdown ?? null) === waitingCount) continue;
      o.transport.waiting?.(id, waitingMessage, waitingCount);
      sentWaiting.set(id, { message: waitingMessage, countdown: waitingCount });
    }
  }
  function publishWaiting(message: string | null, countdown: number | null): void {
    if (waitingMessage === message && waitingCount === countdown) return;
    waitingMessage = message; waitingCount = countdown;
    sendWaiting();
    o.event({ type: 'waiting', message, countdown });
  }
  function checkDisconnects(): void {
    if (!loop || ended) return;
    let allConnected = true;
    for (const s of seats) if (!s.connected) { allConnected = false; break; }
    if (allConnected && !disconnectPaused && !paused) {
      drops.clear(); ignoredDrops.clear(); missingMask = 0; return;
    }
    let mask = 0;
    let count = 0;
    let overdue = false;
    for (const s of seats) {
      if (s.connected) { drops.delete(s.player.id); ignoredDrops.delete(s.player.id); }
      else {
        if (!drops.has(s.player.id)) drops.set(s.player.id, s.room.disconnectedAt ?? elapsed);
        if (ignoredDrops.get(s.player.id) !== drops.get(s.player.id)) {
          mask |= 1 << s.player.seat; count++;
          if (elapsed - (drops.get(s.player.id) ?? elapsed) > 3000) overdue = true;
        }
      }
    }
    const eligible = room.phase !== 'lobby' && room.phase !== 'results' && (o.game.pauseOnDisconnect?.(loop.state) ?? true);
    if (!disconnectPaused && eligible && overdue) {
      disconnectPaused = true; setPaused(true);
    }
    if (!disconnectPaused) return;
    if (count) {
      countdownAt = null;
      if (mask !== missingMask || waitingCount !== null || waitingMessage === null) {
        let names = '';
        if (count <= 2) for (const s of seats) if (mask & (1 << s.player.seat)) names += (names ? ' and ' : '') + s.player.name;
        publishWaiting(`Waiting for ${count > 2 ? `${String(count)} players` : names} to rejoin`, null);
      }
      missingMask = mask;
    } else if (!userPaused) {
      countdownAt ??= elapsed;
      const remaining = 3 - Math.floor((elapsed - countdownAt) / 1000);
      if (remaining > 0) publishWaiting(waitingMessage, remaining);
      else { disconnectPaused = false; countdownAt = null; publishWaiting(null, null); if (enough()) setPaused(false); }
    } else { countdownAt = null; publishWaiting(null, null); }
  }
  function advance(elapsedMs: number, hostTime?: number): void {
    if (ended || !loop) return;
    elapsed = Math.max(elapsed + Math.max(0, elapsedMs), room.clock);
    const wasPaused = paused;
    guard(checkDisconnects);
    if (isEnded()) return;
    if (shortSince !== null && elapsed - shortSince >= RECONNECT_WINDOW_MS) { guard(finish); return; }
    if (paused || wasPaused) { guard(output); return; }
    try {
      loop.advance(elapsedMs, hostTime);
      pendingDroppedMs += loop.clock.droppedMs;
      if (!isEnded() && !isPaused() && pendingDroppedMs >= 100) {
        // TV corrections are immediate; a reveal must receive them before a new question mounts.
        o.event({ type: 'clock-resync', droppedMs: pendingDroppedMs, sequence: ++resyncSequence });
        pendingDroppedMs = 0;
        pendingPhoneResync = true;
      }
      if (!isEnded() && !isPaused() && pendingPhoneResync && elapsed - lastResyncAt >= 1000) {
        for (const s of seats) if (s.connected && s.layout?.controls.some(c => c.kind === 'timer')) { s.layout = undefined; delete s.sourceLayout; }
        output();
        pendingPhoneResync = false; lastResyncAt = elapsed;
      }
    } catch (error) { if (error !== INTERRUPTED) fail(); }
  }
  function receive(e: SessionTransportEvent): void {
    if (e.type === 'tap') origins.set(e.action, { connection: e.connectionId, action: e.action });
    if (ended) { if (e.type === 'tap') dropTap(e.action, 'session-ended'); return; }
    let queued = false;
    try {
      const s = seats.find(s => s.room.connectionId === e.connectionId);
      if (!s) { if (e.type === 'tap') dropTap(e.action, 'session-seat-not-found'); return; }
      if (e.type === 'connection') {
        s.transportConnected = e.connected;
        if (s.connected === e.connected) return;
        s.connected = e.connected; s.blocked = false;
        o.recordInput?.({ kind: e.connected ? 'reconnect' : 'disconnect', player: s.player.id }, loop?.tick ?? 0);
        o.buffer.reset(s.player.id);
        for (let i = taps.length - 1; i >= 0; i--) { const action = taps[i]; if (action?.player === s.player.id) { dropTap(action, 'session-connection-change', s.player.id); taps.splice(i, 1); } }
        s.layout = undefined; s.view = undefined;
        if (e.connected) { resyncWaiting.add(e.connectionId); output(); sendWaiting(); }
      } else if (e.type === 'acknowledge-resume') {
        if (s.blocked && !paused && e.generation === s.generation && Number.isInteger(e.nextSequence) && e.nextSequence >= 0 && e.nextSequence < 65536) {
          o.transport.fence(e.connectionId, e.nextSequence); o.buffer.discardEdges(s.player.id); s.blocked = false;
        }
      } else if (!paused && s.connected && !s.blocked && s.layout) {
        const boundary = s.tapSince.get(e.action.control);
        const continuous = boundary && e.action.revision <= s.wire &&
          (e.action.revision >= boundary.wire || boundary.view === s.layout.revision) &&
          e.action.revision >= boundary.cosmeticSince;
        const old = s.revisions.get(e.action.revision);
        const cosmetic = !old && continuous && unchangedTap(s.layout, s.layout, e.action, true);
        const retired = o.game.retiredTaps === true && !unchangedTap(old, s.layout, e.action) && e.action.revision === s.wire - 1 && s.replacedAt !== undefined &&
          elapsed - s.replacedAt <= RETIRED_TAP_WINDOW_MS && enabledTap(old, e.action, s.player.id === leader);
        if (retired || e.action.revision === s.wire || unchangedTap(old, s.layout, e.action) || cosmetic) {
          const action: PlayerAction = { control: e.action.control, ...(e.action.value === undefined ? {} : { value: e.action.value }),
            revision: retired && old ? old.revision : s.layout.revision, player: s.player.id,
            layoutRevision: old?.revision ?? s.layout.revision,
            ...((old ?? s.layout).inputEpoch === undefined ? {} : { layoutEpoch: (old ?? s.layout).inputEpoch }), ...(e.receivedAt === undefined ? {} : { receivedAt: e.receivedAt }), ...(retired ? { retired: true } : {}) };
          origins.set(action, { connection: e.connectionId, action: e.action });
          taps.push(action); queued = true;
        } else {
          tapDrops.superseded++;
          try { o.tapReceipt?.(e.connectionId, e.action, 'superseded'); } catch { /* Diagnostics cannot affect delivery. */ }
          dropTap(e.action, 'session-superseded', s.player.id);
        }
      } else dropTap(e.action, paused ? 'session-paused' : !s.connected ? 'session-disconnected' : s.blocked ? 'session-resume-fence' : 'session-no-layout', s.player.id);
    } catch {
      if (e.type === 'tap' && !queued) dropTap(e.action, 'session-receive-threw');
      fail();
    }
  }
  function isPaused(): boolean { return paused; }
  function isEnded(): boolean { return ended; }
  if (!isEnded()) {
    stopTransport = o.transport.subscribe(receive);
    stopFrames = o.frames?.subscribe(advance) ?? stopFrames;
  }
  return {
    advance,
    /** Release queued input when the shell replaces or stops this session. */
    dispose(): void { clearTaps('session-disposed'); ended = true; stopFrames(); stopTransport(); },
    /** Host diagnostics only; drops remain silent to the game. */
    tapDrops,
    updateRoom(next: RoomState): void { guard(() => { sync(next); checkDisconnects(); sendWaiting(); }); },
    pause(id: string): void { if (seats.some(s => s.player.id === id && s.connected)) guard(() => { userPaused = true; countdownAt = null; setPaused(true); }); },
    resume(id: string): void { if (id === leader && enough() && seats.some(s => s.player.id === id && s.connected)) guard(() => { userPaused = false; disconnectPaused = false; countdownAt = null; for (const [key, value] of drops) ignoredDrops.set(key, value); publishWaiting(null, null); setPaused(false); }); },
    /** First request prompts the shell; confirmation is an explicit second UI action. */
    quit(id: string, confirmed = false): 'forbidden' | 'confirm' | 'quit' {
      if (ended || id !== leader || !seats.some(s => s.player.id === id && s.connected)) return 'forbidden';
      if (!confirmed) return 'confirm';
      if (!enough()) { guard(finish); return 'quit'; }
      ended = true; clearTaps('session-quit'); stopFrames(); stopTransport(); pickerSent = true; guard(() => { o.event({ type: 'picker' }); }); return 'quit';
    },
    backToPicker(): void { if (ended && !pickerSent) { pickerSent = true; guard(() => { o.event({ type: 'picker' }); }); } },
    get ended(): boolean { return ended; },
    get paused(): boolean { return paused; },
    get step(): number { return loop?.tick ?? 0; },
    /** Host only: never hand simulation state to a renderer or phone. */
    get state(): State | undefined { return loop?.state; },
  };
}

