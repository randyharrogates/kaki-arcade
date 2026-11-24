import { afterEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import type { AssetManifest } from '../../../tools/assets/manifest';
import { ARENAS, LEVELS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { preload } from './assets';
import { matchingBake } from './bake';
import { createCookPicker } from './cook-picker';
import { HEADS } from '../src/rules/cook-picker';
const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
function stubFetch(manifestFetch: () => Promise<{ ok: boolean; json: () => Promise<AssetManifest> }>) {
  vi.stubGlobal('fetch', async (url: URL) => {
    if (url.pathname.endsWith('.webp')) return {ok: true, arrayBuffer: () => Promise.resolve(new Uint8Array([1, 2, 3]).buffer)};
    if (url.pathname.endsWith('manifest.json')) return manifestFetch();
    if (url.pathname.endsWith('test-anchors.json')) return {ok: true, json: () => Promise.resolve({stations: LEVELS.find(level => level.id === 'hawker-wok-line')?.stations})};
    return { ok: true, json: () => Promise.resolve(JSON.parse(readFileSync(new URL(`../../../assets/dist/${url.pathname.split('/').at(-1) ?? 'missing.json'}`, import.meta.url), 'utf8')) as unknown) };
  });
}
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
  stubFetch(()=>Promise.resolve({ok:true,json:()=>Promise.resolve(manifest)}));
  vi.stubGlobal('Image',class {src='';decode(){decoded.push(this.src);return Promise.resolve();}});
  const assets=await preload(detail);
  const round=manifest.atlases.find(a=>a.set==='tabao-rush-level-kopitiam-first-shift');
  const unused=manifest.atlases.find(a=>a.set==='tabao-rush-level-zi-char-test-kitchen');
  expect(decoded.some(url=>url.endsWith(round?.[detail].file ?? 'missing'))).toBe(true);
  expect(decoded.some(url=>url.endsWith(unused?.[detail].file ?? 'missing'))).toBe(false);
  for (const preview of manifest.atlases.filter(atlas => atlas.set === 'tabao-rush-level-previews')) expect(decoded.some(url => url.endsWith(preview[detail].file))).toBe(false);
  for (const set of ['tabao-rush-stations','tabao-rush-step-icons','tabao-rush-items']) {
    const atlases = manifest.atlases.filter(atlas => atlas.set === set);
    expect(atlases.length, set).toBeGreaterThanOrEqual(1);
    for (const atlas of atlases) expect(decoded.some(url=>url.endsWith(atlas[set==='tabao-rush-stations'?detail:'full'].file)),set).toBe(true);
  }
  expect(assets.frames.get('step-chop')?.divisor).toBe(1);
  expect(assets.frames.get('portion-kopi-cooked')?.divisor).toBe(1);
  expect(assets.frames.has('station-cue-working')).toBe(true);expect(assets.frames.has('step-chop')).toBe(true);
  expect(assets.frames.has('tabao-rush-level-kopitiam-first-shift')).toBe(true);
  expect(assets.frames.has('tabao-rush-level-zi-char-test-kitchen')).toBe(false);
  // A level whose background was not decoded has no baked record, so the screen draws its generated kitchen.
  expect(Object.keys(assets.levelBackgrounds ?? {})).toEqual(['kopitiam-first-shift', 'tutorial']);
  assets.destroy();
});
it.each(['full','half'] as const)('PERF-024 chosen round excludes the default bake at %s detail', async detail => {
  const chosen = 'hawker-wok-line';
  const decoded: string[] = [];
  const selected = structuredClone(manifest);
  // The chosen level has no bake of its own here, so only the generated kitchen may draw it.
  selected.levelBackgrounds = Object.fromEntries(Object.entries(selected.levelBackgrounds ?? {}).filter(([id]) => id !== chosen));
  const round = selected.rounds['kopitiam-first-shift'];
  if (!round) throw new Error('Missing round');
  selected.rounds = Object.fromEntries(Object.entries(selected.rounds).filter(([id]) => id !== 'zi-char-full-house'));
  selected.rounds[chosen] = { ...round, totals: { ...round.totals, [detail]: { ...round.totals[detail], gpuBytes: 123 } } };
  stubFetch( () => Promise.resolve({ ok: true, json: () => Promise.resolve(selected) }));
  vi.stubGlobal('Image', class { src=''; decode(){decoded.push(this.src);return Promise.resolve();} });
  const assets = await preload(detail, chosen);
  expect(assets.frames.has('tabao-rush-level-kopitiam-first-shift')).toBe(false);
  expect(Object.keys(assets.levelBackgrounds ?? {})).toEqual(['tutorial']);
  for (const set of ['tabao-rush-items', 'tabao-rush-step-icons']) {
    expect(selected.atlases.filter(atlas => atlas.set === set).length, set).toBeGreaterThanOrEqual(1);
  }
  const fullDetailExtras = selected.atlases.filter(atlas => ['tabao-rush-items', 'tabao-rush-step-icons'].includes(atlas.set))
    .reduce((sum, atlas) => sum + atlas.full.gpuBytes - atlas.half.gpuBytes, 0);
  expect(fullDetailExtras).toBeGreaterThan(0);
  expect(assets.manifestDecodedBytes).toBe(123 + (detail === 'half' ? fullDetailExtras : 0));  assets.destroy();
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
  record.stationAnchors = 'test-anchors.json';
  stubFetch( () => Promise.resolve({ ok: true, json: () => Promise.resolve(selected) }));
  vi.stubGlobal('Image', class { src=''; decode(){return Promise.resolve();} });
  const assets = await preload('full', 'hawker-wok-line');
  expect(assets.levelBackgrounds?.['hawker-wok-line']).toEqual(record);
  expect(assets.frames.has(record.set)).toBe(true);
  assets.destroy();
});

it('TR-051 refuses the stale dev test-kitchen atlas before decoding', async () => {
  const decoded: string[] = [];
  // Make the test kitchen's bake stale: its baked station list no longer matches the layout.
  const selected = structuredClone(manifest);
  const record = selected.levelBackgrounds?.['zi-char-test-kitchen'];
  if (!record) throw new Error('Missing test-kitchen bake');
  record.bakedBodies = record.bakedBodies.slice(1);
  stubFetch( () => Promise.resolve({ok:true,json:()=>Promise.resolve(selected)}));
  vi.stubGlobal('Image', class {src='';decode(){decoded.push(this.src);return Promise.resolve();}});
  const assets = await preload('full', 'zi-char-test-kitchen');
  const atlas = manifest.atlases.find(a => a.set === 'tabao-rush-level-zi-char-test-kitchen');
  expect(decoded.some(url => url.endsWith(atlas?.full.file ?? 'missing'))).toBe(false);
  expect(Object.keys(assets.levelBackgrounds ?? {})).toEqual(['tutorial']);
  assets.destroy();
});

it('TR-051 skips a background atlas when its named frame is absent', async () => {
  const selected = structuredClone(manifest);
  const record = selected.levelBackgrounds?.['kopitiam-first-shift'];
  const atlas = selected.atlases.find(a => a.set === record?.set);
  if (!record || !atlas) throw new Error('Missing bake');
  atlas.frames = Object.fromEntries(Object.entries(atlas.frames).filter(([id]) => id !== record.set));
  const decoded: string[] = [];
  stubFetch( () => Promise.resolve({ok:true,json:()=>Promise.resolve(selected)}));
  vi.stubGlobal('Image', class {src='';decode(){decoded.push(this.src);return Promise.resolve();}});
  const assets = await preload('full');
  expect(decoded.some(url => url.endsWith(atlas.full.file))).toBe(false);
  expect(Object.keys(assets.levelBackgrounds ?? {})).toEqual(['tutorial']);
  assets.destroy();
});

it('TR-051 rejects a station moved with its id unchanged', async () => {
  const selected = structuredClone(manifest);
  const record = selected.levelBackgrounds?.['kopitiam-first-shift'];
  if (!record) throw new Error('Missing bake');
  const anchors = JSON.parse(readFileSync(new URL(`../../../assets/dist/${record.stationAnchors}`, import.meta.url), 'utf8')) as {stations: {id: string; tile: number}[]};
  const first = anchors.stations[0];
  if (!first) throw new Error('Missing station');
  const definition = LEVELS[0];
  if (!definition) throw new Error('Missing level');
  const original = compileLevel(definition);
  expect(matchingBake(original, selected.levelBackgrounds, {[original.id]: anchors})).toBeDefined();
  const tiles = [...original.tiles];
  const destination = tiles.findIndex(tile => tile.kind === 'floor');
  const body = tiles[first.tile];
  if (!body) throw new Error('Missing station body');
  tiles[first.tile] = {kind:'floor'};
  tiles[destination] = body;
  expect(matchingBake({...original,tiles}, selected.levelBackgrounds, {[original.id]: anchors})).toBeUndefined();
  first.tile++;
  vi.stubGlobal('fetch', (url: URL) => Promise.resolve({ok: true, arrayBuffer: () => Promise.resolve(new Uint8Array([1, 2, 3]).buffer), json: () => Promise.resolve(url.pathname.endsWith('manifest.json') ? selected : anchors)}));
  vi.stubGlobal('Image', class {src='';decode(){return Promise.resolve();}});
  const assets = await preload('full');
  expect(assets.levelBackgrounds).toEqual({});
  assets.destroy();
});


for (const arena of ARENAS) it.each(['full', 'half'] as const)(`TR-052 preloads only ${arena.id}'s bake and anchors at %s detail`, async detail => {
  const selected = structuredClone(manifest);
  const original = selected.levelBackgrounds?.['kopitiam-first-shift'];
  const originalAtlas = selected.atlases.find(atlas => atlas.set === original?.set);
  if (!original || !originalAtlas) throw new Error('Missing fixture bake');
  const originalFrame = originalAtlas.frames[original.set];
  if (!originalFrame) throw new Error('Missing fixture frame');
  for (const definition of ARENAS) {
    const set = `tabao-rush-level-${definition.id}`;
    const record = { ...original, set, stationAnchors: `${definition.id}-anchors.json`,
      bakedBodies: definition.stations.map(station => station.id) };
    selected.levelBackgrounds = { ...selected.levelBackgrounds, [definition.id]: record };
    selected.atlases.push({ ...originalAtlas, set, frames: { [set]: originalFrame },
      full: { ...originalAtlas.full, file: `${set}.webp` },
      half: { ...originalAtlas.half, file: `${set}.half.webp` } });
  }
  const fetched: string[] = [], decoded: string[] = [];
  vi.stubGlobal('fetch', (url: URL) => {
    fetched.push(url.pathname);
    const definition = ARENAS.find(level => url.pathname.endsWith(`${level.id}-anchors.json`));
    return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new Uint8Array([1, 2, 3]).buffer), json: () => Promise.resolve(definition ? { stations: definition.stations } : selected) });
  });
  vi.stubGlobal('Image', class { src=''; decode(){ decoded.push(this.src); return Promise.resolve(); } });
  const assets = await preload(detail, arena.id);
  expect(Object.keys(assets.levelBackgrounds ?? {})).toEqual([arena.id]);
  expect(assets.stationAnchors?.[arena.id]?.stations).toEqual(arena.stations);
  expect(matchingBake(compileLevel(arena), assets.levelBackgrounds, assets.stationAnchors)).toBeDefined();
  for (const definition of ARENAS) {
    const set = `tabao-rush-level-${definition.id}`;
    expect(assets.frames.has(set)).toBe(definition.id === arena.id);
    expect(decoded.some(url => url.endsWith(`${set}${detail === 'half' ? '.half' : ''}.webp`))).toBe(definition.id === arena.id);
    expect(fetched.some(url => url.endsWith(`${definition.id}-anchors.json`))).toBe(definition.id === arena.id);
  }
  expect(assets.frames.has(original.set)).toBe(false);
  assets.destroy();
});

for (const arena of ARENAS) it.each(['full', 'half'] as const)(`PERF-023 PERF-024 ${arena.id} excludes tutorial requests and decoding at %s detail`, async detail => {
  stubFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }));
  const fetchAsset = globalThis.fetch;
  const fetched: string[] = [], decoded: string[] = [];
  vi.stubGlobal('fetch', (url: URL) => { fetched.push(url.pathname); return fetchAsset(url); });
  vi.stubGlobal('Image', class { src=''; decode(){ decoded.push(this.src); return Promise.resolve(); } });
  const assets = await preload(detail, arena.id);
  const tutorial = manifest.levelBackgrounds?.tutorial;
  const atlas = manifest.atlases.find(atlas => atlas.set === tutorial?.set);
  if (!tutorial || !atlas) throw new Error('Missing tutorial bake fixture');
  expect(fetched.some(url => url.endsWith(tutorial.stationAnchors))).toBe(false);
  expect(decoded.some(url => url.endsWith(atlas[detail].file))).toBe(false);
  expect(assets.frames.has(tutorial.set)).toBe(false);
  assets.destroy();
});


it('PERF-023 retains data masks and waits for every byte read and decode before ready', async () => {
  const byteReads: (() => void)[] = [], decodes: (() => void)[] = [];
  const fetched: string[] = [], decoded: string[] = [];
  stubFetch(() => Promise.resolve({ ok: true, json: () => Promise.resolve(manifest) }));
  const fetchAsset = globalThis.fetch;
  vi.stubGlobal('fetch', (url: URL) => {
    if (!url.pathname.includes('-mask.')) return fetchAsset(url);
    fetched.push(url.pathname);
    return Promise.resolve({ok: true, arrayBuffer: () => new Promise<ArrayBuffer>(resolve => {
      byteReads.push(() => { resolve(new Uint8Array([fetched.length]).buffer); });
    })});
  });
  vi.stubGlobal('Image', class {
    src = '';
    decode() {
      if (!this.src.startsWith('data:')) return Promise.resolve();
      decoded.push(this.src);
      return new Promise<void>(resolve => decodes.push(resolve));
    }
  });
  let ready = false;
  const preparation = preload('full').then(assets => { ready = true; return assets; });
  for (let index = 0; index < HEADS.length; index++) {
    await vi.waitFor(() => { expect(byteReads).toHaveLength(index + 1); });
    expect(ready).toBe(false);
    expect(decoded).toHaveLength(index);
    byteReads[index]?.();
    await vi.waitFor(() => { expect(decodes).toHaveLength(index + 1); });
    expect(ready).toBe(false);
    decodes[index]?.();
  }
  const assets = await preparation;
  expect(fetched).toHaveLength(8);
  expect([...assets.portraits.keys()].sort()).toEqual(HEADS.flatMap(head => [head, `${head}-mask`]).sort());
  for (const head of HEADS) {
    const mask = assets.portraits.get(`${head}-mask`);
    expect(mask).toMatch(/^data:image\/webp;base64,/);
    expect(decoded).toContain(mask);
  }
  const masks: string[] = [];
  class Element {
    hidden = false;
    className = '';
    style = { set maskImage(value: string) { masks.push(value); } };
    setAttribute() { /* Picker accessibility metadata. */ }
    append() { /* No layout needed to observe mask assignments. */ }
  }
  vi.stubGlobal('document', { createElement: () => new Element() });
  createCookPicker(new Element() as unknown as HTMLElement, assets.portraits);
  expect(masks).toHaveLength(8);
  for (const mask of masks) expect(mask).toMatch(/^url\("data:image\/webp;base64,/);
  assets.destroy();
});
