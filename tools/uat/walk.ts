import { prepareController } from './controller';
import { until } from './helpers';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { DEAD_ZONE, stickRadius, stickModel } from '../../packages/controller-kit/src/stick-model';

interface Point { readonly x: number; readonly y: number }
interface Level { readonly width: number; readonly tiles: readonly { readonly kind: string; readonly facing?: number }[] }

/** Cardinal floor-only BFS; row edges never wrap. Include the goal even when already in it. */
export function floorRoute(level: Level, start: Point, goal: number, blocked: ReadonlySet<number> = new Set()): number[] {
  const w = level.width, first = Math.floor(start.y) * w + Math.floor(start.x);
  assert.equal(level.tiles[goal]?.kind, 'floor', `Standing tile ${String(goal)} must be floor`);
  assert.ok(!blocked.has(goal), `Standing tile ${String(goal)} is occupied`);
  const queue = [first], parents = new Map([[first, first]]);
  for (const at of queue) {
    if (parents.has(goal)) break;
    for (const next of [at - 1, at + 1, at - w, at + w]) {
      if (next < 0 || next >= level.tiles.length || parents.has(next) || blocked.has(next) || level.tiles[next]?.kind !== 'floor') continue;
      if (Math.abs(next % w - at % w) + Math.abs(Math.floor(next / w) - Math.floor(at / w)) !== 1) continue;
      parents.set(next, at); queue.push(next);
    }
  }
  assert.ok(parents.has(goal), `No floor route from ${String(first)} to ${String(goal)}`);
  const route = [goal];
  for (let at = goal; at !== first;) {
    const parent = parents.get(at); assert.ok(parent !== undefined);
    at = parent; if (at !== first) route.unshift(at);
  }
  return route;
}

/** TR-055: the exact counter waypoints used by the tutorial driver. */
export function tutorialCounterPoints(cook: Point, x: number, south = false, cucumber = false): Point[] {
  const leavingCrate = cook.x > 6 && cook.y > 3;
  return [
    ...(leavingCrate ? [{ x: 5.5, y: cook.y }] : []),
    { x: cucumber || leavingCrate ? 5.5 : cook.x, y: 2.7 },
    { x: cucumber ? 5.5 : x, y: 2.7 },
    ...(cucumber ? [{ x: 5.5, y: 4.5 }] : []),
    { x, y: cucumber || south ? 4.5 : 2.4 },
  ];
}

/** Include every floor tile touched by the lead's actual straight waypoint segments. */
export function tutorialLeadRoutes(level: Level, start: Point, stations: readonly number[]): number[][] {
  let position = start;
  return stations.map(station => {
    const route = new Set<number>();
    for (const goal of tutorialCounterPoints(position, station % level.width + 0.5, station >= 40, station === 30)) {
      const steps = Math.ceil(Math.hypot(goal.x - position.x, goal.y - position.y) * 100);
      for (let step = 0; step <= steps; step++) {
        const fraction = steps === 0 ? 0 : step / steps;
        const tile = Math.floor(position.y + (goal.y - position.y) * fraction) * level.width
          + Math.floor(position.x + (goal.x - position.x) * fraction);
        if (level.tiles[tile]?.kind === 'floor') route.add(tile);
      }
      position = goal;
    }
    return [...route];
  });
}

/** Park outside all routes in this lesson phase; prefer tiles unused by later phases too.
 * The tutorial has only one permanently unused floor tile, so the second spare relocates before serving. */
export function floorWaitingTiles(level: Level, routes: readonly (readonly number[])[], count: number,
  laterRoutes: readonly (readonly number[])[] = []): number[] {
  const used = new Set(routes.flat()), later = new Set(laterRoutes.flat());
  const tiles = level.tiles.flatMap((tile, index) => tile.kind === 'floor' && !used.has(index) ? [index] : [])
    .sort((a, b) => Number(later.has(a)) - Number(later.has(b)) || a - b);
  assert.ok(tiles.length >= count, 'Not enough floor waiting tiles outside the lead routes');
  return tiles.slice(0, count);
}

/** Intermediate centres allow drift; the final point stays safely in the standing tile. */
export function walkArrived(position: Point, goal: Point, final: boolean, finalTolerance = 0.2): boolean {
  return Math.hypot(goal.x - position.x, goal.y - position.y) <= (final ? finalTolerance : 0.35);
}

/** Invert the real stick deadzone mapping. Output speed decreases continuously near the goal. */
export function walkDeflection(position: Point, goal: Point, area: { width: number; height: number }): Point {
  const dx = goal.x - position.x, dy = goal.y - position.y, distance = Math.hypot(dx, dy);
  const radius = stickRadius({ ...area, left: 0, top: 0 });
  const deadZone = Math.min(DEAD_ZONE, radius);
  if (distance === 0 || radius <= deadZone) return { x: 0, y: 0 };
  const magnitude = Math.min(1, distance * 1.5);
  const pixels = deadZone + magnitude * (radius - deadZone);
  return { x: dx / distance * pixels, y: dy / distance * pixels };
}

/** Real held pointer input only; the caller supplies the public snapshot reader and waypoints. */
export async function walkPoints<T extends Point>(phone: Page, readCook: () => Promise<T>, points: readonly Point[], finalTolerance = 0.2,
  traceArrival?: (position: T, axes: Point, waypoint: number) => void): Promise<void> {
  await prepareController(phone);
  // Below about 0.08 tile the requested stick falls inside the game's own 0.12 dead zone and the cook stops.
  assert.ok(finalTolerance >= 0.08, `walkPoints finalTolerance ${String(finalTolerance)} is below the game's stick dead zone`);
  const box = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox(); assert.ok(box);
  const anchor = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await phone.mouse.move(anchor.x, anchor.y); await phone.mouse.down();
  let lastAxes: Point = { x: 0, y: 0 };
  try {
    for (const [index, goal] of points.entries()) {
      const final = index === points.length - 1;
      let position = await readCook();
      for (let attempt = 0; !walkArrived(position, goal, final, finalTolerance) && attempt < 160; attempt++) {
        const offset = walkDeflection(position, goal, box);
        await phone.mouse.move(anchor.x + offset.x, anchor.y + offset.y);
        if (traceArrival) lastAxes = stickModel({ ...box, left: box.x, top: box.y }, anchor, { x: anchor.x + offset.x, y: anchor.y + offset.y }).vector;
        await phone.waitForTimeout(68);
        // Keep the analogue input held across host reads. A centre event can replace
        // this direction before a delayed host consumes it; repeated short pulses
        // then make no progress even on open floor. The next snapshot steers it,
        // and finally releases the pointer on success or failure.
        position = await readCook();
      }
      assert.ok(walkArrived(position, goal, final, finalTolerance),
        `Walk waypoint ${String(index)} (${String(goal.x)}, ${String(goal.y)}) not reached after 160 attempts; cook at ${String(position.x)}, ${String(position.y)}`);
      traceArrival?.(position, lastAxes, index);
    }
  } finally { await phone.mouse.up(); }
}

/** Require the same ingredient and completed work, rather than elapsed wall time. */
export function stationWorkDone(station: {
  readonly status: string; readonly progress: number; readonly total: number;
  readonly contents: { readonly id: number; readonly kind: string } | null;
} | undefined, itemId: number, output: string): boolean {
  return station?.status === 'done' && station.total > 0 && station.progress === station.total
    && station.contents?.id === itemId && station.contents.kind === output;
}

/** TR-001: hold a station-facing direction until the authoritative host consumes it. */
export async function faceStation(host: Page, phone: Page,
  readCook: () => Promise<Point & { readonly facing: number; readonly targetTile: number | null }>,
  level: Level, target: number, direction: Point, timeoutMs = 10000): Promise<void> {
  await prepareController(phone);
  assert.ok(level.tiles[target] && direction.x * direction.x + direction.y * direction.y > 0);
  const box = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick').boundingBox(); assert.ok(box);
  const anchor = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  let cook = await readCook();
  if (cook.targetTile === target) return;
  const facing = level.tiles[target].facing;
  const outward = facing === undefined ? undefined : [
    { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: -1, y: 1 },
    { x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: -1 }, { x: 1, y: -1 },
  ][facing];
  if (outward) direction = { x: -outward.x, y: -outward.y };
  // direction points from the standing side into the station. A distant
  // dominant-axis hold can pass it in the next row and run into a wall.
  assert.equal(Math.abs(direction.x) + Math.abs(direction.y), 1, 'Station facing must be cardinal');
  const goal = target - direction.x - direction.y * level.width;
  assert.equal(Math.abs(goal % level.width - target % level.width)
    + Math.abs(Math.floor(goal / level.width) - Math.floor(target / level.width)), 1, 'Standing tile must adjoin station');
  const route = floorRoute(level, cook, goal);
  await walkPoints(phone, readCook, route.map(tile => ({ x: tile % level.width + 0.5, y: Math.floor(tile / level.width) + 0.5 })));
  cook = await readCook();
  await phone.mouse.move(anchor.x, anchor.y); await phone.mouse.down();
  try {
    const offset = walkDeflection({ x: 0, y: 0 }, direction, box);
    await phone.mouse.move(anchor.x + offset.x, anchor.y + offset.y);
    // until advances a paused TV clock and yields real time for WebRTC. Never
    // centre/release between snapshots: that can overwrite the pending direction.
    await until(host, async () => {
      cook = await readCook();
      return cook.targetTile === target;
    }, { label: `Face station tile ${String(target)}`, stepMs: 50, timeoutMs });
  } catch (error) {
    throw new Error(`app fault: held direction did not target station; cook tile ${String(Math.floor(cook.y) * level.width + Math.floor(cook.x))}, position (${String(cook.x)}, ${String(cook.y)}), facing ${String(cook.facing)}, targetTile ${String(cook.targetTile)}, station tile ${String(target)} (${String(target % level.width)}, ${String(Math.floor(target / level.width))}), direction (${String(direction.x)}, ${String(direction.y)})`, { cause: error });
  } finally { await phone.mouse.up(); }
}
