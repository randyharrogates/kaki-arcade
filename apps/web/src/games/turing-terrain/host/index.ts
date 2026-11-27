import type { TerrainView } from '../src/view-types';
export { TerrainScreen } from './Screen';
export { prepareTerrainArt } from './assets';

/** The shell still sees every clue, verdict, handoff and lock immediately.
 * The music pulse and displayed second are the only continuously changing TV values. */
export function terrainViewKey(value: unknown) {
  const view = value as TerrainView;
  return { ...view, tick: Math.floor(view.tick / 15), ticksRemaining: Math.ceil(view.ticksRemaining / 60) };
}
