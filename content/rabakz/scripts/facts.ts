// Authoring CLI (RZ-028). Never imported by the build.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Entity } from '../src/facts';
import { calibrate } from './facts/calibrate';
import { bankVectors, similar } from './facts/embeddings';
import type { Embedder } from './facts/embeddings';
import { checkFact, coverage, distractors, explain } from './facts/graph';
import type { Graph } from './facts/graph';
import { loadGraph } from './facts/load';
import { resolve } from './facts/resolve';
import type { Fetch, RateLimit } from './facts/resolve';

const USAGE = 'Usage: facts <coverage --category ID [--entity-type TYPE] [--seeds FILE] | resolve NAME... | check-fact S P O | similar PROMPT [--answer TEXT] [--option TEXT]... [--k 5] | explain ID | distractors FACT [--n 6] | calibrate [--out FILE]> [--json]';
class UsageError extends Error {}
const root = pathResolve(import.meta.dirname, '..');
function table(value: unknown): string {
  const rows = Array.isArray(value) ? value as unknown[] : [value];
  if (!rows.length) return '(no results)';
  return rows.map((row) => typeof row === 'object' && row !== null ? Object.entries(row).map(([key, cell]) => `${key}\t${typeof cell === 'object' ? JSON.stringify(cell) : String(cell)}`).join('\n') : String(row)).join('\n\n');
}
export async function runFacts(args: readonly string[], dependencies: { graph?: Graph; embedder?: Embedder; fetch?: Fetch; rateLimit?: RateLimit; cacheDir?: string } = {}): Promise<{ code: 0 | 1 | 2; text: string }> {
  try {
    const [command, ...rest] = args.filter((arg) => arg !== '--'); const options: string[] = []; const positional: string[] = []; const flags = new Map<string, string>(); let json = false;
    const allowed: Record<string, string[]> = { coverage: ['category', 'entity-type', 'seeds'], resolve: [], 'check-fact': [], similar: ['option', 'answer', 'k'], explain: [], distractors: ['n'], calibrate: ['out'] };
    if (!command || !Object.hasOwn(allowed, command)) throw new UsageError('Unknown command');
    for (let i = 0; i < rest.length; i++) {
      const arg = rest[i] ?? '';
      if (arg === '--json') { json = true; continue; }
      if (arg.startsWith('--')) {
        const key = arg.slice(2); const value = rest[++i];
        if (!allowed[command]?.includes(key) || !value || value.startsWith('--') || (flags.has(key) && key !== 'option')) throw new UsageError(`Invalid option: ${arg}`);
        if (key === 'option') options.push(value); else flags.set(key, value);
      } else positional.push(arg);
    }
    const arity = command === 'check-fact' ? 3 : ['resolve', 'similar', 'explain', 'distractors'].includes(command) ? 1 : 0;
    if ((command === 'resolve' ? positional.length < 1 : positional.length !== arity) || (command === 'coverage' && !flags.get('category'))) throw new UsageError('Missing or unexpected arguments');
    const count = (name: string, fallback: number): number => { const value = Number(flags.get(name) ?? fallback); if (!Number.isSafeInteger(value) || value < 1) throw new UsageError(`Invalid --${name}`); return value; };
    if (options.length && !flags.has('answer')) throw new UsageError('--answer is required with --option');
    const k = count('k', 5); const n = count('n', 6);
    const graph = dependencies.graph ?? loadGraph(root);
    const first = positional[0] ?? ''; let result: unknown;
    switch (command) {
      case 'coverage': {
        const seedFile = flags.get('seeds');
        const seeds = seedFile ? JSON.parse(readFileSync(seedFile, 'utf8')) as Entity[] : [];
        result = coverage(graph, flags.get('category') ?? '', flags.get('entity-type'), seeds); break;
      }
      case 'check-fact': result = checkFact(graph, first, positional[1] ?? '', positional[2] ?? ''); break;
      case 'resolve': result = await resolve(positional.length === 1 ? first : positional, graph.registry.entities, dependencies.fetch ?? fetch, dependencies.rateLimit); break;
      case 'explain': result = explain(graph, first); break;
      case 'distractors': result = distractors(graph, first, n); break;
      case 'similar':
      case 'calibrate': {
        const embedder = dependencies.embedder ?? await (await import('./facts/embed-minilm')).createMiniLM();
        const vectors = await bankVectors(graph.questions, embedder, dependencies.cacheDir ?? pathResolve(root, '.facts-cache'));
        if (command === 'similar') {
          const report = await similar(graph.questions, vectors, embedder, first, options, k, flags.get('answer') ?? '');
          if (!json) return { code: 0, text: ['id\tcosine\toverlap\tsignals\tverdict', ...report.matches.map((row) => [row.id, row.cosine.toFixed(3), row.overlap, row.signals.join(', ') || '-', row.verdict].join('\t'))].join('\n') + '\n' };
          result = report;
        } else result = calibrate(graph.questions, vectors);
        if (command === 'calibrate') writeFileSync(flags.get('out') ?? pathResolve(root, '.facts-cache/calibration.json'), JSON.stringify(result, null, 2) + '\n');
        break;
      }
    }
    return { code: 0, text: (json ? JSON.stringify(result, null, 2) : table(result)) + '\n' };
  } catch (error) { return { code: error instanceof UsageError ? 2 : 1, text: `${(error instanceof Error ? error.message : String(error)).replace(/[\r\n]+/g, ' ')}\n${error instanceof UsageError ? USAGE + '\n' : ''}` }; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(pathResolve(process.argv[1])).href) {
  const result = await runFacts(process.argv.slice(2)); process.stdout.write(result.text); process.exitCode = result.code;
}
