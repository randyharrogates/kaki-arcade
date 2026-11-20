/* eslint-disable @typescript-eslint/prefer-for-of -- Shared with the renderer publication hot path. */
import type { AssetManifest } from '../../../tools/assets/manifest';
import type { Level } from '../src/rules/state';
export type StationAnchors = Record<string, { stations: { id: string; tile: number }[] }>;
/** TR-051: a bake is usable only for exactly the current station bodies. */
export function matchingBake(level: Level, records: AssetManifest['levelBackgrounds'], anchors?: StationAnchors) {
  const record = records?.[level.id];
  const stations = anchors?.[level.id]?.stations;
  if (!record || !Array.isArray(stations)) return undefined;
  let count = 0;
  for (let i = 0; i < level.tiles.length; i++) {
    const tile = level.tiles[i];
    if (tile?.kind !== 'station' || !tile.stationId) continue;
    count++;
    if (!record.bakedBodies.includes(tile.stationId)) return undefined;
    let found = false;
    for (let j = 0; j < stations.length; j++) {
      const anchor = stations[j];
      if (anchor?.id === tile.stationId && anchor.tile === i) { found = true; break; }
    }
    if (!found) return undefined;
  }
  return count === record.bakedBodies.length ? record : undefined;
}
