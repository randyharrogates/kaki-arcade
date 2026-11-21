import { expect, it } from 'vitest';
import { dots } from '../test-fixtures/dots.fixture';
import { createMatch, makeMatchPlayers, parseRecording } from './index';
it.each([4, 'purple'])('PLAT-025 recording player validator refuses team %s', team => {
  const match = createMatch(dots, { seed: 1, players: 2 });
  const recording = match.recording();
  const players = makeMatchPlayers(2).map(p => ({ ...p, team }));
  expect(() => parseRecording(JSON.stringify({ ...recording, options: { ...recording.options, players } }))).toThrow('invalid match recording');
});
it.each([2, 4, 'purple'])('PLAT-025 roster refuses team %s above maxTeams', team => {
  expect(() => createMatch({ ...dots, meta: { ...dots.meta, teams: 'required', maxTeams: 2 } }, { seed: 1, teams: true, players: makeMatchPlayers(4, true).map((p, i) => i === 0 ? { ...p, team } : p) as never })).toThrow('player teams do not fit context');
});

it('PLAT-025 recording and roster accept Green with four teams', () => {
  const game = { ...dots, meta: { ...dots.meta, maxTeams: 4 as const } };
  const players = makeMatchPlayers(8, true).map((p,i) => ({...p,team: (i % 4) as 0 | 1 | 2 | 3}));
  const match = createMatch(game, {seed: 1, teams: true, players});
  expect(() => parseRecording(JSON.stringify(match.recording()))).not.toThrow();
});
