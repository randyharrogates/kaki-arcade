import { expect, it } from 'vitest';
import { meta } from './meta';
it('CTRL-009 declares local TV seat participation', () => {
  expect(meta.localSeat).toBe('watch');
});

it('TR-052 PLAT-025 offers optional two-team versus with four cooks per side', () => {
  expect(meta).toMatchObject({ teams: 'optional', maxTeams: 2, maxTeamSize: 4 });
  expect(meta.teamsFromPlayers).toBeUndefined();
});
