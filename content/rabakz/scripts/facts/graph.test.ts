import { expect, it } from 'vitest';
import type { Fact, FactQuestion } from '../../src/facts';
import { readFacts } from '../facts-io';
import { checkFact, coverage, distractors, explain } from './graph';
import type { Graph } from './graph';
const entities = [
  { id: 'wd:Q408', label: 'Australia', aliases: ['Commonwealth of Australia'], type: 'country' },
  { id: 'wd:Q3114', label: 'Canberra', aliases: ['Capital city'], type: 'city' },
  { id: 'kaki:sydney', label: 'Sydney', aliases: [], type: 'city' },
  { id: 'kaki:perth', label: 'Perth', aliases: [], type: 'city' },
];
const fact: Fact = { id: 'capital', verdicts: 'batch', s: 'wd:Q408', p: 'capital', o: { entity: 'wd:Q3114' }, sources: [] };
const question: FactQuestion = { id: 'q', factId: 'capital', category: 'geo', file: 'geo.json', type: 'multiple-choice', prompt: 'Capital of Australia?', answer: 'Canberra', options: ['Canberra', 'Sydney', 'Perth', 'Melbourne'], difficulty: 'easy', region: 'general', source: { kind: 'original', note: 'Fixture' } };
export const graph: Graph = { registry: { ...readFacts(new URL('../../fixtures/build-facts', import.meta.url).pathname).registry, baseLinks: {}, entities, facts: [fact] }, questions: [question], verdicts: [{ question: 'q', verdict: 'pass', batch: 'batch' }] };
it('canonicalises ids, labels, aliases and Unicode spacing; returns question ids', () => {
  expect(checkFact(graph, ' COMMONWEALTH   OF AUSTRALIA ', 'capital', 'Capital city')).toEqual({ status: 'exists', facts: ['capital'], questions: ['q'] });
  expect(checkFact(graph, 'wd:Q3114', 'capital-of', 'Australia').status).toBe('inverse-exists');
  expect(checkFact(graph, 'Sydney', 'capital-of', 'Australia').status).toBe('conflict');
  expect(checkFact(graph, 'Australia', 'capital', 'Sydney').status).toBe('conflict');
  expect(checkFact(graph, 'Australia', 'creator', 'Sydney').status).toBe('new');
});
it('does not conflict on many-valued relations; normalises value text', () => {
  const g = { ...graph, registry: { ...graph.registry, facts: [{ ...fact, p: 'creator', o: { value: '  A   TEXT ', kind: 'text' as const } }] } };
  expect(checkFact(g, 'Australia', 'creator', 'a text').status).toBe('exists');
  expect(checkFact(g, 'Australia', 'creator', 'other').status).toBe('new');
});
it('counts questions per entity once and includes typed seed gaps', () => {
  const seed = { id: 'kaki:new', label: 'New', aliases: [], type: 'city' };
  const result = coverage(graph, 'geo', 'city', [seed]);
  expect(result.entities).toEqual([{ ...entities[1], uses: 1, cap: 3 }]);
  expect(result.gaps.map((e) => e.id)).toEqual(['kaki:new', 'kaki:perth', 'kaki:sydney']);
  expect(result.facts).toEqual([fact]);
  expect(coverage(graph, 'missing').questionCount).toBe(0);
});
it('excludes all true objects, including inverse facts, with deterministic limits', () => {
  const g = { ...graph, registry: { ...graph.registry, facts: [fact, { ...fact, id: 'reverse', s: 'kaki:sydney', p: 'capital-of', o: { entity: 'wd:Q408' } }] } };
  expect(distractors(g, 'capital', 1).map((e) => e.id)).toEqual(['kaki:perth']);
  expect(() => distractors(g, 'missing')).toThrow('Unknown fact');
});
it('explains provenance, verdicts and both endpoint neighbours', () => {
  const neighbour = { ...fact, id: 'near', s: 'wd:Q3114', p: 'located-in', o: { entity: 'wd:Q408' } };
  expect(explain({ ...graph, registry: { ...graph.registry, facts: [fact, neighbour] } }, 'q')).toEqual({ question, fact, sources: [], verdicts: graph.verdicts, neighbours: [neighbour] });
  const unmapped = { ...question }; delete (unmapped as { factId?: string }).factId;
  expect(explain({ ...graph, questions: [unmapped] }, 'q').fact).toBeNull();
  expect(() => explain(graph, 'missing')).toThrow('Unknown question');
});

it('returns all question ids on direct and inverse records of an existing fact', () => {
  const inverse = { ...fact, id: 'inverse', s: 'wd:Q3114', p: 'capital-of', o: { entity: 'wd:Q408' } };
  const g = { ...graph, questions: [question, { ...question, id: 'reverse-q', factId: 'inverse' }], registry: { ...graph.registry, facts: [fact, inverse] } };
  expect(checkFact(g, 'Australia', 'capital', 'Canberra')).toEqual({ status: 'exists', facts: ['capital', 'inverse'], questions: ['q', 'reverse-q'] });
});
it('does not canonicalise literal text into an entity with the same label', () => {
  const g = { ...graph, registry: { ...graph.registry, relations: { ...graph.registry.relations, caption: { inverse: null, objectType: 'other', valueKind: 'text' as const, wikidata: null, volatile: false, manyValued: false } }, facts: [{ ...fact, p: 'caption', o: { value: 'Canberra', kind: 'text' as const } }] } };
  expect(checkFact(g, 'Australia', 'caption', ' CANBERRA ').status).toBe('exists');
});

it('folds accents and apostrophes, lists ambiguous ids and excludes duplicate answer nodes', () => {
  const duplicate = { id: 'kaki:duplicate', label: 'Duplicate', aliases: ['Canberra'], type: 'city' };
  const g = { ...graph, registry: { ...graph.registry, entities: [...entities, duplicate, { id: 'kaki:ivory', label: 'Côte d’Ivoire', aliases: [], type: 'country' }], facts: [fact, { ...fact, id: 'ivory-capital', s: 'kaki:ivory', o: { entity: 'kaki:perth' } }] } };
  expect(checkFact(g, "Cote d'Ivoire", 'capital', 'Perth')).toEqual({ status: 'exists', facts: ['ivory-capital'], questions: [] });
  expect(() => checkFact(g, 'Australia', 'capital', 'Canberra')).toThrow('wd:Q3114');
  expect(() => checkFact(g, 'Australia', 'capital', 'Canberra')).toThrow('kaki:duplicate');
  expect(distractors(g, 'capital').map((e) => e.id)).toEqual(['kaki:perth', 'kaki:sydney']);
  expect(() => checkFact(g, 'Australia', 'unknown', 'Perth')).toThrow('Unknown relation');
});

it('explains question and candidate verdict keys only from the fact batch', () => {
  const rows = [{ question: 'q', batch: 'right' }, { question: 'candidate', batch: 'right' }, { question: 'candidate', batch: 'wrong' }, { question: 'q', batch: 'wrong' }];
  const g = { ...graph, questions: [{ ...question, authoring: { batch: 'right', writer: 'writer', candidateId: 'candidate' } }], registry: { ...graph.registry, facts: [{ ...fact, verdicts: 'right' }] }, verdicts: rows };
  expect(explain(g, 'q').verdicts).toEqual(rows.slice(0, 2));
});

it('falls back to question verdicts without a fact or verdict batch', () => {
  const rows = [{ question: 'q', verdict: 'pass' }, { question: 'other', verdict: 'fail' }];
  const unbatched = { ...fact }; delete unbatched.verdicts;
  for (const facts of [[], [unbatched]]) {
    expect(explain({ ...graph, registry: { ...graph.registry, facts }, verdicts: rows }, 'q').verdicts).toEqual([rows[0]]);
  }
});
