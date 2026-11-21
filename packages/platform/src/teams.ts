import type { GameMeta, PlayerInfo, TeamId } from './game/types';
export const TEAM_KEYS = ['red', 'blue', 'gold', 'green'] as const;
export const TEAM_LABELS = ['Red', 'Blue', 'Gold', 'Green'] as const;
export type TeamRules = Pick<GameMeta, 'maxTeams' | 'maxTeamSize' | 'teamsFromPlayers'>;
/** PLAT-025 / D-349: pairs by default, capped by the game. */
export function defaultTeamCount(players: number, rules: TeamRules = {}): number {
  return Math.max(2, Math.min(rules.maxTeams ?? 2, Math.ceil(players / 2)));
}
export function teamsRequired(players: number, rules: TeamRules = {}): boolean {
  return rules.teamsFromPlayers !== undefined && players >= rules.teamsFromPlayers;
}
export function splitTeams(players: readonly PlayerInfo[], leader: number | null, rules: TeamRules = {}, count = defaultTeamCount(players.length, rules)): PlayerInfo[] {
  count = Math.max(2, Math.min(count, rules.maxTeams ?? 2, Math.max(2, players.length)));
  const order = [...players].sort((a, b) => Number(b.seat === leader) - Number(a.seat === leader) || a.seat - b.seat);
  const teams = new Map(order.map((p, i) => [p.id, (i % count) as TeamId]));
  return [...players].sort((a, b) => a.seat - b.seat).map(p => ({ ...p, team: teams.get(p.id) ?? 0 }));
}
export function switchTeam(players: readonly PlayerInfo[], id: string, team: TeamId, rules: TeamRules = {}): { players: readonly PlayerInfo[]; reason: string | null } {
  const player = players.find(p => p.id === id);
  if (!player || player.team === team) return { players, reason: null };
  if (rules.maxTeamSize !== undefined && players.filter(p => p.team === team).length >= rules.maxTeamSize) return { players, reason: `Teams hold up to ${String(rules.maxTeamSize)}.` };
  if (players.filter(p => p.team === player.team).length <= 1) return { players, reason: `${TEAM_LABELS[player.team ?? 0]} needs at least one player.` };
  return { players: players.map(p => p.id === id ? { ...p, team } : p), reason: null };
}
export function validTeams(players: readonly PlayerInfo[], count: number, rules: TeamRules = {}): boolean {
  return players.every(p => p.team !== undefined && Number.isInteger(p.team) && p.team >= 0 && p.team < count) && Array.from({ length: count }, (_, team) => players.filter(p => p.team === team).length).every(size => size > 0 && size <= (rules.maxTeamSize ?? Infinity));
}
/** Preserve choices and fill empty teams from the largest retained team. */
export function reconcileTeams(previous: readonly PlayerInfo[], players: readonly PlayerInfo[], leader: number | null, rules: TeamRules = {}, count = defaultTeamCount(players.length, rules)): PlayerInfo[] {
  count = Math.max(2, Math.min(count, Math.max(2, players.length)));
  const next: PlayerInfo[] = [...players].sort((a, b) => a.seat - b.seat).map(p => { const team = previous.find(old => old.id === p.id)?.team; return { ...p, ...(team === undefined ? {} : { team }) }; });
  for (const [index, p] of next.entries()) if (p.team === undefined || p.team >= count) {
    const team = Array.from({ length: count }, (_, team) => team as TeamId).sort((a, b) => next.filter(p => p.team === a).length - next.filter(p => p.team === b).length)[0] ?? 0;
    next[index] = { ...p, team };
  }
  if (count > 2 && next.length >= count) for (let team = 0; team < count; team++) {
    if (next.some(p => p.team === team)) continue;
    const largest = Array.from({ length: count }, (_, id) => id).sort((a, b) => next.filter(p => p.team === b).length - next.filter(p => p.team === a).length)[0];
    const index = next.findLastIndex(p => p.team === largest);
    const donor = next[index];
    if (donor) next[index] = { ...donor, team: team as TeamId };
  }
  return next.length <= 1 || validTeams(next, count, rules) ? next : splitTeams(players, leader, rules, count);
}
