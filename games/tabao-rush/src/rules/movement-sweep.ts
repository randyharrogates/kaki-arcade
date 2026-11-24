import { COOK_RADIUS, MIN_SEPARATION } from './state';
import type { Level } from './state';

const MIN_SQUARED = MIN_SEPARATION * MIN_SEPARATION;
const grids = new WeakMap<Level, Uint8Array>();
/** One immutable obstacle grid per collision layout, reused by both movement passes. */
export function clearOfWalls(level: Level, x: number, y: number): boolean {
  let grid = grids.get(level);
  if (!grid) { grid = Uint8Array.from(level.tiles, t => Number(t.kind === 'floor')); grids.set(level, grid); }
  const r = COOK_RADIUS - 1e-10;
  for (let ty = Math.floor(y - r); ty <= Math.floor(y + r); ty++) {
    for (let tx = Math.floor(x - r); tx <= Math.floor(x + r); tx++) {
      if (tx < 0 || ty < 0 || tx >= level.width || ty >= level.height || grid[ty * level.width + tx] !== 1) return false;
    }
  }
  return true;
}

/** Closest point on this short axis segment: near-tangent contacts must not tunnel. */
export function sweepPositions(
  level: Level, positionsX: Float64Array, positionsY: Float64Array, i: number, count: number, x: number, y: number, dx: number, dy: number,
): 'wall' | 'cook' | null {
  if (!clearOfWalls(level, x + dx, y + dy) || !clearOfWalls(level, x + dx, y) || !clearOfWalls(level, x, y + dy)) return 'wall';
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return null;
  for (let j = 0; j < count; j += 1) {
    if (j === i) continue;
    const ox = (positionsX[j] ?? 0) - x;
    const oy = (positionsY[j] ?? 0) - y;
    const approach = ox * dx + oy * dy;
    // Separation never decreases along this segment. A rounded contact at
    // t=0 must allow walking away; otherwise every direction can stay blocked.
    if (approach <= 0) continue;
    const t = Math.min(1, approach / lengthSquared);
    const nearX = ox - dx * t;
    const nearY = oy - dy * t;
    if (nearX * nearX + nearY * nearY < MIN_SQUARED - 1e-12) return 'cook';
  }
  return null;
}


/** Test the route and, when a wall clips it, its available wall-slide axes. */
export function forwardSweepPositions(
  level: Level, positionsX: Float64Array, positionsY: Float64Array, i: number, count: number, x: number, y: number, dx: number, dy: number,
): 'wall' | 'cook' | null {
  const full = sweepPositions(level, positionsX, positionsY, i, count, x, y, dx, dy);
  if (full !== 'wall') return full;
  return sweepPositions(level, positionsX, positionsY, i, count, x, y, dx, 0) === 'cook' ||
    sweepPositions(level, positionsX, positionsY, i, count, x, y, 0, dy) === 'cook' ? 'cook' : 'wall';
}
