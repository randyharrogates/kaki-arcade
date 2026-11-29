import { describe, expect, it, vi } from 'vitest';
import type { AssetManifest } from '../../tools/assets/manifest';
import { publishAtlases } from './atlas-assets';

describe('production atlas publication (PP-030, PP-031)', () => {
  it('emits both details for every game beside the built manifest, once, preserving metadata', () => {
    const source = JSON.stringify({ version: 1, atlases: [
      { set: 'peek-poker-cards', full: { file: 'cards-full.hash.webp' }, half: { file: 'cards-half.hash.webp' } },
      { set: 'tabao-rush', full: { file: 'cook.hash.webp' }, half: { file: 'cards-half.hash.webp' } },
    ] });
    const emitted = new Map<string, Uint8Array>();
    publishAtlases(source, 'assets/manifest-hash.json', file => new TextEncoder().encode(file),
      (file, bytes) => { emitted.set(file, bytes); });
    expect([...emitted.keys()]).toEqual(['assets/cards-full.hash.webp', 'assets/cards-half.hash.webp', 'assets/cook.hash.webp']);
    for (const [file, bytes] of emitted) expect(new TextDecoder().decode(bytes)).toBe(file.slice(7));
  });
  it('fails on a missing source atlas or an unsafe filename', () => {
    const source = (file: string) => JSON.stringify({ atlases: [{ full: { file }, half: { file } }] });
    expect(() => { publishAtlases(source('missing.webp'), 'assets/manifest.json', () => { throw Error('missing'); }, vi.fn()); }).toThrow('missing');
    expect(() => { publishAtlases(source('../outside.webp'), 'assets/manifest.json', () => new Uint8Array(), vi.fn()); }).toThrow('Invalid atlas');
  });
});

it('PLAT-036 publishes both hashed music codecs beside the production manifest', () => {
  const emit = vi.fn<(fileName: string, source: Uint8Array) => void>();
  publishAtlases(JSON.stringify({ atlases: [], music: { A: {
    webm: { file: 'music-a.123.webm' }, m4a: { file: 'music-a.456.m4a' },
  } } }), 'assets/manifest.json', () => new Uint8Array([1]), emit);
  expect(emit.mock.calls.map(call => call[0])).toEqual(['assets/music-a.123.webm', 'assets/music-a.456.m4a']);
  expect(() => { publishAtlases(JSON.stringify({ atlases: [], music: { A: { webm: { file: '../outside.webm' } } } }),
    'assets/manifest.json', () => new Uint8Array(), emit); }).toThrow('Invalid atlas');
});

it('TR-051/PERF-024 publishes every real manifest station anchor beside the atlases', async () => {
  const { readFileSync } = await import('node:fs');
  const root = new URL('../../assets/dist/', import.meta.url);
  const source = readFileSync(new URL('manifest.json', root), 'utf8');
  const manifest = JSON.parse(source) as { levelBackgrounds: Record<string, { stationAnchors: string }> };
  const emitted = new Map<string, Uint8Array>();
  publishAtlases(source, 'assets/manifest.json', file => readFileSync(new URL(file, root)),
    (file, bytes) => { emitted.set(file, bytes); });
  const anchors = [...new Set(Object.values(manifest.levelBackgrounds).map(b => b.stationAnchors))];
  expect(anchors.length).toBeGreaterThan(0);
  expect([...emitted.keys()].filter(file => file.endsWith('.json')).sort()).toEqual(anchors.map(file => `assets/${file}`).sort());
  for (const file of anchors) expect(emitted.get(`assets/${file}`)).toEqual(readFileSync(new URL(file, root)));
});

it('TR-051 only permits safe JSON filenames explicitly named as station anchors', () => {
  const publish = (file: string, anchor: boolean) => { publishAtlases(JSON.stringify({
    atlases: anchor ? [] : [{ full: { file }, half: { file } }],
    levelBackgrounds: anchor ? { kitchen: { stationAnchors: file } } : {},
  }), 'assets/manifest.json', () => new Uint8Array(), vi.fn()); };
  expect(() => { publish('other.json', false); }).toThrow('Invalid atlas');
  expect(() => { publish('../outside.json', true); }).toThrow('Invalid atlas');
});

it('publishes the 3D Wok roster without any retired sprite sheets, 2D maps or portrait masks', async () => {
  const { readFileSync } = await import('node:fs');
  const { liveManifest } = await import('./atlas-assets');
  const source = JSON.parse(readFileSync(new URL('../../assets/dist/manifest.json', import.meta.url), 'utf8')) as AssetManifest;
  const deployed = liveManifest(source);
  for (const id of Object.keys(source.levelBackgrounds ?? {})) {
    expect(deployed.rounds[id]).toMatchObject({ game: 'tabao-rush', atlases: [], files: [], music: source.rounds[id]?.music });
  }
  expect(deployed.levelBackgrounds).toEqual({});
  expect(deployed.atlases.map(atlas => atlas.id)).toEqual(source.atlases.filter(atlas => !atlas.set.startsWith('tabao-rush-')).map(atlas => atlas.id));
  expect(deployed.rounds['peek-poker']).toEqual(source.rounds['peek-poker']);
  expect(deployed.music).toEqual(source.music);
});
