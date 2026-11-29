import { laundryStairs } from './balcony';
import { galleryFloor } from './upper-storey';
import type { Point, Stage } from './stages';

export interface Staircase extends Point {
  dx: number;
  dy: number;
  width: number;
  run: number;
  landing: number;
  rise: number;
  steps: number;
}

// Foot of the flight and its uphill axis. Each upper landing contains an
// existing manifest load; the flight and clear space at its foot fit a dolly.
const flights: Partial<Record<number, Staircase>> = {
  2: { x: 3.70, y: -3.25, dx: -1, dy: 0, width: 4.35, run: 4.2, landing: 2.1, rise: 2.4, steps: 15 },
  6: { x: -8.45, y: 4.76, dx: -1, dy: 0, width: 2.5, run: 3.8, landing: 2.1, rise: 2.4, steps: 15 },
  10: { x: -17.12, y: 12.08, dx: -1, dy: 0, width: 3.1, run: 2.63, landing: 2.1, rise: 2.4, steps: 15 },
};

export function staircase(stage: Stage): Staircase | undefined {
  return flights[stage.id];
}

// Follow the pitch line through the tread noses for stable foot and dolly
// contacts. The high sides and rear of the landing have no floor-level entry.
export function stairHeight(point: Point & {z?:number}, stage: Stage, fromZ=point.z??0): number {
  if(stage.id===10) {
    const height=heightOnFlight(point,laundryStairs);
    if(height!==undefined) return height;
  }
  const flight=staircase(stage);
  return flight ? heightOnFlight(point,flight)??0 : galleryFloor(point,stage,fromZ);
}

function heightOnFlight(point:Point,flight:Staircase) {
  const x = point.x - flight.x, y = point.y - flight.y;
  const along = x * flight.dx + y * flight.dy;
  const across = y * flight.dx - x * flight.dy;
  if (along < 0 || along > flight.run + flight.landing || Math.abs(across) > flight.width / 2) return undefined;
  return Math.min(1, along / flight.run) * flight.rise;
}

/** The largest legal ground-to-ground step in a single movement sample. */
export function crossesStairEdge(from: Point & {z?:number}, to: Point, stage: Stage) {
  return Math.abs(stairHeight(to,stage,from.z??0) - stairHeight(from,stage)) > .16;
}
