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
