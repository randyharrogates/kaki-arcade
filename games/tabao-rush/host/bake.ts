/* eslint-disable @typescript-eslint/prefer-for-of -- Shared with the renderer publication hot path. */
import type { AssetManifest } from '../../../tools/assets/manifest';
import type { Level } from '../src/rules/state';
/** TR-051: a bake is usable only for exactly the current station bodies. */
export function matchingBake(level: Level, records: AssetManifest['levelBackgrounds']) {
  const record = records?.[level.id];
  if (!record) return undefined;
  let count = 0;
  for (let i = 0; i < level.tiles.length; i++) {
    const tile = level.tiles[i];
    if (tile?.kind !== 'station' || !tile.stationId) continue;
    count++;
    if (!record.bakedBodies.includes(tile.stationId)) return undefined;
  }
  return count === record.bakedBodies.length ? record : undefined;
}
