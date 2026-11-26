import { space } from '../../../packages/ui/src/scale';
import { TILE, DEPTH } from './model';
import type { Assets, Frame } from './assets';
/** TR-050/TR-051: the moving body always uses its own frame, never the plating counter's. */
export function trolleyFrame(assets: Pick<Assets, 'frames'>) { return assets.frames.get('station-trolley'); }
/** Tile centre in world tiles; plain numbers so the per-frame draw allocates nothing (PERF-001). */
export function trolleyX(tile: number, width: number) { return tile % width + 0.5; }
export function trolleyY(tile: number, width: number) { return Math.floor(tile / width) + 0.5; }

/** Packed geometry stays in full-detail world coordinates at either texture resolution. */
export function trolleyPlaqueOffset(frame: Frame, plaqueTop: number) {
  const root = frame.anchors.root ?? frame.anchor;
  const bodyBottom = TILE * DEPTH / 2 + frame.trim[1] + frame.rect[3] - root[1];
  return Math.max(0, bodyBottom + space[8] - plaqueTop);
}
