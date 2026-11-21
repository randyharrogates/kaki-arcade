import { prepareController } from './controller.js';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { DEAD_ZONE, stickRadius } from '../../packages/controller-kit/src/stick-model';

interface Point { readonly x: number; readonly y: number }
interface Level { readonly width: number; readonly tiles: readonly { readonly kind: string }[] }

/** Cardinal floor-only BFS; row edges never wrap. Include the goal even when already in it. */
export function floorRoute(level: Level, start: Point, goal: number): number[] {
  const w = level.width, first = Math.floor(start.y) * w + Math.floor(start.x);
  assert.equal(level.tiles[goal]?.kind, 'floor', `Standing tile ${String(goal)} must be floor`);
  const queue = [first], parents = new Map([[first, first]]);
  for (const at of queue) {
    if (parents.has(goal)) break;
    for (const next of [at - 1, at + 1, at - w, at + w]) {
      if (next < 0 || next >= level.tiles.length || parents.has(next) || level.tiles[next]?.kind !== 'floor') continue;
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
export async function walkPoints(phone: Page, readCook: () => Promise<Point>, points: readonly Point[], finalTolerance = 0.2): Promise<void> {
  await prepareController(phone);
  // Below about 0.08 tile the requested stick falls inside the game's own 0.12 dead zone and the cook stops.
  assert.ok(finalTolerance >= 0.08, `walkPoints finalTolerance ${String(finalTolerance)} is below the game's stick dead zone`);
  const box = await phone.locator('.ka-stick').boundingBox(); assert.ok(box);
  const anchor = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await phone.mouse.move(anchor.x, anchor.y); await phone.mouse.down();
  try {
    for (const [index, goal] of points.entries()) {
      const final = index === points.length - 1;
      let position = await readCook();
      for (let attempt = 0; !walkArrived(position, goal, final, finalTolerance) && attempt < 160; attempt++) {
        const offset = walkDeflection(position, goal, box);
        await phone.mouse.move(anchor.x + offset.x, anchor.y + offset.y);
        await phone.waitForTimeout(68);
        // Keep the analogue input held across host reads. A centre event can replace
        // this direction before a delayed host consumes it; repeated short pulses
        // then make no progress even on open floor. The next snapshot steers it,
        // and finally releases the pointer on success or failure.
        position = await readCook();
      }
      assert.ok(walkArrived(position, goal, final, finalTolerance),
        `Walk waypoint ${String(index)} (${String(goal.x)}, ${String(goal.y)}) not reached after 160 attempts; cook at ${String(position.x)}, ${String(position.y)}`);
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
