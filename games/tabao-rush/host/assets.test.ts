import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import type { AssetManifest } from '../../../tools/assets/manifest';
import { LEVELS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { preload } from './assets';
const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
vi.mock('pixi.js',()=>({
  Rectangle:vi.fn(),
  Texture:class {
    source={};
    static from(){return new this();}
    destroy(){/* Test texture owns no GPU resource. */}
  },
}));
afterEach(()=>vi.unstubAllGlobals());
it.each(['full','half'] as const)('TR-051 PERF-024 only decodes reachable level backgrounds at %s detail',async detail=>{
  const decoded:string[]=[];
  vi.stubGlobal('fetch',()=>Promise.resolve({ok:true,json:()=>Promise.resolve(manifest)}));
  vi.stubGlobal('Image',class {src='';decode(){decoded.push(this.src);return Promise.resolve();}});
  const assets=await preload(detail);
  const round=manifest.atlases.find(a=>a.set==='tabao-rush-level-kopitiam-first-shift');
  const unused=manifest.atlases.find(a=>a.set==='tabao-rush-level-zi-char-test-kitchen');
  expect(decoded.some(url=>url.endsWith(round?.[detail].file ?? 'missing'))).toBe(true);
  expect(decoded.some(url=>url.endsWith(unused?.[detail].file ?? 'missing'))).toBe(false);
  expect(assets.frames.has('tabao-rush-level-kopitiam-first-shift')).toBe(true);
  expect(assets.frames.has('tabao-rush-level-zi-char-test-kitchen')).toBe(false);
  // A level whose background was not decoded has no baked record, so the screen draws its generated kitchen.
  expect(Object.keys(assets.levelBackgrounds ?? {})).toEqual(['kopitiam-first-shift']);
  assets.destroy();
});
it.each(['full','half'] as const)('PERF-024 chosen round excludes the default bake at %s detail', async detail => {
  const chosen = 'hawker-wok-line';
  const decoded: string[] = [];
  const selected = structuredClone(manifest);
  const round = selected.rounds['kopitiam-first-shift'];
  if (!round) throw new Error('Missing round');
  selected.rounds[chosen] = { ...round, totals: { ...round.totals, [detail]: { ...round.totals[detail], gpuBytes: 123 } } };
  vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, json: () => Promise.resolve(selected) }));
  vi.stubGlobal('Image', class { src=''; decode(){decoded.push(this.src);return Promise.resolve();} });
  const assets = await preload(detail, chosen);
  expect(assets.frames.has('tabao-rush-level-kopitiam-first-shift')).toBe(false);
  expect(assets.levelBackgrounds).toEqual({});
  expect(assets.manifestDecodedBytes).toBe(123);
  assets.destroy();
  const fallback = await preload(detail, 'zi-char-full-house');
  expect(fallback.manifestDecodedBytes).toBeUndefined();
  fallback.destroy();
});
it('PERF-024 decodes a chosen bake when the manifest supplies one', async () => {
  const selected = structuredClone(manifest);
  const record = selected.levelBackgrounds?.['kopitiam-first-shift'];
  if (!record) throw new Error('Missing bake');
  const chosen = LEVELS.find(level => level.id === 'hawker-wok-line');
  if (!chosen) throw new Error('Missing level');
  record.bakedBodies = compileLevel(chosen).tiles.flatMap(tile => tile.kind === 'station' && tile.stationId ? [tile.stationId] : []);
  selected.levelBackgrounds = { 'hawker-wok-line': record };
  vi.stubGlobal('fetch', () => Promise.resolve({ ok: true, json: () => Promise.resolve(selected) }));
  vi.stubGlobal('Image', class { src=''; decode(){return Promise.resolve();} });
  const assets = await preload('full', 'hawker-wok-line');
  expect(assets.levelBackgrounds?.['hawker-wok-line']).toEqual(record);
  expect(assets.frames.has(record.set)).toBe(true);
  assets.destroy();
});

it('TR-051 refuses the stale dev test-kitchen atlas before decoding', async () => {
  const decoded: string[] = [];
  vi.stubGlobal('fetch', () => Promise.resolve({ok:true,json:()=>Promise.resolve(manifest)}));
  vi.stubGlobal('Image', class {src='';decode(){decoded.push(this.src);return Promise.resolve();}});
  const assets = await preload('full', 'zi-char-test-kitchen');
  const atlas = manifest.atlases.find(a => a.set === 'tabao-rush-level-zi-char-test-kitchen');
  expect(decoded.some(url => url.endsWith(atlas?.full.file ?? 'missing'))).toBe(false);
  expect(assets.levelBackgrounds).toEqual({});
  assets.destroy();
});

it('TR-051 skips a background atlas when its named frame is absent', async () => {
  const selected = structuredClone(manifest);
  const record = selected.levelBackgrounds?.['kopitiam-first-shift'];
  const atlas = selected.atlases.find(a => a.set === record?.set);
  if (!record || !atlas) throw new Error('Missing bake');
  atlas.frames = Object.fromEntries(Object.entries(atlas.frames).filter(([id]) => id !== record.set));
  const decoded: string[] = [];
  vi.stubGlobal('fetch', () => Promise.resolve({ok:true,json:()=>Promise.resolve(selected)}));
  vi.stubGlobal('Image', class {src='';decode(){decoded.push(this.src);return Promise.resolve();}});
  const assets = await preload('full');
  expect(decoded.some(url => url.endsWith(atlas.full.file))).toBe(false);
  expect(assets.levelBackgrounds).toEqual({});
  assets.destroy();
});
