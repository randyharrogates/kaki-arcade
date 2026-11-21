import { TEAM_COLOURS } from '@kaki/platform';
/** PLAT-025 team order shared with the platform setup. */
export function teamIdentity(team: number) {
  return { name: ['Red team', 'Blue team', 'Gold team', 'Green team'][team] ?? 'Red team',
    token: TEAM_COLOURS[team] ?? 'team-red' };
}
