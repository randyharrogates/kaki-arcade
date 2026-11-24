import { expect, it } from 'vitest';
import { coverageObstacles } from './wok-coverage';
import { floorRoute } from './walk';
import { compileLevel } from '../../games/tabao-rush/src/levels/loader';
import { LEVELS } from '../../games/tabao-rush/src/levels/catalogue';
import type { View } from '../../games/tabao-rush/host/model';

it('TR-010/TR-050 routes level 4 around the trolley at the batch-5 blocked waypoint', () => {
  const definition = LEVELS[3]; if (!definition) throw Error('Level 4');
  const level = compileLevel(definition);
  const blocked = coverageObstacles({ level, cooks: [], trolley: { index: 3, tile: 64 } }, 'seat-1');
  expect([...blocked].sort((a, b) => a - b)).toEqual([49, 50, 64, 65]);
  const targets = level.tiles.flatMap((tile, at) => tile.kind === 'station' &&
    (tile.ingredient === 'rice' || tile.stationType === 'rice') ? [at] : []);
  expect(targets).toHaveLength(2);
  for (const target of targets) {
    const tile = level.tiles[target]; if (tile?.kind !== 'station') throw Error('Station');
    const directions = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const direction = directions[tile.facing ?? 2]; if (!direction) throw Error('Facing');
    const goal = target + (direction[0] ?? 0) + (direction[1] ?? 0) * level.width;
    const route = floorRoute(level, { x: 5.2, y: 4.5 }, goal, blocked);
    expect(route.every(at => !blocked.has(at))).toBe(true);
    expect(route.at(-1)).toBe(goal);
  }
});

it('TR-022 keeps parked cooks blocked and excludes the actor', () => {
  const level = { width: 10, twists: [] } as unknown as View['level'];
  const cooks = [{ id: 'a', x: 1.5, y: 1.5, vx: 0, vy: 0, facing: 0, targetTile: null }, { id: 'b', x: 2.5, y: 1.5, vx: 0, vy: 0, facing: 0, targetTile: null }] as View['cooks'];
  expect([...coverageObstacles({ level, cooks }, 'a')]).toEqual([12]);
});

it('DATA-005 spends eight burst tokens, then waits only for refill', async () => {
  const { roomCreationPacer } = await import('./wok-coverage');
  const pace = roomCreationPacer();
  for (let i = 0; i < 8; i++) expect(pace(1000)).toBe(0);
  expect(pace(1000)).toBe(60000);
  expect(pace(22000)).toBe(39000);
  expect(pace(61000)).toBe(0);
  expect(pace(61000)).toBe(60000);
  expect(pace(181000)).toBe(0);
  expect(pace(181000)).toBe(0);
  expect(pace(181000)).toBe(60000);
});
