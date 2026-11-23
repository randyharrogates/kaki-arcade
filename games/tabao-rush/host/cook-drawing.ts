/* eslint-disable @typescript-eslint/prefer-for-of -- Publication loops must not allocate iterators (PERF-001). */
import { space } from '../../../packages/ui/src/scale';
import { Rectangle, Sprite, Texture } from 'pixi.js';
import type { Packed } from './assets';
import { projectX, projectY, TILE } from './model';
import type { Level } from '../src/rules/state';

/** TR-035: compare floor contact points, never sprite tops or head positions.
 * A counter occupies the entire tile; its north edge occludes cooks to its north. */
export function counterDepth(row: number, height: number): number {
  return projectY(row, height) * 10;
}
/** Counter wins an exact floor-edge tie, including all four cook parts.
 * Applies equally to perimeter, island and divider crops in either camera. */
export function cookDepth(projectedFeetY: number, part: number): number {
  return projectedFeetY * 10 - 1 + part * 0.1;
}
/** Prepared row keys keep southward cooks and held items in front of plaques. */
export function plaqueDepth(row: number, height: number, shift = 0): number {
  return projectY(row + 1, height) * 10 + shift * 10 + 0.25;
}
export function flightDepth(groundY: number, cropKey?: number): number {
  return Math.max(groundY * 10, cropKey === undefined ? -Infinity : cropKey + 0.5);
}
export function flightScale(heldScale: number, release: number): number {
  return 1 + (heldScale - 1) * release * release;
}
export function restorePlaqueDepths(
  labels: readonly {sprite: Sprite}[], stations: readonly {sprite: Sprite; tile:number}[],
  prepared: WeakMap<Sprite, number>, tiles: readonly number[],
): void {
  for (let i=0;i<labels.length;i++) { const label=labels[i]; if(label)label.sprite.zIndex=prepared.get(label.sprite) ?? 0; }
  for (let i=0;i<stations.length;i++) { const station=stations[i]; if(station)station.sprite.zIndex=tiles[station.tile] ?? 0; }
}
/** TR-034: the item bottom clears the head and the existing 55 px seat badge by a token gap, in every facing.
 * Anchors are untrimmed full-resolution pixels, including in half detail. */
export function heldItemY(rootY: number, headTop: number, itemBottom: number): number {
  return rootY + Math.min(headTop, -space[144]) - space[8] - itemBottom;
}
/** D-453: option A is the sole production presentation. */
export const ITEM_PRESENTATION = { width: space[89], height: space[55], heldHeight: space[89] } as const;

/** Reuse rectangles of the preloaded bake: no new pixels, GPU pages, canvas or
 * raster work. Prepared once before ready. Front-to-back ordering restores the
 * occlusion lost when the whole kitchen was flattened into one background. */
export function counterOccluders(level: Level, bake: Packed): Sprite[] {
  const sprites: Sprite[] = [];
  const divisor = bake.divisor ?? 1;
  const frame = bake.frame;
  for (let tile = 0; tile < level.tiles.length; tile++) {
    const entry = level.tiles[tile];
    if (entry?.kind !== 'counter' && entry?.kind !== 'station') continue;
    const row = Math.floor(tile / level.width);
    const x = projectX(tile % level.width, level.width);
    const y = projectY(row, level.height) - 0.685 * TILE * 0.5;
    const bottom = projectY(row + 1, level.height);
    const left = Math.max(x, frame.trim[0]);
    const top = Math.max(y, frame.trim[1]);
    const right = Math.min(x + TILE, frame.trim[0] + frame.rect[2]);
    const end = Math.min(bottom, frame.trim[1] + frame.rect[3]);
    if (right <= left || end <= top) continue;
    const texture = new Texture({ source: bake.texture.source, frame: new Rectangle(
      (frame.rect[0] + left - frame.trim[0]) / divisor,
      (frame.rect[1] + top - frame.trim[1]) / divisor,
      (right - left) / divisor, (end - top) / divisor,
    ) });
    const sprite = new Sprite(texture);
    sprite.position.set(left, top); sprite.scale.set(divisor);
    sprite.zIndex = counterDepth(row, level.height);
    sprites.push(sprite);
  }
  return sprites;
}

/** Tall cooking vessels extend above the counter crop. Their existing alpha
 * sprite supplies the silhouette there, without copying surrounding floor. */
export function occludingAppliance(kind: string | undefined): boolean {
  return kind === 'pot' || kind === 'rice' || kind === 'wok' || kind === 'grill';
}
