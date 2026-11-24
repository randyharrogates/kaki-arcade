import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { resolveEntities } from './resolve-entities';

export async function runResolveEntities(args: readonly string[]): Promise<{ code: number; text: string }> {
  const rest = args.filter((a) => a !== '--');
  if (rest.some((a) => a !== '--dry-run') || new Set(rest).size !== rest.length) return { code: 2, text: 'Usage: facts:resolve-entities [--dry-run]\n' };
  try {
    const result = await resolveEntities(resolve(import.meta.dirname, '../..'), rest.includes('--dry-run'), fetch);
    return { code: 0, text: JSON.stringify(result, null, 2) + '\n' };
  } catch (e) { return { code: 1, text: `${e instanceof Error ? e.message : String(e)}\n` }; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await runResolveEntities(process.argv.slice(2)); process.stdout.write(result.text); process.exitCode = result.code;
}
