import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { AssetManifest } from '../../../tools/assets/manifest';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { matchingBake, type StationAnchors } from './bake';

it.each(['full', 'half'] as const)('TR-055 TR-041 stale tutorial bake is rejected before preparation at %s detail', detail => {
  const manifest = JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json', import.meta.url), 'utf8')) as AssetManifest;
  const record = manifest.levelBackgrounds?.[TUTORIAL_LEVEL.id];
  expect(record, 'Render and pack level-tutorial-terrazzo before closing T-24').toBeDefined();
  if (!record) throw new Error('Tutorial bake missing');
  const anchors = JSON.parse(readFileSync(new URL(`../../../assets/dist/${record.stationAnchors}`, import.meta.url), 'utf8')) as StationAnchors[string];
  expect(record.bakedBodies).toContain('tutorial-serving');
  expect(matchingBake(TUTORIAL_LEVEL, manifest.levelBackgrounds, { [TUTORIAL_LEVEL.id]: anchors })).toBe(record);
  // The integrator has rebaked the real tutorial. Recreate the obsolete bake explicitly.
  const staleRecord={...record,bakedBodies:record.bakedBodies.filter(id=>id!=='tutorial-grill')};
  expect(matchingBake(TUTORIAL_LEVEL, { [TUTORIAL_LEVEL.id]: staleRecord }, { [TUTORIAL_LEVEL.id]: anchors })).toBeUndefined();
  expect(TUTORIAL_LEVEL.tiles.some(tile=>tile.kind==='station'&&tile.stationType==='grill')).toBe(true);
  expect(record.bakedBodies).toContain('tutorial-grill');
  expect(staleRecord.bakedBodies).not.toContain('tutorial-grill');
  const atlas = manifest.atlases.find(atlas => atlas.set === record.set);
  expect(atlas?.frames[record.set]).toBeDefined();
  expect(atlas?.[detail].bytes).toBeGreaterThan(0);
  if (!atlas) throw new Error('Tutorial atlas missing');
  expect(readFileSync(new URL(`../../../assets/dist/${atlas[detail].file}`, import.meta.url)).byteLength).toBe(atlas[detail].bytes);
});
