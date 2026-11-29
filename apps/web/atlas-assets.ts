import type { AssetManifest } from '../../tools/assets/manifest';
import { readFileSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

/** Pipeline names already contain content hashes. Keep them relative to Vite's manifest. */
export function publishAtlases(source: string, manifestFile: string, read: (file: string) => Uint8Array,
  emit: (fileName: string, source: Uint8Array) => void) {
  const manifest = JSON.parse(source) as Pick<AssetManifest, 'atlases' | 'music'> & Partial<Pick<AssetManifest, 'rounds' | 'levelBackgrounds'>>;
  const anchors = new Set(Object.values(manifest.levelBackgrounds ?? {}).map(background => background.stationAnchors));
  const files = new Set([...anchors, ...Object.values(manifest.music ?? {}).flatMap(codecs => Object.values(codecs).map(entry => entry.file)), ...manifest.atlases.flatMap(atlas => [atlas.full.file, atlas.half.file]), ...Object.values(manifest.rounds ?? {}).flatMap(round => round.files.filter(file => file.file.endsWith('.webp')).map(file => file.file))]);
  for (const file of files) {
    if (!/^[\w.-]+\.(?:webp|webm|m4a)$/.test(file) && !(anchors.has(file) && /^[\w.-]+\.json$/.test(file))) throw new Error(`Invalid atlas filename: ${file}`);
    emit(posix.join(posix.dirname(manifestFile), file), read(file));
  }
}

/** Keep the full artist manifest on disk. The WebGL kitchen uses authored meshes;
 * its selector and actor portraits are separate, hashed imports in the app. */
export function liveManifest(manifest: AssetManifest): AssetManifest {
  const sets = Object.fromEntries(Object.entries(manifest.sets).filter(([name]) => !name.startsWith('tabao-rush-')));
  const atlases = manifest.atlases.filter(atlas => Object.hasOwn(sets, atlas.set));
  const rounds: AssetManifest['rounds'] = {};
  for (const [name, round] of Object.entries(manifest.rounds)) {
    const kitchen = name === 'tabao-rush' || name.startsWith('tabao-rush-') || Object.hasOwn(manifest.levelBackgrounds ?? {}, name);
    if (!kitchen) {
      rounds[name] = round;
      continue;
    }
    const tracks = round.music ?? [];
    const bytes = tracks.reduce((sum, id) => {
      const codecs = manifest.music?.[id];
      if (!codecs) throw new Error(`Missing Wok Kaki music: ${id}`);
      return sum + Math.max(codecs.m4a.bytes, codecs.webm.bytes);
    }, 0);
    const detail = { bytes, gpuBytes: 0 };
    rounds[name] = { game: 'tabao-rush', music: tracks, sets: [], atlases: [], files: [], totals: { full: detail, half: detail } };
  }
  function total(detail: 'full' | 'half') {
    return atlases.reduce((sum, atlas) => ({
      bytes: sum.bytes + atlas[detail].bytes,
      gpuBytes: sum.gpuBytes + atlas[detail].gpuBytes,
    }), { bytes: 0, gpuBytes: 0 });
  }
  return { ...manifest, atlases, sets, rounds, levelBackgrounds: {}, totals: { full: total('full'), half: total('half') } };
}

/** Give the browser a content-hashed live manifest, keeping the full source
 * atlas available for offline authoring and renderer tests. */
export function atlasAssets(): Plugin {
  const manifestPath = fileURLToPath(new URL('../../assets/dist/manifest.json', import.meta.url));
  let source: string;
  let reference: string;
  return {
    name: 'publish-pipeline-atlases',
    apply: 'build',
    enforce: 'pre',
    buildStart() {
      this.addWatchFile(manifestPath);
      source = JSON.stringify(liveManifest(JSON.parse(readFileSync(manifestPath, 'utf8')) as AssetManifest));
      reference = this.emitFile({ type: 'asset', name: 'manifest.json', source });
    },
    transform(code, id) {
      if (!code.includes('assets/dist/manifest.json')) return undefined;
      const updated = code.replace(/new URL\(\s*(['"])([^'"]+assets\/dist\/manifest\.json)\1\s*,\s*import\.meta\.url\s*\)/g,
        (expression: string, _quote: string, path: string) => resolve(dirname(id),path) === manifestPath
          ? `new URL(import.meta.ROLLUP_FILE_URL_${reference}, import.meta.url)` : expression);
      return updated === code ? undefined : { code: updated, map: null };
    },
    generateBundle() {
      publishAtlases(source, this.getFileName(reference),
        file => readFileSync(resolve(dirname(manifestPath), file)),
        (fileName, bytes) => { this.emitFile({ type: 'asset', fileName, source: bytes }); });
    },
  };
}
