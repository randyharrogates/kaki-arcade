// Run from the repository root with the package's register.ts hook. Never overwrites by default.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { BaseManifest } from '../src/facts';

export function makeManifest(ids: readonly string[]): BaseManifest {
  const sorted = [...ids].sort();
  if (new Set(sorted).size !== sorted.length) throw new Error('duplicate question ids');
  return { ids: sorted, count: sorted.length, sha256: createHash('sha256').update(sorted.join('\n')).digest('hex') };
}
export function generateManifest(root: string, force = false): BaseManifest {
  const folder = join(root, 'src', 'questions');
  const ids: string[] = [];
  for (const name of readdirSync(folder).filter((n) => n.endsWith('.json')).sort()) {
    const data: unknown = JSON.parse(readFileSync(join(folder, name), 'utf8'));
    if (typeof data !== 'object' || data === null || !('questions' in data) || !Array.isArray(data.questions)) throw new Error(`${name}: missing questions`);
    for (const q of data.questions as unknown[]) {
      if (typeof q !== 'object' || q === null || !('id' in q) || typeof q.id !== 'string') throw new Error(`${name}: invalid id`);
      ids.push(q.id);
    }
  }
  const result = makeManifest(ids);
  writeFileSync(join(root, 'facts', 'base-manifest.json'), `${JSON.stringify(result, null, 2)}\n`, { flag: force ? 'w' : 'wx' });
  return result;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.some((a) => a !== '--force')) throw new Error('Usage: base-manifest.ts [--force]');
  generateManifest(resolve(import.meta.dirname, '..'), args.includes('--force'));
}
