import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { canonicalCandidate, candidateShape, currentClaimValues, evaluate, extractText, parseVerdicts, questionFor, quoteFound } from './intake';
import type { Candidate, Fault } from './intake';
import { fixtureFetch, hash, intake, appendQuestions, nextId } from './intake-io';
import { runIntake } from './intake-cli';
import { embeddingText } from './embeddings';
import type { Embedder } from './embeddings';
import type { SourceQuestion } from '../../src/schema';
import * as builder from '../../src/build';
import { loadGraph } from './load';
import { buildFromDisk, packagePaths, readInput } from '../io';

const root = resolve(import.meta.dirname, '../..');
const fixtureRoot = join(root, 'fixtures/intake');
const candidates = JSON.parse(readFileSync(join(fixtureRoot, 'candidates.json'), 'utf8')) as Candidate[];
const recordings = join(root, 'fixtures/http');
const verdicts = readFileSync(join(fixtureRoot, 'verdicts/r26-fixture.jsonl'), 'utf8');
const dirs: string[] = [];
function copy(): string {
  const dir = mkdtempSync(join(tmpdir(), 'r26-')); dirs.push(dir);
  for (const path of ['src/questions', 'facts', 'pictures', 'blocklist.txt']) if (existsSync(join(root, path))) cpSync(join(root, path), join(dir, path), { recursive: true });
  // Preserve the original empty-registry intake scenario as real base facts grow.
  // Capital relations belong to these synthetic fixtures, not the round 2 registry.
  const synthetic = JSON.parse(readFileSync(join(root, 'fixtures/build-facts/relations.json'), 'utf8')) as Record<string, unknown>;
  const real = JSON.parse(readFileSync(join(dir, 'facts/relations.json'), 'utf8')) as Record<string, unknown>;
  writeFileSync(join(dir, 'facts/relations.json'), JSON.stringify({ ...synthetic, ...real }));
  writeFileSync(join(dir, 'facts/entities.jsonl'), '');
  writeFileSync(join(dir, 'facts/facts.jsonl'), '');
  writeFileSync(join(dir, 'facts/base-links.json'), '{}\n');
  mkdirSync(join(dir, 'facts/verdicts')); writeFileSync(join(dir, 'facts/verdicts/r26-fixture.jsonl'), verdicts); return dir;
}
function deps(dir: string) {
  let time = 0;
  // Orthogonal vectors isolate graph/source/verdict gates. Near-verbatim and answer-leak
  // deliberately use bank vectors at cosine 1 and 0.75 respectively.
  const graph = loadGraph(dir); const texts = new Map<string, number>();
  for (const q of graph.questions) texts.set(embeddingText(q.prompt, q.answer), texts.size);
  for (const c of candidates) if (!texts.has(embeddingText(c.question.prompt, c.question.answer))) texts.set(embeddingText(c.question.prompt, c.question.answer), texts.size);
  const leak = candidates.find((c) => c.candidateId === 'answer-leak');
  if (!leak) throw new Error('missing answer-leak fixture');
  const gold = graph.questions.find((q) => q.answer === 'Au' && q.prompt.includes('gold'));
  const near = graph.questions.find((q) => q.prompt === candidates.find((c) => c.candidateId === 'near-verbatim')?.question.prompt);
  expect(gold).toBeDefined(); expect(near).toBeDefined();
  const embedder: Embedder = { model: 'fixture-orthogonal', embed: (values) => Promise.resolve(values.map((text) => {
    const v = new Float32Array(texts.size + 1); const index = texts.get(text) ?? texts.size; v[index] = 1;
    if (text === embeddingText(leak.question.prompt, leak.question.answer) && gold) { v[index] = Math.sqrt(1 - 0.75 ** 2); v[texts.get(embeddingText(gold.prompt, gold.answer)) ?? 0] = 0.75; }
    return v;
  })) };
  return { embedder, fetch: fixtureFetch(recordings), rate: { dir: join(dir, '.rate'), now: () => time, wait: (ms: number) => { time += ms; return Promise.resolve(); } } };
}
afterEach(() => { vi.restoreAllMocks(); for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });
it('matches the recorded Wikipedia text exactly, preserving pronunciation, case, accents and omissions', () => {
  const text = extractText(readFileSync(join(recordings, 'wikipedia-canberra.lead.recorded.html'), 'utf8'));
  expect(quoteFound(text, 'Canberra (/ˈkænbrə/ ⓘ KAN-brə; Ngunawal: Kanbarra) is the capital city of Australia and the largest population centre in the Australian Capital Territory.')).toBe(true);
  expect(quoteFound(text, 'Canberra is the capital city of Australia')).toBe(false);
  expect(quoteFound(text, 'is the capital city of Australia and the largest population centre in the Australian Capital Territory')).toBe(true);
  expect(quoteFound(text, 'Is the capital city of Australia')).toBe(false);
  expect(quoteFound(text, 'is the capital city … Australian Capital Territory')).toBe(false);
  expect(quoteFound('Café “Orchid”  Hall', 'Café "Orchid" Hall')).toBe(true);
  expect(quoteFound('Café', 'Cafe')).toBe(false);
  expect(extractText('<p>A &amp; B</p><script>fake</script><style>fake</style><noscript>fake</noscript>')).toBe('A & B');
});
it('selects preferred claims, otherwise only normal unended claims, and ignores missing properties', () => {
  const claims: unknown = JSON.parse(readFileSync(join(recordings, 'wikidata-claims-Q408-P36.recorded.json'), 'utf8'));
  expect(currentClaimValues(claims, 'P36')).toEqual(['wd:Q3114']);
  const claim = (rank: string, id: string, ended = false) => ({ rank, mainsnak: { snaktype: 'value', datavalue: { value: { id } } }, ...(ended ? { qualifiers: { P582: [{}] } } : {}) });
  expect(currentClaimValues({ claims: { P36: [claim('normal', 'Q1'), claim('normal', 'Q2', true), claim('deprecated', 'Q3')] } }, 'P36')).toEqual(['wd:Q1']);
  expect(currentClaimValues({}, 'P36')).toBeUndefined();
  expect(currentClaimValues({ claims: { P36: [] } }, 'P36')).toBeUndefined();
});
it('validates every verdict line, unknown ids, duplicate keys and the candidate envelope', () => {
  const parsed = parseVerdicts(verdicts + '{"question":"unknown","check":"blind-solve","model":"verifier","verdict":"pass","reason":"test","at":"2026-11-24T00:00:00Z"}\n{bad}\n', new Set(candidates.map((c) => c.candidateId)));
  expect(parsed.errors).toHaveLength(2); expect(parsed.errors[0]).toContain('unknown candidate');
  expect(candidateShape({ candidateId: '../x', question: {}, authoring: {}, fact: {}, sources: [] }, 'r26-fixture')).toHaveLength(5);
});
it('proves all fixture outcomes, cumulative faults, append-only preservation, manifest/build and idempotence', async () => {
  const dir = copy();
  // Non-empty, deliberately spaced existing JSONL records make preservation non-vacuous.
  writeFileSync(join(dir, 'facts/entities.jsonl'), '{ "id": "kaki:prior-node", "label": "Prior node", "aliases": [], "type": "work" }\n{ "id": "kaki:prior-site", "label": "Prior site", "aliases": [], "type": "place" }\n');
  writeFileSync(join(dir, 'facts/facts.jsonl'), JSON.stringify({ id: 'fact-000041', s: 'kaki:prior-node', p: 'located-in', o: { entity: 'kaki:prior-site' }, sources: [{ url: 'https://www.roots.gov.sg/prior', quote: 'Prior fixture.', tier: 1, fetchedAt: '2026-11-24', sha256: hash('prior') }], checkedAt: '2026-11-24' }) + '\n');
  const registryFiles = ['types.json', 'relations.json', 'sources.json', 'datasets.json', 'base-manifest.json'];
  const registryBefore = registryFiles.map((f) => readFileSync(join(dir, 'facts', f), 'utf8'));
  const dependencies = deps(dir);
  const options = { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: false };
  const oldFiles = new Map(readdirSync(join(dir, 'src/questions')).map((f) => [f, readFileSync(join(dir, 'src/questions', f), 'utf8')]));
  const oldFacts = readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8'); const oldEntities = readFileSync(join(dir, 'facts/entities.jsonl'), 'utf8');
  const output = await intake(candidates, options, dependencies);
  const find = (id: string) => output.candidates.find((c) => c.candidateId === id);
  expect(find('accepted')?.outcome).toBe('accepted'); expect(find('capital-seed')?.outcome).toBe('accepted');
  for (const id of ['repeat', 'inverse-repeat', 'near-verbatim']) expect(find(id)?.outcome, id).toBe('rejected');
  const cases = { conflict: 'conflict', 'answer-leak': 'answer-leak', 'quote-not-found': 'source-quote', 'domain-not-listed': 'source-domain', 'single-tier-two': 'source-tier', 'fetch-failure': 'source-fetch', 'wrong-option': 'wrong-option', 'wikidata-mismatch': 'wikidata-mismatch', 'missing-verdict': 'verdict', 'same-writer': 'verdict', unsure: 'verdict', structure: 'structure' };
  for (const [id, check] of Object.entries(cases)) { expect(find(id)?.outcome, id).toBe('review'); expect(find(id)?.faults.some((f) => f.check === check), id).toBe(true); }
  for (const id of ['repeat', 'inverse-repeat', 'conflict']) expect(find(id)?.faults.some((f) => ['fact-repeat', 'fact-conflict'].includes(f.check))).toBe(false);
  expect(find('answer-leak')?.similarity?.matches.some((m) => m.answerLeak && m.cosine >= 0.70)).toBe(true);
  expect(find('single-tier-two')?.faults.map((f) => f.check)).toContain('source-tier');
  for (const [f, old] of oldFiles) {
    const now = readFileSync(join(dir, 'src/questions', f), 'utf8');
    const oldObjects = (JSON.parse(old) as { questions: unknown[] }).questions;
    const nowObjects = (JSON.parse(now) as { questions: unknown[] }).questions;
    if (nowObjects.length === oldObjects.length) expect(now).toBe(old);
    expect(nowObjects.slice(0, oldObjects.length)).toEqual(oldObjects);
    // The literal prefix through the last existing object is untouched; only the closing array suffix moves.
    expect(now.startsWith(old.trimEnd().replace(/\s*\]\s*\}\s*$/, ''))).toBe(true);
  }
  expect(readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8').startsWith(oldFacts)).toBe(true);
  expect(readFileSync(join(dir, 'facts/entities.jsonl'), 'utf8').startsWith(oldEntities)).toBe(true);
  expect(registryFiles.map((f) => readFileSync(join(dir, 'facts', f), 'utf8'))).toEqual(registryBefore);
  const accepted = find('accepted');
  expect(accepted?.question?.id).toMatch(/^geo-\d+$/);
  expect(accepted?.question).toMatchObject({ factId: 'fact-000042', authoring: { candidateId: 'accepted', batch: 'r26-fixture' } });
  expect(Object.keys(accepted?.question ?? {})[0]).toBe('id');
  const appended = (JSON.parse(readFileSync(join(dir, 'src/questions/geography.json'), 'utf8')) as { questions: SourceQuestion[] }).questions.find((q) => q.authoring?.candidateId === 'accepted');
  expect(appended).toEqual(accepted?.question);
  expect(accepted?.fact).toMatchObject({ checkedAt: '2026-11-24', verdicts: 'r26-fixture' });
  expect(accepted?.fact?.sources).toHaveLength(1);
  expect(accepted?.fact?.sources[0]).toMatchObject({ tier: 1, fetchedAt: '2026-11-24' });
  expect(accepted?.fact?.sources[0]?.sha256).toMatch(/^[a-f0-9]{64}$/);
  const review = JSON.parse(readFileSync(join(dir, 'review/r26-fixture.json'), 'utf8')) as { candidates: { candidateId: string; candidate: Candidate; faults: Fault[] }[] };
  expect(review.candidates.map((r) => r.candidateId).sort()).toEqual(output.candidates.filter((r) => ['review', 'rejected'].includes(r.outcome)).map((r) => r.candidateId).sort());
  const missingReview = review.candidates.find((r) => r.candidateId === 'missing-verdict');
  expect(missingReview?.candidate).toEqual(candidates.find((c) => c.candidateId === 'missing-verdict'));
  expect(missingReview?.faults.some((f) => f.check === 'verdict')).toBe(true);
  const built = buildFromDisk(packagePaths(dir));
  expect(built.problems.filter((p) => p.severity === 'error')).toEqual([]);
  const snapshot = readFileSync(join(dir, 'src/questions/geography.json'), 'utf8');
  const facts = readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8'); const entities = readFileSync(join(dir, 'facts/entities.jsonl'), 'utf8');
  const again = await intake(candidates, options, dependencies);
  expect(again.counts.accepted).toBe(0); expect(again.counts['already-accepted']).toBe(2);
  expect(readFileSync(join(dir, 'src/questions/geography.json'), 'utf8')).toBe(snapshot);
  expect(readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8')).toBe(facts); expect(readFileSync(join(dir, 'facts/entities.jsonl'), 'utf8')).toBe(entities);
});
it('dry run writes only fetched pages and prints the same acceptance decisions', async () => {
  const dir = copy(); const dependencies = deps(dir); const before = readFileSync(join(dir, 'src/questions/geography.json'), 'utf8');
  const snapshot = bankHashes(dir);
  const out = await intake(candidates, { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, dependencies);
  expect(bankHashes(dir)).toEqual(snapshot);
  expect(out.counts.accepted).toBe(2); expect(readFileSync(join(dir, 'src/questions/geography.json'), 'utf8')).toBe(before);
  expect(existsSync(join(dir, 'review'))).toBe(false); expect(readdirSync(join(dir, '.facts-cache'))).toEqual(['pages']);
  expect(readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8')).toBe('');
});
it('reports CLI argument errors without touching the bank', async () => {
  expect((await runIntake([])).code).toBe(2);
  expect((await runIntake(['x', '--batch', '../escape'])).code).toBe(2);
  expect((await runIntake(['x', '--batch', 'safe', '--today', '2026-02-30'])).code).toBe(2);
});
it('retains formatting and continues the category sequence', () => {
  const file = readFileSync(join(root, 'src/questions/geography.json'), 'utf8');
  const question = { ...candidates[0]?.question, id: 'geo-9000' } as SourceQuestion;
  const appended = appendQuestions(file, [question]);
  expect(appended).toContain('"id": "geo-9000"'); expect(JSON.parse(appended)).toHaveProperty('questions');
  expect(nextId([{ ...question, id: 'geo-0039' }], 'geography')).toBe('geo-0040');
});
it('canonicalises aliases and checks inverse true distractors without changing existing entities', () => {
  const dir = copy(); const graph = loadGraph(dir); const c = candidates[0]; if (!c) throw new Error('missing fixture');
  const context = readInput(packagePaths(dir));
  const canonical = { ...graph, registry: { ...graph.registry, entities: c.entities ?? [], facts: [{ ...c.fact, id: 'fact-1', sources: [] }] } };
  const result = evaluate({ ...c, fact: { ...c.fact, s: 'Amber seed exhibit', o: { entity: 'Orchid Hall' } }, entities: [] }, canonical,
    { pages: new Map(), similarity: { verdict: 'ok', matches: [] } }, [], context, '2026-11-24', 'new-1', 'fact-2', hash);
  expect(result.faults.some((f) => f.check === 'exists')).toBe(true);
});
it('allows a reasoned same-fact variant and checks both caps, independent verdicts and all source faults', () => {
  const dir = copy(); const input = readInput(packagePaths(dir)); const original = candidates[0]; if (!original) throw new Error('fixture absent');
  const graph = loadGraph(dir);
  const source = original.sources[0]; if (!source) throw new Error('fixture absent');
  const fact = { ...original.fact, id: 'fact-000001', checkedAt: '2026-11-24', sources: [{ ...source, fetchedAt: '2026-11-24', sha256: hash('text'), tier: 1 as const }] };
  const question = { ...original.question, id: 'existing-0001', source: { kind: 'original' as const, note: 'Synthetic fixture source.' }, factId: fact.id, file: 'geography.json' };
  const withExisting = { ...graph, registry: { ...graph.registry, entities: original.entities ?? [], facts: [fact] }, questions: [question] };
  const c = { ...original, candidateId: 'variant', variantOf: question.id, variantReason: 'Independent wording for editorial review', entities: [] };
  const verdict = parseVerdicts(verdicts.replaceAll('"accepted"', '"variant"'), new Set(['variant'])).verdicts;
  const observed = { pages: new Map([[source.url, { text: source.quote }]]), similarity: { verdict: 'ok' as const, matches: [] } };
  const result = evaluate(c, withExisting, observed, verdict, input, '2026-11-24', 'new-0001', 'fact-000002', hash);
  expect(result.outcome).toBe('accepted');
  const capped = { ...withExisting, questions: [question, { ...question, id: 'existing-0002' }, { ...question, id: 'existing-0003' }] };
  const failures = evaluate({ ...c, variantOf: 'missing' }, capped, { ...observed, pages: new Map([[source.url, { text: 'wrong text' }]]) }, [], input, '2026-11-24', 'new-0001', 'fact-000002', hash);
  expect(failures.faults.map((f) => f.check)).toEqual(expect.arrayContaining(['source-quote', 'exists', 'variant', 'entity-cap', 'answer-cap', 'verdict']));
});
it('rejects a distractor resolved through an alias to the subject of an inverse fact', () => {
  const dir = copy(); const graph = loadGraph(dir); const c = candidates.find((v) => v.candidateId === 'capital-seed');
  if (!c?.entities) throw new Error('missing capital fixture');
  const entities = c.entities.map((e) => e.id === 'kaki:elora' ? { ...e, aliases: ['Seat City'] } : e);
  const inverse = { id: 'fact-1', s: 'kaki:elora', p: 'capital-of', o: { entity: 'kaki:arven' }, sources: [] };
  const bank = { ...graph, registry: { ...graph.registry, entities, facts: [inverse] } };
  const candidate = { ...c, entities: [], fact: { s: 'kaki:arven', p: 'capital', o: { entity: 'kaki:minton' } }, question: { ...c.question, answer: 'Minton', options: ['Minton', 'Seat City', 'Riverton', 'Solton'] } };
  const out = evaluate(candidate, bank, { pages: new Map(), similarity: { verdict: 'ok', matches: [] } }, [], readInput(packagePaths(dir)), '2026-11-24', 'new-0001', 'fact-000002', hash);
  expect(out.faults).toContainEqual({ check: 'wrong-option', reason: 'Seat City is also true', outcome: 'review' });
  expect(out.faults.some((f) => f.check === 'conflict')).toBe(true);
});
it('records malformed envelopes without crashing and keeps applicable gates on invalid questions', async () => {
  const dir = copy(); const c = candidates[0]; if (!c) throw new Error('missing fixture');
  writeFileSync(join(dir, 'facts/verdicts/r26-fixture.jsonl'), '');
  const bad = { ...c, question: { ...c.question, prompt: 'Bad', source: { kind: 'typo' } }, sources: [{ url: c.sources[0]?.url ?? '', quote: 'This quote is absent.' }] };
  const result = await intake([null, bad], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: false }, deps(dir));
  expect(result.counts.accepted).toBe(0);
  expect(result.candidates.find((r) => r.candidateId === 'invalid-1')?.faults).not.toHaveLength(0);
  const faults = result.candidates.find((r) => r.candidateId === c.candidateId)?.faults ?? [];
  expect(faults.map((f) => f.check)).toEqual(expect.arrayContaining(['structure', 'source-quote', 'verdict']));
  expect(faults.some((f) => f.check === 'structure' && f.reason.includes('source'))).toBe(true);
  expect(existsSync(join(dir, 'review/r26-fixture.json'))).toBe(true);
});

function bankHashes(dir: string): Record<string, string> {
  const walk = (folder: string): string[] => readdirSync(join(dir, folder), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${folder}/${e.name}`) : [`${folder}/${e.name}`]);
  return Object.fromEntries([...walk('src/questions'), ...walk('facts')].sort().map((f) => [f, hash(readFileSync(join(dir, f), 'utf8'))]));
}
function keepVerdicts(dir: string, ids: string[]) { writeFileSync(join(dir, 'facts/verdicts/r26-fixture.jsonl'), verdicts.split('\n').filter((line) => line && ids.includes((JSON.parse(line) as { question: string }).question)).join('\n') + '\n'); }
function first(): Candidate { const c = candidates[0]; if (!c) throw new Error('missing fixture'); return c; }
function passes(c: Candidate) { return parseVerdicts(verdicts, new Set(candidates.map((c) => c.candidateId))).verdicts.filter((v) => v.question === c.candidateId); }
function observation(c: Candidate) { return { pages: new Map(c.sources.map((s) => [s.url, { text: s.quote }])), similarity: { verdict: 'ok' as const, matches: [] } }; }
it('decodes HTML5 entities once, drops unclosed active elements and separates blocks and preserves inline text', () => {
  expect(extractText('&amp;lt; &CounterClockwiseContourIntegral; &NotEqualTilde; &#x1f600;')).toBe('&lt; ∳ ≂̸ 😀');
  expect(extractText('safe<script>fake')).toBe('safe');
  expect(extractText('safe<style>fake')).toBe('safe');
  expect(extractText('<span>one</span><em>two</em>')).toBe('onetwo');
});
it('reports different explicit Georgia ids with the same label as entity faults', () => {
  const dir = copy(); const c = first(); const graph = loadGraph(dir);
  const existing = { id: 'wd:Q230', label: 'Georgia', aliases: [], type: 'country' };
  const proposed = { id: 'wd:Q1428', label: 'Georgia', aliases: [], type: 'place' };
  const g = { ...graph, registry: { ...graph.registry, entities: [existing] } };
  expect(() => canonicalCandidate({ ...c, entities: [proposed] }, g)).toThrow('Explicit entity');
  const out = evaluate({ ...c, entities: [proposed] }, g, observation(c), passes(c), readInput(packagePaths(dir)), '2026-11-24', 'new-0001', 'fact-000001', hash);
  expect(out.faults.some((f) => f.check === 'entity')).toBe(true);
  expect(out.faults.some((f) => f.check === 'wikidata-fetch')).toBe(false);
});
it('requires corroboration for two tier-2 organisations but not a tier-1 source; distinguishes verdict reasons and human failures', () => {
  const dir = copy(); const c = first(); const graph = loadGraph(dir); const context = readInput(packagePaths(dir));
  const run = (candidate: Candidate, rows = passes(c).filter((v) => v.check !== 'corroboration')) => evaluate(candidate, graph, observation(candidate), rows, context, '2026-11-24', 'new-0001', 'fact-000001', hash);
  expect(run(c).outcome).toBe('accepted');
  const tierTwo = { ...c, sources: [{ url: 'https://en.wikipedia.org/wiki/Test', quote: 'Test' }, { url: 'https://www.bbc.com/test', quote: 'Test' }] };
  expect(run(tierTwo).faults).toContainEqual({ check: 'verdict', reason: 'corroboration: missing', outcome: 'review' });
  expect(run(tierTwo).faults.some((f) => f.check === 'source-tier')).toBe(false);
  const row = passes(c)[0]; if (!row) throw new Error('missing verdict');
  for (const verdict of ['fail', 'unsure'] as const) expect(run(c, [{ ...row, verdict }, ...passes(c).slice(1)]).faults).toContainEqual({ check: 'verdict', reason: `${row.check}: ${verdict}`, outcome: 'review' });
  expect(run(c, passes(c).map((v) => ({ ...v, model: c.authoring.writer }))).faults.some((f) => f.reason.endsWith('same-model'))).toBe(true);
  expect(run(c, [...passes(c), { ...row, check: 'human-review', verdict: 'fail' }]).outcome).toBe('review');
});
it('evaluates missing Wikidata claims as no fault and reports fetch failure separately', () => {
  const dir = copy(); const c = candidates.find((c) => c.candidateId === 'wikidata-mismatch'); if (!c) throw new Error('missing fixture');
  const graph = loadGraph(dir); const context = readInput(packagePaths(dir));
  const run = (claimsError?: string) => evaluate(c, graph, { ...observation(c), claims: { claims: {} }, ...(claimsError ? { claimsError } : {}) }, passes(c), context, '2026-11-24', 'new-0001', 'fact-000001', hash);
  expect(run().faults.filter((f) => f.check.startsWith('wikidata'))).toEqual([]);
  expect(run('offline').faults).toContainEqual({ check: 'wikidata-fetch', reason: 'offline', outcome: 'review' });
});
it('accepts a music id on the real layout without colliding with picture or manifest ids', async () => {
  const dir = copy(); const c = { ...first(), question: { ...first().question, category: 'music' } };
  keepVerdicts(dir, [c.candidateId]);
  const out = await intake([c], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: false }, deps(dir));
  expect(out.counts.accepted).toBe(1);
  expect(out.candidates[0]?.question?.id).toBe('mus-0001');
  expect(buildFromDisk(packagePaths(dir)).problems.filter((p) => p.severity === 'error')).toEqual([]);
  expect(nextId([], 'music', new Set(['mus-0001']), { music: 'mus' })).toBe('mus-0002');
});
it('recovers after facts were written before an interrupted question write', async () => {
  const dir = copy(); const options = { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: false };
  keepVerdicts(dir, [first().candidateId]);
  const dependencies = deps(dir); const before = readFileSync(join(dir, 'src/questions/geography.json'), 'utf8');
  await expect(intake([first()], options, { ...dependencies, afterFactsWrite: () => { throw new Error('injected interruption'); } })).rejects.toThrow('injected interruption');
  expect(readFileSync(join(dir, 'src/questions/geography.json'), 'utf8')).toBe(before);
  const facts = readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8'); expect(facts).not.toBe('');
  const out = await intake([first()], options, dependencies);
  expect(out.counts.accepted).toBe(1);
  expect(readFileSync(join(dir, 'facts/facts.jsonl'), 'utf8')).toBe(facts);
  expect(buildFromDisk(packagePaths(dir)).problems.filter((p) => p.severity === 'error')).toEqual([]);
});
it('never fetches an unapproved domain and never compares rejected candidates to one another', async () => {
  const dir = copy(); const dependencies = deps(dir); const fetched: string[] = [];
  const out = await intake(candidates, { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, { ...dependencies, fetch: (url, init) => { fetched.push(url); return dependencies.fetch(url, init); } });
  expect(out.candidates.find((c) => c.candidateId === 'domain-not-listed')?.faults.some((f) => f.check === 'source-fetch')).toBe(false);
  expect(fetched.some((url) => url.includes('unapproved.example'))).toBe(false);
  expect(out.candidates.find((c) => c.candidateId === 'domain-not-listed')?.faults.some((f) => f.check === 'source-domain')).toBe(true);
  for (const c of out.candidates) expect(c.similarity?.matches.some((m) => m.id.startsWith('candidate-')) ?? false).toBe(false);
});
it.each(['question', 'fact'])('charges a preflight error by %s to its candidate and preflights the rest again', async (key) => {
  const dir = copy(); keepVerdicts(dir, ['accepted', 'capital-seed']); const actual = builder.buildBank;
  const spy = vi.spyOn(builder, 'buildBank').mockImplementationOnce((input) => {
    const built = actual(input);
    const q = input.files.flatMap((f) => (JSON.parse(f.text) as { questions: SourceQuestion[] }).questions).find((q) => q.authoring?.candidateId === 'accepted');
    if (!q) throw new Error('missing staged candidate');
    return { ...built, problems: [...built.problems, { severity: 'error', rule: 'authoring', file: key === 'fact' ? `facts/facts.jsonl ${q.factId ?? ''}` : 'geography.json', ...(key === 'question' ? { question: q.id } : {}), message: 'candidate preflight fault' }] };
  });
  const out = await intake(candidates.filter((c) => ['accepted', 'capital-seed'].includes(c.candidateId)), { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: false }, deps(dir));
  expect(out.errors).toEqual([]);
  expect(spy).toHaveBeenCalledTimes(2);
  expect(out.candidates.find((c) => c.candidateId === 'accepted')?.outcome).toBe('review');
  expect(out.candidates.find((c) => c.candidateId === 'capital-seed')?.outcome).toBe('accepted');
  expect(buildFromDisk(packagePaths(dir)).problems.filter((p) => p.severity === 'error')).toEqual([]);
});
it('blocks the whole batch for an unknown verdict candidate with a clear reason', async () => {
  const dir = copy(); const c = first();
  writeFileSync(join(dir, 'facts/verdicts/r26-fixture.jsonl'), verdicts + JSON.stringify({ ...passes(c)[0], question: 'unknown-candidate' }) + '\n');
  const out = await intake(candidates, { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, deps(dir));
  expect(out.counts.accepted).toBe(0);
  expect(out.errors.some((e) => e.includes('unknown candidate unknown-candidate'))).toBe(true);
  expect(out.candidates.find((r) => r.candidateId === 'accepted')?.faults.some((f) => f.check === 'verdict-file' && f.reason.includes('unknown candidate'))).toBe(true);
});
it('shares the real limiter during a dry run and forbids verdict overrides without fixture HTTP', async () => {
  const dir = copy(); const dependencies = deps(dir); const c = first(); keepVerdicts(dir, [c.candidateId]);
  await intake([c], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, { embedder: dependencies.embedder, fetch: dependencies.fetch });
  expect(existsSync(join(dir, '.facts-cache/ratelimit'))).toBe(true);
  expect((await runIntake(['x', '--batch', 'safe', '--verdicts', 'x'])).text).toContain('--verdicts requires --http-fixtures');
});
it('defaults today to the Singapore date at a UTC day boundary', async () => {
  const dir = copy(); const c = first(); keepVerdicts(dir, [c.candidateId]);
  const file = join(dir, 'candidate.json'); writeFileSync(file, JSON.stringify([c]));
  vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-11-23T17:00:00Z'));
  try {
    const out = await runIntake([file, '--batch', 'r26-fixture', '--bank', dir, '--dry-run'], deps(dir));
    expect(out.code).toBe(0);
    expect((JSON.parse(out.text) as { candidates: { fact: { checkedAt: string } }[] }).candidates[0]?.fact.checkedAt).toBe('2026-11-24');
  } finally { vi.useRealTimers(); }
});

it('keeps a non-original source visible and faults it instead of replacing it', () => {
  const dir = copy(); const c: Candidate = { ...first(), question: { ...first().question, source: { kind: 'dataset', dataset: 'OTDB', licence: 'CC0' } } };
  expect(questionFor(c, 'new-0001', 'fact-000001').source).toEqual(c.question.source);
  const out = evaluate(c, loadGraph(dir), observation(c), passes(c), readInput(packagePaths(dir)), '2026-11-24', 'new-0001', 'fact-000001', hash);
  expect(out.outcome).toBe('review');
  expect(out.faults).toContainEqual({ check: 'structure', reason: 'source must be original', outcome: 'review' });
});

it('preserves apostrophes and separates cells and paragraphs', () => {
  expect(extractText("<a>Canberra</a>'s")).toBe("Canberra's");
  expect(extractText('a</td><td>b')).toBe('a b');
  expect(extractText('<p>x</p><p>y</p>')).toBe('x y');
});

it('re-evaluates a dependent entity after its introducing candidate fails preflight, with CLI success', async () => {
  const dir = copy(); const original = first();
  const a = { ...original, fact: { ...original.fact, s: 'kaki:x' }, entities: (original.entities ?? []).map((e) => e.id === original.fact.s ? { ...e, id: 'kaki:x' } : e) };
  const b: Candidate = { ...a, candidateId: 'dependent', entities: [{ id: 'kaki:second-hall', label: 'Second hall', aliases: [], type: 'place' }], fact: { ...a.fact, o: { entity: 'kaki:second-hall' } }, question: { ...a.question, prompt: 'Where does catalogue entry ZX-29 reside?', answer: 'Second hall', options: ['Second hall', 'Third hall', 'Fourth hall', 'Fifth hall'] } };
  writeFileSync(join(dir, 'facts/verdicts/r26-fixture.jsonl'), [...passes(a), ...passes(a).map((v) => ({ ...v, question: b.candidateId }))].map((v) => JSON.stringify(v)).join('\n'));
  const actual = builder.buildBank;
  vi.spyOn(builder, 'buildBank').mockImplementationOnce((input) => {
    const built = actual(input);
    const q = input.files.flatMap((f) => (JSON.parse(f.text) as { questions: SourceQuestion[] }).questions).find((q) => q.authoring?.candidateId === a.candidateId);

    expect(input.facts.registry.facts.some((f) => f.s === 'kaki:x' && 'entity' in f.o && f.o.entity === 'kaki:second-hall')).toBe(true);
    if (!q) throw new Error('missing introducing candidate');
    return { ...built, problems: [...built.problems, { severity: 'error', rule: 'authoring', file: 'geography.json', question: q.id, message: 'introducer fault' }] };
  });
  const file = join(dir, 'candidates.json'); writeFileSync(file, JSON.stringify([a, b]));
  const out = await runIntake([file, '--batch', 'r26-fixture', '--today', '2026-11-24', '--bank', dir], deps(dir));
  expect(out.code, out.text).toBe(0);
  const result = JSON.parse(out.text) as { errors: string[]; candidates: { candidateId: string; outcome: string; faults: Fault[] }[] };
  expect(result.errors).toEqual([]);
  expect(result.candidates.find((r) => r.candidateId === a.candidateId)?.faults.some((f) => f.check === 'build' && f.reason.includes('introducer fault'))).toBe(true);
  const dependent = result.candidates.find((r) => r.candidateId === b.candidateId);
  expect(dependent?.outcome).toBe('review');
  expect(dependent?.faults).toContainEqual({ check: 'entity-unknown', reason: 'subject or object entity is undeclared', outcome: 'review' });
});

it('fails closed on Wikidata error and malformed bodies while preserving recorded claims and no-claim responses', () => {
  const dir = copy(); const c = candidates.find((c) => c.candidateId === 'wikidata-mismatch'); if (!c) throw new Error('Missing fixture');
  const graph = loadGraph(dir); const context = readInput(packagePaths(dir));
  const run = (claims: unknown) => evaluate(c, graph, { ...observation(c), claims }, passes(c), context, '2026-11-24', 'new-0001', 'fact-000001', hash);
  for (const body of [{ error: { code: 'bad' }, claims: {} }, null, [], 'bad', {}, { claims: [] }, { claims: null }, { claims: { P36: 'x' } }, { claims: { P36: {} } }, { claims: { P36: [{}] } }, { claims: { P36: [] } }]) {
    expect(run(body).faults.some((f) => f.check === 'wikidata-fetch')).toBe(true);
    expect(run(body).outcome).toBe('review');
  }
  expect(run({ claims: {} }).faults.filter((f) => f.check.startsWith('wikidata'))).toEqual([]);
  expect(run(JSON.parse(readFileSync(join(recordings, 'wikidata-claims-Q408-P36.recorded.json'), 'utf8')) as unknown).faults.some((f) => f.check === 'wikidata-mismatch')).toBe(true);
});

it('uses the shared redirect-safe page fetch and stores the final URL in accepted evidence', async () => {
  const dir = copy(); const c = first(); keepVerdicts(dir, [c.candidateId]); const dependencies = deps(dir);
  const start = c.sources[0]?.url; if (!start) throw new Error('Missing source');
  const target = new URL('/redirected-fixture', start).href; const calls: string[] = [];
  const out = await intake([c], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, { ...dependencies, fetch: (url, init) => {
    calls.push(url); expect(init.redirect).toBe('manual');
    if (url === start) return Promise.resolve({ ok: false, status: 302, headers: { get: () => target }, json: () => Promise.resolve('') });
    if (url !== target) throw new Error(`Unexpected URL ${url}`);
    return dependencies.fetch(start, init);
  } });
  expect(calls).toEqual([start, target]); expect(out.counts.accepted).toBe(1);
  expect(out.candidates[0]?.fact?.sources[0]).toMatchObject({ url: start, finalUrl: target });
});

it('refuses Wikidata claims redirects as wikidata-fetch faults', async () => {
  const dir = copy(); const c = candidates.find((c) => c.candidateId === 'wikidata-mismatch'); if (!c) throw new Error('Missing fixture');
  const dependencies = deps(dir); let claimsCalls = 0; const json = vi.fn();
  const out = await intake([c], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, { ...dependencies, fetch: (url, init) => {
    if (url.includes('wbgetclaims')) { claimsCalls++; expect(init.redirect).toBe('manual'); return Promise.resolve({ ok: true, status: 302, json }); }
    return dependencies.fetch(url, init);
  } });
  expect(claimsCalls).toBe(1); expect(json).not.toHaveBeenCalled();
  expect(out.candidates[0]?.faults.some((f) => f.check === 'wikidata-fetch')).toBe(true);
});

it('rejects a repeated base-linked fact on a copy retaining the real registry and links', async () => {
  const dir = copy();
  for (const name of ['entities.jsonl', 'facts.jsonl', 'base-links.json', 'relations.json']) cpSync(join(root, 'facts', name), join(dir, 'facts', name));
  const graph = loadGraph(dir);
  const fact = graph.registry.facts.find((f) => f.id === 'base-food-0001');
  if (!fact) throw new Error('Missing real kopi-o fact');
  const c: Candidate = { ...first(), fact: { s: fact.s, p: fact.p, o: fact.o }, entities: [] };
  const before = bankHashes(dir);
  const result = await intake([c], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: true }, deps(dir));
  expect(result.candidates[0]?.outcome).toBe('rejected');
  expect(result.candidates[0]?.faults).toContainEqual(expect.objectContaining({ check: 'exists', reason: expect.stringContaining('food-0001') as string }));
  expect(bankHashes(dir)).toEqual(before);
});

it.each(['somevalue', 'novalue'])('reviews %s mainsnaks with their own fault reason', (snaktype) => {
  const dir = copy(); const c = candidates.find((c) => c.candidateId === 'wikidata-mismatch'); if (!c) throw new Error('Missing fixture');
  const out = evaluate(c, loadGraph(dir), { ...observation(c), claims: { claims: { P36: [{ rank: 'normal', mainsnak: { snaktype } }] } } }, passes(c), readInput(packagePaths(dir)), '2026-11-25', 'new-0001', 'fact-000001', hash);
  expect(out.outcome).toBe('review');
  expect(out.faults.filter((f) => f.check === 'wikidata-fetch')).toEqual([{ check: 'wikidata-fetch', reason: 'Wikidata claim has no specific value', outcome: 'review' }]);
});
