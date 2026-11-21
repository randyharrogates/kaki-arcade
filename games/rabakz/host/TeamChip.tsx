import { TEAM_NAMES, TEAM_THEMES } from '@kaki/ui';
export const teamIdentity = (team: number) => {
  const theme = TEAM_THEMES[TEAM_NAMES[team] ?? 'red'];
  return { name: theme.label, colour: theme.colour };
};
export function TeamChip({ team }: { team: number }) {
  const badge = teamIdentity(team);
  return <span class="rz-team-chip" style={{ backgroundColor: badge.colour }}>{badge.name}</span>;
}
