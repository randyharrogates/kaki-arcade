// Shared repeat detection (RZ-028); preserve OTDB semantics.
import { wordFold, optionKey } from '../../src/text';
import type { SourceQuestion } from '../../src/schema';
import { ANSWER_LEAK_MIN, REVERSE_PAIR_MIN_ANSWER, NEAR_DUPLICATE_OVERLAP, NEAR_DUPLICATE_OVERLAP_SAME_OPTIONS } from './thresholds';
export { NEAR_DUPLICATE_OVERLAP, NEAR_DUPLICATE_OVERLAP_SAME_OPTIONS } from './thresholds';
const STOP_WORDS = new Set(
  'a an the of in on at to for from by with and or is are was were be been which what who whom whose when where why how does do did has have had this that these those it its as into than then following one name called known'.split(
    ' ',
  ),
);

export function contentWords(prompt: string): Set<string> {
  return new Set(
    wordFold(prompt)
      .split(' ')
      .filter((word) => word.length > 0 && !STOP_WORDS.has(word)),
  );
}

/** Shared words over all words (Jaccard), 0 to 1. */
export function overlap(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const word of a) if (b.has(word)) shared += 1;
  return shared / (a.size + b.size - shared);
}

export interface Worded {
  readonly question: SourceQuestion;
  readonly words: ReadonlySet<string>;
  /** The option set, whatever its order. */
  readonly options: string;
  /** The prompt and the answer as whole folded words, padded with spaces. */
  readonly prompt: string;
  readonly answer: string;
}

const optionSet = (question: SourceQuestion): string =>
  question.options.map(optionKey).sort().join('\u0000');

export function worded(question: SourceQuestion): Worded {
  return {
    question,
    words: contentWords(question.prompt),
    options: optionSet(question),
    prompt: ` ${wordFold(question.prompt)} `,
    answer: wordFold(question.answer),
  };
}

/** A whole-word answer of at least three characters occurs in the other prompt. */
export function answerLeak(a: Worded, b: Worded): boolean {
  return (a.answer.length >= ANSWER_LEAK_MIN && b.prompt.includes(` ${a.answer} `)) ||
    (b.answer.length >= ANSWER_LEAK_MIN && a.prompt.includes(` ${b.answer} `));
}

/**
 * True when two questions ask the same thing: the same answer and mostly the same words, or
 * each one's answer named in the other's prompt ("What is the capital of Estonia?" and
 * "Tallinn is the capital of which country?").
 */
export function sameQuestion(a: Worded, b: Worded): boolean {
  if (a.answer === b.answer) {
    const shared = overlap(a.words, b.words);
    return (
      shared >= NEAR_DUPLICATE_OVERLAP ||
      (a.options === b.options && shared >= NEAR_DUPLICATE_OVERLAP_SAME_OPTIONS)
    );
  }
  return (
    a.answer.length >= REVERSE_PAIR_MIN_ANSWER &&
    b.answer.length >= REVERSE_PAIR_MIN_ANSWER &&
    a.prompt.includes(` ${b.answer} `) &&
    b.prompt.includes(` ${a.answer} `)
  );
}

