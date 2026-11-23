import { readFileSync } from 'node:fs';
import { createTick } from '../../packages/platform/src/index';
import { TUTORIAL_LEVEL } from '../../games/tabao-rush/src/rules/tutorial';
import { FIRST_KITCHEN } from '../../games/tabao-rush/src/levels/catalogue';
import { compileLevel } from '../../games/tabao-rush/src/levels/loader';
import { clearOfWalls } from '../../games/tabao-rush/src/rules/level';
import { moveCooks } from '../../games/tabao-rush/src/rules/movement';
import type { Cook } from '../../games/tabao-rush/src/rules/state';
import type { Page } from 'playwright';
import { trackClock } from './helpers';
import { describe, expect, it } from 'vitest';
import { stickModel } from '../../packages/controller-kit/src/stick-model';
import { faceStation, floorRoute, floorWaitingTiles, tutorialLeadRoutes, stationWorkDone, walkArrived, walkDeflection, walkPoints } from './walk';

const area = { left: 0, top: 0, width: 178, height: 178 };
const origin = { x: 0, y: 0 };

describe('U-01 TR-001 UAT walking', () => {
  it('waits for the same station ingredient to finish and rejects partial, empty or burnt work', () => {
    const ready = { status: 'done', progress: 180, total: 180, contents: { id: 7, kind: 'chopped' } };
    expect(stationWorkDone(ready, 7, 'chopped')).toBe(true);
    expect(stationWorkDone({ ...ready, contents: { id: 7, kind: 'cooked' } }, 7, 'cooked')).toBe(true);
    for (const station of [undefined, { ...ready, status: 'working', progress: 179 },
      { ...ready, progress: 179 }, { ...ready, total: 0, progress: 0 },
      { ...ready, contents: null }, { ...ready, status: 'burnt' },
      { ...ready, contents: { id: 8, kind: 'chopped' } },
      { ...ready, contents: { id: 7, kind: 'raw' } }]) {
      expect(stationWorkDone(station, 7, 'chopped')).toBe(false);
    }
  });

  it('routes around stations without wrapping rows, and corrects within the starting tile', () => {
    const level = { width: 3, tiles: ['floor', 'station', 'floor', 'floor', 'floor', 'floor'].map(kind => ({ kind })) };
    expect(floorRoute(level, { x: 0.5, y: 0.5 }, 2)).toEqual([3, 4, 5, 2]);
    expect(floorRoute(level, { x: 0.8, y: 0.8 }, 0)).toEqual([0]);
    expect(() => floorRoute({ width: 3, tiles: ['floor', 'station', 'floor'].map(kind => ({ kind })) }, origin, 2)).toThrow('No floor route');
    expect(() => floorRoute(level, origin, 1)).toThrow('must be floor');
  });

  it('TR-001 routes the T-08 east-of-crate position below tile 13 before facing north', () => {
    const level = compileLevel(FIRST_KITCHEN);
    // Rerun 9 started the hold at (3.5, 2.5), which sent it west past x=2.
    const route = floorRoute(level, { x: 3.5, y: 2.5 }, 13 + level.width);
    expect(route.at(-1)).toBe(24);
    expect(route.map(tile => level.tiles[tile]?.kind)).toEqual(route.map(() => 'floor'));
    expect({ x: 24 % level.width + 0.5, y: Math.floor(24 / level.width) + 0.5 }).toEqual({ x: 2.5, y: 2.5 });
  });

  it('TR-055 parks outside every active lead route and routes around all occupied cooks', () => {
    const level = TUTORIAL_LEVEL, start = level.spawns[0]; expect(start).toBeDefined();
    const routes = tutorialLeadRoutes(level, start ?? origin, [9,11,43,30,11,42,41,43,41,11,41,14]);
    const all = new Set(routes.flat());
    expect(level.tiles.flatMap((tile, i) => tile.kind === 'floor' && !all.has(i) ? [i] : [])).toEqual([10]);
    const waiting = floorWaitingTiles(level, routes.slice(0,-1), 2, routes.slice(-1));
    expect(waiting).toEqual([10,22]);
    const positions = level.spawns.slice(0,3).map(point => ({ ...point }));
    for (const [index, goal] of waiting.entries()) {
      const cook = positions[index+1]; expect(cook).toBeDefined();
      const occupied = new Set(positions.filter((_, i) => i !== index+1).map(p => Math.floor(p.y)*level.width+Math.floor(p.x)));
      const route = floorRoute(level, cook ?? origin, goal, occupied);
      expect(route.at(-1)).toBe(goal);
      for (const tile of route) {
        expect(occupied.has(tile)).toBe(false);
        expect(level.tiles[tile]?.kind).toBe('floor');
        expect(clearOfWalls(level, tile%8+0.5, Math.floor(tile/8)+0.5)).toBe(true);
      }
      expect(routes.slice(0,-1).every(route => !route.includes(goal))).toBe(true);
      positions[index+1] = { x: goal%8+0.5, y: Math.floor(goal/8)+0.5, facing: 6 };
    }
    const serving = tutorialLeadRoutes(level, { x: 1.5, y: 4.5 }, [14]);
    expect(serving.flat()).toContain(22);
    const relocated = 30+level.width;
    expect(serving.every(route => !route.includes(relocated))).toBe(true);
    expect(serving.every(route => !route.includes(10))).toBe(true);
    const relocation = floorRoute(level, { x: 6.5, y: 2.5 }, relocated, new Set([10,33]));
    expect(relocation.at(-1)).toBe(38);
    expect(relocation.every(tile => ![10,33].includes(tile))).toBe(true);
    expect(() => floorRoute(level, { x: 2.5, y: 3.5 }, 27, new Set([27]))).toThrow('occupied');
    expect(() => floorWaitingTiles(level, routes, 2)).toThrow('Not enough floor');
  });

  it('allows intermediate drift while keeping the final standing point precise enough', () => {
    expect(walkArrived({ x: 0.3, y: 0 }, origin, false)).toBe(true);
    expect(walkArrived({ x: 0.3, y: 0 }, origin, true)).toBe(false);
    expect(walkArrived({ x: 0.19, y: 0 }, origin, true)).toBe(true);
    expect(walkArrived({ x: 0.36, y: 0 }, origin, false)).toBe(false);
    expect(walkArrived({ x: 0.13, y: 0 }, origin, true, 0.12)).toBe(false);
  });

  it('inverts the actual controller deadzone for small, diagonal and full deflections', () => {
    for (const width of [68, 178]) {
      const box = { ...area, width };
      for (const distance of [0.12, 0.2, 0.5, 2]) {
        const goal = { x: distance / Math.SQRT2, y: -distance / Math.SQRT2 };
        const pointer = walkDeflection(origin, goal, box);
        const vector = stickModel(box, origin, pointer).vector;
        expect(Math.hypot(vector.x, vector.y)).toBeCloseTo(Math.min(1, distance * 1.5));
        expect(vector.x).toBeGreaterThan(0); expect(vector.y).toBeLessThan(0);
      }
    }
    expect(walkDeflection(origin, origin, area)).toEqual(origin);
    expect(walkDeflection(origin, { x: 1, y: 1 }, { width: 0, height: 0 })).toEqual(origin);
  });

  it('converges without overshooting across delayed movement pulses', () => {
    for (const pulseMs of [68, 150, 200]) {
      let position = { x: 2, y: -1 };
      for (let step = 0; step < 160 && !walkArrived(position, origin, true); step++) {
        const pointer = walkDeflection(position, origin, area);
        const vector = stickModel(area, origin, pointer).vector;
        const next = { x: position.x + vector.x * 3 * pulseMs / 1000, y: position.y + vector.y * 3 * pulseMs / 1000 };
        expect(next.x).toBeGreaterThanOrEqual(0); expect(next.y).toBeLessThanOrEqual(0);
        position = next;
      }
      expect(walkArrived(position, origin, true)).toBe(true);
    }
  });
});

// No browser: model a host that consumes the latest analogue value after the
// driver's 68 ms wait, during the public snapshot round trip.
it('TR-001 keeps walking input held until a delayed host observes progress and releases on failure', async () => {
  for (const blocked of [false, true]) {
    let pointer = { x: 89, y: 89 }, position = { x: 6.810770392143863, y: 4.4715866040765615 };
    let held = false, released = false;
    const phone = {
      locator: (selector: string) => selector === '.ka-layout-engine:not(.ka-layout-ghost) .ka-stick'
        ? { boundingBox: () => Promise.resolve({ x: 0, y: 0, width: area.width, height: area.height }) }
        : { count: () => Promise.resolve(0) },
      mouse: {
        move: (x: number, y: number) => { pointer = { x, y }; return Promise.resolve(); },
        down: () => { held = true; return Promise.resolve(); },
        up: () => { held = false; released = true; return Promise.resolve(); },
      },
      waitForTimeout: () => Promise.resolve(),
    } as unknown as Page;
    const read = () => {
      if (held && !blocked) {
        const vector = stickModel(area, { x: 89, y: 89 }, pointer).vector;
        position = { x: position.x + vector.x * 3 * 0.1, y: position.y + vector.y * 3 * 0.1 };
      }
      return Promise.resolve(position);
    };
    const walk = walkPoints(phone, read, [{ x: 7.5, y: 4.5 }]);
    if (blocked) await expect(walk).rejects.toThrow('not reached after 160 attempts');
    else {
      await walk;
      expect(walkArrived(position, { x: 7.5, y: 4.5 }, true)).toBe(true);
    }
    expect(released).toBe(true);
    expect(held).toBe(false);
  }
});

it('TR-001 reaches the reported floor centre using shipped collision, radius and wire axes', () => {
  const level = compileLevel(FIRST_KITCHEN);
  const manifest = JSON.parse(readFileSync(new URL('../../assets/dist/manifest.json', import.meta.url), 'utf8')) as {
    levelBackgrounds: Record<string, { collisionMap: string }>;
  };
  const record = manifest.levelBackgrounds[level.id];
  expect(record).toBeDefined();
  const baked = JSON.parse(readFileSync(new URL(`../../assets/dist/${record?.collisionMap ?? ''}`, import.meta.url), 'utf8')) as { tiles: string[] };
  expect(baked.tiles[4 * level.width + 7]).toBe('floor');
  expect(level.tiles[4 * level.width + 7]?.kind).toBe('floor');
  expect(clearOfWalls(level, 7.5, 4.5)).toBe(true);
  let cooks: readonly Cook[] = [{ id: 'p1', x: 6.810770392143863, y: 4.4715866040765615,
    vx: 0, vy: 0, facing: 0, targetTile: null }];
  for (let tick = 0; tick < 180; tick++) {
    const cook = cooks[0]; expect(cook).toBeDefined();
    const pointer = walkDeflection(cook ?? origin, { x: 7.5, y: 4.5 }, area);
    const vector = stickModel(area, origin, pointer).vector;
    const axes = [vector.x, vector.y].map(value => Math.round(value * 127) / 127);
    cooks = moveCooks(level, cooks, createTick({ frames: new Map([['p1', {
      held: 0, pressed: 0, released: 0, age: 0, seq: tick, axes,
    }]]) }), tick);
  }
  expect(walkArrived(cooks[0] ?? origin, { x: 7.5, y: 4.5 }, true)).toBe(true);
});

// No browser: the paused host consumes the latest stick only on clock.runFor.
it('TR-001 holds facing across host clock reads and reports blocked station details before releasing', async () => {
  for (const blocked of [false, true]) {
    let held = false, reads = 0, consumed = 0;
    let pointer = { x: 89, y: 89 };
    const cook = { x: 1.5, y: 1.5, facing: 0, targetTile: null as number | null };
    const phone = {
      locator: (selector: string) => selector === '.ka-layout-engine:not(.ka-layout-ghost) .ka-stick'
        ? { boundingBox: () => Promise.resolve({ ...area, x: 0, y: 0 }) } : { count: () => Promise.resolve(0) },
      mouse: {
        move: (x: number, y: number) => { pointer = { x, y }; return Promise.resolve(); },
        down: () => { held = true; return Promise.resolve(); },
        up: () => { held = false; return Promise.resolve(); },
      },
    } as unknown as Page;
    const host = { clock: {
      install: () => Promise.resolve(), pauseAt: () => Promise.resolve(), resume: () => Promise.resolve(),
      runFor: () => {
        expect(held).toBe(true); expect(pointer.y).toBeLessThan(89);
        consumed++; cook.facing = 6;
        if (!blocked && consumed === 2) cook.targetTile = 1;
        return Promise.resolve();
      },
    } } as unknown as Page;
    trackClock(host); await host.clock.pauseAt(0);
    const result = faceStation(host, phone, () => { reads++; return Promise.resolve({ ...cook }); },
      { width: 3, tiles: Array.from({ length: 9 }, (_, tile) => ({ kind: tile === 1 ? 'station' : 'floor', ...(tile === 1 ? { facing: 2 } : {}) })) }, 1, { x: 0, y: -1 }, 150);
    if (blocked) await expect(result).rejects.toThrow(/app fault:.*cook tile 4, position \(1.5, 1.5\), facing 6, targetTile null, station tile 1/);
    else await result;
    expect(consumed).toBeGreaterThanOrEqual(2); expect(reads).toBeGreaterThan(consumed);
    expect(held).toBe(false);
  }
});
