import { TEAM_THEMES } from '@kaki/ui';
export const teamIdentity = (team: number) => ({
  name: TEAM_THEMES[team === 0 ? 'red' : 'blue'].label,
  colour: TEAM_THEMES[team === 0 ? 'red' : 'blue'].colour,
});
export function TeamChip({ team }: { team: number }) {
  const badge = teamIdentity(team);
  return <span class="rz-team-chip" style={{ backgroundColor: badge.colour }}>{badge.name}</span>;
}
