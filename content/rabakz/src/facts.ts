// Build-only fact graph checks (RZ-027, RZ-028, RZ-036). No I/O or clock.
import { SLUG_PATTERN } from './schema';
import { optionKey } from './text';
import type { Problem, ValidQuestion } from './validate';

export interface Entity {
  readonly id: string;
  readonly label: string;
  readonly aliases: readonly string[];
  readonly type: string;
}
export interface Relation {
  readonly inverse: string | null;
  readonly objectType?: string | readonly string[];
  readonly valueKind?: 'year' | 'number' | 'text';
  readonly wikidata: string | null;
  readonly volatile: boolean;
  readonly manyValued: boolean;
}
export interface FactSource {
  readonly url: string;
  readonly finalUrl?: string;
  readonly quote: string;
  readonly tier: 1 | 2;
  readonly fetchedAt: string;
  readonly sha256: string;
}
export interface Fact {
  readonly id: string;
  readonly s: string;
  readonly p: string;
  readonly o: { readonly entity: string } | { readonly value: string; readonly kind: 'year' | 'number' | 'text' };
  readonly sources: readonly FactSource[];
  readonly checkedAt?: string | null;
  readonly asOf?: string | null;
  readonly recheckBy?: string | null;
  readonly verdicts?: string;
}
export interface ApprovedSource {
  readonly domain: string;
  readonly org: string;
  readonly tier: 1 | 2;
  readonly pathPrefix?: string;
}
export interface BaseManifest {
  readonly ids: readonly string[];
  readonly count: number;
  readonly sha256: string;
}
export interface FactsRegistry {
  readonly baseLinks?: Readonly<Record<string, unknown>>;
  readonly datasets: readonly { readonly dataset: string; readonly idPrefix: string }[];
  readonly types: readonly string[];
  readonly entities: readonly Entity[];
  readonly relations: Readonly<Record<string, Relation>>;
  readonly facts: readonly Fact[];
  readonly sources: readonly ApprovedSource[];
}
export interface FactQuestion extends ValidQuestion {
  readonly category: string;
  readonly file: string;
}
export function effectiveFactId(q: Pick<FactQuestion, 'id' | 'factId'>, registry: FactsRegistry): string | undefined {
  const link = registry.baseLinks?.[q.id];
  return q.factId ?? (typeof link === 'string' ? link : undefined);
}

export type FactRule = 'base-link-bad' | 'base-link-double' | 'dataset-unknown' | 'fact-object-type' | 'fact-id-bad' | 'base-missing' | 'base-manifest-bad' | 'fact-missing' | 'fact-unknown' |
  'fact-variant-bad' | 'entity-unknown' | 'relation-unknown' | 'fact-unsourced' | 'fact-tier' |
  'fact-volatile' | 'fact-repeat' | 'fact-conflict' | 'entity-overuse' | 'fact-orphan';

// Explicit suffixes used by the approved vocabulary. Unknown suffixes use the ordinary
// one-label rule; approval is still exact, never an arbitrary last-two-label allow-list.
const TWO_LABEL_SUFFIXES = new Set(['gov.sg', 'edu.sg', 'com.sg', 'org.sg', 'net.sg',
  'co.uk', 'ac.uk', 'org.uk', 'gov.uk', 'com.au', 'edu.au', 'co.nz', 'co.jp']);
export function registrableDomain(host: string): string {
  const labels = host.toLowerCase().replace(/\.$/, '').split('.');
  const suffix = labels.slice(-2).join('.');
  return labels.slice(TWO_LABEL_SUFFIXES.has(suffix) ? -3 : -2).join('.');
}
// Restricted HTTPS parser for source addresses: no credentials, IPs or non-standard ports.
// Paths are decoded and dot segments resolved before scoped approval, without browser APIs.
function sourceAddress(url: string): { hostname: string; pathname: string } | undefined {
  const match = /^https:\/\/([a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.?)(?::443)?(\/[^?#\s]*)?(?:[?#][^\s]*)?$/i.exec(url);
  if (!match || url.includes('\\')) return undefined;
  const hostname = (match[1] ?? '').toLowerCase().replace(/\.$/, '');
  if (!hostname.includes('.') || hostname.split('.').some((part) => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(part))) return undefined;
  let path: string;
  try { path = decodeURIComponent(match[2] ?? '/'); } catch { return undefined; }
  for (const c of path) if (c.charCodeAt(0) <= 32 || c === '\\') return undefined;
  const parts: string[] = [];
  for (const part of path.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return { hostname, pathname: '/' + parts.join('/') };
}
export function approvedSource(url: string, sources: readonly ApprovedSource[]): ApprovedSource | undefined {
  const parsed = sourceAddress(url);
  if (!parsed) return undefined;
  const host = parsed.hostname;
  // Prefer a specific rule to a wildcard (for example, NLB's scoped path).
  const candidates = sources.filter((source) => {
    const domain = source.domain.toLowerCase();
    const matches = domain.startsWith('*.')
      ? host.endsWith(`.${domain.slice(2)}`) && registrableDomain(host).endsWith(`.${domain.slice(2)}`)
      : registrableDomain(host) === registrableDomain(domain) &&
        (domain === registrableDomain(domain) || host === domain || host.endsWith(`.${domain}`));
    return matches;
  });
  const specific = candidates.filter((s) => !s.domain.startsWith('*.'));
  return (specific.length ? specific : candidates).find((s) => s.pathPrefix === undefined ||
    parsed.pathname === s.pathPrefix || parsed.pathname.startsWith(`${s.pathPrefix}/`));
}

const date = (value: string | null | undefined): boolean => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const year = Number(value.slice(0, 4)); const month = Number(value.slice(5, 7)); const day = Number(value.slice(8));
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= (days[month - 1] ?? 0);
};
const objectKey = (f: Fact): string => 'entity' in f.o ? `e:${f.o.entity}` : `v:${optionKey(f.o.value)}`;
export function factKey(fact: Fact, relations: FactsRegistry['relations']): string {
  const direct = JSON.stringify([fact.s, fact.p, objectKey(fact)]);
  const inverse = relations[fact.p]?.inverse;
  if (!inverse || !('entity' in fact.o)) return direct;
  const reverse = JSON.stringify([fact.o.entity, inverse, `e:${fact.s}`]);
  return direct < reverse ? direct : reverse;
}

/** Hash is supplied by the caller, like the pure bank builder's hash function. */
export function validateFacts(bank: readonly FactQuestion[], registry: FactsRegistry,
  manifest: BaseManifest, hash: (text: string) => string): Problem[] {
  const problems: Problem[] = [];
  const report = (rule: FactRule, file: string, message: string,
    severity: Problem['severity'] = 'error', question?: string): void => {
    problems.push({ rule, severity, file, message, ...(question === undefined ? {} : { question }) });
  };
  const base = new Set(manifest.ids);
  if (manifest.count !== manifest.ids.length || base.size !== manifest.ids.length ||
      manifest.ids.some((id, i) => i > 0 && id <= (manifest.ids[i - 1] ?? '')) ||
      manifest.sha256 !== hash(manifest.ids.join('\n'))) {
    report('base-manifest-bad', 'facts/base-manifest.json', 'count, sorted unique ids or sha256 does not match');
  }
  const rawQuestions = new Map(bank.map((q) => [q.id, q]));
  const factIds = new Set(registry.facts.map((f) => f.id));
  for (const [id, link] of Object.entries(registry.baseLinks ?? {})) {
    if (!base.has(id) || typeof link !== 'string' || !factIds.has(link)) report('base-link-bad', 'facts/base-links.json', `invalid base link ${id}`, 'error', id);
    if (rawQuestions.get(id)?.factId !== undefined) report('base-link-double', 'facts/base-links.json', `question ${id} has both a link and factId`, 'error', id);
  }
  bank = bank.map((q) => { const factId = effectiveFactId(q, registry); return factId === undefined ? q : { ...q, factId }; });
  const questions = new Map(bank.map((q) => [q.id, q]));
  for (const id of manifest.ids) if (!questions.has(id)) {
    report('base-missing', 'facts/base-manifest.json', `base question ${id} is missing (RZ-036)`, 'error', id);
  }
  const facts = new Map(registry.facts.map((f) => [f.id, f]));
  const entities = new Map(registry.entities.map((e) => [e.id, e]));
  const uses = new Map<string, FactQuestion[]>();
  for (const q of bank) {
    const source = q.source;
    if (!base.has(q.id) && source.kind === 'dataset' && !registry.datasets.some((d) => d.dataset === source.dataset && q.id.startsWith(d.idPrefix))) report('dataset-unknown', q.file, 'new dataset question needs an approved dataset and its id prefix', 'error', q.id);
    if (!q.factId) {
      if (q.source.kind === 'original' && !base.has(q.id)) report('fact-missing', q.file, 'new original question needs factId', 'error', q.id);
    } else {
      const list = uses.get(q.factId) ?? [];
      list.push(q); uses.set(q.factId, list);
      if (!facts.has(q.factId)) report('fact-unknown', q.file, `unknown fact ${q.factId}`, 'error', q.id);
    }
  }
  for (const q of bank) if (q.variantOf !== undefined) {
    const other = questions.get(q.variantOf);
    const a = facts.get(q.factId ?? ''); const b = facts.get(other?.factId ?? '');
    if (other === undefined || other.id === q.id || !a || !b || factKey(a, registry.relations) !== factKey(b, registry.relations)) {
      report('fact-variant-bad', q.file, 'variantOf must name another question on the same fact or its inverse', 'error', q.id);
    }
  }
  const isBaseFact = (f: Fact): boolean => {
    const refs = uses.get(f.id) ?? [];
    return refs.length > 0 && refs.every((q) => base.has(q.id));
  };
  for (const f of registry.facts) {
    const file = `facts/facts.jsonl ${f.id}`;
    const refs = uses.get(f.id) ?? [];
    if (!refs.length) report('fact-orphan', file, 'no question uses this fact', 'warning');
    if (!entities.has(f.s) || ('entity' in f.o && !entities.has(f.o.entity))) report('entity-unknown', file, 'subject or object entity is undeclared');
    if (!SLUG_PATTERN.test(f.id)) report('fact-id-bad', file, 'fact id must match SLUG_PATTERN');
    const relation = registry.relations[f.p];
    const object = f.o;
    const objectType = 'entity' in object ? entities.get(object.entity)?.type : object.kind;
    const allowed = relation ? (typeof relation.objectType === 'string' ? [relation.objectType] : relation.objectType ?? []) : [];
    const matches = 'entity' in object ? relation?.valueKind === undefined && allowed.includes(objectType ?? '') : object.kind === (relation?.valueKind ?? (allowed.includes(object.kind) ? object.kind : undefined));
    if (relation && (objectType !== undefined || ('entity' in object && relation.valueKind !== undefined)) && !matches) report('fact-object-type', file, 'object type does not match relation objectType');
    if (!relation) report('relation-unknown', file, `unknown relation ${f.p}`);
    const trusted = isBaseFact(f);
    if (!trusted) {
      const approved = f.sources.map((s) => approvedSource(s.url, registry.sources));
      if (!f.sources.length || !date(f.checkedAt) || f.sources.some((s, i) => !s.quote.trim() || !approved[i] || (!date(s.fetchedAt) || !/^[a-f0-9]{64}$/.test(s.sha256)))) {
        report('fact-unsourced', file, 'needs a quoted approved source, checkedAt, fetchedAt and page sha256');
      }
      // Domain tier is authoritative; a self-declared tier cannot upgrade a source.
      if (f.sources.length && (f.sources.some((s, i) => approved[i] && approved[i].tier !== s.tier) ||
          (!approved.some((s) => s?.tier === 1) && new Set(approved.filter((s) => s?.tier === 2).map((s) => s?.org)).size < 2))) {
        report('fact-tier', file, 'needs one tier 1 source or tier 2 sources on two different organisations, with matching tiers');
      }
    }
    if (!trusted && relation?.volatile && (!date(f.asOf) || !date(f.recheckBy) || (f.asOf ?? '') > (f.recheckBy ?? ''))) report('fact-volatile', file, 'volatile fact needs ordered asOf and recheckBy dates');
  }
  const groups = new Map<string, FactQuestion[]>();
  const overuse = new Map<string, Set<string>>();
  for (const q of bank) {
    const f = facts.get(q.factId ?? ''); if (!f) continue;
    const key = factKey(f, registry.relations);
    const earlier = groups.get(key) ?? [];
    for (const other of earlier) {
      if (q.variantOf === other.id || other.variantOf === q.id) continue;
      report('fact-repeat', q.file, `same fact as ${other.id} without variantOf`, base.has(q.id) && base.has(other.id) ? 'warning' : 'error', q.id);
    }
    earlier.push(q); groups.set(key, earlier);
    for (const entity of new Set([f.s, ...('entity' in f.o ? [f.o.entity] : [])])) {
      const k = JSON.stringify([q.category, entity]);
      const set = overuse.get(k) ?? new Set<string>(); set.add(q.id); overuse.set(k, set);
    }
  }
  for (const [key, ids] of overuse) if (ids.size > ENTITY_CAP) report('entity-overuse', 'src/questions', `${key} used by ${String(ids.size)} questions (cap ${String(ENTITY_CAP)})`, 'warning');
  const claims = new Map<string, { fact: Fact; object: string }[]>();
  const reported = new Set<string>();
  for (const b of registry.facts) {
    const sides = [{ subject: b.s, relation: b.p, object: objectKey(b) }];
    const inverse = registry.relations[b.p]?.inverse;
    if (inverse && 'entity' in b.o) sides.push({ subject: b.o.entity, relation: inverse, object: `e:${b.s}` });
    for (const side of sides) {
      if (registry.relations[side.relation]?.manyValued) continue;
      const key = JSON.stringify([side.subject, side.relation]);
      const earlier = claims.get(key) ?? [];
      for (const a of earlier) {
        const pair = JSON.stringify([a.fact.id, b.id].sort());
        if (a.fact.id === b.id || a.object === side.object || reported.has(pair)) continue;
        reported.add(pair);
        report('fact-conflict', `facts/facts.jsonl ${b.id}`, `different object from ${a.fact.id} for the same subject and relation`, isBaseFact(a.fact) && isBaseFact(b) ? 'warning' : 'error');
      }
      earlier.push({ fact: b, object: side.object }); claims.set(key, earlier);
    }
  }
  return problems;
}

export const ENTITY_CAP = 3;
