import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import type { Fact, FactQuestion } from '../../src/facts';
import { effectiveFactId, validateFacts } from '../../src/facts';
import { readFacts } from '../facts-io';
import { makeManifest } from '../base-manifest';
import { sha256, buildFromDisk, packagePaths } from '../io';
import { checkFact, coverage, distractors, explain } from './graph';
import type { Graph } from './graph';
import { audit, factStats } from './audit';
import { loadGraph } from './load';
const root = new URL('../../', import.meta.url).pathname;
const dirs: string[] = [];
const temp = () => { const dir = mkdtempSync(join(tmpdir(), 'r28-links-')); dirs.push(dir); return dir; };
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });
const question: FactQuestion = { id: 'base', category: 'geography', file: 'geography.json', type: 'multiple-choice', prompt: 'What is the capital city?', options: ['Canberra', 'Sydney', 'Perth', 'Darwin'], answer: 'Canberra', region: 'general', difficulty: 'easy', source: { kind: 'original', note: 'Synthetic assertion.' } };
const fact: Fact = { id: 'test', s: 'kaki:australia', p: 'capital', o: { entity: 'kaki:canberra' }, sources: [] };
const registry = { ...readFacts(join(root, 'facts')).registry, relations: readFacts(join(root, 'fixtures', 'build-facts')).registry.relations, baseLinks: { base: 'test' }, facts: [fact], entities: [
  { id: 'kaki:australia', label: 'Australia', aliases: [], type: 'country' },
  { id: 'kaki:canberra', label: 'Canberra', aliases: [], type: 'city' },
  { id: 'kaki:sydney', label: 'Sydney', aliases: [], type: 'city' },
] };
const manifest = makeManifest(['base']);
it('validates every recorded bad-link case without weakening the older fixture', () => {
  const cases = JSON.parse(readFileSync(join(root, 'fixtures/bad-facts/base-link-cases.json'), 'utf8')) as { name: string; links: Record<string, unknown>; factId?: string; expected: string[][] }[];
  for (const row of cases) {
    const diagnostics = validateFacts([{ ...question, ...(row.factId ? { factId: row.factId } : {}) }], { ...registry, baseLinks: row.links }, manifest, sha256);
    expect(diagnostics.filter((p) => p.rule.startsWith('base-link')).map((p) => [p.rule, p.question]), row.name).toEqual(row.expected);
    expect(diagnostics.filter((p) => p.rule.startsWith('base-link')).every((p) => p.severity === 'error')).toBe(true);
  }
});
it('uses links for base exemptions, variants, object typing, repeats and conflicts', () => {
  expect(validateFacts([question], registry, manifest, sha256)).toEqual([]);
  const bank = [question, { ...question, id: 'other', variantOf: 'base' }];
  const r = { ...registry, baseLinks: { base: 'test', other: 'test' } };
  expect(validateFacts(bank, r, makeManifest(['base', 'other']), sha256)).toEqual([]);
  expect(validateFacts(bank.map((q) => { const copy = { ...q }; delete copy.variantOf; return copy; }), r, makeManifest(['base', 'other']), sha256)).toEqual([expect.objectContaining({ rule: 'fact-repeat', severity: 'warning', question: 'other' })]);
  expect(validateFacts([...bank, { ...question, id: 'new', factId: 'test' }], r, makeManifest(['base', 'other']), sha256)).toContainEqual(expect.objectContaining({ rule: 'fact-repeat', severity: 'error', question: 'new' }));
  const conflict = { ...fact, id: 'conflict', o: { entity: 'kaki:sydney' } };
  expect(validateFacts(bank, { ...r, baseLinks: { base: 'test', other: 'conflict' }, facts: [fact, conflict] }, makeManifest(['base', 'other']), sha256)).toContainEqual(expect.objectContaining({ rule: 'fact-conflict', severity: 'warning' }));
  expect(validateFacts([question], { ...registry, facts: [{ ...fact, o: { entity: 'kaki:australia' } }] }, manifest, sha256)).toEqual([expect.objectContaining({ rule: 'fact-object-type', severity: 'error' })]);
});
it('makes every graph report equivalent to an explicit factId, without mutating the question', () => {
  const linked: Graph = { registry, questions: [question] };
  const explicit: Graph = { registry: { ...registry, baseLinks: {} }, questions: [{ ...question, factId: 'test' }] };
  expect(checkFact(linked, 'Australia', 'capital', 'Canberra')).toEqual(checkFact(explicit, 'Australia', 'capital', 'Canberra'));
  expect(coverage(linked, 'geography')).toEqual(coverage(explicit, 'geography'));
  expect(explain(linked, 'base').fact).toEqual(fact);
  expect(distractors(linked, 'test')).toEqual(distractors(explicit, 'test'));
  expect(audit(linked, manifest, '2026-11-24')).toEqual(audit(explicit, manifest, '2026-11-24'));
  expect(factStats(linked, manifest, '2026-11-24')).toEqual(factStats(explicit, manifest, '2026-11-24'));
  expect(question).not.toHaveProperty('factId');
});
it('loads absent and empty link files, rejects malformed JSON and duplicate keys', () => {
  const dir = temp(); cpSync(join(root, 'fixtures/build-facts'), dir, { recursive: true });
  expect(readFacts(dir).registry.baseLinks).toEqual({});
  for (const empty of ['', ' \n', '{}\n']) { writeFileSync(join(dir, 'base-links.json'), empty); expect(readFacts(dir).registry.baseLinks).toEqual({}); }
  for (const value of ['[]', '{', '{"base":"test","base":"other"}']) {
    writeFileSync(join(dir, 'base-links.json'), value);
    expect(() => readFacts(dir)).toThrow('base-links.json');
  }
});
it('keeps real source questions immutable and facts out of built chunks', () => {
  const graph = loadGraph(root);
  const base = new Set(readFacts(join(root, 'facts')).manifest.ids);
  expect(graph.questions.filter((q) => base.has(q.id) && q.factId)).toEqual([]);
  const result = buildFromDisk(packagePaths(root));
  expect(result.problems.filter((p) => p.severity === 'error')).toEqual([]);
  expect(result.output).not.toBeNull();
  for (const file of result.output?.files ?? []) expect(file.text).not.toMatch(/"(?:factId|baseLinks|authoring|variantOf)"/);
});
it('partitions all 392 originals and keeps every new relation shared by at least two questions', () => {
  const graph = loadGraph(root); const r = graph.registry;
  const originals = graph.questions.filter((q) => q.source.kind === 'original');
  const report = JSON.parse(readFileSync(join(root, 'review/base-facts.json'), 'utf8')) as { unlinked: { question: string; reason: string }[] };
  const links = Object.entries(r.baseLinks ?? {});
  expect(originals).toHaveLength(392); expect(links).toHaveLength(270);
  expect(report.unlinked).toHaveLength(122);
  expect([...links.map(([q]) => q), ...report.unlinked.map((u) => u.question)].sort()).toEqual(originals.map((q) => q.id).sort());
  expect(originals.filter((q) => q.type === 'picture' && effectiveFactId(q, r))).toHaveLength(60);
  for (const [id, factId] of links) expect(factId).toBe(`base-${id}`);
  // R-28 round 4 content (D-548): 270 linked facts, 122 unlinked originals, 60 pictures.
  const baseFacts = r.facts.filter((f) => f.id.startsWith('base-'));
  expect(baseFacts).toHaveLength(270);
  for (const fact of baseFacts) {
    expect(fact.sources).toEqual([]);
    for (const date of ['checkedAt', 'asOf', 'recheckBy']) expect(fact).not.toHaveProperty(date);
  }
  const seeds = new Set(['capital', 'capital-of', 'independence-date', 'tallest-building', 'tallest-building-in']);
  for (const p of Object.keys(r.relations).filter((p) => !seeds.has(p))) expect(baseFacts.filter((f) => f.p === p).length, p).toBeGreaterThanOrEqual(2);
});

it('prints real linked stats and includes base-linked entities in category coverage', () => {
  const graph = loadGraph(root); const { manifest } = readFacts(join(root, 'facts'));
  expect(factStats(graph, manifest, '2026-11-24')).toContain('Questions with factId: 270; without factId: 2464');
  const cli = spawnSync(process.execPath, ['--import', join(root, 'scripts/register.ts'), join(root, 'scripts/stats.ts'), '--bank', root, '--today', '2026-11-24'], { encoding: 'utf8' });
  expect(cli.status).toBe(0);
  expect(cli.stdout).toContain('Questions with factId: 270; without factId: 2464');
  const result = coverage(graph, 'geography');
  const linked = graph.questions.filter((q) => q.category === 'geography' && graph.registry.baseLinks?.[q.id]);
  expect(linked).toHaveLength(20);
  const ids = new Set(linked.map((q) => effectiveFactId(q, graph.registry)));
  expect(result.facts.map((f) => f.id).sort()).toEqual([...ids].sort());
  const objects = result.facts.flatMap((f) => 'entity' in f.o ? [f.o.entity] : []);
  expect(objects.length).toBeGreaterThan(0);
  for (const id of objects) expect(result.entities).toContainEqual(expect.objectContaining({ id, uses: expect.any(Number) as number }));
});
it.each(['base-link-bad', 'base-link-double', 'base-link-post-base'])('fails the build for on-disk %s links', (name) => {
  const dir = join(root, 'fixtures/bad-facts', name);
  const result = buildFromDisk({ ...packagePaths(root), sources: join(dir, 'questions'), facts: join(dir, 'facts') });
  expect(result.output).toBeNull();
  expect(result.problems.filter((p) => p.rule.startsWith('base-link')).map((p) => [p.rule, p.severity, p.question])).toEqual([[name === 'base-link-double' ? 'base-link-double' : 'base-link-bad', 'error', name === 'base-link-post-base' ? 'post-base' : 'base']]);
});
