/** PLAT-009: shared closed-room reason sent by the host and recognised by phones. */
export const CLOSED_ROOM_REASON = 'This room has closed. Join the new room on the TV.';
/** D-153: hold refusal copy long enough to read. */
export const REFUSAL_HOLD_MS = 3000;
import { validSettingsView } from './game-setup';
import type { SettingsView } from './game-setup';
import type { PlayerInfo, RoomState } from '@kaki/platform';
interface TeamSetupBase {
  epoch?: number;
  holdRevision?: number;
  focus?: { row: number; option: number | null };
  direct?: boolean;
  markerFocus?: string | null; markerHeld?: boolean;
  kind: 'team-setup'; revision: number; enabled: boolean;
  players: PlayerInfo[]; error: string | null;
  notice?: string | null; refused?: boolean;
  teamCount?: number; maxTeams?: number; teamsLocked?: boolean;
}
export type TeamSetupView = TeamSetupBase & (
  { screen: 'choice'; teamsOffered: boolean; teamsReason: string | null; settings: SettingsView | null } |
  { screen: 'teams'; teamsOffered?: boolean; teamsReason?: string | null; settings?: SettingsView | null }
);
export function roomPlayers(room: RoomState): PlayerInfo[] {
  return room.players.map(p => ({ id: `seat-${String(p.seat)}`, seat: p.seat, name: p.name, colour: `seat-${String(p.seat)}` as PlayerInfo['colour'] }));
}
/** Opaque platform view inside the existing validated view envelope. */
export function teamSetupView(value: unknown): TeamSetupView | null {
  if (!value || typeof value !== 'object' || !('kind' in value) || value.kind !== 'team-setup' ||
    !('revision' in value) || typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision) ||
    !('screen' in value) || (value.screen !== 'choice' && value.screen !== 'teams') ||
    !('enabled' in value) || typeof value.enabled !== 'boolean' ||
    !('players' in value) || !Array.isArray(value.players) ||
    ('notice' in value && value.notice !== null && typeof value.notice !== 'string') ||
    ('refused' in value && typeof value.refused !== 'boolean') ||
    ('epoch' in value && (typeof value.epoch !== 'number' || !Number.isSafeInteger(value.epoch) || value.epoch < 0)) ||
    ('holdRevision' in value && (typeof value.holdRevision !== 'number' || !Number.isSafeInteger(value.holdRevision) || value.holdRevision < 0)) ||
    ('direct' in value && typeof value.direct !== 'boolean') ||
    ('markerHeld' in value && typeof value.markerHeld !== 'boolean') ||
    ('markerFocus' in value && value.markerFocus !== null && typeof value.markerFocus !== 'string') ||
    ('focus' in value && (!value.focus || typeof value.focus !== 'object' ||
      !('row' in value.focus) || typeof value.focus.row !== 'number' || !Number.isSafeInteger(value.focus.row) || value.focus.row < 0 ||
      !('option' in value.focus) || value.focus.option !== null && (typeof value.focus.option !== 'number' || !Number.isSafeInteger(value.focus.option) || value.focus.option < 0))) ||
    (value.screen === 'choice' && (!('teamsOffered' in value) || !('teamsReason' in value) || !('settings' in value))) ||
    ('teamsOffered' in value && typeof value.teamsOffered !== 'boolean') ||
    ('teamsReason' in value && value.teamsReason !== null && typeof value.teamsReason !== 'string') ||
    ('settings' in value && value.settings !== null && !validSettingsView(value.settings)) ||
    !('error' in value) || (value.error !== null && typeof value.error !== 'string')) return null;
  const view = value as TeamSetupView;
  if ([view.teamCount, view.maxTeams].some(count => count !== undefined && (!Number.isInteger(count) || count < 2 || count > 4)) ||
    (view.teamsLocked !== undefined && typeof view.teamsLocked !== 'boolean') ||
    view.players.some((player: unknown) => {
      if (player === null || typeof player !== 'object') return true;
      const team = 'team' in player ? player.team : undefined;
      return team === undefined ? view.screen === 'teams' : typeof team !== 'number' || !Number.isInteger(team) || team < 0 || team >= (view.teamCount ?? 2);
    })) return null;
  return view;
}
