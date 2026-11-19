import { COLOUR_TOKENS } from '@kaki/ui';
export const teamIdentity = (team: number) => ({
  name: team === 0 ? 'Red team' : 'Blue team',
  colour: COLOUR_TOKENS[team === 0 ? 'team-red' : 'team-blue'],
});
export function TeamChip({ team }: { team: number }) {
  const badge = teamIdentity(team);
  return <span class="rz-team-chip" style={{ backgroundColor: badge.colour }}>{badge.name}</span>;
}
