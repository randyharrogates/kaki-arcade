import type { Assets } from './assets';
/** TR-050/TR-051: the moving body always uses its own frame at the current tile. */
export function trolleySprite(assets: Pick<Assets, 'frames'>, tile: number, width: number) {
  return { packed: assets.frames.get('station-trolley'), x: tile % width + 0.5, y: Math.floor(tile / width) + 0.5 };
}
