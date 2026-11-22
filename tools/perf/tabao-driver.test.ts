import { expect, it } from 'vitest';
import { tabaoRush } from '../../games/tabao-rush/src/index';
import { createMatch } from '../../packages/platform/src/harness/match';
import { driveTabaoSetup } from './tabao-driver';
import { runMatch } from './headless';

it.each([1, 4, 8])('completes the default %i-player match with seeded bots (PERF-040)', players => {
  const result = runMatch(tabaoRush, players, 13000, false);
  expect(result).toMatchObject({ complete: true, steps: 12601 });
});

it('confirms distinct cooks and skips a first-room tutorial using public inputs (PERF-040)', () => {
  const match = createMatch(tabaoRush, { seed: 808, players: 8, record: false, context: { firstInRoom: true } });
  expect(driveTabaoSetup(match)).toBe(true);
  expect(match.state.phase).toBe('tutorial');
  expect(new Set(match.state.picks?.map(p => p.head)).size).toBe(8);
  expect(driveTabaoSetup(match)).toBe(true);
  expect(match.state.phase).toBe('play');
  expect(driveTabaoSetup(match)).toBe(false);
});
