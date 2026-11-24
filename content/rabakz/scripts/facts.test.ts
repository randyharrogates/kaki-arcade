import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Fact, FactQuestion, FactsRegistry } from '../src/facts';
import { approvedSource, registrableDomain, validateFacts } from '../src/facts';
import { buildBank, buildSnippet } from '../src/build';
import { parseBlocklist } from '../src/blocklist';
import { validateSourceFile } from '../src/validate';
import { generateManifest, makeManifest } from './base-manifest';
import * as factsIO from './facts-io';
import { readFacts } from './facts-io';
import { buildFromDisk, packagePaths, runBuild, runBuildCommand, sha256 } from './io';

const root = resolve(import.meta.dirname, '..');
const temporary: string[] = [];
const temp = (): string => { const dir = mkdtempSync(join(tmpdir(), 'r24-facts-')); temporary.push(dir); return dir; };
afterEach(() => { for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true }); });
const loaded = readFacts(join(root, 'facts'));
const q = (id: string, factId?: string): FactQuestion => ({ id, type: 'true-false', prompt: 'Synthetic test claim.', options: ['True', 'False'], answer: 'True', difficulty: 'easy', region: 'general', source: { kind: 'original', note: 'Synthetic fixture claims only.' }, category: 'tests', file: 'tests.json', ...(factId ? { factId } : {}) });
const f: Fact = { id: 'test', s: 'kaki:a', p: 'capital', o: { entity: 'kaki:b' }, sources: [] };
// Synthetic claims use fixture relations independently of the live content vocabulary.
const fixtureRelations = readFacts(join(root, 'fixtures', 'build-facts')).registry.relations;
const fixtureLocation = fixtureRelations['located-in'];
if (!fixtureLocation) throw new Error('missing located-in fixture relation');
const syntheticRelations = { ...fixtureRelations, 'located-in': { ...fixtureLocation, objectType: ['place', 'city', 'country'] } };
const registry: FactsRegistry = { ...loaded.registry, relations: syntheticRelations, baseLinks: {}, entities: [ { id: 'kaki:a', label: 'A', aliases: [], type: 'country' }, { id: 'kaki:b', label: 'B', aliases: [], type: 'city' }, { id: 'kaki:place', label: 'Place', aliases: [], type: 'place' }, { id: 'kaki:c', label: 'C', aliases: [], type: 'city' } ], facts: [f] };
const check = (bank: FactQuestion[], ids: string[], r = registry) => validateFacts(bank, r, makeManifest(ids), sha256);

describe('base protection (D-502, RZ-036)', () => {
  it('pins the trusted 2,734 ids independently of self-declared metadata', () => {
    expect(loaded.manifest.count).toBe(2734);
    expect(loaded.manifest.sha256).toBe('1a58c5be165c4cc283bbeb2f28855f79e951e6863faf184627ffc351f24f81f6');
    expect(makeManifest(loaded.manifest.ids)).toEqual(loaded.manifest);
  });
  it('allows an unsourced base fact and base questions without a fact', () => {
    expect(check([q('base', 'test'), q('unmapped')], ['base', 'unmapped'])).toEqual([]);
    expect(check([q('base', 'test')], [])).toContainEqual(expect.objectContaining({ rule: 'fact-unsourced', severity: 'error' }));
  });
  it('exempts base facts from volatile dates but enforces valid dates for new facts', () => {
    const volatile = { ...registry, facts: [{ ...f, p: 'tallest-building', o: { entity: 'kaki:place' } }] };
    expect(check([q('base', 'test')], ['base'], volatile)).toEqual([]);
    expect(check([q('new', 'test')], [], volatile).map((p) => p.rule)).toEqual(['fact-unsourced', 'fact-volatile']);
    const sourced = readFacts(join(root, 'fixtures', 'bad-facts', 'facts')).registry.facts.find((fact) => fact.id === 'volatile');
    if (!sourced) throw new Error('missing fixture');
    const dated = { ...sourced, id: 'test', s: 'kaki:a', o: { entity: 'kaki:place' }, asOf: '2026-02-29', recheckBy: '2026-03-01' };
    expect(check([q('new', 'test')], [], { ...registry, facts: [dated] }).map((p) => p.rule)).toEqual(['fact-volatile']);
    expect(check([q('new', 'test')], [], { ...registry, facts: [{ ...dated, asOf: '2026-02-28' }] })).toEqual([]);
  });
  it('warns for base-vs-base repeats and errors for base-vs-new repeats', () => {
    const bank = [q('a', 'test'), q('b', 'test')];
    expect(check(bank, ['a', 'b'])).toEqual([expect.objectContaining({ rule: 'fact-repeat', severity: 'warning', question: 'b' })]);
    expect(check(bank, ['a'])).toContainEqual(expect.objectContaining({ rule: 'fact-repeat', severity: 'error', question: 'b' }));
  });
  it('checks fact conflicts by manifest membership and skips many-valued relations', () => {
    const other: Fact = { ...f, id: 'other', o: { entity: 'kaki:c' } };
    const r = { ...registry, facts: [f, other] };
    const bank = [q('a', 'test'), q('b', 'other')];
    expect(check(bank, ['a', 'b'], r)).toEqual([expect.objectContaining({ rule: 'fact-conflict', severity: 'warning' })]);
    expect(check(bank, ['a'], r)).toContainEqual(expect.objectContaining({ rule: 'fact-conflict', severity: 'error' }));
    const capital = r.relations.capital;
    if (!capital) throw new Error('missing capital relation');
    expect(check(bank, ['a', 'b'], { ...r, relations: { ...r.relations, capital: { ...capital, manyValued: true } } })).toEqual([]);
  });
  it('rejects a missing base id and a modified count or digest', () => {
    expect(check([], ['gone'], { ...registry, facts: [] })).toEqual([expect.objectContaining({ rule: 'base-missing', question: 'gone' })]);
    for (const bad of [{ ...makeManifest([]), count: 1 }, { ...makeManifest([]), sha256: 'wrong' }]) {
      expect(validateFacts([], { ...registry, facts: [] }, bad, sha256)).toEqual([expect.objectContaining({ rule: 'base-manifest-bad' })]);
    }
  });
  it('does not exempt an unused fact, even when every bank question is base', () => {
    expect(check([q('base')], ['base'])).toEqual([
      expect.objectContaining({ rule: 'fact-orphan', severity: 'warning' }),
      expect.objectContaining({ rule: 'fact-unsourced', severity: 'error' }),
    ]);
  });
  it('permits deliberate inverse variants, but rejects unknown, self and different-fact targets', () => {
    const inverse: Fact = { ...f, id: 'inverse', s: 'kaki:b', p: 'capital-of', o: { entity: 'kaki:a' } };
    const r = { ...registry, facts: [f, inverse] };
    expect(check([q('a', 'test'), { ...q('b', 'inverse'), variantOf: 'a' }], ['a', 'b'], r)).toEqual([]);
    for (const variantOf of ['missing', 'a']) {
      expect(check([{ ...q('a', 'test'), variantOf }], ['a'])).toContainEqual(expect.objectContaining({ rule: 'fact-variant-bad' }));
    }
    expect(check([q('a'), { ...q('b', 'test'), variantOf: 'a' }], ['a', 'b'])).toContainEqual(expect.objectContaining({ rule: 'fact-variant-bad' }));
  });
});

describe('source approval', () => {
  it('matches registrable domains, scoped paths and agency wildcards without lookalike hosts', () => {
    expect(registrableDomain('news.bbc.co.uk')).toBe('bbc.co.uk');
    expect(registrableDomain('www.nparks.gov.sg')).toBe('nparks.gov.sg');
    const sources = loaded.registry.sources;
    for (const url of ['https://www.wikidata.org/wiki/Q408', 'https://nparks.gov.sg/a', 'https://www.nlb.gov.sg/main/article-detail/test', 'https://biblioasia.nlb.gov.sg/a']) expect(approvedSource(url, sources)?.tier).toBe(1);
    for (const url of ['https://wikidata.org.evil.com/', 'https://fakegov.sg/', 'https://www.nlb.gov.sg/main/article-details', 'https://www.nlb.gov.sg/elsewhere', 'https://www.nlb.gov.sg/main/article-detail/../other', 'https://www.nlb.gov.sg/main/article-detail/%2e%2e/other', 'http://wikidata.org/', 'https://user@wikidata.org/', 'not a URL']) expect(approvedSource(url, sources)).toBeUndefined();
  });
  it('accepts independent tier 2 domains, rejects subdomains as corroboration and forged tiers', () => {
    const source = { url: 'https://en.wikipedia.org/wiki/Test', quote: 'Test.', tier: 2 as const, fetchedAt: '2026-11-24', sha256: 'a'.repeat(64) };
    const run = (sources: Fact['sources']) => check([q('new', 'test')], [], { ...registry, facts: [{ ...f, checkedAt: '2026-11-24', sources }] });
    expect(run([source, { ...source, url: 'https://www.bbc.co.uk/test' }])).toEqual([]);
    expect(run([source, { ...source, url: 'https://fr.wikipedia.org/wiki/Test' }]).map((p) => p.rule)).toEqual(['fact-tier']);
    expect(run([{ ...source, tier: 1 }]).map((p) => p.rule)).toEqual(['fact-tier']);
  });
});

describe('disk fixtures and authoring metadata', () => {
  it('trips every new code exactly once at its intended location and severity', () => {
    const dir = join(root, 'fixtures', 'bad-facts');
    const result = buildFromDisk({ ...packagePaths(), sources: join(dir, 'questions'), pictures: join(dir, 'pictures'), facts: join(dir, 'facts') });
    expect(result.output).toBeNull();
    expect(result.problems.map((p) => [p.rule, p.severity, p.file, p.question]).sort()).toEqual([
      ['fact-id-bad', 'error', 'facts/facts.jsonl Bad ID', undefined],
      ['fact-object-type', 'error', 'facts/facts.jsonl object-type', undefined],
      ['dataset-unknown', 'error', 'checks.json', 'dataset'],
      ['base-manifest-bad', 'error', 'facts/base-manifest.json', undefined],
      ['base-missing', 'error', 'facts/base-manifest.json', 'absent-base'],
      ['fact-missing', 'error', 'checks.json', 'missing'],
      ['fact-unknown', 'error', 'checks.json', 'unknown'],
      ['fact-variant-bad', 'error', 'checks.json', 'variant'],
      ['fact-unsourced', 'error', 'facts/facts.jsonl unsourced', undefined],
      ['fact-tier', 'error', 'facts/facts.jsonl tier', undefined],
      ['fact-volatile', 'error', 'facts/facts.jsonl volatile', undefined],
      ['entity-unknown', 'error', 'facts/facts.jsonl entity', undefined],
      ['relation-unknown', 'error', 'facts/facts.jsonl relation', undefined],
      ['fact-repeat', 'error', 'checks.json', 'repeat-b'],
      ['fact-conflict', 'error', 'facts/facts.jsonl conflict-b', undefined],
      ['fact-orphan', 'warning', 'facts/facts.jsonl Bad ID', undefined],
      ['entity-overuse', 'warning', 'src/questions', undefined],
    ].sort());
    const out = join(temp(), 'output');
    const run = runBuildCommand(['--sources', join(dir, 'questions'), '--facts', join(dir, 'facts'), '--out', out]);
    expect(run.code).toBe(1);
    expect(run.text).toContain('15 error(s), 2 warning(s)');
  });
  it('gives malformed JSONL file and line, invalid shapes and duplicate ids clear errors', () => {
    const dir = join(temp(), 'facts'); cpSync(join(root, 'facts'), dir, { recursive: true });
    for (const [content, message] of [['\n{', ':2:'], ['{}\n', ':1: invalid shape'], [JSON.stringify(registry.entities[0]) + '\n{broken\n', ':2:']]) {
      writeFileSync(join(dir, 'entities.jsonl'), content ?? '');
      expect(() => readFacts(dir)).toThrow(message);
    }
    writeFileSync(join(dir, 'entities.jsonl'), [registry.entities[0], registry.entities[0]].map((v) => JSON.stringify(v)).join('\n'));
    expect(() => readFacts(dir)).toThrow(':2: duplicate id');
  });
  it('generates a reproducible manifest, refuses overwrite, and supports --force semantics', () => {
    const dir = temp(); mkdirSync(join(dir, 'facts')); mkdirSync(join(dir, 'src', 'questions'), { recursive: true });
    writeFileSync(join(dir, 'src', 'questions', 'test.json'), JSON.stringify({ questions: [{ id: 'b' }, { id: 'a' }] }));
    expect(generateManifest(dir)).toEqual(makeManifest(['a', 'b']));
    expect(() => generateManifest(dir)).toThrow(/EEXIST/);
    expect(generateManifest(dir, true)).toEqual(makeManifest(['b', 'a']));
  });
  it('validates metadata shape and omits it from all generated output (format 1)', () => {
    const context = { pictures: new Map(), blocklist: parseBlocklist('') };
    // Disk/source records carry no build-only location fields.
    const source = { id: 'base', type: 'true-false', prompt: 'Synthetic test claim.', options: ['True', 'False'], answer: 'True', difficulty: 'easy', region: 'general', source: { kind: 'original', note: 'Synthetic fixture claims only.' } };
    const file = (question: unknown) => ({ category: 'tests', title: 'Tests', questions: [question] });
    const meta = { ...source, factId: 'test', authoring: { batch: 'batch-a', writer: 'writer-a' } };
    expect(validateSourceFile('tests.json', file(meta), context).questions[0]).toMatchObject(meta);
    for (const extra of [{ factId: '' }, { variantOf: 42 }, { authoring: { batch: '', writer: 'x' } }, { authoring: { batch: 'x', writer: 'y', extra: true } }]) expect(validateSourceFile('tests.json', file({ ...source, ...extra }), context).questions).toEqual([]);
    const build = (question: unknown) => buildSnippet({ ...context, hash: sha256, files: [{ name: 'tests.json', text: JSON.stringify(file(question)) }] });
    expect(build(meta).output?.files).toEqual(build(source).output?.files);
    expect(build(meta).output?.index.format).toBe(1);
  });
  it('keeps fact modules out of index, select and session import graphs, including type imports', () => {
    const seen = new Set<string>();
    function visit(path: string): void {
      if (seen.has(path)) return; seen.add(path);
      const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
      function walk(node: ts.Node): void {
        let specifier: string | undefined;
        if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) specifier = node.moduleSpecifier.text;
        if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) specifier = node.argument.literal.text;
        if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) specifier = node.arguments[0].text;
        if (specifier && !specifier.startsWith('.')) expect(specifier).not.toMatch(/(?:@kaki\/content-rabakz\/(?:tools|vite)(?:$|\/)|(?:^|\/)(?:build|facts)(?:\.ts)?$)/);
        if (specifier?.startsWith('.')) visit(resolve(path, '..', specifier.endsWith('.ts') ? specifier : specifier + '.ts'));
        ts.forEachChild(node, walk);
      }
      walk(source);
    }
    for (const file of ['index.ts', 'select.ts', 'session.ts']) visit(join(root, 'src', file));
    expect([...seen].filter((path) => /\/(?:build|facts(?:-[^/]*)?)\.ts$/.test(path))).toEqual([]);
  });
});

describe('round 2 registry rules (D-506, D-507)', () => {
  const source = { url: 'https://en.wikipedia.org/wiki/Test', quote: 'Test.', tier: 2 as const, fetchedAt: '2026-11-24', sha256: 'a'.repeat(64) };
  it('exempts base facts entirely, and revokes exemption with one new reference', () => {
    for (const sources of [[source], [{ ...source, quote: '' }]]) {
      const r = { ...registry, facts: [{ ...f, checkedAt: '2026-11-24', sources }] };
      expect(check([q('base', 'test')], ['base'], r)).toEqual([]);
      const errors = check([q('base', 'test'), q('new', 'test')], ['base'], r);
      expect(errors).toContainEqual(expect.objectContaining({ rule: 'fact-tier', severity: 'error' }));
      if (!sources[0]?.quote) expect(errors).toContainEqual(expect.objectContaining({ rule: 'fact-unsourced', severity: 'error' }));
    }
  });
  it('counts BBC domains as one organisation', () => {
    const sources = ['https://bbc.com/test', 'https://bbc.co.uk/test'].map((url) => ({ ...source, url }));
    expect(check([q('new', 'test')], [], { ...registry, facts: [{ ...f, checkedAt: '2026-11-24', sources }] }).map((p) => p.rule)).toEqual(['fact-tier']);
  });
  it('finds Australia capital Canberra versus Sydney capital-of Australia in either order', () => {
    const sydney: Fact = { ...f, id: 'sydney', s: 'kaki:c', p: 'capital-of', o: { entity: 'kaki:a' } };
    for (const facts of [[f, sydney], [sydney, f]]) {
      expect(check([q('base', 'test'), q('new', 'sydney')], ['base'], { ...registry, facts })).toContainEqual(expect.objectContaining({ rule: 'fact-conflict', severity: 'error' }));
    }
  });
  it('compares normalised values ignoring kind for repeats and conflicts', () => {
    const a: Fact = { ...f, p: 'independence-date', o: { value: '1965', kind: 'year' } };
    const b: Fact = { ...a, id: 'other', o: { value: ' １９６５ ', kind: 'number' } };
    const errors = check([q('a', 'test'), q('b', 'other')], ['a', 'b'], { ...registry, facts: [a, b] });
    expect(errors.map((p) => p.rule)).toEqual(['fact-object-type', 'fact-repeat']);
    expect(errors[1]?.severity).toBe('warning');
  });
  it('requires both an approved dataset and its prefix for new dataset questions', () => {
    const source = { kind: 'dataset' as const, dataset: 'Open Trivia Database', licence: 'CC BY-SA 4.0' as const, notice: 'Synthetic fixture.' };
    const run = (id: string, dataset: string) => check([{ ...q(id), source: { ...source, dataset } }], [], { ...registry, facts: [] });
    expect(run('otdb-test', source.dataset)).toEqual([]);
    expect(run('wrong-prefix', source.dataset).map((p) => p.rule)).toEqual(['dataset-unknown']);
    expect(run('otdb-test', 'Unapproved').map((p) => p.rule)).toEqual(['dataset-unknown']);
  });
  it('ignores blank JSONL lines and names failed fields', () => {
    const dir = temp(); cpSync(join(root, 'facts'), dir, { recursive: true });
    for (const blank of ['\n', ' \n\n\t\n']) {
      writeFileSync(join(dir, 'entities.jsonl'), blank);
      expect(readFacts(dir).registry.entities).toEqual([]);
    }
    writeFileSync(join(dir, 'entities.jsonl'), JSON.stringify({ ...registry.entities[0], aliases: 3 }));
    expect(() => readFacts(dir)).toThrow('entities.jsonl:1: invalid shape: aliases');
  });
});

it('refuses a self-consistent reduced real-bank manifest before building', () => {
  const spy = vi.spyOn(factsIO, 'readFacts').mockReturnValueOnce({ ...loaded, manifest: makeManifest(loaded.manifest.ids.slice(1)) });
  try {
    const result = runBuild({ ...packagePaths(), out: join(temp(), 'output') });
    expect(result.code).toBe(1);
    expect(result.text).toContain('real bank base manifest count must be 2,734');
  } finally { spy.mockRestore(); }
});

it('requires facts on the whole-bank API at compile time and runtime', () => {
  const input = { files: [], pictures: new Map(), blocklist: parseBlocklist(''), hash: sha256 };
  // @ts-expect-error Whole-bank callers cannot omit the registry.
  expect(() => buildBank(input)).toThrow('whole-bank builds require facts');
});

it('rejects an entity object whose type differs from objectType', () => {
  expect(check([q('base', 'test')], ['base'], { ...registry, facts: [{ ...f, o: { entity: 'kaki:a' } }] })).toEqual([expect.objectContaining({ rule: 'fact-object-type', severity: 'error' })]);
});

it('accepts declared text value kinds and rejects mismatches', () => {
  const r = { ...registry, relations: { ...registry.relations, caption: { inverse: null, objectType: 'other', valueKind: 'text' as const, wikidata: null, volatile: false, manyValued: false } }, facts: [{ ...f, p: 'caption', o: { value: 'Example', kind: 'text' as const } }] };
  expect(check([q('base', 'test')], ['base'], r)).toEqual([]);
  expect(check([q('base', 'test')], ['base'], { ...r, facts: [{ ...f, p: 'caption', o: { value: '123', kind: 'number' } }] })).toEqual([expect.objectContaining({ rule: 'fact-object-type', severity: 'error' })]);
});
it('accepts cities and countries as located-in objects', () => {
  for (const id of ['kaki:a', 'kaki:b']) expect(check([q('base', 'test')], ['base'], { ...registry, facts: [{ ...f, p: 'located-in', o: { entity: id } }] })).toEqual([]);
});
it('reads the registry only once per disk build', () => {
  const spy = vi.spyOn(factsIO, 'readFacts');
  try { expect(runBuild({ ...packagePaths(), out: join(temp(), 'output') }).code).toBe(0); expect(spy).toHaveBeenCalledTimes(1); }
  finally { spy.mockRestore(); }
});
it('keeps authoring, network and embeddings outside every src, build and Vite import graph', () => {
  const seen = new Set<string>();
  function visit(path: string): void {
    if (seen.has(path)) return; seen.add(path);
    expect(path).not.toContain('/scripts/facts/');
    expect(path).not.toMatch(/\/scripts\/facts\.ts$/);
    const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
    function walk(node: ts.Node): void {
      let specifier: string | undefined;
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) specifier = node.moduleSpecifier.text;
      if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) specifier = node.argument.literal.text;
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) specifier = node.arguments[0].text;
      expect(specifier ?? '').not.toContain('@huggingface/transformers');
      if (specifier?.startsWith('.')) visit(resolve(path, '..', specifier.endsWith('.ts') ? specifier : specifier + '.ts'));
      ts.forEachChild(node, walk);
    }
    walk(source);
  }
  for (const file of [...readdirSync(join(root, 'src')).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts')).map((f) => `src/${f}`), 'scripts/build.ts', 'scripts/vite-bank.ts']) visit(join(root, file));
});

it('rejects entity objects for a valueKind-only caption relation', () => {
  const r = { ...registry, relations: { ...registry.relations, caption: { valueKind: 'text' as const, inverse: null, wikidata: null, volatile: false, manyValued: false } }, facts: [{ ...f, p: 'caption' }] };
  expect(check([q('base', 'test')], ['base'], r)).toEqual([expect.objectContaining({ rule: 'fact-object-type', severity: 'error' })]);
  const dir = temp(); cpSync(join(root, 'facts'), dir, { recursive: true });
  writeFileSync(join(dir, 'relations.json'), JSON.stringify(r.relations));
  expect(readFacts(dir).registry.relations.caption?.objectType).toBeUndefined();
});
