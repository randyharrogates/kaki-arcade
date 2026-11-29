import { phoneCostume, savePhoneCostume, validCostume } from './festival-costumes';
/** PERF-030 / NFR-REL: optional DEV receipt observer, before rendering can replace a view. */
declare global {
  var __kakiSoakReceipt: ((kind: 'layout' | 'view', revision: number, at: number) => void) | undefined;
}
import { menuScreen, menuKey } from './menu-controller';
import { phoneSettings } from './phone-settings';
import type { PhoneSettings } from './phone-settings';
import { rejoinSeats, rejoinWaiting } from './rejoin';
import type { RejoinSeat } from './rejoin';
import { BUTTON, PAD_BUTTON_BIT } from '@kaki/platform';
import type { AnalogInput } from '@kaki/protocol';
import { CLOSED_ROOM_REASON } from './team-setup';
import { checkLayout, checkPrivateView } from '@kaki/platform';
import type { PrivateView } from '@kaki/platform';
import { phoneThemes } from './phone-themes';
import type { Layout, LayoutOutput } from '@kaki/controller-kit';
import { teamSetupView } from './team-setup';
import type { TeamSetupView } from './team-setup';
import type { JsonValue } from '@kaki/platform';
import type { ThemeName, SeatNumber } from '@kaki/ui';
import { createPhoneReconnect, createPhoneSeatStore } from '@kaki/platform';
import type { PhoneReconnectDial, PhoneReconnectOptions, PhoneReconnectState, ReconnectClock, ReconnectStorage } from '@kaki/platform';
import { CODE_ALPHABET, CODE_LENGTH, checkNickname } from '@kaki/protocol';
import type { HostMessage, PhoneMessage, RoomPhase, PickerState, PickerInput } from '@kaki/protocol';
import { normaliseCode } from './join-link';

/** The host helper also accepts legacy wire codes; new phone joins use C-01's alphabet. */
export function normaliseJoinCode(code: string): string {
  let value = code;
  try { value = new URL(code).searchParams.get('code') ?? code; } catch { /* A manually typed code. */ }
  const clean = normaliseCode(value);
  return clean.length === CODE_LENGTH && Array.from(clean).every(char => CODE_ALPHABET.includes(char)) ? clean : '';
}

/** Host-private identities never enter the console's public player menu. */
function roomPlayers(value: JsonValue): NonNullable<PhoneView['players']> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.kind !== 'room-players' || !Array.isArray(value.players)) return null;
  const players: { seat: number; name: string; connected?: boolean }[] = [];
  for (const player of value.players) {
    if (!player || typeof player !== 'object' || Array.isArray(player) || typeof player.seat !== 'number' || typeof player.name !== 'string') return null;
    players.push({ seat: player.seat, name: player.name, connected: player.connected !== false });
  }
  return players;
}

export const phoneCopy = {
  removed: ['You were removed from this game', "Join again to take a new seat."],
  rename: ['Change your name', ''],
  'name-not-sent': ['Your name could not be sent', 'Try again when connected.'],
  entry: ['Join the room on the TV', 'Enter the room code and your name.'],
  'invalid-code': ['Check the room code', 'Use the 8-character code on the TV.'],
  blank: ['Enter your name', 'Use 1 to 12 visible characters.'],
  'too-long': ['Your name is too long', 'Use 1 to 12 visible characters.'],
  'bad-characters': ['Check your name', 'Remove hidden characters or unsupported marks.'],
  connecting: ['Joining the room…', 'Connecting to the host.'],
  'could-not-connect': ['This phone could not connect to the big screen.', 'Connect it to the same Wi-Fi as the big screen and scan again.'],
  lobby: ["You’re in.", 'Pick a game when everyone’s in.'],
  'name-taken': ['Name taken', 'The room has added a number to your name.'],
  'name-replaced': ['Your name was changed', 'The room has given you a neutral name.'],
  'room-full': ['This room is full', 'All 8 seats are taken. Try another room.'],
  'room-not-found': ['Room not found', 'Check the code on the TV and try again.'],
  'room-gone': ['This room has closed', 'Join the new room on the TV.'],
  unreachable: ['Can’t reach the room', 'We’ll keep trying.'],
  'host-disconnected': ['Host disconnected', 'We’ll rejoin your seat when the host returns.'],
  replaced: ['You’re connected in another tab', 'Use that tab to stay in your seat.'],
  'hold-over': ['Reconnecting to your seat', 'We’re still trying. You can retry now.'],
  'seat-expired': ['Your seat has expired', 'Join again to take a new seat.'],
  'waiting-for-lobby': ['Waiting for the lobby', 'You can join when the current game ends.'],
  'out-of-date': ['This page needs updating', 'Reload to use the current version.'],
  'cannot-connect': ['Cannot connect to this room', 'Check the code and try again.'],
  left: ['You’ve left the room', 'Enter a code to join a room.'],
} as const;
export type PhoneState = keyof typeof phoneCopy;
export interface PhoneView {
  actionReceipt?: Extract<HostMessage, { t: 'action-receipt' }>;
  settings?: PhoneSettings | null;
  rejoinSeats?: RejoinSeat[] | undefined;
  waiting?: { message: string | null; countdown: number | null } | undefined;
  roomLeaderName?: string | undefined;
  players?: readonly { seat: number; name: string; connected?: boolean }[] | undefined;
  resultStats?: { label: string; value: string | number }[];
  gameSourceReceivedMs?: number; gameSourceRevision?: number; gamePrivateView: PrivateView | null; gameLayout?: Layout | undefined; gameViewRevision?: number | undefined; teamSetup: TeamSetupView | null; layout: boolean; theme: ThemeName; picker: PickerState | null; phase: RoomPhase; state: PhoneState; title: string; detail: string; code: string; name: string;
  seat: number | null; colour: string; leader: boolean; connected: boolean;
  notice: string; renaming: boolean; action: 'Retry now' | 'Try again' | 'Join' | 'Join another room' | 'Join again' | 'Reload' | null;
}
export function phoneView(state: PhoneState, input: Partial<Pick<PhoneView, 'code' | 'name' | 'seat' | 'colour' | 'leader' | 'notice' | 'phase'>> = {}): PhoneView {
  if (['removed', 'seat-expired', 'room-gone', 'waiting-for-lobby', 'left'].includes(state)) input = { ...input, seat: null, colour: '', leader: false };
  return { gamePrivateView: null, teamSetup: null, layout: false, theme: 'console', picker: null, phase: 'lobby', renaming: state === 'rename', code: '', name: '', seat: null, colour: '', leader: false, notice: '', ...input,
    state, title: phoneCopy[state][0], detail: state === 'lobby' && (input.phase === 'playing' || input.phase === 'paused') ? 'Watch the TV.' : phoneCopy[state][1], connected: state === 'lobby' || state === 'name-taken' || state === 'name-replaced' || (input.seat !== null && input.seat !== undefined && ['entry', 'invalid-code', 'blank', 'too-long', 'bad-characters', 'rename', 'name-not-sent'].includes(state)),
    action: ['entry', 'invalid-code', 'blank', 'too-long', 'bad-characters', 'left'].includes(state) ? 'Join'
      : ['room-full', 'room-not-found', 'room-gone', 'cannot-connect'].includes(state) ? 'Join another room'
      : state === 'could-not-connect' ? 'Try again' : state === 'hold-over' ? 'Retry now' : (state === 'seat-expired' || state === 'removed') ? 'Join again' : state === 'out-of-date' ? 'Reload' : null };
}
export interface PhoneDependencies {
  browserId?: string | undefined;
  clock: ReconnectClock; storage: ReconnectStorage; recoveryStorage?: ReconnectStorage;
  dial(options: PhoneReconnectDial, feedback: { unreachable(reason?: string): void; retryAfter(ms: number): void; grant?(limited: boolean): void }): { stop(): void };
  lifecycle?: PhoneReconnectOptions['lifecycle'];
}
/** Credentials remain in C-05's closure/store; the view contains only public seat details. */
export function createPhone(deps: PhoneDependencies, codeQuery: string | null, changed: (view: PhoneView) => void) {
  const store = createPhoneSeatStore(deps.storage, deps.recoveryStorage ? { storage: deps.recoveryStorage, now: () => deps.clock.now() } : undefined);
  let view = phoneView('entry', { code: codeQuery ?? '' });
  let connectingTimer: unknown;
  let joinStartedAt = deps.clock.now();
  function cancelConnecting(): void { deps.clock.cancel(connectingTimer); connectingTimer = undefined; }
  let driver: ReturnType<typeof createPhoneReconnect> | undefined;
  let stopped = false;
  let generation = 0;
  let failures = 0;
  let allowedAt = 0;
  let requestedName = '';
  let everSeated = false;
  let unavailable = false;
  let relayLimited = false;
  let relayAdviceShown = false;
  let relayAttemptEnded = false;
  let naming = false;
  let awaitingAdmission = false;
  let previousSeatToken: string | null = null;
  let restoreFestivalCook = false;
  function sendFestivalCook(key: string): boolean {
    return peer?.sendPhone({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'festival-cook', key } }) ?? false;
  }
  let peer: { sendPhone(message: PhoneMessage): boolean; inputSender?: { change(buttons: number, analog: AnalogInput): void } | null } | undefined;
  const heldControls = new Map<string, number>();
  let heldStick: string | undefined;
  let heldTilt: string | undefined;
  const tiltVector = { x:0, y:0 };
  let tilt: { x:number; y:number } | null = null;
  let heldButtons = 0;
  let stick = { x: 0, y: 0 };
  let menuStickKey: string | null = null;
  const analog: { stickX:number; stickY:number; tilt: { x:number; y:number } | null } = { stickX:0, stickY:0, tilt:null };
  const addHeldBit = (bit:number) => { heldButtons |= bit; };
  function sendHeld(): void {
    heldButtons = 0;
    heldControls.forEach(addHeldBit);
    analog.stickX = stick.x; analog.stickY = stick.y; analog.tilt = tilt;
    peer?.inputSender?.change(heldButtons, analog);
  }
  function neutral(): void {
    menuStickKey = null;
    heldControls.clear(); heldTilt = undefined; tilt = null; heldStick = undefined; stick = { x: 0, y: 0 };
    sendHeld();
  }
  function publish(state: PhoneState, input: Partial<PhoneView> = {}): void {
    if(view.seat!==null&&['left','removed','seat-expired','room-gone'].includes(state))savePhoneCostume(view.code+String(view.seat),null);
    if (stopped) return;
    // Signalling retries must not hide the advice; a host seat still proceeds normally.
    if (view.state === 'could-not-connect' && (state === 'connecting' || (relayAdviceShown && ['host-disconnected', 'hold-over', 'unreachable'].includes(state)))) state = 'could-not-connect';
    if (!['could-not-connect', 'connecting', 'host-disconnected', 'hold-over', 'unreachable'].includes(state)) relayAdviceShown = false;
    if (state !== 'connecting') cancelConnecting();
    else if (connectingTimer === undefined) connectingTimer = deps.clock.schedule(() => {
      connectingTimer = undefined;
      if (view.state === 'connecting') publish('could-not-connect');
    }, Math.max(0, 15000 - (deps.clock.now() - joinStartedAt)));
    if (state === 'could-not-connect' && view.state !== state) relayAdviceShown = relayLimited;
    const next = phoneView(state, { ...view, ...input });
    if ((view.phase === 'playing' && next.phase !== 'playing') || !next.connected || next.teamSetup && next.teamSetup.screen !== view.teamSetup?.screen) neutral();
    if (input.gameLayout && (heldStick !== undefined || heldTilt !== undefined || heldControls.size > 0)) {
      const controls = input.gameLayout.controls;
      if ((heldTilt !== undefined && !controls.some(c => c.id === heldTilt && c.kind === 'tilt')) || (heldStick !== undefined && !controls.some(c => c.id === heldStick && c.kind === 'stick' && !c.disabled)) ||
        [...heldControls].some(([id, mask]) => !controls.some(c => c.id === id && ((c.kind === 'button' && !c.disabled && (1 << PAD_BUTTON_BIT[c.button]) === mask) || (c.kind === 'shake' && mask === (1 << BUTTON.SHAKE)))))) neutral();
    }
    if (!next.connected) naming = false;
    view = { ...next, players: next.connected ? view.players : undefined, teamSetup: next.connected ? (input.teamSetup === undefined ? view.teamSetup : input.teamSetup) : null, layout: next.seat !== null && (input.layout ?? view.layout), picker: next.connected ? (input.picker ?? view.picker) : null, renaming: naming, gameLayout: input.gameLayout ?? view.gameLayout, gameViewRevision: input.gameViewRevision ?? view.gameViewRevision };
    if (view.seat === null || !view.connected) { view.gamePrivateView = null; view.resultStats = []; }
    if (!view.connected || view.phase !== 'lobby' || view.picker?.screen !== 'lobby') view.settings = null;
    if (import.meta.env.DEV) Reflect.set(globalThis, '__kakiSoakPhone', { seat: view.seat, phase: view.phase, layout: view.gameLayout, privateView: view.gamePrivateView });
    view.theme = view.connected && !view.teamSetup && (view.picker?.screen === 'starting' || view.phase === 'playing' || view.phase === 'paused') ? phoneThemes[view.picker?.game?.id ?? ''] ?? 'console' : 'console';
    changed(view);
  }
  function message(message: HostMessage): void {
    if (message.t === 'action-receipt') {
      if (import.meta.env.DEV) {
        try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'phone-receipt', controlId: message.control, reason: message.reason, accepted: message.reason === null }); } catch { /* Diagnostics cannot affect delivery. */ }
      }
      view = { ...view, actionReceipt: message }; changed(view); }
    else if (message.t === 'view' && rejoinSeats(message.view)) { cancelConnecting(); view = { ...view, rejoinSeats: rejoinSeats(message.view) ?? [] }; changed(view); }
    else if (message.t === 'view' && rejoinWaiting(message.view)) {
      const waiting = rejoinWaiting(message.view);
      // The host ends a rejoin with an explicit null/null snapshot, not an absent view.
      view = { ...view, waiting: waiting && (waiting.message !== null || waiting.countdown !== null) ? waiting : undefined };
      changed(view);
    }
    else if (message.t === 'view' && roomPlayers(message.view)) { view = { ...view, players: roomPlayers(message.view) ?? [], roomLeaderName: message.view && typeof message.view === 'object' && !Array.isArray(message.view) && typeof message.view.leaderName === 'string' ? message.view.leaderName : undefined }; changed(view); }
    else if (message.t === 'seat') {
      // Renaming also emits a seat message. Only a new channel needs its selection restored.
      if (awaitingAdmission) {
        awaitingAdmission = false;
        restoreFestivalCook = message.resumed && message.seatToken === previousSeatToken;
        if (!restoreFestivalCook) savePhoneCostume(view.code + String(message.seat), null);
      }
      view = { ...view, rejoinSeats: undefined };
      naming = false; everSeated = true; failures = 0; allowedAt = 0; unavailable = false; relayLimited = false; relayAdviceShown = false;
      const notice = message.nameReplaced ? 'Your name was changed by the room.' : !message.resumed && message.name !== requestedName ? 'Name taken. The room added a number to your name.' : '';
      publish(message.nameReplaced ? 'name-replaced' : notice ? 'name-taken' : 'lobby', { seat: message.seat, colour: `var(--ka-seat-${String(message.colour + 1)})`, name: message.name, notice });
    } else if (message.t === 'view') {
      const settings = phoneSettings(message.view);
      if (settings) {
        // Preserve join notices; naming survives the remote so its draft can resume.
        publish(settings.screen === 'settings' && naming ? 'lobby' : view.state, { settings: settings.screen === 'settings' ? settings : null });
        return;
      }
      const setup = teamSetupView(message.view);
      if (setup) publish(view.state, { gamePrivateView: null, gameViewRevision: message.rev, teamSetup: { ...setup, revision: message.rev } });
      else if (message.view === null) publish(view.state, { gamePrivateView: null, gameViewRevision: message.rev, teamSetup: null });
      else if (checkPrivateView(message.view).length === 0 && (!view.gamePrivateView || message.rev > view.gamePrivateView.revision)) {
        if (import.meta.env.DEV) try { globalThis.__kakiSoakReceipt?.('view', (message.view as unknown as PrivateView).revision, performance.timeOrigin + performance.now()); } catch { /* Diagnostics cannot affect delivery. */ }
        publish(view.state, { ...(import.meta.env.DEV ? { gameSourceReceivedMs: performance.timeOrigin + performance.now(), gameSourceRevision: (message.view as unknown as PrivateView).revision } : {}), gamePrivateView: { ...message.view as unknown as PrivateView, revision: message.rev }, gameViewRevision: message.rev, teamSetup: null });
      }
    }
    else if (message.t === 'layout' && checkLayout(message.layout).length === 0) {
      if (import.meta.env.DEV) try { globalThis.__kakiSoakReceipt?.('layout', (message.layout as unknown as Layout).revision, performance.timeOrigin + performance.now()); } catch { /* Diagnostics cannot affect delivery. */ }
      publish(view.state, { layout: true, gameLayout: message.layout as unknown as Layout });
    }
    else if (message.t === 'picker-state' && message.screen === 'lobby' && message.reason === CLOSED_ROOM_REASON) publish('room-gone', { layout: false, picker: null });
    else if (message.t === 'picker-state') publish(view.state, { picker: message, ...(message.screen === 'picker' || message.screen === 'lobby' || message.screen === 'start' ? { layout: false, gamePrivateView: null } : {}) });
    else if (message.t === 'room') {
      if (restoreFestivalCook && view.seat !== null && message.phase === 'lobby') {
        const { selected } = phoneCostume(view.code + String(view.seat));
        if (!validCostume(selected) || sendFestivalCook(selected)) restoreFestivalCook = false;
      }
      publish(view.state, { resultStats: message.phase === 'results' ? view.gamePrivateView?.blocks.flatMap(block => block.kind === 'stat' && (block.label === 'Place' || block.label === 'Score') ? [{ label: block.label, value: block.value }] : []) ?? (view.phase === 'results' ? view.resultStats ?? [] : []) : [], leader: message.leader, phase: message.phase, ...(message.phase === 'lobby' || message.phase === 'results' ? { layout: false, gamePrivateView: null } : {}) });
    } else if (message.t === 'name-refused') {
      if (view.seat === null) { generation++; driver?.stop(); } else naming = true;
      publish(message.reason);
    }
  }
  function begin(code: string, name: string | null, restoring: boolean): void {
    cancelConnecting();
    generation++; driver?.stop(); naming = false; neutral(); peer = undefined; const current = generation;
    requestedName = name ?? ''; unavailable = false; relayLimited = false; relayAdviceShown = false;
    // A deliberate retry starts a new 15-second window, unlike automatic retries.
    joinStartedAt = deps.clock.now();
    view = { ...view, state: 'entry' };
    publish('connecting', { code, ...(restoring ? {} : { phase: 'lobby', name: name ?? '', seat: null, colour: '', leader: false, notice: '' }) });
    const created = createPhoneReconnect({ browserId: deps.browserId, store, clock: deps.clock, attemptDelayMs: () => allowedAt - deps.clock.now(), initial: { code, nickname: name },
      ...(deps.lifecycle ? { lifecycle: deps.lifecycle } : {}),
      state(state: PhoneReconnectState) {
        if (current !== generation) return;
        if (state === 'replaced') { everSeated = false; publish('entry', { seat: null, colour: '', leader: false, notice: '', phase: 'lobby', rejoinSeats: undefined, waiting: undefined }); return; }
        if (state === 'back-in-seat') { if (view.seat !== null) publish('lobby'); return; } // Seat message supplies the public identity.
        // No host has answered a fresh join yet: keep its connecting window running.
        // A phone that never had a seat has no hold to end: keep (or show) the advice instead (D-267).
        const mapped = relayLimited && relayAttemptEnded && ['connecting', 'host-disconnected', 'hold-over'].includes(state) ? 'could-not-connect' : state === 'hold-over' && !everSeated ? 'could-not-connect' : state === 'host-disconnected' && !everSeated ? 'connecting' : state === 'connecting' && unavailable ? 'unreachable' : state === 'connecting' && everSeated ? 'host-disconnected' : state === 'room-gone' && !everSeated ? 'room-not-found' : state;
        publish(mapped, state === 'left' ? { seat: null, colour: '', leader: false } : {});
      }, message: input => { if (current === generation) message(input); },
      dial(options) {
        relayAttemptEnded = false;
        let controlOpened = false;
        let hostPresent = true;
        let lastGrantLimited = false;
        let cancelled = false; let link: { stop(): void } | undefined; let timer: unknown;
        function clearRelayAdvice(): void {
          if (!relayAdviceShown) return;
          relayAdviceShown = false;
          // After the join deadline, relay advice becomes sticky plain advice.
          if (!everSeated && deps.clock.now() - joinStartedAt >= 15000) return;
          if (view.state === 'could-not-connect') {
            view = { ...view, state: 'connecting' };
            publish(everSeated ? 'host-disconnected' : unavailable ? 'unreachable' : 'connecting');
          }
        }
        const start = (): void => {
          if (cancelled || current !== generation) return;
          link = deps.dial({ ...options,
            onJoined(joined) {
              hostPresent = joined.hostPresent;
              relayLimited = lastGrantLimited && hostPresent && !controlOpened;
              if (joined.ice.relay !== 'limit-reached') clearRelayAdvice();
              options.onJoined(joined);
            },
            onHost(present) {
              hostPresent = present;
              relayLimited = lastGrantLimited && present && !controlOpened;
              options.onHost(present);
            },
            onState(state) {
              if (state === 'control-open') { controlOpened = true; relayLimited = false; }
              options.onState(state);
            },
            onPeer(next) {
              const savedSeat = store.read();
              previousSeatToken = savedSeat?.code === code ? savedSeat.seatToken : null;
              awaitingAdmission = true;
              restoreFestivalCook = false;
              peer = next; neutral(); options.onPeer(next);
            },
          }, {
            unreachable(reason) {
              if (cancelled || current !== generation) return;
              unavailable = true; if (reason === 'relay-limit-reached') relayLimited = true;
              allowedAt = Math.max(allowedAt, deps.clock.now() + Math.min(30000, 1000 * 2 ** Math.min(failures++, 5)));
              publish(reason === 'relay-limit-reached' ? 'could-not-connect' : 'unreachable');
            },
            grant(limited) {
              if (current !== generation || cancelled) return;
              lastGrantLimited = limited;
              relayLimited = limited && hostPresent && !controlOpened;
              if (!limited) clearRelayAdvice();
            },
            retryAfter(ms) { if (cancelled || current !== generation) return; if (Number.isFinite(ms) && ms > 0) allowedAt = Math.max(allowedAt, deps.clock.now() + Math.min(30000, ms)); },
          });
        };
        const wait = allowedAt - deps.clock.now();
        if (wait > 0) { publish(relayLimited ? 'could-not-connect' : 'unreachable'); timer = deps.clock.schedule(start, wait); } else start();
        return { stop() { relayAttemptEnded = true; cancelled = true; deps.clock.cancel(timer); link?.stop(); } };
      },
    });
    if (current === generation) driver = created; else created.stop();
  }
  const saved = store.read();
  const query = codeQuery === null ? '' : normaliseJoinCode(codeQuery);
  if (saved && (codeQuery === null || query === saved.code)) {
    everSeated = true; begin(saved.code, saved.nickname, true);
  } else {
    if (query && saved && query !== saved.code) store.clear();
    publish(codeQuery !== null && !query ? 'invalid-code' : 'entry', { code: query || (codeQuery ?? '') });
  }
  return {
    festivalCook(key:string):void {
      if (view.connected && sendFestivalCook(key)) restoreFestivalCook = false;
    },
    claimSeat(seat: number | null): void {
      peer?.sendPhone({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'rejoin-seat', seat } });
      if (seat === null) { view = { ...view, rejoinSeats: undefined }; changed(view); }
    },
    removePlayer(seat: number): void {
      if (view.connected && view.leader && seat !== view.seat) peer?.sendPhone({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'remove-player', seat } });
    },
    sessionCommand(action?: 'quit' | 'setup'): void {
      if (!view.connected || !view.layout || (view.phase !== 'paused' && (view.phase !== 'playing' || action !== undefined))) return;
      peer?.sendPhone({ v: 1, t: 'action', rev: view.gameLayout?.revision ?? 0, viewRev: view.gameViewRevision ?? 0, data: { control: action ? `console-${action}` : view.phase === 'paused' ? 'console-resume' : 'console-pause' } });
    },
    controllerInput(output: LayoutOutput): void {
      if (import.meta.env.DEV) try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'phone-output', output }); } catch { /* Diagnostics cannot affect delivery. */ }
      if (menuScreen(view)) {
        const key = menuKey(output, menuStickKey);
        if (output.control === 'console-menu-stick') {
          if (key === menuStickKey) return;
          menuStickKey = key;
        }
        if (view.phase === 'lobby' && view.picker?.screen === 'lobby' && !view.settings && !view.teamSetup) {
          if (key === 'Enter') peer?.sendPhone({ v: 1, t: 'picker-input', revision: view.picker.revision, input: 'open' });
          return;
        }
        // Lobby and results menus belong to the room, not the finished game's view channel: a reloaded host or a
        // reconnected phone has a fresh channel with no game revision, and the host checks phase and leader itself.
        const viewRev = view.teamSetup?.revision ?? (view.phase === 'lobby' || view.phase === 'results' ? null : view.gameViewRevision ?? null);
        // D-454: horizontal stick motion moves the leader's own marker too.
        // Up/Down retain the leader's focus/Start navigation used on the TV;
        // once picked up, the host routes every axis to the held marker.
        if (key) peer?.sendPhone({ v: 1, t: 'action', rev: view.gameLayout?.revision ?? 0, viewRev, data: { control: 'console-menu', key, ...(view.picker ? { pickerRevision: view.picker.revision } : {}), ...(view.teamSetup ? { epoch: view.teamSetup.epoch ?? null, navigation: (view.teamSetup.screen !== 'teams' || output.control !== 'console-menu-stick' || key === 'ArrowUp' || key === 'ArrowDown'), direct: view.teamSetup.screen === 'teams' && output.control === 'console-menu-stick' } : {}) } });
        if (import.meta.env.DEV && !key && output.phase === 'choose') try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'phone-drop', output, reason: 'menu-took-over' }); } catch { /* Diagnostics cannot affect delivery. */ }
        return;
      }
      if (output.phase === 'release' || (output.phase === 'change' && typeof output.value === 'object' && output.value.x === 0 && output.value.y === 0 && heldStick === output.control)) {
        const wasHeld = heldTilt === output.control || heldStick === output.control || heldControls.has(output.control);
        if (heldTilt === output.control) { heldTilt = undefined; tilt = null; }
        if (heldStick === output.control) { heldStick = undefined; stick = { x: 0, y: 0 }; }
        heldControls.delete(output.control);
        if (wasHeld) sendHeld();
        return;
      }
      if (!view.connected || view.phase !== 'playing' || !view.layout || view.teamSetup || view.gameViewRevision === undefined) {
        if (import.meta.env.DEV) try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'phone-drop', output, reason: !view.connected ? 'disconnected' : view.phase !== 'playing' ? 'not-playing' : !view.layout ? 'no-layout' : view.teamSetup ? 'team-setup' : 'no-view-revision' }); } catch { /* Diagnostics cannot affect delivery. */ }
        return;
      }
      let control: Layout['controls'][number] | undefined;
      const controls = view.gameLayout?.controls;
      for (let i = 0; controls && i < controls.length; i++) { if (controls[i]?.id === output.control) { control = controls[i]; break; } }
      if (control?.kind === 'tilt' && output.phase === 'change' && typeof output.value === 'object') {
        heldTilt = output.control; tilt = tiltVector; tilt.x = output.value.x; tilt.y = output.value.y;
      } else if (control?.kind === 'shake' && output.phase === 'press') {
        heldControls.set(output.control, 1 << BUTTON.SHAKE);
      } else if (control?.kind === 'stick') {
        if (control.disabled) return;
        if (output.phase === 'change' && typeof output.value === 'object') { heldStick = output.control; stick = output.value; }
        else return;
      } else if (control?.kind === 'button') {
        if (control.disabled) return;
        const mask = 1 << PAD_BUTTON_BIT[control.button];
        if (output.phase === 'press') heldControls.set(output.control, mask);
        else return;
      } else {
        // Dpad is tap-only for now; a future game needing held directions must use the sampled path.
        const value = output.value;
        if (typeof value !== 'string' && typeof value !== 'number') {
          if (import.meta.env.DEV) try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'phone-drop', output, reason: 'invalid-value' }); } catch { /* Diagnostics cannot affect delivery. */ }
          return;
        }
        const sent = peer?.sendPhone({ v: 1, t: 'action', rev: output.revision, viewRev: view.gameViewRevision, data: { control: output.control, value } });
        if (import.meta.env.DEV && !sent) try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'phone-drop', output, reason: peer ? 'send-failed' : 'no-peer' }); } catch { /* Diagnostics cannot affect delivery. */ }
        return;
      }
      sendHeld();
    },
    consoleSettings(action: 'open' | 'close' | 'next' | 'previous' | 'raise' | 'lower'): void {
      if (view.connected && view.picker?.screen === 'lobby' && (action === 'open' ? !view.settings : view.settings?.screen === 'settings')) peer?.sendPhone({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: `console-settings-${action}` } });
    },
    teamInput(control: string, value?: string): void {
      if (view.connected && view.teamSetup) peer?.sendPhone({ v: 1, t: 'action', rev: 0, viewRev: view.teamSetup.revision, data: { control, ...(value === undefined ? {} : { value }) } });
    },
    pickerInput(input: PickerInput): void {
      if (view.connected && view.picker && !naming) peer?.sendPhone({ v: 1, t: 'picker-input', revision: view.picker.revision, input });
    },
    join(code: string, name: string): void {
      if (naming) return;
      const clean = normaliseJoinCode(code);
      if (!clean) { publish('invalid-code', { code, name }); return; }
      // The host trims before counting; the same validator warns here.
      const nickname = name.trim();
      const problem = checkNickname(nickname);
      if (problem !== 'ok') { publish(problem, { code: clean, name }); return; }
      if (store.read()?.code !== clean) store.clear();
      begin(clean, nickname, false);
    },
    changeName(): void { if (view.connected) { naming = true; publish('rename'); } },
    saveName(name: string): void {
      if (!naming) return;
      const nickname = name.trim();
      const problem = checkNickname(nickname);
      if (problem !== 'ok') { publish(problem); return; }
      requestedName = nickname;
      if (!peer?.sendPhone({ v: 1, t: 'set-name', name: nickname })) {
        publish('name-not-sent');
      }
    },
    cancelName(): void { if (naming) { naming = false; publish('lobby'); } },
    edit(): void { generation++; driver?.stop(); store.clear(); everSeated = false; publish('entry', { seat: null, colour: '', leader: false, notice: '' }); },
    retry(): void { if (view.state === 'could-not-connect') { failures = 0; allowedAt = 0; begin(view.code, requestedName || null, false); } },
    rejoin(): void { driver?.rejoin(); },
    leave(): void { driver?.leave(); },
    stop(): void { cancelConnecting(); stopped = true; generation++; driver?.stop(); },
  };
}

/** A disconnected held seat keeps its controller and shows reconnecting until the seat expires. */
export function phoneController(view: PhoneView) {
  if (view.renaming || view.state === 'hold-over') return null;
  // Layouts arrive during host preparation, before the sender accepts game input.
  // Keep the starting screen until the authoritative room enters the session.
  return ((view.phase === 'playing' || view.phase === 'paused') && !view.teamSetup && view.layout || menuScreen(view)) && view.seat !== null ? { seat: view.seat as SeatNumber, name: view.name, theme: view.theme, link: view.connected ? 'connected' as const : view.state === 'host-disconnected' || view.state === 'unreachable' ? 'reconnecting' as const : 'lost' as const } : null;
}

export function offersTeamChoice(view: PhoneView): boolean {
  return view.teamSetup?.screen === 'choice' && view.teamSetup.teamsOffered;
}
