import { expect, it } from 'vitest';
import type { SourceQuestion } from '../../src/schema';
import { contentWords, overlap, sameQuestion, worded } from './similarity';
const q = (prompt: string, answer: string, options = ['a', 'b']): SourceQuestion => ({ id: 'q', prompt, answer, options, type: 'true-false', difficulty: 'easy', region: 'general', source: { kind: 'original', note: 'Fixture' } });
it('keeps stop words, Latin folding and Jaccard semantics', () => {
  expect([...contentWords('What is the capital of Perú?')]).toEqual(['capital', 'peru']);
  expect(overlap(new Set(), new Set(['a']))).toBe(0);
  expect(overlap(new Set(['a', 'b']), new Set(['b', 'c']))).toBeCloseTo(1 / 3);
});
it('flags shared-answer thresholds and reverse facts, avoiding short answer coincidences', () => {
  expect(sameQuestion(worded(q('alpha beta', 'x')), worded(q('alpha beta gamma', 'x')))).toBe(true);
  expect(sameQuestion(worded(q('alpha beta', 'x')), worded(q('alpha gamma', 'x')))).toBe(true);
  expect(sameQuestion(worded(q('alpha beta', 'x', ['c'])), worded(q('alpha gamma', 'x')))).toBe(false);
  expect(sameQuestion(worded(q('capital of Australia?', 'Canberra')), worded(q('Canberra is capital of?', 'Australia')))).toBe(true);
  expect(sameQuestion(worded(q('Which is A?', 'B')), worded(q('Which is B?', 'A')))).toBe(false);
});
