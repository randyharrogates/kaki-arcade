import { kitchenFit } from '../../games/tabao-rush/host/content-bounds';
import { plaqueNameLayout } from '../../games/tabao-rush/host/text';
import { PLAQUE_Y } from '../../games/tabao-rush/host/plaque-layout';
import { floorRoute } from './walk';
import { Admission } from '../../apps/signal/src/core/admission';
import { TILE, type View } from '../../games/tabao-rush/host/model';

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

/** TR-021: source raster geometry for the fixture's production plaque text. */
export function fixturePlaqueReference(level: View['level'], tile: number, word: string, versus = false) {
  const fit = kitchenFit(level.width, level.height, versus).scale;
  const layout = plaqueNameLayout(level, tile, word, fit);
  const plaque = { top: PLAQUE_Y + layout.top, height: layout.height };
  return { fit, plaque, width: TILE, height: plaque.height, textTop: PLAQUE_Y - plaque.top };
}

/** TR-021: enumerate native canvas pixel centres once, before CSS scaling.
 * Prepared texels may collapse under kitchenFit; screenshot upscaling creates
 * no additional native samples. */
export function nativeFramePixels(points: readonly { x: number; y: number }[], x: number, y: number, scale: number, top: number) {
  if (!points.length) return [];
  const texels = new Set(points.map(p => `${String(Math.floor(p.x))},${String(Math.floor(p.y))}`));
  const left = Math.floor(x + Math.min(...points.map(p => p.x - 0.5)) * scale);
  const right = Math.ceil(x + Math.max(...points.map(p => p.x + 0.5)) * scale);
  const upper = Math.floor(y + (Math.min(...points.map(p => p.y - 0.5)) - top) * scale);
  const lower = Math.ceil(y + (Math.max(...points.map(p => p.y + 0.5)) - top) * scale);
  const native: { x: number; y: number }[] = [];
  for (let py = upper; py < lower; py++) for (let px = left; px < right; px++) {
    const tx = Math.floor((px + 0.5 - x) / scale), ty = Math.floor((py + 0.5 - y) / scale + top);
    if (texels.has(`${String(tx)},${String(ty)}`)) native.push({ x: px + 0.5, y: py + 0.5 });
  }
  return native;
}
