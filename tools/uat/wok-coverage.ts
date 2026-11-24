import { floorRoute } from './walk';
import { Admission } from '../../apps/signal/src/core/admission';
import type { View } from '../../games/tabao-rush/host/model';

/** TR-010/TR-050: a live trolley may move or wait for a cook indefinitely.
 * Route outside its whole authored sweep, rather than waiting on its current tile. */
export function coverageObstacles(view: Pick<View, 'level' | 'cooks' | 'trolley'>, actor: string): Set<number> {
  const blocked = new Set(view.cooks.filter(c => c.id !== actor)
    .map(c => Math.floor(c.y) * view.level.width + Math.floor(c.x)));
  for (const twist of view.level.twists ?? []) if (twist.kind === 'moving-trolley') {
    for (const tile of twist.path ?? []) blocked.add(tile);
  }
  if (view.trolley) blocked.add(view.trolley.tile);
  return blocked;
}

/** DATA-005: use the server's pure token bucket, including burst and refill.
 * A zero delay reserves a token; a positive delay leaves it unspent. */
export function roomCreationPacer() {
  let now = 0;
  const admission = new Admission(() => now);
  return (time: number): number => {
    now = time;
    return admission.run('coverage-client', { kind: 'create' }) * 1000;
  };
}

/** TR-022: keep the passing lane inside the throat; a centre waypoint would
 * fight the simulation's lateral yield. Continue beyond the exit, never park in it. */
export function corridorWaypoint(level: View['level'], cook: { x: number; y: number }, throat: number,
  southbound: boolean, exit: number): { x: number; y: number } {
  const w = level.width, column = throat % w, row = Math.floor(throat / w);
  const cleared = southbound ? cook.y >= row + 1.2 : cook.y <= row - 0.2;
  if (Math.floor(cook.x) === column && !cleared) {
    return { x: Math.max(column + 0.21, Math.min(column + 0.79, cook.x)), y: southbound ? row + 1.5 : row - 0.5 };
  }
  const route = floorRoute(level, cook, cleared ? exit : throat);
  const at = route.find(at => Math.hypot(at % w + 0.5 - cook.x, Math.floor(at / w) + 0.5 - cook.y) > 0.2) ?? exit;
  const point = { x: at % w + 0.5, y: Math.floor(at / w) + 0.5 };
  // Keep the simulation's passing lane on approaches and exits too. Recentring
  // every feedback sample countersteers its lateral collision yield.
  if (Math.floor(cook.y) === Math.floor(at / w)) point.y = Math.max(Math.floor(cook.y) + 0.21, Math.min(Math.floor(cook.y) + 0.79, cook.y));
  else if (Math.floor(cook.x) === at % w) point.x = Math.max(Math.floor(cook.x) + 0.21, Math.min(Math.floor(cook.x) + 0.79, cook.x));
  return point;
}
