import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { AssetManifest } from '../../../tools/assets/manifest';
import { ROUND_LEVEL } from '../src/levels/round';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { projectX, projectY } from './model';

const manifest = JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json', import.meta.url), 'utf8')) as AssetManifest;
it('TR-051 projects every level-one station within 2 px of its baked anchor at 1920 × 1080', () => {
  const background = manifest.levelBackgrounds?.[ROUND_LEVEL.id];
  expect(background).toBeDefined();
  const anchors = JSON.parse(readFileSync(new URL('../../../assets/dist/' + (background?.stationAnchors ?? ''), import.meta.url), 'utf8')) as {
    camera: {width:number;height:number}; stations: {id:string;tile:number;screen:[number,number]}[];
  };
  expect(anchors.camera.width).toBe(1920); expect(anchors.camera.height).toBe(1080);
  const stations = ROUND_LEVEL.tiles.flatMap((tile, index) => tile.kind === 'station' && tile.stationId ? [{id:tile.stationId,tile:index}] : []);
  expect(stations).toHaveLength(anchors.stations.length);
  for (const station of stations) {
    const anchor = anchors.stations.find(a => a.id === station.id);
    expect(anchor?.tile).toBe(station.tile);
    expect(Math.abs(projectX(station.tile % ROUND_LEVEL.width + 0.5, ROUND_LEVEL.width) - (anchor?.screen[0] ?? Infinity))).toBeLessThanOrEqual(2);
    expect(Math.abs(projectY(Math.floor(station.tile / ROUND_LEVEL.width) + 0.5, ROUND_LEVEL.height) - (anchor?.screen[1] ?? Infinity))).toBeLessThanOrEqual(2);
  }
  // TR-055: the tutorial kitchen is baked as its own level background (28003164).
  expect(manifest.levelBackgrounds?.[TUTORIAL_LEVEL.id]?.set).toBe('tabao-rush-level-tutorial');
});
