// The only file-system boundary for the build-only registry (RZ-027, RZ-036).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ApprovedSource, BaseManifest, Entity, Fact, FactsRegistry, Relation } from '../src/facts';
import { duplicateJsonKey } from '../src/text';

const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every(text);
const nullableText = (v: unknown): boolean => v === null || text(v);
function field(v: Record<string, unknown>, key: string, valid: (value: unknown) => boolean): boolean {
  if (!valid(v[key])) throw new Error(`invalid shape: ${key}`);
  return true;
}
function shape(v: unknown): v is Record<string, unknown> {
  if (!record(v)) throw new Error('invalid shape: record');
  return true;
}
function entity(v: unknown): v is Entity {
  return shape(v) && field(v, 'id', (id) => text(id) && /^(?:wd:Q[1-9]\d*|kaki:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(id)) && field(v, 'label', text) && field(v, 'aliases', strings) && field(v, 'type', text);
}
function relation(v: unknown): v is Relation {
  return shape(v) && field(v, 'inverse', nullableText) && field(v, 'objectType', (x) => (x === undefined && v.valueKind !== undefined) || text(x) || (strings(x) && x.length > 0)) && field(v, 'valueKind', (x) => x === undefined || (typeof x === 'string' && ['year', 'number', 'text'].includes(x))) && field(v, 'wikidata', nullableText) && field(v, 'volatile', (x) => typeof x === 'boolean') && field(v, 'manyValued', (x) => typeof x === 'boolean');
}
function source(v: unknown): v is ApprovedSource {
  return shape(v) && field(v, 'org', text) && field(v, 'domain', (x) => text(x) && /^(?:\*\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(x)) && field(v, 'tier', (x) => x === 1 || x === 2) && field(v, 'pathPrefix', (x) => x === undefined || (text(x) && x.startsWith('/')));
}
function fact(v: unknown): v is Fact {
  if (!shape(v)) return false;
  for (const key of ['id', 's', 'p']) field(v, key, text);
  field(v, 'o', (o) => record(o) && ((text(o.entity) && o.value === undefined) || (text(o.value) && o.entity === undefined && ['year', 'number', 'text'].includes(String(o.kind)))));
  field(v, 'sources', (x) => Array.isArray(x) && x.every((s: unknown) => {
    if (!shape(s)) return false;
    for (const key of ['url', 'quote', 'fetchedAt', 'sha256']) field(s, key, (x) => typeof x === 'string');
    return field(s, 'tier', (x) => x === 1 || x === 2);
  }));
  for (const key of ['checkedAt', 'asOf', 'recheckBy']) field(v, key, (x) => x === undefined || x === null || typeof x === 'string');
  return field(v, 'verdicts', (x) => x === undefined || text(x));
}
function manifest(v: unknown): v is BaseManifest {
  return shape(v) && field(v, 'ids', strings) && field(v, 'count', (x) => typeof x === 'number' && Number.isInteger(x)) && field(v, 'sha256', (x) => typeof x === 'string');
}
function guarded<T>(value: unknown, where: string, guard: (v: unknown) => v is T): T {
  try {
    if (!guard(value)) throw new Error('invalid shape: collection');
    return value;
  } catch (error) { throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`, { cause: error }); }
}
function parse(text: string, where: string): unknown {
  try {
    const duplicate = duplicateJsonKey(text);
    if (duplicate !== null) throw new Error(`duplicate key ${duplicate}`);
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw new Error(`${where}: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}
function json<T>(dir: string, name: string, guard: (v: unknown) => v is T): T {
  const file = join(dir, name);
  const value = parse(readFileSync(file, 'utf8'), file);
  return guarded(value, file, (v): v is T => {
    if (!guard(v)) throw new Error(`invalid shape: ${name.replace(/\.json$/, '')}`);
    return true;
  });
}
function jsonl<T extends { readonly id: string }>(dir: string, name: string, guard: (v: unknown) => v is T): T[] {
  const file = join(dir, name); const result: T[] = []; const seen = new Set<string>();
  readFileSync(file, 'utf8').split(/\r?\n/).forEach((line, at) => {
    if (!line.trim()) return;
    const where = `${file}:${String(at + 1)}`;
    const value = guarded(parse(line, where), where, guard);
    if (seen.has(value.id)) throw new Error(`${where}: duplicate id ${value.id}`);
    seen.add(value.id); result.push(value);
  });
  return result;
}
function baseLinks(dir: string): Record<string, unknown> {
  const file = join(dir, 'base-links.json');
  if (!existsSync(file)) return {};
  const contents = readFileSync(file, 'utf8');
  return contents.trim() ? guarded(parse(contents, file), file, record) : {};
}
export function readFacts(dir: string): { registry: FactsRegistry; manifest: BaseManifest } {
  const types = json(dir, 'types.json', strings);
  const entities = jsonl(dir, 'entities.jsonl', entity);
  const relations = json(dir, 'relations.json', (v): v is Record<string, Relation> => record(v) && Object.values(v).every(relation));
  const sources = json(dir, 'sources.json', (v): v is ApprovedSource[] => Array.isArray(v) && v.every(source));
  for (const e of entities) if (!types.includes(e.type)) throw new Error(`${join(dir, 'entities.jsonl')}: undeclared type ${e.type} for ${e.id}`);
  for (const [id, r] of Object.entries(relations)) {
    if (!(typeof r.objectType === 'string' ? [r.objectType] : r.objectType ?? []).every((t) => types.includes(t))) throw new Error(`${join(dir, 'relations.json')}: undeclared objectType for ${id}`);
    if (r.inverse !== null && relations[r.inverse]?.inverse !== id) throw new Error(`${join(dir, 'relations.json')}: inverse for ${id} must be declared and reciprocal`);
  }
  return { registry: { baseLinks: baseLinks(dir), datasets: json(dir, 'datasets.json', (v): v is FactsRegistry['datasets'] => Array.isArray(v) && v.every((d: unknown) => shape(d) && field(d, 'dataset', text) && field(d, 'idPrefix', text))), types, entities, relations, sources, facts: jsonl(dir, 'facts.jsonl', fact) }, manifest: json(dir, 'base-manifest.json', manifest) };
}
