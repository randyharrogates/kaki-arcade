import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import type { Entity } from '../../src/facts';
import { readFacts } from '../facts-io';
import { makeManifest } from '../base-manifest';
import { atomicWrite, chooseEntity, descriptionFits, resolveEntities, rewriteEntities, validateRewrite } from './resolve-entities';
import { runResolveEntities } from './resolve-entities-cli';
const root = new URL('../../', import.meta.url).pathname;
const dirs: string[] = [];
const temp = () => { const dir = mkdtempSync(join(tmpdir(), 'r28-resolve-')); dirs.push(dir); return dir; };
afterEach(() => { for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true }); });
const city: Entity = { id: 'kaki:canberra', label: 'Canberra', aliases: ['Capital city'], type: 'city' };
const candidate = { id: 'wd:Q3114', label: 'Canberra', description: 'capital city of Australia', exactLabel: true, exactAlias: false };
const registry = { ...readFacts(join(root, 'fixtures/build-facts')).registry, entities: [city], facts: [{ id: 'base-capital', s: 'wd:Q408', p: 'capital', o: { entity: city.id }, sources: [] }], baseLinks: { base: 'base-capital' } };
function bank() {
  const dir = temp(); cpSync(join(root, 'fixtures/build-facts'), join(dir, 'facts'), { recursive: true });
  mkdirSync(join(dir, 'src/questions'), { recursive: true });
  writeFileSync(join(dir, 'facts/entities.jsonl'), [city, { id: 'wd:Q408', label: 'Australia', aliases: [], type: 'country' }].map((e) => JSON.stringify(e)).join('\n') + '\n');
  writeFileSync(join(dir, 'facts/facts.jsonl'), JSON.stringify(registry.facts[0]) + '\n');
  writeFileSync(join(dir, 'facts/base-links.json'), JSON.stringify(registry.baseLinks));
  writeFileSync(join(dir, 'facts/base-manifest.json'), JSON.stringify(makeManifest(['base'])));
  writeFileSync(join(dir, 'src/questions/base.json'), JSON.stringify({ category: 'geography', defaultSource: { kind: 'original', note: 'Fixture' }, questions: [{ id: 'base' }] }));
  writeFileSync(join(dir, 'src/questions/new.json'), JSON.stringify({ category: 'geography', defaultSource: { kind: 'original', note: 'Fixture' }, questions: [{ id: 'new', factId: 'base-capital' }] }));
  return dir;
}
const recorded = (name: string) => JSON.parse(readFileSync(join(root, `fixtures/http/wikidata-search-${name}.recorded.json`), 'utf8')) as { search: { id: string; label: string; description: string; match?: { type: string; text: string }; aliases?: string[] }[] };
const rate = () => { let clock = 0; return { dir: temp(), now: () => clock, wait: (ms: number) => { clock += ms; return Promise.resolve(); } }; };
it('chooses only one exact label OR alias and refuses contradictions and uncertainty', () => {
  expect(chooseEntity(city, [candidate])).toEqual(candidate);
  expect(chooseEntity(city, [{ ...candidate, exactLabel: false, exactAlias: true }])).toBeDefined();
  for (const candidates of [[], [candidate, { ...candidate, id: 'wd:Q2973482' }], [candidate, { ...candidate, exactLabel: false, exactAlias: true }], [{ ...candidate, description: 'airport in Canberra, Australia' }], [{ ...candidate, description: '' }], [{ ...candidate, exactLabel: false }], [{ ...candidate, id: 'wd:invalid' }]]) expect(chooseEntity(city, candidates)).toBeUndefined();
  expect(descriptionFits('country', 'capital city of Australia')).toBe(false);
  expect(descriptionFits('person', 'British botanist')).toBe(true);
  // Sole corrected assertion: D-519 rejects type other.
  expect(descriptionFits('other', 'capital city of Australia')).toBe(false);
});
it('rewrites both fact endpoints and links simultaneously, merges aliases and preserves input', () => {
  const before = JSON.stringify(registry);
  const result = rewriteEntities(registry, { 'kaki:canberra': 'wd:Q3114' });
  expect(result.entities).toEqual([{ ...city, id: 'wd:Q3114' }]);
  expect(result.facts[0]).toMatchObject({ id: 'base-capital', s: 'wd:Q408', o: { entity: 'wd:Q3114' } });
  expect(result.baseLinks).toEqual({ base: 'base-capital' });
  expect(rewriteEntities(registry, { [city.id]: 'wd:Q3114' }).baseLinks).toEqual(registry.baseLinks);
  expect(JSON.stringify(registry)).toBe(before);
  expect(rewriteEntities({ ...registry, entities: [city, { ...city, id: 'wd:Q3114', aliases: ['Canberra city'] }] }, { [city.id]: 'wd:Q3114' }).entities).toEqual([{ ...city, id: 'wd:Q3114', aliases: ['Canberra city', 'Capital city'] }]);
  expect(() => rewriteEntities({ ...registry, entities: [city, { ...city, id: 'wd:Q3114', type: 'country' }] }, { [city.id]: 'wd:Q3114' })).toThrow('Conflicting entity types');
  expect(() => rewriteEntities(registry, { [city.id]: 'invalid' })).toThrow('Invalid entity replacement');
});
it.each(['canberra', 'chwee-kueh'])('retains every candidate from the recorded %s search for ambiguous review', async (name) => {
  const dir = bank(); const data = recorded(name);
  if (name === 'chwee-kueh') writeFileSync(join(dir, 'facts/entities.jsonl'), JSON.stringify({ ...city, id: 'kaki:chwee-kueh', label: 'Chwee kueh', type: 'dish' }) + '\n');
  const fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(data) }));
  const report = await resolveEntities(dir, false, fetch, rate());
  expect(report.replacements).toEqual({});
  expect(report.review).toHaveLength(1); expect(report.review[0]?.candidates).toHaveLength(data.search.length);
  expect(readdirSync(dir)).not.toContain('review');
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0]).toEqual([expect.stringContaining('wbsearchentities'), { redirect: 'manual', headers: { 'User-Agent': 'KakiArcadeRabakzTools/0.1' } }]);
});
it('applies an unambiguous recorded candidate atomically, leaves base bytes intact, and is idempotent', async () => {
  const dir = bank(); const before = readFileSync(join(dir, 'src/questions/base.json'), 'utf8');
  const newBefore = readFileSync(join(dir, 'src/questions/new.json'), 'utf8');
  const linksBefore = readFileSync(join(dir, 'facts/base-links.json'), 'utf8');
  // A focused slice of the committed recording, without invented HTTP evidence.
  const response = { search: recorded('canberra').search.slice(0, 1) };
  const fetch = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(response) }));
  const config = rate();
  const dry = await resolveEntities(dir, true, fetch, config);
  expect(dry.replacements).toEqual({ [city.id]: 'wd:Q3114' });
  expect(readFacts(join(dir, 'facts')).registry.entities).toContainEqual(city);
  expect(readdirSync(dir)).not.toContain('review');
  await resolveEntities(dir, false, fetch, config);
  expect(readFacts(join(dir, 'facts')).registry.entities[0]?.id).toBe('wd:Q3114');
  expect(readFileSync(join(dir, 'src/questions/new.json'), 'utf8')).toBe(newBefore);
  expect(readFileSync(join(dir, 'facts/base-links.json'), 'utf8')).toBe(linksBefore);
  expect(readFileSync(join(dir, 'src/questions/base.json'), 'utf8')).toBe(before);
  const calls = fetch.mock.calls.length; await resolveEntities(dir, false, fetch, config); expect(fetch).toHaveBeenCalledTimes(calls);
});
it('does not overwrite a canonical entity with an incompatible type and records fetch faults', async () => {
  const dir = bank(); writeFileSync(join(dir, 'facts/entities.jsonl'), [city, { ...city, id: 'wd:Q3114', type: 'country' }].map((e) => JSON.stringify(e)).join('\n'));
  const report = await resolveEntities(dir, true, () => Promise.resolve({ ok: true, json: () => Promise.resolve({ search: recorded('canberra').search.slice(0, 1) }) }), rate());
  expect(report.replacements).toEqual({}); expect(report.review[0]?.reason).toContain('different type');
  await expect(resolveEntities(dir, true, () => Promise.reject(new Error('recorded failure')), rate())).rejects.toThrow('Every Wikidata fetch failed');
});
it('stages all files before replacing originals and cleans up failed staging', () => {
  const dir = temp(); const a = join(dir, 'a'); writeFileSync(a, 'old');
  expect(() => { atomicWrite(new Map([[a, 'new'], [join(dir, 'absent/b'), 'bad']])); }).toThrow();
  expect(readFileSync(a, 'utf8')).toBe('old'); expect(readdirSync(dir)).toEqual(['a']);
  atomicWrite(new Map([[a, 'new'], [join(dir, 'b'), 'added']]));
  expect(readFileSync(a, 'utf8')).toBe('new'); expect(readFileSync(join(dir, 'b'), 'utf8')).toBe('added');
});
it('refuses unknown or repeated CLI flags before any network call', async () => {
  expect(await runResolveEntities(['--bank', '/tmp'])).toMatchObject({ code: 2 });
  expect(await runResolveEntities(['--dry-run', '--dry-run'])).toMatchObject({ code: 2 });
});

it('refuses self-loops and new validation errors before writing', () => {
  const fact = registry.facts[0]; if (!fact) throw new Error('Missing fixture fact');
  expect(() => { validateRewrite(registry, { ...registry, facts: [{ ...fact, s: city.id }] }, [], makeManifest([])); }).toThrow('self-loop');
  expect(() => { validateRewrite(registry, { ...registry, facts: [{ ...fact, p: 'unknown' }] }, [], makeManifest([])); }).toThrow('new validation error');
});
it('selects Canberra Q3114 from the FULL recording after type filtering', async () => {
  const data = recorded('canberra');
  const { resolve } = await import('./resolve');
  const result = await resolve('Canberra', [], () => Promise.resolve({ ok: true, json: () => Promise.resolve(data) }), rate()) as { entities: typeof candidate[] };
  expect(chooseEntity(city, result.entities)).toEqual(candidate);
  // The recording itself has search-continue, so orchestration must still review it.
});
it.each(['Wikimedia disambiguation page', 'Wikimedia list article', 'Wikimedia category', 'Wikimedia template', 'family name', 'given name'])('rejects meta description %s for every type', (description) => {
  for (const type of ['city', 'place', 'person', 'country', 'dish', 'species', 'organisation', 'event', 'work', 'other']) expect(descriptionFits(type, description)).toBe(false);
});
it('reviews other entities and same-QID replacements, listing every merge', async () => {
  for (const entities of [[{ ...city, type: 'other' }], [city, { ...city, id: 'kaki:second' }], [city, { ...city, id: 'wd:Q3114' }]]) {
    const dir = bank(); writeFileSync(join(dir, 'facts/entities.jsonl'), entities.map((e) => JSON.stringify(e)).join('\n'));
    const result = await resolveEntities(dir, false, () => Promise.resolve({ ok: true, json: () => Promise.resolve({ search: recorded('canberra').search.slice(0, 1) }) }), rate());
    expect(result.replacements).toEqual({});
    expect(result.review).toHaveLength(entities.filter((e) => e.id.startsWith('kaki:')).length);
    if (entities.length > 1) for (const row of result.review) expect(row.reason).toMatch(/merge requires review: (?:kaki:|wd:)/);
    expect(readdirSync(dir)).not.toContain('review');
  }
});
it('rewrites report ids and never creates missing links', async () => {
  const dir = bank(); rmSync(join(dir, 'facts/base-links.json'));
  mkdirSync(join(dir, 'review')); writeFileSync(join(dir, 'review/base-facts.json'), JSON.stringify({ entities: [city.id], [city.id]: { id: city.id } }));
  await resolveEntities(dir, false, () => Promise.resolve({ ok: true, json: () => Promise.resolve({ search: recorded('canberra').search.slice(0, 1) }) }), rate());
  expect(readdirSync(join(dir, 'facts'))).not.toContain('base-links.json');
  expect(JSON.parse(readFileSync(join(dir, 'review/base-facts.json'), 'utf8'))).toEqual({ entities: ['wd:Q3114'], 'wd:Q3114': { id: 'wd:Q3114' } });
});

it('refuses the entire write on a self-loop in the proposed registry', async () => {
  const dir = bank();
  const file = join(dir, 'facts/facts.jsonl');
  const fact = registry.facts[0]; if (!fact) throw new Error('Missing fixture fact');
  writeFileSync(file, JSON.stringify({ ...fact, s: city.id }) + '\n');
  const before = readFileSync(file, 'utf8');
  const entitiesBefore = readFileSync(join(dir, 'facts/entities.jsonl'), 'utf8');
  await expect(resolveEntities(dir, false, () => Promise.resolve({ ok: true, json: () => Promise.resolve({ search: recorded('canberra').search.slice(0, 1) }) }), rate())).rejects.toThrow('self-loop');
  expect(readFileSync(file, 'utf8')).toBe(before);
  expect(readFileSync(join(dir, 'facts/entities.jsonl'), 'utf8')).toBe(entitiesBefore);
  expect(readdirSync(dir)).not.toContain('review');
});

it('simultaneously rewrites distinct subject and object entities while preserving fact ids and links', () => {
  const country = { id: 'kaki:australia', label: 'Australia', aliases: [], type: 'country' };
  const fact = registry.facts[0]; if (!fact) throw new Error('Missing fixture fact');
  const input = { ...registry, entities: [country, city], facts: [{ ...fact, s: country.id }] };
  const before = JSON.stringify(input);
  const result = rewriteEntities(input, { [country.id]: 'wd:Q408', [city.id]: 'wd:Q3114' });
  expect(result.facts).toEqual([{ ...fact, s: 'wd:Q408', o: { entity: 'wd:Q3114' } }]);
  expect(result.baseLinks).toBe(input.baseLinks);
  expect(JSON.stringify(input)).toBe(before);
});
