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

/** Build-only publication does not add imports to the host or controller graphs. */
export function atlasAssets(): Plugin {
  const manifestPath = fileURLToPath(new URL('../../assets/dist/manifest.json', import.meta.url));
  return {
    name: 'publish-pipeline-atlases',
    apply: 'build',
    generateBundle(_options, bundle) {
      const source = readFileSync(manifestPath, 'utf8');
      const manifests = Object.values(bundle).filter(output => output.type === 'asset' &&
        String(output.source) === source);
      if (manifests.length !== 1) throw new Error('Expected one emitted pipeline manifest');
      for (const manifest of manifests) publishAtlases(source, manifest.fileName,
        file => readFileSync(resolve(dirname(manifestPath), file)),
        (fileName, bytes) => { this.emitFile({ type: 'asset', fileName, source: bytes }); });
    },
  };
}
