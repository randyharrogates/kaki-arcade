import { expect, it } from 'vitest';
import { meta } from './meta';
it('CTRL-009 declares local TV seat participation', () => {
  expect(meta.localSeat).toBe('watch');
});

it('RZ-012 PLAT-025 requires teams from five players and uses platform pairs', async () => {
  const { makePlayers } = await import('@kaki/platform/kit');
  expect(meta.maxTeams).toBe(4);
  expect(meta.teamsFromPlayers).toBe(5);
  expect(meta.teams).toBe('optional');
  for (const count of [5, 6, 7, 8]) {
    expect(new Set(makePlayers(count, true, meta.maxTeams).map(p => p.team)).size).toBe(Math.ceil(count / 2));
  }
});
