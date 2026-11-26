// Deterministic intake gates (RZ-027–029, RZ-036). Observations and dates are supplied.
import type { Entity, Fact, FactSource } from '../../src/facts';
import { ENTITY_CAP, approvedSource, validateFacts } from '../../src/facts';
import type { SourceQuestion } from '../../src/schema';
import { SLUG_PATTERN } from '../../src/schema';
import { optionKey, duplicateJsonKey } from '../../src/text';
import { validateSourceFile } from '../../src/validate';
import type { ValidationContext, ValidQuestion } from '../../src/validate';
import { html5Entities } from './html5-entities';
import { checkFact, coverage, localResolve } from './graph';
import type { Graph } from './graph';
import type { similar } from './embeddings';

export interface Candidate {
  readonly candidateId: string;
  readonly question: Omit<SourceQuestion, 'id' | 'factId' | 'variantOf' | 'authoring'> & { readonly category: string };
  readonly authoring: { readonly batch: string; readonly writer: string };
  readonly fact: Pick<Fact, 's' | 'p' | 'o' | 'asOf' | 'recheckBy'>;
  readonly entities?: readonly Entity[];
  readonly sources: readonly { readonly url: string; readonly quote: string }[];
  readonly variantOf?: string;
  readonly variantReason?: string;
}
export interface Fault { readonly check: string; readonly reason: string; readonly outcome: 'review' | 'rejected' }
export interface Verdict { readonly question: string; readonly check: string; readonly model: string; readonly verdict: 'pass' | 'fail' | 'unsure'; readonly reason: string; readonly at: string }
export interface Observation {
  readonly pages: ReadonlyMap<string, { readonly text?: string; readonly error?: string; readonly finalUrl?: string }>;
  readonly claims?: unknown;
  readonly claimsError?: string;
  readonly similarity: Awaited<ReturnType<typeof similar>>;
}
export interface Result {
  readonly candidateId: string;
  readonly outcome: 'accepted' | 'review' | 'rejected' | 'already-accepted';
  readonly faults: readonly Fault[];
  readonly fact?: Fact;
  readonly question?: SourceQuestion;
  readonly entities?: readonly Entity[];
  readonly similarity?: Observation['similarity'];
}
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
export function candidateShape(v: unknown, batch: string): string[] {
  if (!record(v)) return ['candidate must be an object'];
  const faults: string[] = [];
  if (Object.keys(v).some((k) => !['candidateId', 'question', 'authoring', 'fact', 'entities', 'sources', 'variantOf', 'variantReason'].includes(k))) faults.push('unknown candidate field');
  if (record(v.question) && ['id', 'factId', 'variantOf', 'authoring'].some((k) => v.question && record(v.question) && v.question[k] !== undefined)) faults.push('question ids and provenance are assigned by intake');
  if (!text(v.candidateId) || !SLUG_PATTERN.test(v.candidateId)) faults.push('candidateId must be a slug');
  if (!record(v.question) || !text(v.question.category)) faults.push('question needs a category');
  if (!record(v.authoring) || v.authoring.batch !== batch || !text(v.authoring.writer)) faults.push('authoring needs matching batch and writer');
  if (!record(v.fact) || !text(v.fact.s) || !text(v.fact.p) || !record(v.fact.o) ||
      !((text(v.fact.o.entity) && v.fact.o.value === undefined) || (text(v.fact.o.value) && v.fact.o.entity === undefined && ['year', 'number', 'text'].includes(String(v.fact.o.kind))))) faults.push('fact needs s, p and an entity or typed value object');
  if (!Array.isArray(v.sources) || !v.sources.length || !v.sources.every((s: unknown) => record(s) && text(s.url) && text(s.quote))) faults.push('sources needs non-empty url/quote records');
  if (v.entities !== undefined && (!Array.isArray(v.entities) || !v.entities.every((e: unknown) => record(e) && text(e.id) && /^(?:wd:Q[1-9]\d*|kaki:[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(e.id) && text(e.label) && text(e.type) && Array.isArray(e.aliases) && e.aliases.every(text)))) faults.push('invalid new entities');
  if (v.variantOf !== undefined && (!text(v.variantOf) || !SLUG_PATTERN.test(v.variantOf) || !text(v.variantReason))) faults.push('variantOf needs a question id and variantReason');
  return faults;
}
export function canEvaluate(v: unknown): v is Candidate {
  return record(v) && typeof v.candidateId === 'string' && record(v.question) &&
    typeof v.question.category === 'string' && typeof v.question.prompt === 'string' && typeof v.question.answer === 'string' &&
    Array.isArray(v.question.options) && v.question.options.every((o: unknown) => typeof o === 'string') &&
    record(v.authoring) && typeof v.authoring.writer === 'string' && typeof v.authoring.batch === 'string' &&
    record(v.fact) && Array.isArray(v.sources) && v.sources.every((s: unknown) => record(s) && typeof s.url === 'string' && typeof s.quote === 'string');
}
export function parseVerdicts(input: string, ids: ReadonlySet<string>): { verdicts: Verdict[]; errors: string[] } {
  const verdicts: Verdict[] = []; const errors: string[] = [];
  input.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    try {
      const v: unknown = JSON.parse(line);
      if (duplicateJsonKey(line) !== null || !record(v) || !['question', 'check', 'model', 'reason', 'at'].every((k) => text(v[k])) ||
          !['entailment', 'distractors', 'corroboration', 'blind-solve', 'human-review'].includes(String(v.check)) || !['pass', 'fail', 'unsure'].includes(String(v.verdict)) ||
          !/^\d{4}-\d\d-\d\dT/.test(String(v.at)) || !Number.isFinite(Date.parse(String(v.at)))) throw new Error('invalid verdict fields');
      if (!ids.has(String(v.question))) throw new Error(`unknown candidate ${String(v.question)}`);
      verdicts.push(v as unknown as Verdict);
    } catch (e) { errors.push(`line ${String(i + 1)}: ${e instanceof Error ? e.message : String(e)}`); }
  });
  return { verdicts, errors };
}
export const normaliseQuote = (s: string): string => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
export function extractText(html: string): string {
  const stripped = html.replace(/<!--[\s\S]*?(?:-->|$)/g, ' ').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, ' ').replace(/<\/?(?:p|div|br|hr|li|ul|ol|tr|td|th|table|h[1-6]|section|article|header|footer|blockquote|dd|dt)\b[^>]*>/gi, ' ').replace(/<[^>]*>/g, '');
  return stripped.replace(/&(#(?:x[0-9a-f]+|[0-9]+);?|[a-z][a-z0-9]*;?)/gi, (whole: string, key: string) => {
    if (!key.startsWith('#')) {
      for (let length = key.length; length > 0; length--) {
        const value = html5Entities[key.slice(0, length)];
        if (value !== undefined) return value + key.slice(length);
      }
      return whole;
    }
    const n = key[1]?.toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : parseInt(key.slice(1), 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '\ufffd';
  }).replace(/\s+/g, ' ').trim();
}
export const quoteFound = (text: string, quote: string): boolean => Boolean(quote.trim()) && normaliseQuote(text).includes(normaliseQuote(quote));
/** Extract current values; evaluation separately rejects malformed property payloads. */
export function currentClaimValues(data: unknown, property: string): string[] | undefined {
  if (!record(data) || !record(data.claims) || !Array.isArray(data.claims[property])) return undefined;
  const claims = data.claims[property].filter(record);
  const preferred = claims.filter((c) => c.rank === 'preferred');
  const current = preferred.length ? preferred : claims.filter((c) => c.rank === 'normal' && !(record(c.qualifiers) && c.qualifiers.P582 !== undefined));
  const values = current.flatMap((c) => {
    if (!record(c.mainsnak) || c.mainsnak.snaktype !== 'value' || !record(c.mainsnak.datavalue)) return [];
    const v = c.mainsnak.datavalue.value;
    if (record(v) && text(v.id)) return [`wd:${v.id}`];
    if (record(v) && text(v.time)) return [v.time.replace(/^\+/, '').slice(0, 4)];
    if (record(v) && text(v.amount)) return [v.amount.replace(/^\+/, '')];
    return typeof v === 'string' || typeof v === 'number' ? [String(v)] : [];
  });
  return values.length ? values : undefined;
}
export function questionFor(c: Candidate, id: string, factId: string): ValidQuestion {
  const question = { ...c.question };
  Reflect.deleteProperty(question, 'category');
  return { id, ...question, factId, source: question.source ?? { kind: 'original', note: `Check: ${c.sources[0]?.url ?? 'source pending'}` },
    authoring: { ...c.authoring, candidateId: c.candidateId }, ...(c.variantOf ? { variantOf: c.variantOf } : {}) };
}
/** Canonicalise ids, labels and aliases without altering any existing entity. */
export function canonicalCandidate(c: Candidate, graph: Graph): { fact: Candidate['fact']; entities: Entity[] } {
  const entities: Entity[] = []; const replacements = new Map<string, string>();
  for (const e of c.entities ?? []) {
    const matches = new Map([e.id, e.label, ...e.aliases].flatMap((name) => localResolve(name, graph.registry.entities)).map((v) => [v.id, v]));
    if (matches.size > 1) throw new Error(`Ambiguous new entity: ${e.id}`);
    const existing = [...matches.values()][0];
    if (existing && existing.id !== e.id) throw new Error(`Explicit entity ${e.id} shares a label with ${existing.id}`);
    if (existing) replacements.set(e.id, existing.id); else entities.push(e);
  }
  const all = [...graph.registry.entities, ...entities];
  const canonical = (name: string): string => {
    const id = replacements.get(name); if (id) return id;
    const matches = localResolve(name, all); if (matches.length > 1) throw new Error(`Ambiguous entity: ${name}`);
    return matches[0]?.id ?? name;
  };
  return { entities, fact: { ...c.fact, s: canonical(c.fact.s), o: 'entity' in c.fact.o ? { entity: canonical(c.fact.o.entity) } : c.fact.o } };
}
export function evaluate(c: Candidate, graph: Graph, observation: Observation, verdicts: readonly Verdict[], context: ValidationContext,
  today: string, id: string, factId: string, hash: (text: string) => string): Result {
  if (graph.questions.some((q) => q.authoring?.batch === c.authoring.batch && q.authoring.candidateId === c.candidateId)) return { candidateId: c.candidateId, outcome: 'already-accepted', faults: [] };
  const faults: Fault[] = [];
  const fault = (check: string, reason: string, outcome: Fault['outcome'] = 'review'): void => { faults.push({ check, reason, outcome }); };
  if (c.question.source && c.question.source.kind !== 'original') fault('structure', 'source must be original');
  const question = questionFor(c, id, factId);
  const structure = validateSourceFile(`${c.question.category}.json`, { category: c.question.category, title: 'Intake', questions: [{ ...question, ...(c.question.source === undefined ? {} : { source: c.question.source }) }] }, context);
  for (const p of structure.problems) if (p.severity === 'error') fault('structure', `${p.rule}: ${p.message}`);
  const sources: FactSource[] = [];
  const approvals = c.sources.map((s) => approvedSource(s.url, graph.registry.sources));
  for (const [i, s] of c.sources.entries()) {
    const approved = approvals[i]; if (!approved) { fault('source-domain', s.url); continue; }
    const page = observation.pages.get(s.url);
    if (page?.error || page?.text === undefined) fault('source-fetch', `${s.url}: ${page?.error ?? 'not fetched'}`);
    else {
      if (!quoteFound(page.text, s.quote)) fault('source-quote', `${s.url}: quote not found`);
      sources.push({ ...s, ...(page.finalUrl ? { finalUrl: page.finalUrl } : {}), tier: approved.tier, fetchedAt: today, sha256: hash(page.text) });
    }
  }
  if (!approvals.some((s) => s?.tier === 1) && new Set(approvals.filter((s) => s?.tier === 2).map((s) => s?.org)).size < 2) fault('source-tier', 'needs tier 1 or two different organisations');
  let proposed = c.fact; let entities: Entity[] = [];
  try { const canonical = canonicalCandidate(c, graph); proposed = canonical.fact; entities = canonical.entities; } catch (e) { fault('entity', String(e)); }
  const fact: Fact = { ...proposed, id: factId, sources, checkedAt: today, verdicts: c.authoring.batch };
  const combined: Graph = { ...graph, registry: { ...graph.registry, entities: [...graph.registry.entities, ...entities] } };
  try {
    const repeat = checkFact(combined, fact.s, fact.p, 'entity' in fact.o ? fact.o.entity : fact.o.value);
    const variant = c.variantOf && c.variantReason?.trim() && repeat.questions.includes(c.variantOf);
    if (repeat.status === 'exists' || repeat.status === 'inverse-exists') { if (!variant) fault(repeat.status, `same fact as ${repeat.questions.join(', ')}`, 'rejected'); }
    if (c.variantOf && !variant) fault('variant', 'variantOf must name a question on this same fact');
    if (repeat.status === 'conflict') fault('conflict', `conflicts with ${repeat.facts.join(', ')}`);
  } catch (e) { fault('graph', String(e)); }
  for (const option of c.question.options.filter((o) => optionKey(o) !== optionKey(c.question.answer))) {
    try { if (['exists', 'inverse-exists'].includes(checkFact(combined, fact.s, fact.p, option).status)) fault('wrong-option', `${option} is also true`); }
    catch (e) { fault('wrong-option', `${option}: ${String(e)}`); }
  }
  for (const match of observation.similarity.matches) if (match.verdict !== 'ok') fault(match.answerLeak ? 'answer-leak' : 'similar', `${match.id}: cosine ${String(match.cosine)}, ${match.signals.join(', ')}`, match.verdict === 'reject' ? 'rejected' : 'review');
  const used = coverage(combined, c.question.category).entities;
  for (const entity of new Set([fact.s, ...('entity' in fact.o ? [fact.o.entity] : [])])) if ((used.find((e) => e.id === entity)?.uses ?? 0) >= ENTITY_CAP) fault('entity-cap', entity);
  if (graph.questions.filter((q) => q.category === c.question.category && optionKey(q.answer) === optionKey(c.question.answer)).length >= 3) fault('answer-cap', c.question.answer);
  const property = graph.registry.relations[fact.p]?.wikidata;
  if (property && fact.s.startsWith('wd:')) {
    if (observation.claimsError || !record(observation.claims) || 'error' in observation.claims || !record(observation.claims.claims)) fault('wikidata-fetch', observation.claimsError ?? 'Malformed Wikidata claims response');
    if (record(observation.claims) && record(observation.claims.claims) && property in observation.claims.claims) {
      const entries = observation.claims.claims[property];
      if (Array.isArray(entries) && entries.some((entry: unknown) => record(entry) && record(entry.mainsnak) && ['somevalue', 'novalue'].includes(String(entry.mainsnak.snaktype)))) fault('wikidata-fetch', 'Wikidata claim has no specific value');
      if (!Array.isArray(entries) || !entries.length || entries.some((entry: unknown) => !record(entry) || !(record(entry.mainsnak) && ['somevalue', 'novalue'].includes(String(entry.mainsnak.snaktype))) && !currentClaimValues({ claims: { [property]: [{ ...entry, rank: 'preferred' }] } }, property))) fault('wikidata-fetch', 'Malformed Wikidata claim values');
    }
    const values = currentClaimValues(observation.claims, property);
    const object = 'entity' in fact.o ? fact.o.entity : fact.o.value;
    if (values && !values.some((v) => optionKey(v) === optionKey(object))) fault('wikidata-mismatch', `current: ${values.join(', ')}; proposed: ${object}`);
  }
  const checks = ['entailment', 'distractors', 'blind-solve', ...(!approvals.some((s) => s?.tier === 1) ? ['corroboration'] : [])];
  for (const check of checks) {
    const rows = verdicts.filter((v) => v.question === c.candidateId && v.check === check);
    if (!rows.length) fault('verdict', `${check}: missing`);
    else if (rows.some((v) => v.verdict === 'fail')) fault('verdict', `${check}: fail`);
    else if (rows.some((v) => v.verdict === 'unsure')) fault('verdict', `${check}: unsure`);
    else if (!rows.some((v) => v.model !== c.authoring.writer)) fault('verdict', `${check}: same-model`);
  }
  for (const v of verdicts) if (v.question === c.candidateId && v.check === 'human-review' && v.verdict !== 'pass') fault('verdict', `human-review: ${v.verdict}`);
  // Reuse build validation for entity/object types, dates and evidence, without weakening base rules.
  const baseIds = graph.questions.map((q) => q.id).sort();
  const diagnostic = validateFacts([...graph.questions, { ...question, source: question.source, category: c.question.category, file: 'intake' }],
    { ...combined.registry, facts: [...graph.registry.facts, fact] }, { ids: baseIds, count: baseIds.length, sha256: hash(baseIds.join('\n')) }, hash);
  for (const p of diagnostic) if (p.severity === 'error' && (p.question === id || p.file.includes(factId))) { if (!((p.rule === 'fact-repeat' && faults.some((f) => ['exists', 'inverse-exists'].includes(f.check))) || (p.rule === 'fact-conflict' && faults.some((f) => f.check === 'conflict')))) fault(p.rule, p.message); }
  if (entities.some((e) => !graph.registry.types.includes(e.type)) || new Set(entities.map((e) => e.id)).size !== entities.length) fault('entity', 'unknown type or duplicate new entity id');
  return { candidateId: c.candidateId, outcome: faults.some((f) => f.outcome === 'rejected') ? 'rejected' : faults.length ? 'review' : 'accepted', faults, fact, question, entities, similarity: observation.similarity };
}
export function report(results: readonly Result[], errors: readonly string[]) {
  const counts = { accepted: 0, review: 0, rejected: 0, 'already-accepted': 0 };
  const reasons: Record<string, number> = {};
  for (const r of results) { counts[r.outcome]++; for (const key of new Set(r.faults.map((f) => f.check))) reasons[key] = (reasons[key] ?? 0) + 1; }
  return { counts, reasons, errors, candidates: results };
}
