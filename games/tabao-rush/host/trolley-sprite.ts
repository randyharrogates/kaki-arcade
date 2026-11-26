import type { Assets } from './assets';
/** TR-050/TR-051: the moving body always uses its own frame, never the plating counter's. */
export function trolleyFrame(assets: Pick<Assets, 'frames'>) { return assets.frames.get('station-trolley'); }
/** Tile centre in world tiles; plain numbers so the per-frame draw allocates nothing (PERF-001). */
export function trolleyX(tile: number, width: number) { return tile % width + 0.5; }
export function trolleyY(tile: number, width: number) { return Math.floor(tile / width) + 0.5; }

/** Empty front shelf on the authored 192 × 192 cart, below the four cups and above its wheels. */
export const TROLLEY_SIGN = { top: 104, height: 42 } as const;
