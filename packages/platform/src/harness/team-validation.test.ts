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
