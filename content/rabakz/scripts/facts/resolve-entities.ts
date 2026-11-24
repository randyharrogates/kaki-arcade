// RZ-028, D-504: authoring-time resolution only. Never imported by the build.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { BaseManifest, Entity, Fact, FactQuestion, FactsRegistry } from '../../src/facts';
import { validateFacts } from '../../src/facts';
import { sha256 } from '../io';
import { loadGraph } from './load';
import { readFacts } from '../facts-io';
import { resolve } from './resolve';
import type { Fetch, RateLimit } from './resolve';

export interface Candidate { id: string; label: string; description: string; exactLabel: boolean; exactAlias: boolean }
export interface Resolution { entity: string; candidates: readonly Candidate[]; reason?: string }
const descriptions: Readonly<Record<string, RegExp>> = {
  person: /\b(person|politician|poet|writer|singer|composer|actor|actress|athlete|swimmer|player|designer|botanist|naturalist|governor|minister)\b/i,
  country: /\b(country|sovereign state|republic|kingdom)\b/i,
  city: /\b(city|town|capital)\b/i,
  place: /\b(city|town|island|river|reservoir|hill|mountain|park|garden|building|bridge|airport|district|region|strait|road|street|museum|theatre|stadium|monument|temple|village|peninsula|waterfall|landmark)\b/i,
  dish: /\b(food|dish|cake|pastry|drink|beverage|bread|soup|sauce|dessert|pancake|noodle|rice|coffee|tea|sandwich|confection)\b/i,
  species: /\b(species|genus|family of|plant|bird|mammal|fish|reptile|flower|tree|animal|orchid|hybrid)\b/i,
  organisation: /\b(organisation|organization|agency|company|association|team|club|board|institution|service|authority|airline|school)\b/i,
  event: /\b(event|festival|holiday|race|games|competition|championship|war|battle|ceremony|parade|election)\b/i,
  work: /\b(song|film|movie|play|poem|book|novel|series|show|painting|sculpture|anthem|pledge|artwork)\b/i,
};
/** Conservative: unrecognised descriptions/types also require human review. */
export function descriptionFits(type: string, description: string): boolean {
  if (type === 'other' || /\b(?:Wikimedia|disambiguation|list|category|template|family name|given name|surname)\b/i.test(description)) return false;
  const own = descriptions[type];
  const head = description.split(/ at | in | of | from | for | on |,/i)[0] ?? description;
  if (!own?.test(head)) return false;
  // Classify the head, not contextual mentions such as "airport in Canberra".
  return !Object.entries(descriptions).some(([other, pattern]) => other !== type &&
    !(['city', 'place'].includes(type) && ['city', 'place'].includes(other)) && pattern.test(head));
}
export function chooseEntity(entity: Entity, candidates: readonly Candidate[]): Candidate | undefined {
  const exact = candidates.filter((c) => (c.exactLabel || c.exactAlias) && descriptionFits(entity.type, c.description));
  const one = exact[0];
  return exact.length === 1 && one && /^wd:Q[1-9]\d*$/.test(one.id) && descriptionFits(entity.type, one.description) ? one : undefined;
}

/** Pure, simultaneous substitution; input objects are never mutated. */
export function rewriteEntities(registry: FactsRegistry, replacements: Readonly<Record<string, string>>): FactsRegistry {
  const id = (value: string) => replacements[value] ?? value;
  for (const [from, to] of Object.entries(replacements)) {
    if (!from.startsWith('kaki:') || !/^wd:Q[1-9]\d*$/.test(to) || !registry.entities.some((e) => e.id === from)) throw new Error(`Invalid entity replacement ${from} -> ${to}`);
  }
  const merged = new Map<string, Entity>();
  for (const e of registry.entities) {
    const key = id(e.id); const previous = merged.get(key);
    if (previous && previous.type !== e.type) throw new Error(`Conflicting entity types for ${key}`);
    merged.set(key, previous ? { ...previous, aliases: [...new Set([...previous.aliases, e.label, ...e.aliases])].filter((a) => a !== previous.label).sort() } : { ...e, id: key });
  }
  const facts: Fact[] = registry.facts.map((f) => ({ ...f, s: id(f.s), o: 'entity' in f.o ? { entity: id(f.o.entity) } : { ...f.o } }));
  return { ...registry, entities: [...merged.values()], facts };
}

/** Stage every file before replacing any, and restore originals on a rename failure.
 * Individual replacements are atomic renames; no multi-file filesystem transaction exists.
 */
export function atomicWrite(files: ReadonlyMap<string, string>): void {
  const token = randomUUID(); const old = new Map<string, string>(); const done: string[] = [];
  try {
    for (const [file, data] of files) {
      try { old.set(file, readFileSync(file, 'utf8')); } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
      writeFileSync(`${file}.${token}.tmp`, data, { flag: 'wx' });
    }
    for (const file of files.keys()) { renameSync(`${file}.${token}.tmp`, file); done.push(file); }
  } catch (error) {
    for (const file of done.reverse()) {
      const prior = old.get(file);
      if (prior === undefined) rmSync(file); else { writeFileSync(`${file}.${token}.restore`, prior); renameSync(`${file}.${token}.restore`, file); }
    }
    throw error;
  } finally { for (const file of files.keys()) rmSync(`${file}.${token}.tmp`, { force: true }); }
}
export function validateRewrite(original: FactsRegistry, rewritten: FactsRegistry, questions: readonly FactQuestion[], manifest: BaseManifest): void {
  const errors = (r: FactsRegistry) => validateFacts(questions, r, manifest, sha256).filter((p) => p.severity === 'error');
  const before = new Set(errors(original).map((p) => JSON.stringify(p)));
  const added = errors(rewritten).filter((p) => !before.has(JSON.stringify(p)));
  if (added.length || rewritten.facts.some((f) => 'entity' in f.o && f.s === f.o.entity)) throw new Error(`Refusing entity rewrite: self-loop or new validation error ${JSON.stringify(added)}`);
}

export async function resolveEntities(bank: string, dryRun: boolean, fetch: Fetch, rate?: RateLimit) {
  const { registry, manifest } = readFacts(join(bank, 'facts'));
  const rejectedFile = join(bank, 'review/base-entities-integrator.json');
  const rejected = existsSync(rejectedFile) ? (JSON.parse(readFileSync(rejectedFile, 'utf8')) as { rejected: { entity: string; rejectedMatch: string; reason: string }[] }).rejected : [];
  const replacements: Record<string, string> = {}; const review: Resolution[] = [];
  const pending: { entity: Entity; chosen: Candidate; candidates: Candidate[] }[] = [];
  const local = registry.entities.filter((e) => e.id.startsWith('kaki:'));
  let failures = 0;
  for (const entity of local) {
    let candidates: Candidate[] = [];
    try {
      const result = await resolve(entity.label, [], fetch, rate) as { entities: Candidate[]; truncated: boolean };
      candidates = result.entities;
      const chosen = !result.truncated && chooseEntity(entity, candidates);
      const rejection = chosen && rejected.find((r) => r.entity === entity.id && r.rejectedMatch === chosen.id);
      if (rejection) review.push({ entity: entity.id, candidates, reason: `previously rejected ${rejection.rejectedMatch}: ${rejection.reason}` });
      else if (chosen) pending.push({ entity, chosen, candidates });
      else review.push({ entity: entity.id, candidates, reason: result.truncated ? 'truncated search' : 'ambiguous, unmatched or description/type requires review' });
    } catch (e) { failures++; review.push({ entity: entity.id, candidates, reason: e instanceof Error ? e.message : String(e) }); }
  }
  const writeReview = () => {
    mkdirSync(join(bank, 'review'), { recursive: true });
    atomicWrite(new Map([[join(bank, 'review/base-entities.json'), JSON.stringify(review, null, 2) + '\n']]));
  };
  if (local.length && failures === local.length) { if (!dryRun) writeReview(); throw new Error('Every Wikidata fetch failed'); }
  for (const { entity, chosen, candidates } of pending) {
    const collisions = [...registry.entities.filter((e) => e.id === chosen.id).map((e) => e.id),
      ...pending.filter((p) => p.entity.id !== entity.id && p.chosen.id === chosen.id).map((p) => p.entity.id)];
    if (collisions.length) review.push({ entity: entity.id, candidates, reason: `merge requires review: ${collisions.join(', ')}${registry.entities.some((e) => e.id === chosen.id && e.type !== entity.type) ? ' (different type)' : ''}` });
    else replacements[entity.id] = chosen.id;
  }
  if (!Object.keys(replacements).length) { if (!dryRun) writeReview(); return { dryRun, replacements, review }; }
  const rewritten = rewriteEntities(registry, replacements);
  validateRewrite(registry, rewritten, loadGraph(bank).questions, manifest);
  const files = new Map<string, string>();
  const jsonl = (rows: readonly unknown[]) => rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : '');
  files.set(join(bank, 'facts/entities.jsonl'), jsonl(rewritten.entities));
  files.set(join(bank, 'facts/facts.jsonl'), jsonl(rewritten.facts));
  const reportFile = join(bank, 'review/base-facts.json');
  if (existsSync(reportFile)) {
    const replace = (value: unknown): unknown => {
      if (typeof value === 'string') return replacements[value] ?? value;
      if (Array.isArray(value)) return value.map(replace);
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [replacements[k] ?? k, replace(v)]));
      return value;
    };
    files.set(reportFile, JSON.stringify(replace(JSON.parse(readFileSync(reportFile, 'utf8'))), null, 2) + '\n');
  }
  if (!dryRun) {
    mkdirSync(join(bank, 'review'), { recursive: true });
    atomicWrite(files);
  }
  if (!dryRun) writeReview();
  return { dryRun, replacements, review };
}
