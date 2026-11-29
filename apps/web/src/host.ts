import { festivalCostumes, validCostume } from './festival-costumes';
import { actionRefusal } from './action-refusal';
import { markerDestination, markerFocusDestination, reconcileSettingsFocus, settingsKey } from './tv-selection';
import type { AppSessionEvent } from './session-adapter';
import { rotateMusic } from '@kaki/platform';
import type { PhoneSettings } from './phone-settings';
import type { SettingsAction } from './host-settings';
import type { SessionStartOptions } from './session-adapter';
import { completedFirstRun, firstInRoom } from './first-in-room';
import { CLOSED_ROOM_REASON } from './team-setup';
import { REFUSAL_HOLD_MS } from './team-setup';
import type { SetupRefusal } from './game-setup-route';
import { reconcileSettings, settingChange, settingsView } from './game-setup';
import type { FieldView, PreparedSetup, SettingsValues } from './game-setup';
import { LOCAL_CONNECTION } from './local-player';
import type { SessionPeer } from './session-links';
import { wireJson } from './session-adapter';
import { splitTeams, reconcileTeams, switchTeam, defaultTeamCount, teamsRequired, validTeams, TEAM_KEYS, TEAM_LABELS, elect, isLocalSeat, gamePlayers, startRefusal } from '@kaki/platform';
import { roomPlayers } from './team-setup';
import type { TeamSetupView } from './team-setup';
import { duration } from '@kaki/ui';
import { validatePhoneMessage } from '@kaki/protocol';
import type { PhoneMessage, PickerInput } from '@kaki/protocol';
import type { GameMeta, HostEvent, RoomState, TeamId } from '@kaki/platform';
import { gameMetas, validGameSelection, sessionRegistrations } from './game-registry';
import { initialPicker, pickerInput, pickerRoom, pickerView, pickerFailed } from '@kaki/platform';
import { createHostCheckpoints, createHostSnapshotStore, createReconnectRoom, createRoom, restoreHost } from '@kaki/platform';
import type { HostCredentials, HostSnapshotInput, ReconnectClock, ReconnectHostPeer, ReconnectStorage } from '@kaki/platform';
import type { LinkSnapshot } from '@kaki/netcode';
import type { PairingState, LobbyInput } from './view-model';

type TeamStartReason = 'started' | 'too-few-players' | 'settings-blocked' | 'player-count' | 'invalid-teams';
// Installed only by development UAT observers.
declare global {
  var __kakiTeamStartReceipt: ((receipt: { at: number; seq: number; actorSeat: number; leaderSeat: number | null; accepted: boolean; reason: TeamStartReason; teamCount: number; players: TeamSetupView['players'] }) => void) | undefined;
}

export interface HostLink { credentials: HostCredentials; stop(): void }
export interface DialCallbacks {
  retryAfter?(ms: number): void;
  peer(id: string, peer: ReconnectHostPeer): void;
  control(id: string, message: unknown): void;
  dropped(id: string): void;
  quality(id: string, link: LinkSnapshot): void;
  state(state: PairingState): void;
}
export interface HostDependencies {
  music?: (track: string) => void;
  clock: ReconnectClock;
  storage: ReconnectStorage;
  mintToken(): string;
  dial(credentials: HostCredentials | undefined, callbacks: DialCallbacks,
    registerStop: (stop: () => void) => void): Promise<HostLink & { reopened: boolean }>;
  session?: { localPeer?(id: string, peer: SessionPeer): void; command?(action: 'pause' | 'resume' | 'quit' | 'setup', id: string): void; continueResults?(): void; setup?(gameId: string, teams: boolean, firstInRoom?: boolean): Promise<PreparedSetup>; start(gameId: string, room: RoomState, settings?: object, options?: SessionStartOptions): Promise<unknown>; allowsRunningJoin?(teams: boolean): boolean; prefetch?(gameId: string): Promise<unknown>; updateRoom?(room: RoomState): void; stop?(): void; control?(id: string, message: unknown): void; dropped?(id: string): void };
  phonePress?: () => void;
  menuCovered?: () => boolean;
  menuInput?: (key: string, leader: boolean) => void;
  consoleSettings?: (action: SettingsAction) => void;
  online?: { subscribe(callback: () => void): () => void };
  lifecycle?: { subscribe(callback: (event?: 'pageshow' | 'pagehide' | 'hidden') => void): () => void };
}
/** All credentials and peers remain inside this closure; subscribers receive a projection later. */
export function createHost(deps: HostDependencies, changed: (input: Omit<LobbyInput, 'origin'>) => void) {
  let settingsOpen = false;
  let latestSettings: PhoneSettings | undefined;
  let musicWarned = false;
  const selectMusic = (track: string) => {
    try { deps.music?.(track); } catch (error) {
      if (!musicWarned) {
        musicWarned = true;
        // eslint-disable-next-line no-console
        console.warn('Music unavailable; continuing silently', error);
      }
    }
  };
  const store = createHostSnapshotStore({ storage: deps.storage, clock: deps.clock, validateSelection: validGameSelection });
  let picker = initialPicker(gameMetas);
  let teamSetup: (TeamSetupView & { refusal?: SetupRefusal | null }) | null = null;
  let teamRevision = 0;
  let teamStartSeq = 0;
  let refusalTimer: unknown;
  let rejoinNotice: Exclude<LobbyInput['rejoinNotice'], undefined> = null;
  let claimSerial = 0;
  let claimTimer: unknown;
  const chosenSettings = new Map<string, SettingsValues>();
  const preparedSetups = new Map<string, PreparedSetup>();
  let setupGeneration = 0;
  let setupLoading = false;
  let settingsFocusMoved = false;
  let setupProblem: string | null = null;
  function playingRoom(room: RoomState): RoomState {
    const game = gameMetas.find(g => g.id === picker.focus);
    return game ? { ...room, players: gamePlayers(game, room) } : room;
  }
  const crewCountKey = 'kaki.lift-lobby.crew-count';
  let liftCrews: 2 | 4 = 2;
  try {
    if (deps.storage.getItem(crewCountKey) === '4') liftCrews = 4;
  } catch { /* Browsers with unavailable storage retain this host's session choice. */ }
  function matchTeamCount(players: number, game?: GameMeta): number {
    return game?.id === 'lift-lobby' ? players >= 4 ? liftCrews : 2 : defaultTeamCount(players, game);
  }
  let leaderTeamsChoice = false;
  function updateSettingsView(): void {
    if (!teamSetup) return;
    const previous = teamSetup;
    const setup = preparedSetups.get(picker.focus);
    const game = gameMetas.find(g => g.id === picker.focus);
    const forced = !!game && teamsRequired(roomAdapter ? playingRoom(roomAdapter.room).players.length : 0, game);
    teamSetup = { ...teamSetup, teamsOffered: game?.teams === 'optional', teamsLocked: forced, enabled: forced || leaderTeamsChoice || game?.teams === 'required',
      teamsReason: forced ? `Teams are on for ${String(game.teamsFromPlayers)} or more players` : (roomAdapter ? playingRoom(roomAdapter.room).players.length : 0) < 2 ? 'Teams need 2 players' : null,
      settings: setupLoading ? { loading: true, problem: null, fields: [] } : setupProblem ? { loading: false, problem: setupProblem, fields: [] } : setup?.schema.fields.length ? settingsView(setup.schema, chosenSettings.get(picker.focus) ?? {}) : null };
    if (game?.id === 'lift-lobby' && teamSetup.enabled && roomAdapter && playingRoom(roomAdapter.room).players.length >= 4
      && !setupLoading && !setupProblem) {
      const field: FieldView = {
        id: 'crewCount', kind: 'choice', label: 'Crew count', help: null,
        options: [2, 4].map(count => ({ value: count, label: String(count) + ' crews', chosen: count === liftCrews, reason: null })),
      };
      const settings = teamSetup.settings ?? { loading: false, problem: null, fields: [] };
      teamSetup = { ...teamSetup, settings: { ...settings, fields: [...settings.fields, field] } };
    }
    if (previous.focus) teamSetup = { ...teamSetup, focus: settingsFocusMoved ? reconcileSettingsFocus(previous.focus,
      previous.settings?.fields ?? [], previous.teamsOffered === true, teamSetup.settings?.fields ?? [], teamSetup.teamsOffered === true) : { row: 0, option: null } };
  }
  function openSetup(enabled = gameMetas.find(g => g.id === picker.focus)?.teams === 'required', rebuild = true): void {
    leaderTeamsChoice = enabled;
    const game = gameMetas.find(g => g.id === picker.focus);
    enabled = enabled || (!!game && teamsRequired(roomAdapter ? playingRoom(roomAdapter.room).players.length : 0, game));
    deps.clock.cancel(refusalTimer);
    const gameId = picker.focus;
    const offered = gameMetas.find(g => g.id === gameId)?.teams === 'optional';
    const previousChoice = teamSetup?.screen === 'choice' ? teamSetup : null;
    if (!previousChoice) settingsFocusMoved = false;
    teamSetup = { ...(previousChoice?.focus ? { focus: { ...previousChoice.focus, option: null }, direct: Boolean(previousChoice.direct) } : { focus: { row: 0, option: null } }), kind: 'team-setup', revision: ++teamRevision, screen: 'choice', enabled, teamsOffered: previousChoice?.teamsOffered ?? offered, teamsReason: null, settings: previousChoice?.settings ?? null, players: [], error: null };
    const generation = ++setupGeneration;
    const cached = preparedSetups.get(gameId);
    setupLoading = deps.session?.setup !== undefined && (rebuild || cached?.context.teams !== enabled); setupProblem = null;
    updateSettingsView(); sendTeams(); publish();
    if (!setupLoading || !deps.session?.setup) { if (!offered && !cached?.schema.fields.length) { teamSetup = null; sendTeams(); publish(); } return; }
    void deps.session.setup(gameId, enabled, firstInRoom(snapshot ?? { scores: {}, firstRunDone: [] }, gameId)).then(setup => {
      if (stopped || generation !== setupGeneration || picker.focus !== gameId || picker.screen !== 'start') return;
      preparedSetups.set(gameId, setup);
      chosenSettings.set(gameId, reconcileSettings(setup.schema, chosenSettings.get(gameId)));
      setupLoading = false; updateSettingsView();
      if (!offered && !setup.schema.fields.length) { teamSetup = null; teamRevision++; sendTeams(); publish(); }
      else reviseTeams();
    }, (error: unknown) => {
      if (stopped || generation !== setupGeneration || picker.focus !== gameId || picker.screen !== 'start') return;
      // Report the loader failure; host follow-up exceptions reject separately and surface.
      // eslint-disable-next-line no-console
      console.error('Game settings setup failed', error);
      setupLoading = false; setupProblem = 'Settings could not be loaded. Go back and try again.'; updateSettingsView(); reviseTeams();
    });
  }
  function settingsBlocked(): boolean {
    const setup = preparedSetups.get(picker.focus);
    return setupLoading || setupProblem !== null || Boolean(setup && settingsView(setup.schema, chosenSettings.get(picker.focus) ?? {}).problem);
  }
  let savedTeams: TeamSetupView | null = null;
  let runningAllowsJoin = false;
  const teamNotices = new Map<number, { notice: string; refused: boolean }>();
  let confirmingTeams = false;
  const peers = new Map<string, ReconnectHostPeer>();
  let pairing: PairingState = 'creating';
  let code = '';
  let stopped = false;
  let attempt = 0;
  let link: HostLink | undefined;
  let stopDial: (() => void) | undefined;
  let roomAdapter: ReturnType<typeof createReconnectRoom> | undefined;
  let checkpoints: ReturnType<typeof createHostCheckpoints> | undefined;
  let snapshot: HostSnapshotInput | undefined;
  const links = new Map<string, LinkSnapshot>();
  let retry: unknown;
  let failures = 0;
  let creationAttempts = 0;
  let creationAllowedAt = 0;
  let retryAfter = 0;
  const qualityRuns = new Map<string, { quality: LinkSnapshot['quality']; count: number }>();
  function scheduleRetry(): void {
    deps.clock.cancel(retry);
    const delay = Math.max(Math.min(30000, 1000 * 2 ** Math.min(failures++, 5)), retryAfter - deps.clock.now(), (store.read() ? 0 : creationAllowedAt) - deps.clock.now());
    retry = deps.clock.schedule(() => { void start(); }, delay);
  }
  const unsubscribeOnline = deps.online?.subscribe(() => { if (pairing === 'unreachable') void start(); });
  const costumeOwners=new Map<number,string>();
  const costumeRequests=new Map<number,symbol>();
  function publish(): void {
    if(roomAdapter)for(const [seat,owner] of costumeOwners){
      if(!roomAdapter.room.players.some(p=>p.seat===seat&&(p.seatKey??p.deviceId)===owner)){
        festivalCostumes.delete(seat);costumeOwners.delete(seat);costumeRequests.delete(seat);
      }
    }
    if (!stopped) changed({ room: roomAdapter?.room ?? createRoom(), links, pairing, code, picker, teamSetup, rejoinNotice });
  }
  function sendTeams(): void {
    if (!roomAdapter) return;
    for (const p of roomAdapter.room.players) if (p.disconnectedAt === null) peers.get(p.connectionId)?.sendHost({ v: 1, t: 'view', rev: teamRevision,
      view: wireJson(teamSetup ? { ...teamSetup, error: null, ...teamNotices.get(p.seat) } : null) });
  }
  function reviseTeams(): void {
    if (!teamSetup) return;
    teamSetup = { ...teamSetup, revision: ++teamRevision }; sendTeams(); publish();
  }
  let menuConnection: string | null = null;
  let markerOwner: number | null = null;
  function menuActor() {
    const room = roomAdapter?.room;
    if (!room) return undefined;
    const seats = room.phase === 'playing' || room.phase === 'paused' ? playingRoom(room).players : room.players;
    const connected = seats.filter(player => player.disconnectedAt === null);
    return connected.find(player => player.connectionId === menuConnection) ?? connected.find(isLocalSeat) ?? connected[0];
  }
  function teamInput(id: string, message: PhoneMessage): void {
    if (deps.menuCovered?.()) return;
    if (!roomAdapter || !teamSetup || message.t !== 'action' || message.viewRev !== teamSetup.revision) return;
    const actor = roomAdapter.room.players.find(p => p.connectionId === id && p.disconnectedAt === null);
    const data = message.data;
    if (!actor || !data || typeof data !== 'object' || Array.isArray(data)) return;
    teamNotices.delete(actor.seat);
    if (data.control === 'setting' && teamSetup.screen === 'choice' && !setupLoading && setupProblem === null) {
      if (picker.focus === 'lift-lobby' && data.id === 'crewCount') {
        if (!teamSetup.enabled || playingRoom(roomAdapter.room).players.length < 4 || (data.value !== 2 && data.value !== 4)) return;
        if (liftCrews !== data.value) savedTeams = null;
        liftCrews = data.value;
        try { deps.storage.setItem(crewCountKey, String(liftCrews)); } catch { /* The in-memory choice still applies. */ }
        updateSettingsView(); reviseTeams(); return;
      }
      const setup = preparedSetups.get(picker.focus);
      if (!setup || typeof data.id !== 'string') return;
      const result = settingChange(setup.schema, chosenSettings.get(picker.focus) ?? {}, data.id, data.value);
      deps.clock.cancel(refusalTimer);
      teamSetup = { ...teamSetup, refusal: result.reason ? { field: data.id, sentence: result.reason, revision: teamRevision + 1 } : null };
      if (result.reason) {
        const refusal = teamSetup.refusal;
        refusalTimer = deps.clock.schedule(() => {
          if (stopped || !teamSetup || teamSetup.refusal !== refusal) return;
          teamSetup = { ...teamSetup, refusal: null }; reviseTeams();
        }, REFUSAL_HOLD_MS);
      } else chosenSettings.set(picker.focus, result.settings);
      updateSettingsView(); reviseTeams(); return;
    }
    if (data.control === 'teams-focus' && teamSetup.screen === 'teams' && typeof data.value === 'string' && teamSetup.players.some(p => p.id === data.value)) {
      markerOwner = actor.seat;
      teamSetup = { ...teamSetup, markerFocus: data.value, markerHeld: teamSetup.markerFocus === data.value ? !teamSetup.markerHeld : true, direct: false, holdRevision: teamRevision + 1 }; reviseTeams(); return;
    }
    if (data.control === 'teams-dismiss') { teamSetup = { ...teamSetup, error: null }; reviseTeams(); return; }
    if (data.control === 'teams-toggle' && teamSetup.screen === 'choice') {
      if (teamSetup.teamsLocked) return;
      if (!teamSetup.enabled && (!teamSetup.teamsOffered || teamSetup.teamsReason)) return;
      teamSetup = { ...teamSetup, enabled: !teamSetup.enabled };
      if (savedTeams) savedTeams = { ...savedTeams, enabled: teamSetup.enabled };
      openSetup(teamSetup.enabled);
    } else if (teamSetup.screen === 'teams') {
      if (data.control === 'teams-back') {
        savedTeams = null; teamNotices.clear();
        teamSetup = null; teamRevision++; picker = { ...picker, screen: 'picker', revision: picker.revision + 1 }; sendTeams(); sendPicker(); publish();
      } else if (data.control === 'teams-start') {
        const receipt = (reason: TeamStartReason): void => {
          if (import.meta.env.DEV) {
            try {
              globalThis.__kakiTeamStartReceipt?.({ at: deps.clock.now(), seq: ++teamStartSeq, actorSeat: actor.seat,
                leaderSeat: roomAdapter?.room.leader ?? null, accepted: reason === 'started', reason,
                teamCount: teamSetup?.teamCount ?? 2, players: teamSetup?.players.map(player => ({ ...player })) ?? [] });
            } catch { /* Observation must never affect Start. */ }
          }
        };
        if (teamSetup.players.length < 2) { receipt('too-few-players'); return; }
        if (settingsBlocked()) { receipt('settings-blocked'); return; }
        const game = gameMetas.find(g => g.id === picker.focus);
        if (!game || teamSetup.players.length < game.players.min || teamSetup.players.length > game.players.max) { receipt('player-count'); return; }
        if (!validTeams(teamSetup.players, teamSetup.teamCount ?? 2, game)) {
          const empty = Array.from({ length: teamSetup.teamCount ?? 2 }, (_, team) => team).some(team => !teamSetup?.players.some(p => p.team === team));
          const full = game.maxTeamSize !== undefined && Array.from({ length: teamSetup.teamCount ?? 2 }, (_, team) => teamSetup?.players.filter(p => p.team === team).length ?? 0).some(size => size > (game.maxTeamSize ?? Infinity));
          const reason = [empty ? 'Every team needs at least one player.' : '', full ? `Teams hold up to ${String(game.maxTeamSize)}.` : ''].filter(Boolean).join(' ');
          teamNotices.set(actor.seat, { notice: reason, refused: true });
          receipt('invalid-teams');
          teamSetup = { ...teamSetup, error: reason }; reviseTeams(); return;
        }
        receipt('started');
        savedTeams = { ...teamSetup, error: null };
        teamNotices.clear();
        confirmingTeams = true;
        for (const p of teamSetup.players) roomAdapter.host({ type: 'team', seat: p.seat, team: TEAM_KEYS[p.team ?? 0] });
        teamSetup = null; teamRevision++; sendTeams();
        picker = { ...picker, screen: 'start' }; acceptedAt = -Infinity;
        input(id, { v: 1, t: 'picker-input', revision: picker.revision, input: 'start' });
        confirmingTeams = false;
      } else if (data.control === 'teams-switch' || data.control === 'teams-move') {
        const target = data.control === 'teams-switch' ? `seat-${String(actor.seat)}` : typeof data.value === 'string' ? data.value : '';
        const p = teamSetup.players.find(p => p.id === target);
        const game = gameMetas.find(g => g.id === picker.focus);
        if (!p || !game) return;
        if (data.control === 'teams-switch' && data.value !== undefined && (typeof data.value !== 'string' || !/^[0-3]$/.test(data.value))) return;
        let destination = data.control === 'teams-switch' && typeof data.value === 'string' && /^[0-3]$/.test(data.value) ? Number(data.value) as TeamId : (((p.team ?? 0) + 1) % (teamSetup.teamCount ?? 2)) as TeamId;
        if (data.control === 'teams-move') {
          for (let offset = 1; offset < (teamSetup.teamCount ?? 2); offset++) {
            const candidate = (((p.team ?? 0) + offset) % (teamSetup.teamCount ?? 2)) as TeamId;
            if (teamSetup.players.filter(player => player.team === candidate).length < (game.maxTeamSize ?? Infinity)) { destination = candidate; break; }
          }
        }
        if (destination >= (teamSetup.teamCount ?? 2)) return;
        const result = switchTeam(teamSetup.players, target, destination, game);
        const team = TEAM_LABELS[p.team ?? 0];
        if (result.reason) teamNotices.set(actor.seat, { notice: result.reason, refused: true });
        else if (data.control === 'teams-move' && p.seat !== actor.seat) teamNotices.set(p.seat, {
          notice: `${actor.name} moved you to ${TEAM_LABELS[destination]}.`, refused: false });
        teamSetup = { ...teamSetup, players: [...result.players], error: result.reason ? result.reason.startsWith('Teams hold') ? result.reason : `${p.name} can't leave ${team}: it needs at least one player.` : null }; reviseTeams();
      }
    }
  }
  function sessionInput(id: string, message: PhoneMessage): void {
    if (deps.menuCovered?.()) return;
    if (message.t !== 'action' || !roomAdapter) return;
    const data = message.data;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    const actor = roomAdapter.room.players.find(p => p.connectionId === id && p.disconnectedAt === null);
    if (!actor) return;
    if (data.control === 'console-menu') {
      const phase = roomAdapter.room.phase;
      if (typeof data.pickerRevision === 'number' && data.pickerRevision !== picker.revision) return;
      if (phase === 'playing' && data.key === 'Enter' && typeof message.viewRev === 'number') {
        const control = sessionRegistrations[picker.focus]?.menuContinue;
        if (control) deps.session?.control?.(id, { ...message, data: { control, value: 'next' } });
        return;
      }
      if (phase === 'lobby' && teamSetup?.screen === 'teams' && typeof data.key === 'string') {
            const key = data.key;
        const strict = key === 'Enter' || key === 'Escape';
        const ownsMarker = teamSetup.markerHeld && markerOwner === actor.seat;
        const heldArrow = ownsMarker && key.startsWith('Arrow');
        const accepted = strict ? message.viewRev === teamSetup.revision
          : data.epoch === teamSetup.epoch && (!heldArrow || typeof message.viewRev === 'number' && message.viewRev >= (teamSetup.holdRevision ?? Infinity));
        if (!accepted) {
          const notice = { notice: 'Press again', refused: true };
          teamNotices.set(actor.seat, notice); sendTeams();
          deps.clock.schedule(() => {
            if (!stopped && teamSetup?.screen === 'teams' && teamNotices.get(actor.seat) === notice) { teamNotices.delete(actor.seat); sendTeams(); }
          }, REFUSAL_HOLD_MS);
          return;
        }
        if (data.navigation === true && !teamSetup.markerHeld && key.startsWith('Arrow')) {
          teamNotices.delete(actor.seat);
          teamSetup = { ...teamSetup, markerFocus: markerFocusDestination(teamSetup.players, teamSetup.markerFocus ?? null, key), direct: false }; reviseTeams(); return;
        }
        if (key === 'Escape') {
          teamNotices.delete(actor.seat);
          if (teamSetup.markerHeld) { teamSetup = { ...teamSetup, markerHeld: false }; reviseTeams(); }
          else teamInput(id, { ...message, data: { control: 'teams-back' } });
          return;
        }
        if (key === 'Enter') {
          teamNotices.delete(actor.seat);
          if (teamSetup.markerFocus) { markerOwner = actor.seat; teamSetup = { ...teamSetup, markerHeld: !teamSetup.markerHeld, holdRevision: teamRevision + 1 }; reviseTeams(); }
          else teamInput(id, { ...message, data: { control: 'teams-start' } });
          return;
        }
        const target = ownsMarker ? teamSetup.markerFocus : `seat-${String(actor.seat)}`;
        const player = teamSetup.players.find(p => p.id === target);
        if (!player) return;
        const destination = markerDestination(player.team ?? 0, teamSetup.teamCount ?? 2, key);
        if (destination === player.team) return;
        const game = gameMetas.find(g => g.id === picker.focus);
        if (!game) return;
        teamNotices.delete(actor.seat);
        const result = switchTeam(teamSetup.players, player.id, destination as TeamId, game);
        const reason = result.reason ? result.reason.startsWith('Teams hold') ? `${player.name}: ${result.reason}` : `${player.name} can't leave ${TEAM_LABELS[player.team ?? 0]}: it needs at least one player.` : null;
        if (reason) teamNotices.set(actor.seat, { notice: reason, refused: true });
        else if (player.seat !== actor.seat) teamNotices.set(player.seat, { notice: `${actor.name} moved you to ${TEAM_LABELS[destination as TeamId]}.`, refused: false });
        teamSetup = { ...teamSetup, players: [...result.players], error: reason, direct: data.direct === true }; reviseTeams(); return;
      }
      if (phase === 'lobby' && picker.screen === 'start' && teamSetup?.screen === 'choice' && typeof data.key === 'string') {
        if (message.viewRev !== teamSetup.revision) return;
        const previousFocus = teamSetup.focus ?? { row: 0, option: null };
        const result = settingsKey(previousFocus, teamSetup.settings?.fields ?? [], teamSetup.teamsOffered, data.key);
        if (result.action || result.change || result.focus.row !== previousFocus.row || result.focus.option !== previousFocus.option) settingsFocusMoved = true;
        teamSetup = { ...teamSetup, focus: result.focus, direct: data.direct === true };
        if (result.change) teamInput(id, { ...message, viewRev: teamSetup.revision, data: wireJson({ control: 'setting', ...result.change }) });
        else if (result.action === 'teams-toggle') teamInput(id, { ...message, viewRev: teamSetup.revision, data: { control: 'teams-toggle' } });
        else if (result.action) input(id, { v: 1, t: 'picker-input', revision: picker.revision, input: result.action });
        else reviseTeams();
        return;
      }
      if ((phase === 'paused' || phase === 'results' || phase === 'lobby' && teamSetup?.screen !== 'teams' && (picker.screen === 'picker' || picker.screen === 'start') || phase === 'lobby' && teamSetup?.screen !== 'teams' && settingsOpen) && typeof data.key === 'string' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'].includes(data.key)) {
        const previous = menuConnection; menuConnection = id;
        try { deps.menuInput?.(data.key, actor.seat === roomAdapter.room.leader); }
        finally { menuConnection = previous; }
      }
      return;
    }
    if (typeof data.control === 'string' && data.control.startsWith('console-settings-')) {
      if (roomAdapter.room.phase !== 'lobby' || picker.screen !== 'lobby') return;
      const action = data.control.slice('console-settings-'.length);
      if (action === 'open' && ['creating', 'restoring', 'closed-room'].includes(pairing)) return;
      if (action === 'open' || action === 'close' || action === 'next' || action === 'previous' || action === 'raise' || action === 'lower') deps.consoleSettings?.(action);
      return;
    }
    if (data.control === 'console-pause' && roomAdapter.room.phase === 'playing') deps.session?.command?.('pause', `seat-${String(actor.seat)}`);
    if (data.control === 'console-resume' && roomAdapter.room.phase === 'paused') deps.session?.command?.('resume', `seat-${String(actor.seat)}`);
    if (data.control === 'console-setup' && roomAdapter.room.phase === 'paused') deps.session?.command?.('setup', `seat-${String(actor.seat)}`);
    if (data.control === 'console-quit' && roomAdapter.room.phase === 'paused') deps.session?.command?.('quit', `seat-${String(actor.seat)}`);
  }
  function sendPicker(): void {
    if (!roomAdapter) return;
    const base = pickerView(picker, roomAdapter.room, gameMetas);
    const message = pairing === 'closed-room' && roomAdapter.room.phase === 'lobby' ? { ...base, reason: CLOSED_ROOM_REASON } : base;
    for (const player of roomAdapter.room.players) if (player.disconnectedAt === null) {
      if (!isLocalSeat(player)) peers.get(player.connectionId)?.sendHost({ v: 1, t: 'view', rev: 0, view: { kind: 'room-players', leaderName: roomAdapter.room.players.find(p => p.seat === roomAdapter?.room.leader)?.name ?? null, players: roomAdapter.room.players.filter(p => !isLocalSeat(p)).map(p => ({ seat: p.seat, name: p.name, connected: p.disconnectedAt === null })) } });
      peers.get(player.connectionId)?.sendHost(message);
      if (settingsOpen && latestSettings && roomAdapter.room.phase === 'lobby' && picker.screen === 'lobby') peers.get(player.connectionId)?.sendHost({ v: 1, t: 'view', rev: 0, view: { ...latestSettings } });
    }
  }
  let loadAttempt = 0;
  let acceptedAt = -Infinity;
  let acceptedConnection: string | null = null;
  let queued: { id: string; revision: number; moves: number; beforeAction: number; action?: PickerInput } | undefined;
  let flushing = false;
  let trailing: unknown;
  function input(id: string, message: PhoneMessage): void {
    if (deps.menuCovered?.()) return;
    if (stopped || !roomAdapter || message.t !== 'picker-input' || (pairing === 'closed-room' && roomAdapter.room.phase !== 'results')) return;
    const room = roomAdapter.room;
    // Validate now to prevent an unauthorised/stale packet replacing a deliberate press.
    if (message.revision !== picker.revision || !room.players.some(player =>
      player.connectionId === id && player.disconnectedAt === null)) return;
    if (room.phase === 'results') {
      if (message.input === 'open') returnToPicker();
      else if (message.input === 'select') continueResults();
      else if (message.input === 'start' && picker.screen !== 'starting') playAgain();
      return;
    }
    if (!flushing && queued?.revision === message.revision && queued.id !== id) return;
    if (!flushing && acceptedConnection === id && deps.clock.now() - acceptedAt < duration.fast) {
      queued ??= { id, revision: message.revision, moves: 0, beforeAction: 0 };
      if (message.input === 'next' || message.input === 'previous') {
        queued.moves = (queued.moves + (message.input === 'next' ? 1 : -1)) % gameMetas.length;
      } else {
        queued.action = message.input;
        queued.beforeAction = (queued.beforeAction + queued.moves) % gameMetas.length; queued.moves = 0;
      }
      if (trailing === undefined) trailing = deps.clock.schedule(() => {
        trailing = undefined;
        const pending = queued; queued = undefined;
        if (pending?.revision !== picker.revision) return;
        const navigation = (count: number): PickerInput[] => Array.from({ length: Math.abs(count) }, () => count > 0 ? 'next' : 'previous');
        const actions: PickerInput[] = [...navigation(pending.beforeAction), ...(pending.action ? [pending.action] : []), ...navigation(pending.moves)];
        flushing = true;
        try { for (const action of actions) input(pending.id, { v: 1, t: 'picker-input', revision: picker.revision, input: action }); }
        finally { flushing = false; }
        sendPicker(); publish();
      }, duration.fast - (deps.clock.now() - acceptedAt));
      return;
    }
    deps.clock.cancel(trailing); trailing = undefined; queued = undefined;
    if (teamSetup?.screen === 'teams' && !confirmingTeams) return;
    const game = gameMetas.find(g => g.id === picker.focus);
    if (picker.screen === 'start' && message.input === 'start' && game && startRefusal(game, room)) {
      picker = pickerInput(picker, room, gameMetas, id, message.input, message.revision); sendPicker(); publish(); return;
    }
    if (picker.screen === 'start' && message.input === 'start' && settingsBlocked()) return;
    if (!confirmingTeams && picker.screen === 'start' && message.input === 'start' && game &&
      (game.teams === 'required' || teamsRequired(gamePlayers(game, room).length, game) || teamSetup?.enabled)) {
      if (gamePlayers(game, room).length < Math.max(2, game.players.min) || gamePlayers(game, room).length > game.players.max) return;
      const roster = roomPlayers(playingRoom(room));
      const teamCount = matchTeamCount(roster.length, game);
      teamSetup = { kind: 'team-setup', revision: ++teamRevision, screen: 'teams', epoch: teamRevision, enabled: true,
        teamCount, maxTeams: game.maxTeams ?? 2,
        players: savedTeams ? reconcileTeams(savedTeams.players, roster, room.leader, game, teamCount) : splitTeams(roster, room.leader, game, teamCount), error: null }; sendTeams(); publish(); return;
    }
    const before = picker;
    picker = pickerInput(picker, roomAdapter.room, gameMetas, id, message.input, message.revision);
    if (picker === before) return;
    if (picker.screen === 'picker') savedTeams = null;
    if (before.screen === 'starting' && picker.screen !== 'starting') { loadAttempt++; deps.session?.stop?.(); }
    if (picker.screen === 'start' && before.screen === 'picker') {
      settingsFocusMoved = false;
      savedTeams = null; teamNotices.clear(); openSetup();
    } else if (teamSetup && picker.screen !== 'start') { setupGeneration++; teamNotices.clear(); teamSetup = null; teamRevision++; sendTeams(); }
    // Draining queued presses must not start another throttle window.
    if (!flushing) acceptedAt = deps.clock.now();
    acceptedConnection = id;
    if (!flushing) { sendPicker(); publish(); }
    if (before.screen === 'picker' && picker.screen === 'start') void deps.session?.prefetch?.(picker.focus).catch(() => undefined);
    if (picker.screen === 'starting') {
      if (!confirmingTeams) for (const p of roomAdapter.room.players) if (p.team !== null) roomAdapter.host({ type: 'team', seat: p.seat, team: null });
      const loading = ++loadAttempt; const gameId = picker.focus;
      const teamsInUse = confirmingTeams && savedTeams?.enabled === true;
      const assignTeam = (seat: number, team: TeamId): void => { roomAdapter?.host({ type: 'team', seat, team: TEAM_KEYS[team] }); };
      void deps.session?.start(gameId, roomAdapter.room, chosenSettings.get(gameId), { firstInRoom: firstInRoom(snapshot ?? { scores: {}, firstRunDone: [] }, gameId), assignTeam }).then(() => {
        if (!stopped && loading === loadAttempt && picker.screen === 'starting' && roomAdapter?.room.phase === 'lobby') {
          const allowRunningJoin = deps.session?.allowsRunningJoin?.(teamsInUse) ?? ((gameMetas.find(meta => meta.id === gameId)?.midGameJoin ?? false) && !teamsInUse);
          runningAllowsJoin = allowRunningJoin;
          if (!sessionRegistrations[gameId]?.roundAfterSelection) {
          const rotated = rotateMusic(snapshot?.musicRotation ?? {}, gameMetas.find(meta => meta.id === gameId) ?? { id: gameId });
          if (snapshot) snapshot.musicRotation = rotated.indices;
          selectMusic(rotated.track ?? '');
          }
          roomAdapter.host({ type: 'phase', phase: 'playing', allowRunningJoin });
        }
      }).catch(() => {
        if (stopped || loading !== loadAttempt || picker.screen !== 'starting' || picker.focus !== gameId) return;
        picker = pickerFailed(picker, gameMetas);
        openSetup(leaderTeamsChoice);
        sendPicker(); publish();
      });
    }
  }
  function terminal(): boolean { return pairing === 'replaced' || pairing === 'expired'; }
  function retire(): void {
    setupGeneration++; setupLoading = false; setupProblem = null; teamSetup = null;
    deps.clock.cancel(trailing); trailing = undefined; queued = undefined;
    if (picker.screen === 'starting') picker = pickerFailed(picker, gameMetas);
    loadAttempt++; acceptedAt = -Infinity; acceptedConnection = null;
    deps.clock.cancel(refusalTimer);
    deps.clock.cancel(claimTimer); rejoinNotice = null;
    checkpoints?.stop(); checkpoints = undefined;
    festivalCostumes.clear();costumeOwners.clear();costumeRequests.clear();
    roomAdapter?.stop(); roomAdapter = undefined;
    link?.stop(); link = undefined;
    stopDial?.(); stopDial = undefined;
    links.clear(); qualityRuns.clear(); peers.clear(); deps.session?.stop?.();
  }
  async function start(fresh = false): Promise<void> {
    if (stopped) return;
    deps.clock.cancel(retry);
    const wait = Math.max(retryAfter, store.read() ? 0 : creationAllowedAt) - deps.clock.now();
    if (wait > 0) { retry = deps.clock.schedule(() => { void start(fresh); }, wait); return; }
    const generation = ++attempt;
    // Preserve the latest room before a manual retry.
    checkpoints?.flush(); retire();
    picker = initialPicker(gameMetas);
    if (fresh) { store.clear(); chosenSettings.clear(); preparedSetups.clear(); }
    pairing = store.read() && !fresh ? 'restoring' : 'creating'; code = ''; publish();
    const pending: (() => void)[] = [];
    const pendingDrops = new Set<() => void>();
    const current = (): boolean => !stopped && generation === attempt;
    const run = (action: () => void): void => {
      if (!current() || terminal()) return;
      if (roomAdapter) action(); else pending.push(action);
    };
    const callbacks: DialCallbacks = {
      retryAfter: ms => { if (current() && Number.isFinite(ms)) retryAfter = Math.max(retryAfter, deps.clock.now() + ms); },
      peer: (id, peer) => { if (pairing === 'closed-room') { peer.close(); return; } run(() => { peers.set(id, peer); roomAdapter?.attach(id, peer); }); },
      control: (id, message) => {
        const drop = (reason: string): void => {
          const receipt = actionRefusal(message, reason);
          if (receipt) peers.get(id)?.sendHost(receipt);
          if (import.meta.env.DEV) {
            try { (Reflect.get(globalThis, '__kakiSoakPressReceipt') as ((receipt: Record<string, unknown>) => void) | undefined)?.({ at: performance.timeOrigin + performance.now(), stage: 'host-drop', reason, connectionId: id, seat: roomAdapter?.room.players.find(p => p.connectionId === id)?.seat ?? 0, message }); } catch { /* Diagnostics cannot affect delivery. */ }
          }
        };
        if (pairing === 'closed-room' && !roomAdapter?.room.players.some(p => p.connectionId === id && p.disconnectedAt === null)) { drop('host-closed-room'); return; }
        const checked = validatePhoneMessage(message);
        if (!checked.ok) { drop('host-invalid-message'); return; }
        if (!current() || terminal()) { drop('host-inactive-attempt'); return; }
        const abandoned = (): void => { drop('host-start-abandoned'); };
        if (!roomAdapter) pendingDrops.add(abandoned);
        run(() => { pendingDrops.delete(abandoned); const value = checked.value;
          if(value.t==='action' && value.data && typeof value.data==='object' && !Array.isArray(value.data) && value.data.control==='festival-cook'){
            const player=roomAdapter?.room.players.find(p=>p.connectionId===id&&p.disconnectedAt===null);
            if(player && roomAdapter?.room.phase==='lobby'){
              const token=value.data.key, request=Symbol(), owner=player.seatKey??player.deviceId;
              costumeRequests.set(player.seat,request);
              if(token===''){
                festivalCostumes.delete(player.seat);
                costumeOwners.delete(player.seat);
              } else if(validCostume(token)){
                void import('./kitchen-model-data').then(async ({modelBytes})=>{
                  await modelBytes(token);
                  if(costumeRequests.get(player.seat)===request&&roomAdapter?.room.players.some(p=>p.seat===player.seat&&(p.seatKey??p.deviceId)===owner)){
                    festivalCostumes.set(player.seat,token);costumeOwners.set(player.seat,owner);
                  }
                }).catch(()=>{ /* An invalid capability cannot replace the selected cook. */ });
              }
            }
            return;
          }
          if ((value.t === 'action' || value.t === 'picker-input') && roomAdapter?.room.players.some(p => p.connectionId === id && p.disconnectedAt === null && !isLocalSeat(p))) deps.phonePress?.();
          if (value.t === 'action' && value.data && typeof value.data === 'object' && !Array.isArray(value.data) && typeof value.data.control === 'string' && value.data.control.startsWith('console-')) { sessionInput(id, value); return; }
          if (value.t === 'action' && value.data && typeof value.data === 'object' && !Array.isArray(value.data) && value.data.control === 'remove-player') { roomAdapter?.receive(id, value); return; }
          teamInput(id, value); input(id, value); roomAdapter?.receive(id, value); if (deps.session?.control) deps.session.control(id, value); else if (value.t === 'action') drop('host-no-session');
        }); },
      dropped: id => { run(() => { deps.session?.dropped?.(id); peers.delete(id); links.delete(id); qualityRuns.delete(id); roomAdapter?.dropped(id); }); },
      quality: (id, quality) => { run(() => {
        const previous = links.get(id);
        if (previous?.quality === quality.quality) { qualityRuns.delete(id); return; }
        const run = qualityRuns.get(id);
        const count = run?.quality === quality.quality ? run.count + 1 : 1;
        qualityRuns.set(id, { quality: quality.quality, count });
        if (!previous || count >= 3) {
          links.set(id, quality); qualityRuns.delete(id);
          if (roomAdapter?.room.players.some(player => player.connectionId === id && player.disconnectedAt === null)) publish();
        }
      }); },
      state: state => {
        if (!current() || terminal() || (pairing === 'closed-room' && state !== 'replaced')) return;
        if (state === 'expired' && (roomAdapter?.room.phase === 'playing' || roomAdapter?.room.phase === 'paused') && [...peers.keys()].some(id => roomAdapter?.room.players.some(p => p.connectionId === id && p.disconnectedAt === null))) {
          pairing = 'closed-room'; checkpoints?.stop(); store.clear(); code = ''; publish(); return;
        }
        pairing = state;
        if (state === 'replaced' || state === 'expired') {
          // Never let the losing tab overwrite the winner's checkpoint or reopen automatically.
          deps.clock.cancel(retry); checkpoints?.stop(); store.clear(); retire();
        }
        publish();
        // Once open, signalling recovery belongs to netcode; keep the room and peers.
        if (state === 'ready') { failures = 0; deps.clock.cancel(retry); }
      },
    };
    const registerStop = (stop: () => void): void => {
      if (!current()) stop(); else stopDial = stop;
    };
    try {
      const hadSnapshot = store.read() !== null;
      const restored = await restoreHost({ store, clock: deps.clock,
        reopen: async (credentials, register) => {
          const opened = await deps.dial(credentials, callbacks, stop => { register(stop); registerStop(stop); });
          return { link: opened, ...opened.credentials, reopened: opened.reopened };
        } });
      if (!current()) { if (restored && !restored.retryable) restored.link.stop(); return; }
      if (terminal()) return;
      if (restored?.retryable) { pairing = 'unreachable'; publish(); scheduleRetry(); return; }
      if (hadSnapshot && !restored) { pairing = 'expired'; publish(); return; }
      if (restored) {
        link = restored.link;
        snapshot = restored;
      } else {
        creationAttempts++;
        if (creationAttempts >= 8) creationAllowedAt = deps.clock.now() + 60000;
        const opened = await deps.dial(undefined, callbacks, registerStop);
        if (!current()) { opened.stop(); return; }
        link = opened;
        snapshot = { credentials: opened.credentials, createdAt: deps.clock.now(), room: createRoom(), scores: {}, firstRunDone: [], results: [], selection: null };
      }
      if (terminal()) { retire(); return; }
      code = link.credentials.code;
      const captured = snapshot;
      let previousRoom = captured.room;
      roomAdapter = createReconnectRoom({ room: captured.room, clock: deps.clock, mintToken: () => deps.mintToken(),
        claimed: name => {
          deps.clock.cancel(claimTimer);
          rejoinNotice = { id: ++claimSerial, text: `${name} is back on a new phone` };
          claimTimer = deps.clock.schedule(() => { rejoinNotice = null; publish(); }, 5000);
        },
        changed: room => {
          if (room.phase !== 'playing' && room.phase !== 'paused') selectMusic('music-a-kopitiam');
          if (snapshot) snapshot.scores = Object.fromEntries(Object.entries(snapshot.scores).filter(([id]) => room.players.some(p => id === `seat-${String(p.seat)}`)));
          if (!room.players.length) { savedTeams = null; teamNotices.clear(); teamSetup = null; teamRevision++; sendTeams(); }
          if ((savedTeams && !confirmingTeams) || teamSetup?.screen === 'teams') {
            const game = gameMetas.find(g => g.id === picker.focus);
            const roster = roomPlayers(playingRoom(room));
            const teamCount = matchTeamCount(roster.length, game);
            if (savedTeams && !confirmingTeams) savedTeams = { ...savedTeams, players: reconcileTeams(savedTeams.players, roster, room.leader, game, teamCount), teamCount };
            if (teamSetup?.screen === 'teams') {
              teamNotices.clear();
              const players = reconcileTeams(teamSetup.players, roster, room.leader, game, teamCount);
              const resetFocus = teamSetup.markerHeld === true && !room.players.some(player => player.seat === markerOwner && player.disconnectedAt === null) || !!teamSetup.markerFocus && !players.some(p => p.id === teamSetup?.markerFocus);
              teamSetup = { ...teamSetup, players, ...(resetFocus ? { markerFocus: null, markerHeld: false } : {}), error: null, teamCount, revision: ++teamRevision };
            }
          }
          if (teamSetup?.screen === 'choice') {
            const wasEnabled = teamSetup.enabled; updateSettingsView();
            if (wasEnabled !== teamSetup.enabled) openSetup(leaderTeamsChoice);
            else teamSetup = { ...teamSetup, revision: ++teamRevision };
          }
          const wasStarting = picker.screen === 'starting'; picker = pickerRoom(picker, room, previousRoom); if (wasStarting && picker.screen !== 'starting') { loadAttempt++; deps.session?.stop?.(); } previousRoom = room; deps.session?.updateRoom?.(room); checkpoints?.checkpoint(); sendPicker(); if (teamSetup) sendTeams(); publish(); } });
      checkpoints = createHostCheckpoints({ store, clock: deps.clock,
        capture: () => { const room = roomAdapter?.room ?? captured.room; const players = room.players.filter(p => p.connectionId !== LOCAL_CONNECTION); return { ...captured, room: { ...room, players, leader: elect({ ...room, players }).leader } }; },
        ...(deps.lifecycle ? { lifecycle: deps.lifecycle } : {}) });
      failures = 0; retryAfter = 0;
      deps.clock.cancel(retry);
      pairing = 'ready';
      for (const action of pending.splice(0)) action();
      checkpoints.checkpoint(); publish();
    } catch (error) {
      if (current() && !terminal()) {
        stopDial?.();
        if (error && typeof error === 'object' && 'retryAfterMs' in error && typeof error.retryAfterMs === 'number') retryAfter = deps.clock.now() + error.retryAfterMs;
        pairing = 'unreachable'; publish(); scheduleRetry();
      }
    } finally {
      for (const drop of pendingDrops) drop();
      pendingDrops.clear();
    }
  }
  function restoreTeamChoice(): void {
    if (teamSetup?.screen === 'choice') return;
    openSetup(leaderTeamsChoice, false);
    teamNotices.clear(); sendTeams();
  }
  function continueResults(): void {
    if (roomAdapter?.room.phase !== 'results' || picker.screen !== 'starting') return;
    deps.session?.continueResults?.();
    picker = { ...picker, screen: 'start', revision: picker.revision + 1 }; restoreTeamChoice(); sendPicker(); publish();
  }
  function playAgain(): void {
    if (pairing === 'closed-room') { returnToPicker(); return; }
    if (roomAdapter?.room.phase !== 'results') return;
    deps.session?.stop?.();
    roomAdapter.host({ type: 'phase', phase: 'lobby', allowRunningJoin: false });
    picker = { ...picker, screen: 'start', revision: picker.revision + 1 };
    restoreTeamChoice();

    acceptedAt = -Infinity;
    const actor = menuActor();
    if (actor) input(actor.connectionId, { v: 1, t: 'picker-input', input: 'start', revision: picker.revision });
  }
  function discardTeams(): void {
    savedTeams = null; teamNotices.clear(); teamSetup = null;
    if (!roomAdapter) return;
    for (const p of roomAdapter.room.players) if (p.team !== null) roomAdapter.host({ type: 'team', seat: p.seat, team: null });
  }
  // Fence any unresolved start completion before stopping the results session and reopening the picker.
  function returnToPicker(): void { if (roomAdapter?.room.phase !== 'results') return; loadAttempt++; deps.session?.stop?.(); discardTeams(); roomAdapter.host({ type: 'phase', phase: 'lobby', allowRunningJoin: false }); picker = { ...picker, screen: pairing === 'closed-room' ? 'lobby' : 'picker', revision: picker.revision + 1 }; sendPicker(); publish(); }
  return {
    start, playAgain, continueResults,
    settingsView(value: PhoneSettings): void {
      settingsOpen = false;
      latestSettings = undefined;
      if (roomAdapter?.room.phase !== 'lobby' || picker.screen !== 'lobby') return;
      settingsOpen = value.screen === 'settings';
      latestSettings = value;
      for (const player of roomAdapter.room.players) if (player.disconnectedAt === null) peers.get(player.connectionId)?.sendHost({ v: 1, t: 'view', rev: 0, view: { ...value } });
    },
    joinLocal(peer: ReconnectHostPeer & SessionPeer): boolean {
      if (!roomAdapter || pairing !== 'ready' || roomAdapter.room.phase !== 'lobby') return false;
      if (roomAdapter.room.players.some(p => p.connectionId === LOCAL_CONNECTION)) return true;
      peers.set(LOCAL_CONNECTION, peer); roomAdapter.attach(LOCAL_CONNECTION, peer);
      deps.session?.localPeer?.(LOCAL_CONNECTION, peer);
      roomAdapter.receive(LOCAL_CONNECTION, { v: 1, t: 'hello', name: null });
      return roomAdapter.room.players.some(p => p.connectionId === LOCAL_CONNECTION);
    },
    leaveLocal(): void {
      roomAdapter?.receive(LOCAL_CONNECTION, { v: 1, t: 'leave' });
      deps.session?.dropped?.(LOCAL_CONNECTION);
    },
    // TV clicks and keyboard events use the originating remote when dispatched by a phone.
    keyboard(action: PickerInput | 'teams-toggle' | 'teams-back' | 'teams-start' | 'teams-move' | 'teams-focus' | 'pause' | 'resume' | 'quit' | 'setup', value?: string): void {
      if (deps.menuCovered?.() || !roomAdapter || (pairing !== 'ready' && pairing !== 'closed-room')) return;
      const actor = menuActor();
      if (!actor) return;
      if (action.startsWith('teams-')) teamInput(actor.connectionId, { v: 1, t: 'action', rev: 0, viewRev: teamSetup?.revision ?? 0, data: { control: action, ...(value ? { value } : {}) } });
      else if (action === 'pause' || action === 'resume' || action === 'quit' || action === 'setup') deps.session?.command?.(action, `seat-${String(actor.seat)}`);
      else if (action === 'open' || action === 'previous' || action === 'next' || action === 'select' || action === 'start' || action === 'back') input(actor.connectionId, { v: 1, t: 'picker-input', revision: picker.revision, input: action });
    },
    selectionKey(key: string): boolean {
      if (roomAdapter?.room.phase !== 'lobby' || !teamSetup) return false;
      const actor = menuActor();
      if (!actor || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'].includes(key)) return false;
      sessionInput(actor.connectionId, { v: 1, t: 'action', rev: 0, viewRev: teamSetup.revision, data: { control: 'console-menu', key, navigation: true, epoch: teamSetup.epoch ?? null } }); return true;
    },
    teamInput(id: string, control: string, value?: string): void { teamInput(id, { v: 1, t: 'action', rev: 0, viewRev: teamSetup?.revision ?? 0, data: { control, ...(value === undefined ? {} : { value }) } }); },
    get teamSetup() { return teamSetup; },
    get picker() { return picker; },
    get room() { return roomAdapter?.room ?? createRoom(); },
    removePlayer(seat: number): void { roomAdapter?.host({ type: 'remove', seat }); },
    leaderInput(connection: string, action: PickerInput, revision = picker.revision): void { input(connection, { v: 1, t: 'picker-input', input: action, revision }); },
    roomInput(event: HostEvent): void { roomAdapter?.host(event); },
    sessionEvent(event: AppSessionEvent): void {
      if (event.roundStarted && pairing !== 'closed-room') {
        const rotated = rotateMusic(snapshot?.musicRotation ?? {}, gameMetas.find(meta => meta.id === picker.focus) ?? { id: picker.focus });
        if (snapshot) snapshot.musicRotation = rotated.indices;
        selectMusic(rotated.track ?? '');
      }
      switch (event.type) {
      case 'waiting':
      case 'clock-resync':
        return; // Presentation only.
      case 'paused':
        roomAdapter?.host({ type: 'phase', phase: event.paused ? 'paused' : 'playing', allowRunningJoin: runningAllowsJoin });
        return;
      case 'results':
        if (snapshot && roomAdapter?.room.phase !== 'results') {
          const gameId = gameMetas.find(game => game.id === picker.focus)?.id;
          if (gameId) snapshot.firstRunDone = completedFirstRun(snapshot, gameId, event.results);
          if (gameId) snapshot.scores = { ...snapshot.scores, ...Object.fromEntries(event.results.players.map(p => {
            const games = snapshot?.scores[p.id] ?? {};
            return [p.id, { ...games, [gameId]: (games[gameId] ?? 0) + p.score }];
          })) };
          snapshot.results = [event.results];
        }
        picker = { ...picker, screen: sessionRegistrations[picker.focus]?.finalScreen ? 'starting' : 'start', revision: picker.revision + 1 };
        roomAdapter?.host({ type: 'phase', phase: 'results', allowRunningJoin: false }); restoreTeamChoice(); sendPicker(); publish();
        return;
      case 'picker':
      case 'error':
        deps.session?.stop?.(); discardTeams();
        roomAdapter?.host({ type: 'phase', phase: 'lobby', allowRunningJoin: false });
        picker = pairing === 'closed-room' ? { ...picker, screen: 'lobby', revision: picker.revision + 1 } : event.type === 'error' ? pickerFailed(picker, gameMetas) : { ...picker, screen: event.returnToSetup ? 'start' : 'picker', revision: picker.revision + 1 };
        if (event.returnToSetup && picker.screen === 'start') openSetup(gameMetas.find(game => game.id === picker.focus)?.teams === 'required');
        sendPicker(); publish();
        return;
      default: {
        const _never: never = event;
        return _never;
      }
      }
    },
    returnToPicker,
    stop(): void { stopped = true; deps.clock.cancel(retry); unsubscribeOnline?.(); attempt++; checkpoints?.flush(); retire(); },
  };
}
