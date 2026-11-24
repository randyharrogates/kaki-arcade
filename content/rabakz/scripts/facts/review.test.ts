import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { formatStats } from '../../src/stats';
import { buildFromDisk, packagePaths } from '../io';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { markdown, sample, upperBound } from './sampling';
import { bound, recordReview, writeSample } from './review-io';
import { runReview, dateArgument } from './review-cli';
import { loadGraph } from './load';
import { hash, intake, fixtureFetch } from './intake-io';
import type { Candidate } from './intake';
import { embeddingText } from './embeddings';
import { audit, factStats, writeAudit } from './audit';
import { readFacts } from '../facts-io';

const root = resolve(import.meta.dirname, '../..');
const dirs: string[] = [];
function copy() {
  const dir = mkdtempSync(join(tmpdir(), 'r29-')); dirs.push(dir);
  for (const path of ['src/questions', 'facts', 'pictures', 'blocklist.txt']) if (existsSync(join(root, path))) cpSync(join(root, path), join(dir, path), { recursive: true });
  // Preserve the original empty-registry intake scenario as real base facts grow.
  writeFileSync(join(dir, 'facts/entities.jsonl'), '');
  writeFileSync(join(dir, 'facts/facts.jsonl'), '');
  writeFileSync(join(dir, 'facts/base-links.json'), '{}\n');
  return dir;
}
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });
async function accepted() {
  const dir = copy();
  const candidates = JSON.parse(readFileSync(join(root, 'fixtures/intake/candidates.json'), 'utf8')) as Candidate[];
  const c = candidates.find((c) => c.candidateId === 'accepted'); if (!c) throw new Error('Missing fixture');
  const verdicts = readFileSync(join(root, 'fixtures/intake/verdicts/r26-fixture.jsonl'), 'utf8').split('\n').filter((s) => s && (JSON.parse(s) as { question: string }).question === c.candidateId).join('\n') + '\n';
  mkdirSync(join(dir, 'facts/verdicts'), { recursive: true }); writeFileSync(join(dir, 'facts/verdicts/r26-fixture.jsonl'), verdicts);
  const texts = new Map(loadGraph(dir).questions.map((q, i) => [embeddingText(q.prompt, q.answer), i]));
  let time = 0;
  const result = await intake([c], { bank: dir, batch: 'r26-fixture', today: '2026-11-24', dryRun: false }, {
    fetch: fixtureFetch(join(root, 'fixtures/http')), rate: { dir: join(dir, '.rate'), now: () => time, wait: (ms) => { time += ms; return Promise.resolve(); } },
    embedder: { model: 'review-fixture', embed: (values) => Promise.resolve(values.map((s) => { const v = new Float32Array(texts.size + 1); v[texts.get(s) ?? texts.size] = 1; return v; })) },
  });
  expect(result.counts.accepted).toBe(1);
  return dir;
}
it('pins exact one-sided 95% bounds, including a non-zero error count and extremes', () => {
  expect(upperBound(30, 0)).toBeCloseTo(0.0950338528553042, 3);
  expect(upperBound(60, 0)).toBeCloseTo(0.0487029133100975, 3);
  expect(upperBound(100, 0)).toBeCloseTo(0.0295130496070399, 3);
  expect(upperBound(30, 1)).toBeCloseTo(0.148596068659113, 12);
  expect(upperBound(1, 0)).toBeCloseTo(0.95, 12); expect(upperBound(30, 30)).toBe(1);
  expect(() => upperBound(0, 0)).toThrow(); expect(() => upperBound(30, 31)).toThrow();
});
it('samples only accepted batch questions deterministically without replacement', async () => {
  const dir = await accepted(); const graph = loadGraph(dir); const q = graph.questions.find((q) => q.authoring?.batch === 'r26-fixture'); if (!q) throw new Error('Missing accepted question');
  const g = { ...graph, questions: [...graph.questions, ...Array.from({ length: 50 }, (_, i) => ({ ...q, id: `test-${String(i)}` }))] };
  const a = sample(g, 'r26-fixture', 30, 'seed');
  expect(a.rows.map((r) => r.question.id)).toEqual(["test-44","test-29","test-41","test-38","test-32","test-45","test-30","test-43","test-1","test-22","test-19","test-4","test-37","test-49","test-9","test-46","test-14","test-48","test-42","test-33","test-26","test-6","test-12","test-25","test-17","test-20","test-36","test-27","geo-0006","test-8"]);
  expect(a).toEqual(sample(g, 'r26-fixture', 30, 'seed')); expect(a.rows).not.toEqual(sample(g, 'r26-fixture', 30, 'other').rows);
  expect(new Set(a.rows.map((r) => r.question.id)).size).toBe(30); expect(a.rows.every((r) => r.question.authoring?.batch === 'r26-fixture')).toBe(true);
  expect(a.rows.every((r) => r.mark === '' && r.note === '' && r.sources.length && r.verdicts.length)).toBe(true);
  expect(() => sample(g, 'missing', 1, 'x')).toThrow(); expect(() => sample(g, 'r26-fixture', 0, 'x')).toThrow();
});
it('proves intake → sample → mark → append → bound on a test bank only', async () => {
  const dir = await accepted(); const verdictFile = join(dir, 'facts/verdicts/r26-fixture.jsonl'); const before = readFileSync(verdictFile, 'utf8');
  const result = await runReview(['sample', 'r26-fixture', '--n', '30', '--seed', '123', '--bank', dir]); expect(result.code).toBe(0); expect(result.text).toContain('All accepted questions taken.');
  const file = join(dir, 'review/r26-fixture.sample.json'); const sheet = JSON.parse(readFileSync(file, 'utf8')) as ReturnType<typeof sample>;
  expect(sheet.rows).toHaveLength(1); expect(readFileSync(file.replace('.json', '.md'), 'utf8')).toContain('Keyed answer:');
  expect(() => recordReview(dir, file, 'Randy', '2026-11-24T00:00:00Z')).toThrow('Unmarked'); expect(readFileSync(verdictFile, 'utf8')).toBe(before);
  sheet.rows.forEach((r) => { r.mark = 'wrong'; r.note = 'Synthetic fixture error'; }); writeFileSync(file, JSON.stringify(sheet));
  const record = await runReview(['record-review', file, '--reviewer', 'Randy', '--bank', dir]); expect(record.code).toBe(0);
  expect(readFileSync(verdictFile, 'utf8').startsWith(before)).toBe(true);
  expect(bound(dir, 'r26-fixture')).toMatchObject({ sampled: 1, wrong: 1, upper95: 1, outcome: 'whole batch goes back' });
  expect(() => recordReview(dir, file, 'Randy', '2026-11-24T00:00:00Z')).toThrow('already recorded');
  expect(() => writeSample(dir, 'r26-fixture', 1, 'changed')).toThrow('already exists');
});
it('counts correct reviews once, refuses unknown, duplicate and invalid marks atomically', async () => {
  const dir = await accepted(); const sheet = writeSample(dir, 'r26-fixture', 1, 'x'); const file = join(dir, 'review/r26-fixture.sample.json');
  const row = sheet.rows[0]; if (!row) throw new Error('Missing row'); row.mark = 'correct';
  writeFileSync(file, JSON.stringify({ ...sheet, rows: [row, row] })); expect(() => recordReview(dir, file, 'human', '2026-11-24T00:00:00Z')).toThrow('duplicate');
  writeFileSync(file, JSON.stringify(sheet)); recordReview(dir, file, 'human', '2026-11-24T00:00:00Z');
  expect(bound(dir, 'r26-fixture')).toMatchObject({ sampled: 1, wrong: 0, upper95: null, outcome: 'census: all 1 read, none wrong' });
  expect((await runReview(['sample', '../escape', '--n', '1', '--seed', 'x', '--bank', dir])).code).toBe(1);
  expect((await runReview(['sample', 'x', '--n', '1'])).code).toBe(2);
  expect(() => dateArgument('2026-02-30')).toThrow();
});
function snapshot(dir: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const folder of ['src/questions', 'facts']) {
    const walk = (path: string) => { for (const f of readdirSync(join(dir, path), { withFileTypes: true })) { const p = join(path, f.name); if (f.isDirectory()) walk(p); else result[p] = hash(readFileSync(join(dir, p), 'utf8')); } }; walk(folder);
  }
  return result;
}
it('reports overdue, both conflict questions and base warnings without editing any bank data', async () => {
  const dir = await accepted(); const graph = loadGraph(dir); const f = graph.registry.facts[0]; if (!f) throw new Error('Missing fact');
  const q = graph.questions.find((q) => q.factId === f.id); if (!q) throw new Error('Missing question');
  const facts = [{ ...f, recheckBy: '2026-11-23' }, { ...f, id: 'fact-999999', o: { value: 'different', kind: 'text' as const } }];
  const relation = graph.registry.relations[f.p]; if (!relation) throw new Error('Missing relation');
  const questions = [{ ...q, id: 'base-a' }, { ...q, id: 'base-b', factId: 'fact-999999' }, { ...q, id: 'base-c' }];
  const ids = questions.map((q) => q.id); const manifest = { ids, count: ids.length, sha256: hash(ids.join('\n')) };
  const report = audit({ ...graph, questions, registry: { ...graph.registry, facts, relations: { ...graph.registry.relations, [f.p]: { ...relation, manyValued: false } } } }, manifest, '2026-11-24');
  expect(report.overdue).toEqual([{ fact: f.id, recheckBy: '2026-11-23' }]); expect(report.questions.map((q) => q.question)).toEqual(ids);
  expect(report.baseWarnings.map((p) => p.rule)).toContain('fact-repeat'); expect(report.baseWarnings.map((p) => p.rule)).toContain('fact-conflict');
  const before = snapshot(dir); let time = 0;
  const fetched = await writeAudit(dir, '2026-11-24', true, join(root, 'fixtures/http'), { rate: { dir: join(dir, '.rate'), now: () => time, wait: (ms) => { time += ms; return Promise.resolve(); } } });
  expect(fetched.sourceFailures).toEqual([]); expect(snapshot(dir)).toEqual(before);
  const missing = await writeAudit(dir, '2026-11-24', true, undefined, { fetch: () => Promise.resolve({ ok: false, json: () => Promise.resolve('') }), rate: { dir: join(dir, '.rate'), now: () => time, wait: (ms) => { time += ms; return Promise.resolve(); } } });
  expect(missing.sourceFailures[0]?.reason).toContain('HTTP fetch failed');
  const changed = await writeAudit(dir, '2026-11-24', true, undefined, { fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve('<p>Changed quote</p>') }), rate: { dir: join(dir, '.rate'), now: () => time, wait: (ms) => { time += ms; return Promise.resolve(); } } });
  expect(changed.sourceFailures[0]?.reason).toBe('quote no longer appears'); expect(snapshot(dir)).toEqual(before);
});
it('adds distinct category facts, mapping, tier-1 share, base counts and inclusive 90-day volatility counts', async () => {
  const dir = await accepted(); const graph = loadGraph(dir); const { manifest } = readFacts(join(dir, 'facts'));
  const text = factStats(graph, manifest, '2026-11-24');
  expect(text).toContain('Facts in geography: 1'); expect(text).toContain('Questions with factId: 1; without factId: 2734'); expect(text).toContain('Facts with tier-1 source: 1/1 (100.0%)'); expect(text).toContain('Base questions: 2734; post-base questions: 1');
  const f = graph.registry.facts[0]; if (!f) throw new Error('Missing fact');
  const relation = graph.registry.relations[f.p]; if (!relation) throw new Error('Missing relation');
  const g = { ...graph, registry: { ...graph.registry, relations: { ...graph.registry.relations, [f.p]: { ...relation, volatile: true } }, facts: ['2026-11-23', '2026-11-24', '2027-02-22', '2027-02-23'].map((recheckBy, i) => ({ ...f, id: `fact-${String(i)}`, recheckBy })) } };
  expect(factStats(g, manifest, '2026-11-24')).toContain('inclusive): 2');
  expect(factStats({ ...loadGraph(root), registry: { ...loadGraph(root).registry, facts: [], entities: [], baseLinks: {} } }, readFacts(join(root, 'facts')).manifest, '2026-11-24')).toContain('Facts with tier-1 source: 0/0 (0.0%)');
});

it('prints stats additions after the unchanged existing report', () => {
  const dir = copy(); // Retain the original empty-registry stats assertions.
  const result = buildFromDisk(packagePaths(dir)); if (!result.output) throw new Error('Invalid fixture bank');
  const cli = spawnSync(process.execPath, ['--import', join(root, 'scripts/register.ts'), join(root, 'scripts/stats.ts'), '--bank', dir, '--today', '2026-11-24'], { encoding: 'utf8' });
  expect(cli.status).toBe(0); expect(cli.stdout.startsWith(formatStats(result.output.index))).toBe(true);
  expect(cli.stdout).toContain('Questions with factId: 0; without factId: 2734');
  expect(cli.stdout).toContain('Base questions: 2734; post-base questions: 0');
});
it('does not fetch without refetch and refuses a bound for a batch with no accepted questions', async () => {
  const dir = copy();
  // D-515: a batch with no accepted questions is refused, never reported as a bound.
  expect(() => bound(dir, 'no-batch')).toThrow('No accepted questions');
  const report = await writeAudit(dir, '2026-11-24', false, undefined, { fetch: () => { throw new Error('Unexpected network call'); } });
  expect(report.sourceFailures).toEqual([]); expect(report.refetched).toBe(false);
});
it('accepts the sampling rule only after thirty distinct correct reviews', async () => {
  const dir = await accepted(); const path = join(dir, 'src/questions/geography.json');
  const data = JSON.parse(readFileSync(path, 'utf8')) as { questions: ReturnType<typeof loadGraph>['questions'][number][] };
  const q = data.questions.find((q) => q.authoring?.batch === 'r26-fixture'); if (!q) throw new Error('Missing accepted question');
  for (let i = 1; i < 30; i++) data.questions.push({ ...q, id: `synthetic-${String(i)}`, authoring: { batch: 'r26-fixture', writer: 'fixture-writer', candidateId: `synthetic-${String(i)}` } });
  writeFileSync(path, JSON.stringify(data));
  const sheet = writeSample(dir, 'r26-fixture', 30, 'thirty'); sheet.rows.forEach((r) => { r.mark = 'correct'; });
  const file = join(dir, 'review/r26-fixture.sample.json'); writeFileSync(file, JSON.stringify(sheet));
  recordReview(dir, file, 'Fixture human', '2026-11-24T00:00:00Z');
  expect(bound(dir, 'r26-fixture')).toMatchObject({ sampled: 30, wrong: 0, outcome: 'passes sampling rule' });
  expect(bound(dir, 'r26-fixture').upper95).toBeCloseTo(upperBound(30, 0), 12);
});

it('bounds only recorded sheet rows, ignores unrelated human lines, counts unsure as wrong and refuses accepted-count drift', async () => {
  const dir = await accepted(); const sheet = writeSample(dir, 'r26-fixture', 1, 'x');
  const file = join(dir, 'review/r26-fixture.sample.json'); const verdicts = join(dir, 'facts/verdicts/r26-fixture.jsonl');
  const original = readFileSync(verdicts, 'utf8'); const q = sheet.rows[0]?.question; if (!q) throw new Error('Missing row');
  const human = { question: q.authoring?.candidateId ?? q.id, check: 'human-review', model: 'Human', verdict: 'pass', reason: 'read', at: '2026-11-24' };
  writeFileSync(verdicts, original + JSON.stringify(human) + '\n');
  expect(() => bound(dir, 'r26-fixture')).toThrow('exactly one'); // handwritten accepted pass is not a sheet record
  const recorded = { ...human, sampleQuestion: q.id };
  writeFileSync(verdicts, original + [recorded, { ...human, question: 'non-accepted', verdict: 'fail' }].map((r) => JSON.stringify(r)).join('\n') + '\n');
  expect(bound(dir, 'r26-fixture')).toMatchObject({ sampled: 1, wrong: 0, outcome: 'census: all 1 read, none wrong' });
  writeFileSync(verdicts, original + JSON.stringify({ ...recorded, verdict: 'unsure' }) + '\n');
  expect(bound(dir, 'r26-fixture')).toMatchObject({ wrong: 1, outcome: 'whole batch goes back' });
  writeFileSync(verdicts, original + [recorded, recorded].map((r) => JSON.stringify(r)).join('\n') + '\n');
  expect(() => bound(dir, 'r26-fixture')).toThrow('exactly one');
  const path = join(dir, 'src/questions/geography.json'); const data = JSON.parse(readFileSync(path, 'utf8')) as { questions: typeof q[] };
  data.questions.push({ ...q, id: 'synthetic-extra' }); writeFileSync(path, JSON.stringify(data));
  expect(() => bound(dir, 'r26-fixture')).toThrow('Accepted count changed');
  expect(existsSync(file)).toBe(true);
});
it('refuses a non-census sample below thirty and keeps neighbours out of sheet evidence', async () => {
  const dir = await accepted(); const path = join(dir, 'src/questions/geography.json');
  const data = JSON.parse(readFileSync(path, 'utf8')) as { questions: ReturnType<typeof loadGraph>['questions'][number][] };
  const q = data.questions.find((q) => q.authoring?.batch === 'r26-fixture'); if (!q) throw new Error('Missing question');
  data.questions.push({ ...q, id: 'synthetic-extra', authoring: { batch: 'r26-fixture', writer: 'fixture-writer', candidateId: 'extra' } }); writeFileSync(path, JSON.stringify(data));
  const sheet = writeSample(dir, 'r26-fixture', 1, 'x'); expect(sheet.rows[0]).not.toHaveProperty('neighbours');
  sheet.rows.forEach((r) => { r.mark = 'correct'; }); const file = join(dir, 'review/r26-fixture.sample.json'); writeFileSync(file, JSON.stringify(sheet));
  recordReview(dir, file, 'Human', '2026-11-24'); expect(bound(dir, 'r26-fixture')).toMatchObject({ sampled: 1, wrong: 0, outcome: 'insufficient sample' });
});
it('trims plain reviewer names and refuses the writer and every existing batch model', async () => {
  const dir = await accepted(); const sheet = writeSample(dir, 'r26-fixture', 1, 'x');
  sheet.rows.forEach((r) => { r.mark = 'correct'; }); const file = join(dir, 'review/r26-fixture.sample.json'); writeFileSync(file, JSON.stringify(sheet));
  const writer = sheet.rows[0]?.question.authoring?.writer; const model = sheet.rows[0]?.verdicts[0]?.model;
  if (!writer || typeof model !== 'string') throw new Error('Missing provenance');
  for (const name of [writer, model]) expect(() => recordReview(dir, file, name, '2026-11-24')).toThrow('writer and batch models');
  for (const name of ['', '123', 'A_Reviewer', 'A'.repeat(42)]) expect(() => recordReview(dir, file, name, '2026-11-24')).toThrow('plain name');
  recordReview(dir, file, "  Randy O'Neil  ", '2026-11-24');
  expect(loadGraph(dir).verdictBatches?.['r26-fixture']?.at(-1)?.model).toBe("Randy O'Neil");
});
it('audit refetch refuses unapproved sources without fetching and distinguishes missing quotes', async () => {
  const dir = await accepted(); const path = join(dir, 'facts/facts.jsonl'); const graph = loadGraph(dir); const fact = graph.registry.facts[0]; if (!fact) throw new Error('Missing fact');
  writeFileSync(path, JSON.stringify({ ...fact, sources: [{ ...fact.sources[0], url: 'https://unapproved.example/page', quote: 'x' }, { ...fact.sources[0], quote: '' }] }) + '\n');
  let calls = 0;
  const report = await writeAudit(dir, '2026-11-24', true, undefined, { fetch: (url) => { calls++; throw new Error(`Fetch must not be called: ${url}`); } });
  expect(calls).toBe(0);
  expect(report.sourceFailures).toEqual([{ fact: fact.id, url: 'https://unapproved.example/page', check: 'source-domain', reason: 'source-domain' }, { fact: fact.id, url: fact.sources[0]?.url, reason: 'no quote recorded' }]);
});
it('runs audit CLI with refetch, today and HTTP fixtures, and stats with an explicit bank and date', async () => {
  const dir = await accepted();
  const out = await runReview(['audit', '--bank', dir, '--today', '2026-11-23', '--refetch', '--http-fixtures', join(root, 'fixtures/http')]);
  expect(out.code).toBe(0); expect(JSON.parse(out.text)).toMatchObject({ today: '2026-11-23', refetched: true, sourceFailures: [] });
  expect(existsSync(join(dir, 'review/audit-2026-11-23.json'))).toBe(true);
  const cli = spawnSync(process.execPath, ['--import', join(root, 'scripts/register.ts'), join(root, 'scripts/stats.ts'), '--bank', dir, '--today', '2026-11-23'], { encoding: 'utf8' });
  expect(cli.status).toBe(0); expect(cli.stdout).toContain('Questions with factId: 1; without factId: 2734'); expect(cli.stdout).toContain('(2026-11-23 to 2027-02-21, inclusive)');
});

it('renders multiline quotes as block quotes and one readable line per verdict', async () => {
  const dir = await accepted(); const sheet = sample(loadGraph(dir), 'r26-fixture', 1, 'x'); const row = sheet.rows[0]; if (!row) throw new Error('Missing row');
  const text = markdown({ ...sheet, rows: [{ ...row, sources: row.sources.map((s) => ({ ...s, quote: 'line one\nline two' })) }] });
  expect(text).toContain('> line one\n> line two');
  for (const verdict of row.verdicts) expect(text).toContain(`- ${String(verdict.check)} | ${String(verdict.model)} | ${String(verdict.verdict)} | ${String(verdict.reason)}`);
});
it('uses approved source tiers rather than a recorded tier claim', async () => {
  const dir = await accepted(); const graph = loadGraph(dir); const fact = graph.registry.facts[0]; if (!fact) throw new Error('Missing fact');
  const { manifest } = readFacts(join(dir, 'facts'));
  const withUrl = (url: string) => ({ ...graph, registry: { ...graph.registry, facts: [{ ...fact, sources: [{ ...fact.sources[0], url, tier: 1 as const, quote: 'test', fetchedAt: '2026-11-24', sha256: hash('test') }] }] } });
  expect(factStats(withUrl('https://unapproved.example/page'), manifest, '2026-11-24')).toContain('Facts with tier-1 source: 0/1 (0.0%)');
  expect(factStats(withUrl('https://en.wikipedia.org/wiki/Test'), manifest, '2026-11-24')).toContain('Facts with tier-1 source: 0/1 (0.0%)');
});
it('uses the shared redirect-safe fetch during audit and records its final URL', async () => {
  const dir = await accepted(); const source = loadGraph(dir).registry.facts[0]?.sources[0]; if (!source) throw new Error('Missing source');
  const target = new URL('/redirected-fixture', source.url).href; const calls: string[] = []; let time = 0;
  const report = await writeAudit(dir, '2026-11-24', true, undefined, { rate: { dir: join(dir, '.rate'), now: () => time, wait: (ms) => { time += ms; return Promise.resolve(); } }, fetch: (url, init) => {
    calls.push(url); expect(init.redirect).toBe('manual');
    if (url === source.url) return Promise.resolve({ ok: false, status: 302, headers: { get: () => target }, json: () => Promise.resolve('') });
    if (url !== target) throw new Error(`Unexpected URL ${url}`);
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(source.quote) });
  } });
  expect(calls).toEqual([source.url, target]); expect(report.sourceFailures).toEqual([]); expect(report.fetchedSources).toEqual([{ url: source.url, finalUrl: target }]);
});

it('allows Randy queue verdicts before sampling and counts only the recorded sample row', async () => {
  const dir = await accepted(); const path = join(dir, 'facts/verdicts/r26-fixture.jsonl');
  writeFileSync(path, readFileSync(path, 'utf8') + JSON.stringify({ question: 'accepted', check: 'human-review', model: 'Randy', verdict: 'pass', reason: 'queue', at: '2026-11-24T00:00:00Z' }) + '\n');
  const sheet = writeSample(dir, 'r26-fixture', 1, 'queue');
  sheet.rows.forEach((r) => { r.mark = 'correct'; });
  const file = join(dir, 'review/r26-fixture.sample.json'); writeFileSync(file, JSON.stringify(sheet));
  const machine = loadGraph(dir).verdictBatches?.['r26-fixture']?.find((v) => v.check === 'entailment')?.model;
  if (typeof machine !== 'string') throw new Error('Missing entailment model');
  expect(() => recordReview(dir, file, machine, '2026-11-24T00:00:00Z')).toThrow('Reviewer must differ');
  expect((await runReview(['record-review', file, '--reviewer', 'Randy', '--bank', dir])).code).toBe(0);
  expect(bound(dir, 'r26-fixture')).toMatchObject({ sampled: 1, wrong: 0, outcome: 'census: all 1 read, none wrong' });
  expect(loadGraph(dir).verdictBatches?.['r26-fixture']?.filter((v) => v.sampleQuestion === sheet.rows[0]?.question.id)).toHaveLength(1);
});
