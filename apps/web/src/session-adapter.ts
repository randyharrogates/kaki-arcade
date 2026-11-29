import { sessionRegistrations } from './game-registry';
import { saveSession } from './session-storage';
import type { hostCounts } from './counts';
import { prepareSetup, prepareMatch } from './session-loading';
import type { PreparedSetup } from './game-setup';
import { createSession, gamePlayers } from '@kaki/platform';
import type { GameModule, InitContext, JsonValue, RoomState, SessionEvent, SessionFrames, SessionTransport, Sound, TeamId, GamePresentation, ContentBoundsProps } from '@kaki/platform';
import { createSimLoop } from '@kaki/sim-core';
import type { StepClock } from '@kaki/sim-core';
import { createInputBuffer } from '@kaki/sim-core';
import { INPUT_STALE_STEPS, SEQ_MODULO } from '@kaki/protocol';
import type { ComponentType } from 'preact';

// The registry erases the individual module's state/settings types at this boundary only.
export type AppSessionEvent = SessionEvent & { returnToSetup?: boolean; roundStarted?: boolean };
export type LoadedGame = GameModule<unknown, object>;
export interface ScreenProps extends ContentBoundsProps { clockResync?: { droppedMs: number; sequence: number } | undefined; localLeader?: boolean; localSeat?: number | undefined; localDevice?: 'keyboard' | 'controller'; view: never; width: number; height: number; detail?: 'full' | 'half'; sound?: Sound | undefined; soundHistory?: { previous: unknown } | undefined }
export interface MountedHostScreen extends GamePresentation<HTMLElement, unknown> {
  preparationKey?: (view: unknown) => string | undefined;
  mount(root: HTMLElement, options: ScreenProps): { ready: Promise<void>; update(options: ScreenProps): void; pause?(): void; destroy(): void };
}
export type HostScreen = (ComponentType<ScreenProps> & GamePresentation<HTMLElement, unknown>) | MountedHostScreen;
export interface SessionDisplay { phaseReady?: (error?: unknown) => void; clockResync?: { droppedMs: number; sequence: number }; detail?: 'full' | 'half'; gameId: string; view: unknown; Screen?: HostScreen; ready?: (error?: unknown) => void; soundHistory?: { previous: unknown }; paused?: boolean; waiting?: { message: string | null; countdown: number | null }; finalScreen?: boolean; preparedResults?: Extract<SessionEvent, { type: 'results' }>['results']; results?: Extract<SessionEvent, { type: 'results' }>['results'] }
export function hostScreen(display: SessionDisplay | null, lobby: boolean): string { return display ? display.results ? display.finalScreen ? 'game' : 'results' : 'game' : lobby ? 'lobby' : 'picker'; }
export interface SessionStartOptions { round?: LoadedGame; firstInRoom?: boolean; assignTeam?: (seat: number, team: TeamId) => void }
export interface AdapterOptions {
  counts?: Pick<ReturnType<typeof hostCounts>, 'begin' | 'frame' | 'end' | 'stop' | 'add'>;
  load(id: string): Promise<{ game: LoadedGame; Screen?: HostScreen; viewKey?: (view: unknown) => unknown; finalScreen?: boolean }>;
  prepare(game: LoadedGame, seed: number, teams?: boolean): Promise<{ context: InitContext; settings: object }>;
  assets(game: LoadedGame, state: unknown): Promise<void>;
  detail?(id: string, screen: HostScreen, signal: AbortSignal): Promise<'full' | 'lower'>;
  transport: SessionTransport;
  frames: SessionFrames;
  seed(): number;
  display(value: SessionDisplay | null): void;
  event(event: AppSessionEvent): void;
}
/** Frames are gated until init, every asset and the host view have finished loading. */
export function createSessionAdapter(o: AdapterOptions) {
  const setups = new Map<string, PreparedSetup>();
  const setupVersions = new Map<string, number>();
  const pending = new Map<string, ReturnType<AdapterOptions['load']>>();
  let generation = 0;
  let detailAbort: AbortController | undefined;
  let cancelReady: (() => void) | undefined;
  let latestRoom: RoomState | undefined;
  let runner: ReturnType<typeof createSession> | undefined;
  let stopFrames: (() => void) | undefined;
  let saveActive: ((state: unknown) => Promise<void>) | undefined;
  let activeGame: LoadedGame | undefined;
  let resultsEnded = false;
  let revealResults: (() => void) | undefined;
  let stopTransport: (() => void) | undefined;
  let registeringRound = false;
  const inputBuffer = createInputBuffer<string>({ axisCount: 4, seqModulus: SEQ_MODULO, staleAfterSteps: INPUT_STALE_STEPS });
  // Both session registration and the real transport register against this buffer.
  const buffer = { ...inputBuffer, reset(id: string) {
    if (!registeringRound) inputBuffer.reset(id);
  } };
  function prefetch(id: string) {
    let loaded = pending.get(id);
    if (!loaded) { loaded = o.load(id).catch((error: unknown) => { pending.delete(id); throw error; }); pending.set(id, loaded); }
    return loaded;
  }
  function stop(preserveDisplay = false): void {
    detailAbort?.abort(); detailAbort = undefined;
    cancelReady?.(); cancelReady = undefined;
    o.counts?.stop();
    revealResults = undefined; generation++; stopFrames?.(); stopFrames = undefined; stopTransport?.(); stopTransport = undefined;
    runner?.dispose(); activeGame = undefined; runner = undefined; if (!preserveDisplay) for (let seat = 1; seat <= 8; seat++) buffer.remove(`seat-${String(seat)}`); if (!preserveDisplay) o.display(null);
  }
  const adapter = {
    buffer, prefetch,
    command(action: 'pause' | 'resume' | 'quit' | 'setup', id: string): void {
      if (action === 'quit' || action === 'setup') {
        const active = runner;
        const save = saveActive;
        if (active?.quit(id, true, action === 'setup') === 'quit' && !resultsEnded && active.state !== undefined) void save?.(active.state);
      } else if (action === 'pause') runner?.pause(id);
      else runner?.resume(id);
    },
    async setup(id: string, teams: boolean, firstInRoom = false) {
      const version = (setupVersions.get(id) ?? 0) + 1; setupVersions.set(id, version);
      const loaded = await prefetch(id);
      const setup = await prepareSetup(loaded.game, teams, firstInRoom);
      if (setupVersions.get(id) === version) setups.set(id, setup);
      return setup;
    },
    inGamePhase(id: string, phase: string): boolean {
      const state = runner?.state;
      return activeGame?.meta.id === id && state !== null && typeof state === 'object' && 'phase' in state && state.phase === phase;
    },
    allowsRunningJoin(teams: boolean): boolean { return !!activeGame?.meta.midGameJoin && (!teams || !!activeGame.joinTeam); },
    async start(gameId: string, room: RoomState, settings?: object, { firstInRoom = false, assignTeam, round }: SessionStartOptions = {}): Promise<void> {
      stop(Boolean(round)); resultsEnded = false; latestRoom = room; const current = generation;
      const controller = new AbortController(); detailAbort = controller;
      const base = await prefetch(gameId);
      const loaded = round ? { ...base, game: round, ...(base.Screen && 'mount' in base.Screen ? { Screen: { ...base.Screen } } : {}) } : base;
      const seed = o.seed();
      const prepared = settings ? await prepareMatch(loaded.game, seed, setups.get(gameId) ?? await prepareSetup(loaded.game), settings) : await o.prepare(loaded.game, seed, loaded.game.meta.teams === 'required' || (loaded.game.meta.teams === 'optional' && gamePlayers(loaded.game.meta, room).length > 1 && gamePlayers(loaded.game.meta, room).every(p => p.team !== null)));
      if (current !== generation) throw new Error('Cancelled');
      const setup = { failed: false };
      const isFailed = (): boolean => setup.failed;
      let display: SessionDisplay = { gameId, view: null, soundHistory: { previous: null }, ...(loaded.Screen ? { Screen: loaded.Screen } : {}) };
      const preparationKey = loaded.Screen && 'mount' in loaded.Screen ? loaded.Screen.preparationKey : undefined;
      let lastPreparation: string | undefined;
      let waitingForScreen = false;
      const preparing = () => waitingForScreen;
      let resetFrameOrigin = false;
      let wakeHandover: (() => void) | undefined;
      let previousView: unknown;
      let previewKey: unknown;
      saveActive = async state => {
        const view = await saveSession(loaded.game, state, display.view, prepared.context.saved !== null);
        if (current !== generation) return;
        display = { ...display, view }; o.display(display);
      };
      // P-09 test-only observer: absent from production, never changes wire data or rules.
      // Only when the perf harness installed its hook before load; otherwise the game object is passed through untouched.
      const timing = import.meta.env.DEV ? globalThis.__kakiActionTiming : undefined;
      const soak = import.meta.env.DEV ? globalThis.__kakiSoak : undefined;
      const clock = import.meta.env.DEV ? globalThis.__kakiClock : undefined;
      // C-112: borrowed diagnostics only; the harness copies data synchronously.
      const live = import.meta.env.DEV ? Reflect.get(globalThis, '__kakiSoakLive') as ((event: Record<string, unknown>) => void) | undefined : undefined;
      const observeLive = (event: Record<string, unknown>): void => { try { live?.({ game: gameId, ...event, ...(event.kind === 'private' ? { publicView: loaded.game.publicView(liveState) } : {}) }); } catch { /* Diagnostics cannot affect play. */ } };
      let liveState: unknown;
      let stepClock: StepClock | undefined;
      const gameRevisions = new Map<string, number>();
      const wireRevisions = new Map<string, Map<number, number>>();
      const received: { player: string; control: string; value?: string | number; wireRevision: number; gameRevision: number }[] = [];
      const diagnosticGame: LoadedGame = timing || soak || live ? Object.assign(Object.create(loaded.game) as LoadedGame, { init(...args: Parameters<LoadedGame['init']>) {
        const state = loaded.game.init(...args); liveState = state;
        observeLive({ kind: 'init', seed: args[0], players: args[1], settings: args[2], context: args[3] });
        return state;
      }, controllerLayout(state: unknown, player: string) {
        const layout = loaded.game.controllerLayout(state, player);
        gameRevisions.set(player, layout.revision); return layout;
      }, step(state: unknown, inputs: Parameters<LoadedGame['step']>[1], dt: number) {
        observeLive({ kind: 'input', inputs, dt });
        const result = loaded.game.step(state, inputs, dt); liveState = result;
        try { soak?.({ kind: 'step', inputs }); } catch { /* Diagnostics cannot affect delivery. */ }
        for (const action of inputs.actions) {
          const index = received.findIndex(r => r.player === action.player && r.control === action.control && r.value === action.value && r.gameRevision === action.revision);
          const receipt = index < 0 ? undefined : received.splice(index, 1)[0];
          try { globalThis.__kakiActionTiming?.('applied', action.player, action.control, action.value, receipt ? {
            wireRevision: receipt.wireRevision, gameRevision: action.revision,
            round: state && typeof state === 'object' && 'round' in state && typeof state.round === 'number' ? state.round : null,
          } : undefined); } catch { /* Diagnostics cannot affect delivery. */ }
        }
        received.length = 0;
        return result;
      } }) : loaded.game;
      // Selecting a level changes the module, not the phone's input channel. Retain
      // sequence numbers and held state so retransmitted Choose is not a new edge.
      // Only the initial seat registration skips reset; later reconnects still reset.
      registeringRound = Boolean(round);
      if (round) buffer.discardEdges();
      let next: ReturnType<typeof createSession> | undefined;
      // A throwing setup must not leave later reconnect resets suppressed.
      try { next = createSession({ game: diagnosticGame, ...prepared,
        ...(clock ? { loop: options => { const loop = createSimLoop(options); stepClock = loop.clock; return loop; } } : {}), ...(preparationKey ? { preparing } : {}), context: { ...prepared.context, firstInRoom }, seed, room: latestRoom, buffer,
        ...(import.meta.env.DEV ? { tapReceipt(connectionId: string, action: { control: string; value?: string | number }, reason: string) {
          try { globalThis.__kakiSoakTapReceipt?.({ connectionId, seat: latestRoom?.players.find(p => p.connectionId === connectionId)?.seat ?? 0, ...action, reason, at: performance.timeOrigin + performance.now() }); } catch { /* Diagnostics cannot affect delivery. */ }
        } } : {}),
        ...(assignTeam ? { assignTeam } : {}),
        transport: { ...o.transport, sendPrivateView(connection, view) {
          const sent = o.transport.sendPrivateView(connection, view);
          if (live && sent) observeLive({ kind: 'private', seat: latestRoom?.players.find(p => p.connectionId === connection)?.seat, view });
          return sent;
        }, sendLayout(connection, layout) {
          const sent = o.transport.sendLayout(connection, layout);
          if (timing && sent) {
            const seat = latestRoom?.players.find(p => p.connectionId === connection)?.seat;
            const player = `seat-${String(seat)}`, revision = gameRevisions.get(player);
            if (revision !== undefined) {
              const revisions = wireRevisions.get(player) ?? new Map<number, number>();
              for (const [wire, game] of revisions) if (game < revision) revisions.delete(wire);
              revisions.set(layout.revision, revision); wireRevisions.set(player, revisions);
            }
          }
          return sent;
        }, subscribe(receive) { stopTransport = o.transport.subscribe(event => {
          if (event.type === 'connection') try { soak?.({ kind: 'connection', connected: event.connected }); } catch { /* Diagnostics cannot affect delivery. */ }
          if (timing && event.type === 'tap') {
            const seat = latestRoom?.players.find(p => p.connectionId === event.connectionId)?.seat;
            if (seat !== undefined) {
              const player = `seat-${String(seat)}`;
              const gameRevision = wireRevisions.get(player)?.get(event.action.revision);
              if (gameRevision !== undefined) received.push({ player, ...event.action, wireRevision: event.action.revision, gameRevision });
            }
            if (seat !== undefined) try { globalThis.__kakiActionTiming?.('receipt', `seat-${String(seat)}`, event.action.control, event.action.value); } catch { /* Diagnostics cannot affect delivery. */ }
          }
          receive(event);
        }); return () => { stopTransport?.(); stopTransport = undefined; }; } },
        publicView(view) {
          const selected = sessionRegistrations[gameId]?.roundAfterSelection?.(view);
          if (selected) queueMicrotask(() => {
            if (current === generation && latestRoom) { pending.delete(gameId); void adapter.start(gameId, latestRoom, prepared.settings, { firstInRoom, ...(assignTeam ? { assignTeam } : {}), round: selected }).catch((error: unknown) => { if (error instanceof Error && error.message === 'Cancelled') return; if (generation <= current + 2) o.event({ type: 'error', seed, step: 0, operation: 'prepare-selected-round' }); }); }
          });
          const back = sessionRegistrations[gameId]?.backToSetup;
          if (back?.(view)) queueMicrotask(() => {
            if (current === generation) { stop(); o.event({ type: 'picker', returnToSetup: true }); }
          });
          const key = loaded.viewKey ? loaded.viewKey(view) : view;
          if (sameView(key, previousView)) return;
          previousView = key;
          const publication: SessionDisplay = { ...display, view };
          const keyForAssets = preparationKey?.(view);
          if (keyForAssets !== lastPreparation) {
            lastPreparation = keyForAssets;
            waitingForScreen = runner !== undefined && keyForAssets !== undefined;
            delete publication.phaseReady;
            if (!waitingForScreen) wakeHandover?.();
            if (waitingForScreen) {
              const complete = (error?: unknown) => {
                if (current !== generation || display.phaseReady !== complete) return;
                if (error !== undefined) {
                  const step = next?.step ?? 0;
                  stop();
                  o.event({ type: 'error', seed, step, operation: 'prepare-round-screen' });
                  return;
                }
                waitingForScreen = false;
                wakeHandover?.();
                // A backgrounded host may have no RAF between the final pick and GPU upload.
                resetFrameOrigin = true;
                buffer.discardEdges();
                display = { ...display };
                delete display.phaseReady;
                o.display(display);
              };
              publication.phaseReady = complete;
            }
          }
          const registration = sessionRegistrations[gameId];
          if (registration?.prepareResults?.(view) && next?.state !== undefined) {
            const key = registration.resultsKey?.(view) ?? view;
            if (!display.preparedResults || !sameView(key, previewKey)) {
              const result = loaded.game.results(next.state);
              publication.preparedResults = display.preparedResults && sameView(result, display.preparedResults) ? display.preparedResults : result;
              previewKey = key;
            }
          } else { delete publication.preparedResults; previewKey = undefined; }
          delete publication.clockResync;
          display = publication; if (runner) o.display(display);
        },
        event(event) {
          if (event.type === 'clock-resync') { if (clock) { clock.droppedMs += event.droppedMs; clock.resyncs++; } try { soak?.({ kind: 'clock-resync', droppedMs: event.droppedMs, sequence: event.sequence }); } catch { /* Diagnostics cannot affect delivery. */ } display = { ...display, clockResync: { droppedMs: event.droppedMs, sequence: event.sequence } }; if (runner) o.display(display); }
          if (event.type === 'waiting') { display = { ...display, waiting: { message: event.message, countdown: event.countdown } }; if (runner) o.display(display); }
          if (event.type === 'paused') { display = { ...display, paused: event.paused }; if (runner) o.display(display); }
          if (event.type === 'error') { try { soak?.({ kind: 'error', message: `${event.operation} (seed ${String(event.seed)}, step ${String(event.step)})` }); } catch { /* Diagnostics cannot affect delivery. */ } setup.failed = true; o.counts?.add('error:host:session'); o.counts?.stop(); }
          if (event.type === 'results') {
            waitingForScreen = false; wakeHandover?.();
            observeLive({ kind: 'complete', state: liveState });
            try { soak?.({ kind: 'complete', gameId }); } catch { /* Diagnostics cannot affect delivery. */ }
            resultsEnded = true;
            stopFrames?.(); stopFrames = undefined; o.counts?.end();
            // Results can arrive inside advance(). Save only after that frame returns.
            queueMicrotask(() => {
              if (current === generation && next?.state !== undefined) void saveActive?.(next.state);
            });
            display = { ...display, results: event.results, finalScreen: loaded.finalScreen ?? false };
            delete display.preparedResults;
            revealResults = () => { display = { ...display, finalScreen: false }; o.display(display); };
            o.display(display);
          }
          o.event(event);
        },
      }); } finally { registeringRound = false; }
      controller.signal.addEventListener('abort', () => { next.dispose(); }, { once: true });
      if (setup.failed || next.state === undefined) { next.dispose(); stop(); throw new Error('Session setup failed'); }
      try { await o.assets(loaded.game, next.state); }
      catch (error) { if (current === generation) stop(); throw error; }
      if (current !== generation) throw new Error('Cancelled');
      if (loaded.Screen && o.detail) {
        try {
          const detail = await o.detail(gameId, loaded.Screen, controller.signal);
          display = { ...display, detail: detail === 'lower' ? 'half' : 'full' };
        } catch (error) { if (current === generation) stop(); throw error; }
      }
      if (current !== generation) throw new Error('Cancelled');
      const mountedRoom = latestRoom;
      next.updateRoom(mountedRoom);
      if (isFailed()) { stop(); throw new Error('Session setup failed'); }
      if (loaded.Screen && 'mount' in loaded.Screen) {
        try {
          await new Promise<void>((resolve, reject) => {
            cancelReady = () => { reject(new Error('Cancelled')); };
            display = { ...display, ready: error => { if (error) reject(error instanceof Error ? error : new Error('Host screen preparation failed', { cause: error })); else resolve(); } };
            o.display(display);
          });
        } catch (error) { if (current === generation) stop(); throw error; }
        cancelReady = undefined;
        if (current !== generation) throw new Error('Cancelled');
        // Remove readiness only from a fresh, unpublished snapshot.
        display = { ...display };
        delete display.ready;
      }
      activeGame = loaded.game;
      runner = next;
      // Room snapshots received while the initial screen decoded were kept in
      // latestRoom. Reconcile before subscribing the clock; subsequent changes
      // now reach this runner and can supersede an in-flight roster upload.
      if (latestRoom !== mountedRoom) next.updateRoom(latestRoom);
      if (isFailed()) { stop(); throw new Error('Session setup failed'); }
      while (current === generation && preparing() && !next.ended) {
        try {
          await new Promise<void>((resolve, reject) => {
            wakeHandover = resolve;
            cancelReady = () => { reject(new Error('Cancelled')); };
          });
        } finally {
          wakeHandover = undefined;
          if (current === generation) cancelReady = undefined;
        }
      }
      if (current !== generation) throw new Error('Cancelled');
      o.display(display);
      const registration = sessionRegistrations[gameId];
      if (registration?.roundAfterSelection && !registration.selecting?.(display.view)) o.event({ type: 'waiting', message: null, countdown: null, roundStarted: true });
      if (!next.ended) {
        o.counts?.begin();
        try { stopFrames = o.frames.subscribe((ms, now) => { if (current === generation) { o.counts?.frame(ms); const started = soak || clock ? performance.now() : 0; const before = clock ? next.step : 0; next.advance(resetFrameOrigin ? 0 : ms, now); resetFrameOrigin = false;
          if (clock) {
            const cost = performance.now() - started;
            clock.frames++; clock.elapsedMs += ms; clock.advanceMs += cost;
            clock.maxFrameMs = Math.max(clock.maxFrameMs, ms); clock.maxAdvanceMs = Math.max(clock.maxAdvanceMs, cost);
            const steps = next.step - before;
            clock.steps[steps] = (clock.steps[steps] ?? 0) + 1;
            if (steps === stepClock?.maxCatchUpSteps && stepClock.accumulatorMs >= stepClock.stepMs) clock.debtAtCap++;
          }
          try { if (soak) soak({ kind: 'frame', elapsedMs: ms, advanceMs: performance.now() - started }); } catch { /* Diagnostics cannot affect delivery. */ } } }); }
        catch (error) { stop(); throw error; }
      }
    },
    updateRoom(room: RoomState): void { latestRoom = room; runner?.updateRoom(room); },
    continueResults(): void { revealResults?.(); revealResults = undefined; },
    backToPicker(): void { runner?.backToPicker(); },
    stop,
  };
  return adapter;
}
/** Compare view structure without allocating a serialised copy on every simulation step. */
function sameView(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const left = Object.entries(a); const right = Object.entries(b);
  return left.length === right.length && left.every(([key, value]) => Object.hasOwn(b, key) && sameView(value, Reflect.get(b, key)));
}
export function animationFrames(request: typeof requestAnimationFrame, cancel: typeof cancelAnimationFrame): SessionFrames {
  return { subscribe(frame) {
    let previous: number | undefined; let active = true;
    const isActive = (): boolean => active; let handle: number;
    const tick = (now: number): void => { if (!active) return; const elapsed = previous === undefined ? 0 : now - previous; previous = now; frame(elapsed, now); if (isActive()) handle = request(tick); };
    handle = request(tick);
    return () => { active = false; cancel(handle); };
  } };
}
export const wireJson = (value: unknown): JsonValue => value as JsonValue;

// Installed only by tools/perf in a development browser capture.
declare global {
  var __kakiActionTiming: ((stage: 'receipt' | 'applied', player: string, control: string, value?: string | number, accepted?: { round: number | null; wireRevision: number; gameRevision: number }) => void) | undefined;
}

/** X-08: harness-installed DEV observer; borrowed inputs must be consumed synchronously. */
declare global {
  var __kakiSoakTapReceipt: ((receipt: { connectionId: string; seat: number; control: string; value?: string | number; reason: string; at: number }) => void) | undefined;
  var __kakiSoak: ((event: SoakEvent) => void) | undefined;
}

export type SoakEvent = { kind: 'frame'; elapsedMs: number; advanceMs: number } | { kind: 'clock-resync'; droppedMs: number; sequence: number } | { kind: 'error'; message: string } | { kind: 'step'; inputs: Parameters<LoadedGame['step']>[1] } | { kind: 'layout' | 'view'; seat: number; revision: number | null } | { kind: 'complete'; gameId: string } | { kind: 'connection'; connected: boolean };


/** DEV-only mutable counters, installed before session start; no frame/step event allocation. */
export interface ClockCounters {
  frames: number; elapsedMs: number; advanceMs: number; maxFrameMs: number; maxAdvanceMs: number;
  droppedMs: number; resyncs: number; debtAtCap: number; steps: number[];
}
declare global { var __kakiClock: ClockCounters | undefined; }
