#!/usr/bin/env node
// DATA-002 / PERF-002 / PLAT-006: production byte comparison, no browser or output writes.
import { build } from '../../apps/web/node_modules/vite/dist/node/index.js';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = resolve('apps/web');
const changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'apps/web/src'], { encoding: 'utf8' }).trim().split('\n');
const baseline = new Map(changed.map(file => [resolve(file), execFileSync('git', ['show', `HEAD:${file}`], { encoding: 'utf8' })]));
/** @param {string} directory @returns {{file:string,bytes:Buffer}[]} */
function publicFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? publicFiles(resolve(directory, entry.name)) : [{ file: resolve(directory, entry.name), bytes: readFileSync(resolve(directory, entry.name)) }]);
}
const publicAssets = publicFiles(resolve(root, 'public'));
for (const previous of [true, false]) {
  const result = await build({ root, configFile: resolve(root, 'vite.config.ts'), logLevel: 'error', plugins: previous ? [{ name: 'settings-baseline', enforce: 'pre', load(id) { return baseline.get(id); } }] : [], build: { write: false } });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap(result => 'output' in result ? result.output : []);
  const atlases = new Set();
  for (const item of outputs) if (item.type === 'asset' && /manifest-[^/]+\.json$/.test(item.fileName)) {
    /** @type {unknown} */
    const parsed = JSON.parse(String(item.source));
    const manifest = /** @type {{atlases: {full:{file:string},half:{file:string}}[]}} */ (parsed);
    for (const atlas of manifest.atlases) for (const size of [atlas.full, atlas.half]) atlases.add(resolve(item.fileName, '..', size.file));
  }
  const bytes = outputs.filter(item => !item.fileName.startsWith('.vite/') && !atlases.has(resolve(item.fileName))).map(item => Buffer.from(item.type === 'chunk' ? item.code : item.source));
  /** @param {Buffer[]} values */
  const sum = values => ({ raw: values.reduce((sum, bytes) => sum + bytes.length, 0), gzip: values.reduce((sum, bytes) => sum + gzipSync(bytes).length, 0) });
  console.log(JSON.stringify({ version: previous ? 'HEAD' : 'production C', emitted: sum(bytes), shell: sum([...bytes, ...publicAssets.map(asset => asset.bytes)]) }));
}
