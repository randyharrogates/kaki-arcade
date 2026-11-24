import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { runFacts } from '../facts';
import { loadGraph } from './load';
import { readFacts } from '../facts-io';
const bankGraph = loadGraph(new URL('../..', import.meta.url).pathname);
// Keep the original unmapped-bank CLI scenario independent of real back-fill.
const graph = { ...bankGraph, registry: { ...bankGraph.registry, facts: [], entities: [], baseLinks: {}, relations: { ...readFacts(new URL('../../fixtures/build-facts', import.meta.url).pathname).registry.relations, ...bankGraph.registry.relations } } };
it('renders unmapped-bank coverage and explain in JSON and readable form', async () => {
  const coverage = await runFacts(['coverage', '--category', 'geography', '--json'], { graph });
  expect(coverage.code).toBe(0); expect(JSON.parse(coverage.text)).toMatchObject({ category: 'geography', facts: [] });
  const id = graph.questions[0]?.id ?? '';
  const explanation = await runFacts(['explain', id], { graph });
  expect(explanation.code).toBe(0); expect(explanation.text).toContain('question\t');
  expect((await runFacts(['check-fact', 'Australia', 'capital', 'Canberra', '--json'], { graph })).text).toContain('"new"');
});
it('returns 2 on missing, unexpected or invalid arguments', async () => {
  for (const args of [[], ['bad'], ['coverage'], ['resolve'], ['check-fact', 's', 'p'], ['similar', 'x', '--k', '0'], ['distractors', 'x', '--n', 'NaN'], ['explain', 'a', 'b'], ['coverage', '--category'], ['resolve', 'x', '--bad', 'x']]) expect((await runFacts(args, { graph })).code).toBe(2);
});
it('runs resolve, distractors, similar and calibration through injected offline boundaries', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'r25-cli-'));
  try {
    const fixture: unknown = JSON.parse(readFileSync(new URL('../../fixtures/http/wikidata-search-canberra.recorded.json', import.meta.url), 'utf8'));
    const fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve(fixture) });
    const resolved = await runFacts(['resolve', 'Canberra', '--json'], { graph, fetch, rateLimit: { dir: join(dir, 'rate'), now: () => 0, wait: () => Promise.resolve() } });
    expect(resolved.code).toBe(0); expect(JSON.parse(resolved.text) as unknown).toHaveProperty('entities.0.id', 'wd:Q3114'); expect(JSON.parse(resolved.text)).toMatchObject({ source: 'wikidata', entities: (fixture as { search: { id: string }[] }).search.map((e) => ({ id: `wd:${e.id}` })) });
    const q = graph.questions[0]; if (!q) throw new Error('Empty bank');
    const entity = { id: 'wd:Q3114', label: 'Canberra', aliases: [], type: 'city' };
    const small = { ...graph, questions: [q], registry: { ...graph.registry, entities: [entity], facts: [{ id: 'test', s: entity.id, p: 'capital', o: { entity: entity.id }, sources: [] }] } };
    const distractors = await runFacts(['distractors', 'test', '--json'], { graph: small });
    expect(distractors).toEqual({ code: 0, text: '[]\n' });
    const deps = { graph: small, cacheDir: dir, embedder: { model: 'fake', embed: (texts: string[]) => Promise.resolve(texts.map(() => new Float32Array([1, 0]))) } };
    const similar = await runFacts(['similar', q.prompt, '--option', q.answer, '--answer', q.answer, '--json'], deps);
    expect(similar.code).toBe(0); expect(JSON.parse(similar.text)).toMatchObject({ verdict: 'reject', matches: [expect.objectContaining({ id: q.id, cosine: 1, verdict: 'reject' })] });
    const readable = await runFacts(['similar', q.prompt, '--answer', q.answer], deps);
    expect(readable).toEqual({ code: 0, text: `id\tcosine\toverlap\tsignals\tverdict\n${q.id}\t1.000\t1\tsameQuestion\treject\n` });
    const out = join(dir, 'calibration.json');
    expect((await runFacts(['calibrate', '--out', out, '--json'], deps)).code).toBe(0);
    expect(JSON.parse(readFileSync(out, 'utf8'))).toMatchObject({ total: 0, pairs: [] });
  } finally { rmSync(dir, { recursive: true }); }
});
it('loads inherited question sources and optional verdict JSONL with line errors', () => {
  const dir = mkdtempSync(join(tmpdir(), 'r25-load-'));
  try {
    cpSync(new URL('../../facts', import.meta.url).pathname, join(dir, 'facts'), { recursive: true });
    mkdirSync(join(dir, 'src/questions'), { recursive: true });
    const file = readFileSync(new URL('../../src/questions/arts-and-literature.json', import.meta.url), 'utf8');
    writeFileSync(join(dir, 'src/questions/arts-and-literature.json'), file);
    mkdirSync(join(dir, 'facts/verdicts'));
    const id = graph.questions[0]?.id ?? '';
    writeFileSync(join(dir, 'facts/verdicts/batch.jsonl'), JSON.stringify({ question: id, verdict: 'pass' }) + '\n');
    const loaded = loadGraph(dir);
    expect(loaded.questions[0]?.source.kind).toBe('dataset');
    expect(loaded.verdicts).toEqual([{ question: id, verdict: 'pass' }]);
    writeFileSync(join(dir, 'facts/verdicts/batch.jsonl'), '\n{broken');
    expect(() => loadGraph(dir)).toThrow('batch.jsonl:2: malformed verdict');
  } finally { rmSync(dir, { recursive: true }); }
});

it('separates runtime errors from usage and skips bare separators', async () => {
  for (const args of [['explain', 'missing'], ['distractors', 'missing'], ['check-fact', 's', 'unknown', 'o']]) {
    const result = await runFacts(args, { graph }); expect(result.code).toBe(1); expect(result.text).not.toContain('Usage:'); expect(result.text.trim().split('\n')).toHaveLength(1);
  }
  expect((await runFacts(['--', 'coverage', '--category', 'geography'], { graph })).code).toBe(0);
  const bad = await runFacts(['similar', 'x', '--option', 'Washington, D.C.'], { graph }); expect(bad.code).toBe(2); expect(bad.text).toContain('Usage:');
});
it('preserves commas in repeated options and embeds only the explicit answer', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'r25-options-'));
  const embedded: string[] = [];
  try {
    const deps = { graph: { ...graph, questions: [] }, cacheDir: dir, embedder: { model: 'fake', embed: (texts: string[]) => { embedded.push(...texts); return Promise.resolve(texts.map(() => new Float32Array([1, 0]))); } } };
    const result = await runFacts(['similar', 'Capital?', '--option', 'Washington, D.C.', '--option', 'Ottawa', '--answer', 'Ottawa', '--json'], deps);
    expect(result.code).toBe(0); expect(embedded).toEqual(['capital\nottawa']);
    const failed = await runFacts(['similar', 'x'], { ...deps, embedder: { model: 'broken', embed: () => Promise.reject(new Error('Model unavailable')) } });
    expect(failed).toEqual({ code: 1, text: 'Model unavailable\n' });
    const network = await runFacts(['resolve', 'Unknown'], { graph, rateLimit: { dir: join(dir, 'rate'), now: () => 0, wait: () => Promise.resolve() }, fetch: () => Promise.reject(new Error('Network unavailable')) });
    expect(network).toEqual({ code: 1, text: 'Network unavailable\n' });
    const entity = { id: 'kaki:a', label: 'Shared', aliases: [], type: 'city' };
    const ambiguous = await runFacts(['check-fact', 'Shared', 'capital', 'Canberra'], { graph: { ...graph, registry: { ...graph.registry, entities: [entity, { ...entity, id: 'kaki:b' }] } } });
    expect(ambiguous).toEqual({ code: 1, text: 'Ambiguous entity: Shared: kaki:a, kaki:b\n' });
  } finally { rmSync(dir, { recursive: true }); }
});
