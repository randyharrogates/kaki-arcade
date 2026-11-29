import type { Arena, Mover } from './types';
import type { Stage } from './stages';
import { exposedToForce, forcePhase, venueForce, venueForceMuted } from './venue-forces';

export function moverHazardMessage(stage: Pick<Stage, 'id'>, mover: Mover, tick: number, arena: Arena): string | undefined {
  if (!mover.connected || mover.fall || venueForceMuted(arena,tick)) return;
  const site = venueForce(stage);
  if (!exposedToForce(site, mover)) return;
  const {state} = forcePhase(site, tick);
  if (state === 'warning') return site.name + ' approaching · Leave the marked lane';
  if (state === 'active') return site.name + ' · Move out of the lane';
  return undefined;
}
