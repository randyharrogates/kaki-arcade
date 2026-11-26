// Pure graph queries for authoring (RZ-028). I/O is injected by the CLI.
import type { Entity, Fact, FactQuestion, FactsRegistry } from '../../src/facts';
import { ENTITY_CAP, effectiveFactId } from '../../src/facts';
import { optionKey, promptKey } from '../../src/text';

export interface Graph {
  readonly registry: FactsRegistry;
  readonly questions: readonly FactQuestion[];
  readonly verdictBatches?: Readonly<Record<string, readonly { readonly question: string; readonly [key: string]: unknown }[]>>;
  readonly verdicts?: readonly { readonly question: string; readonly [key: string]: unknown }[];
}
const sorted = <T extends { readonly id: string }>(items: T[]): T[] => items.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
export function localResolve(name: string, entities: readonly Entity[]): Entity[] {
  const key = promptKey(name);
  return sorted(entities.filter((e) => [e.id, e.label, ...e.aliases].some((v) => promptKey(v) === key)));
}
const indexes = new WeakMap<Graph, Map<string, Entity[]>>();
function index(graph: Graph): Map<string, Entity[]> {
  let result = indexes.get(graph);
  if (!result) {
    result = new Map();
    for (const e of graph.registry.entities) for (const key of new Set([e.id, e.label, ...e.aliases].map(promptKey))) {
      const matches = result.get(key) ?? []; matches.push(e); result.set(key, matches);
    }
    indexes.set(graph, result);
  }
  return result;
}
function canonical(name: string, graph: Graph): string {
  const matches = index(graph).get(promptKey(name)) ?? [];
  if (matches.length > 1) throw new Error(`Ambiguous entity: ${name}: ${matches.map((e) => e.id).sort().join(", ")}`);
  return matches[0]?.id ?? optionKey(name);
}
function sides(f: Fact, graph: Graph): { s: string; p: string; o: string; inverse: boolean }[] {
  const s = canonical(f.s, graph);
  const o = 'entity' in f.o ? canonical(f.o.entity, graph) : optionKey(f.o.value);
  const inverse = graph.registry.relations[f.p]?.inverse;
  return [{ s, p: f.p, o, inverse: false }, ...(inverse && 'entity' in f.o ? [{ s: o, p: inverse, o: s, inverse: true }] : [])];
}
export function checkFact(graph: Graph, subject: string, relation: string, object: string) {
  const s = canonical(subject, graph);
  const declared = graph.registry.relations[relation];
  if (!declared) throw new Error(`Unknown relation: ${relation}`);
  const valueRelation = declared.valueKind !== undefined || (typeof declared.objectType === 'string' && ['year', 'number', 'text'].includes(declared.objectType));
  const o = valueRelation ? optionKey(object) : canonical(object, graph);
  const inverse = graph.registry.relations[relation]?.inverse;
  const proposed = [{ s, p: relation, o }, ...(inverse ? [{ s: o, p: inverse, o: s }] : [])];
  const exact: Fact[] = []; const reverse: Fact[] = []; const conflicts: Fact[] = [];
  for (const f of graph.registry.facts) {
    const claims = sides(f, graph);
    for (const claim of claims) {
      if (claim.s === s && claim.p === relation && claim.o === o) (claim.inverse ? reverse : exact).push(f);
      if (proposed.some((p) => p.s === claim.s && p.p === claim.p && p.o !== claim.o && !graph.registry.relations[p.p]?.manyValued)) conflicts.push(f);
    }
  }
  const status = exact.length ? 'exists' : reverse.length ? 'inverse-exists' : conflicts.length ? 'conflict' : 'new';
  const facts = sorted([...new Map((exact.length || reverse.length ? [...exact, ...reverse] : conflicts).map((f) => [f.id, f])).values()]);
  const ids = new Set(facts.map((f) => f.id));
  return { status, facts: facts.map((f) => f.id), questions: graph.questions.filter((q) => ids.has(effectiveFactId(q, graph.registry) ?? '')).map((q) => q.id).sort() };
}
export function coverage(graph: Graph, category: string, entityType?: string, seeds: readonly Entity[] = []) {
  const questions = graph.questions.filter((q) => q.category === category);
  const ids = new Set(questions.map((q) => effectiveFactId(q, graph.registry)));
  const facts = sorted(graph.registry.facts.filter((f) => ids.has(f.id)));
  const uses = new Map<string, Set<string>>();
  for (const q of questions) {
    const f = facts.find((f) => f.id === effectiveFactId(q, graph.registry)); if (!f) continue;
    for (const id of new Set([f.s, ...('entity' in f.o ? [f.o.entity] : [])])) {
      const set = uses.get(id) ?? new Set<string>(); set.add(q.id); uses.set(id, set);
    }
  }
  const entities = sorted([...new Map([...graph.registry.entities, ...seeds].map((e) => [e.id, e])).values()]).filter((e) => !entityType || e.type === entityType);
  return { category, questionCount: questions.length, facts, entities: entities.filter((e) => uses.has(e.id)).map((e) => ({ ...e, uses: uses.get(e.id)?.size ?? 0, cap: ENTITY_CAP })), gaps: entities.filter((e) => !uses.has(e.id)) };
}
export function distractors(graph: Graph, factId: string, n = 6): Entity[] {
  const fact = graph.registry.facts.find((f) => f.id === factId);
  if (!fact) throw new Error(`Unknown fact: ${factId}`);
  if (!('entity' in fact.o)) return [];
  const answer = graph.registry.entities.find((e) => 'entity' in fact.o && e.id === fact.o.entity);
  if (!answer) throw new Error(`Unknown answer entity: ${factId}`);
  const forbidden = new Set(graph.registry.facts.flatMap((f) => sides(f, graph)).filter((f) => f.s === canonical(fact.s, graph) && f.p === fact.p).map((f) => f.o));
  const forbiddenKeys = new Set(graph.registry.entities.filter((e) => forbidden.has(e.id)).flatMap((e) => [e.id, e.label, ...e.aliases].map(promptKey)));
  return sorted(graph.registry.entities.filter((e) => e.type === answer.type && ![e.id, e.label, ...e.aliases].some((v) => forbiddenKeys.has(promptKey(v))))).slice(0, n);
}
export function explain(graph: Graph, questionId: string) {
  const question = graph.questions.find((q) => q.id === questionId);
  if (!question) throw new Error(`Unknown question: ${questionId}`);
  const fact = graph.registry.facts.find((f) => f.id === effectiveFactId(question, graph.registry)) ?? null;
  const nodes = fact ? new Set([fact.s, ...('entity' in fact.o ? [fact.o.entity] : [])]) : new Set<string>();
  const batchVerdicts = fact?.verdicts ? graph.verdictBatches?.[fact.verdicts] ?? (graph.verdicts ?? []).filter((v) => v.batch === fact.verdicts) : (graph.verdicts ?? []).filter((v) => v.question === questionId);
  return { question, fact, sources: fact?.sources ?? [], verdicts: batchVerdicts.filter((v) => v.question === questionId || v.question === question.authoring?.candidateId), neighbours: sorted(graph.registry.facts.filter((f) => f.id !== fact?.id && (nodes.has(f.s) || ('entity' in f.o && nodes.has(f.o.entity))))) };
}
