import { mkdtempSync, readFileSync, rmSync, statSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import type { SourceQuestion } from '../../src/schema';
import { bankVectors, cosine, embeddingText, similar } from './embeddings';
import { calibrate } from './calibrate';
const q = (id: string, prompt = 'Capital of Australia?', answer = 'Canberra'): SourceQuestion => ({ id, prompt, answer, options: ['Canberra', 'Sydney'], type: 'true-false', difficulty: 'easy', region: 'general', source: { kind: 'original', note: 'Fixture' } });
it('caches by normalised text and model, re-embedding only changes', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'r25-vectors-'));
  try {
    const embed = vi.fn((texts: string[]) => Promise.resolve(texts.map(() => new Float32Array([1, 0]))));
    const embedder = { model: 'fake/v1', embed };
    const bank = [q('a'), q('b', 'Unrelated?', 'Other')];
    expect(await bankVectors(bank, embedder, dir)).toHaveLength(2);
    expect(embed).toHaveBeenCalledTimes(1);
    const cacheFile = join(dir, 'embeddings.fake%2Fv1.json');
    const before = statSync(cacheFile).mtimeMs;
    await bankVectors([{ ...bank[0], ...q('a', 'CAPITAL OF AUSTRALIA!') }, bank[1] ?? q('b')], embedder, dir);
    expect(embed).toHaveBeenCalledTimes(1);
    expect(statSync(cacheFile).mtimeMs).toBe(before);
    expect(readdirSync(dir)).toEqual(['embeddings.fake%2Fv1.json']);
    await bankVectors([q('a', 'Changed?'), bank[1] ?? q('b')], embedder, dir);
    expect(embed).toHaveBeenLastCalledWith([embeddingText('Changed?', 'Canberra')]);
    expect(Object.keys(JSON.parse(readFileSync(join(dir, 'embeddings.fake%2Fv1.json'), 'utf8')) as object)).toHaveLength(3);
    await bankVectors(bank, { ...embedder, model: 'fake/v2' }, dir);
    expect(embed).toHaveBeenCalledTimes(3);
  } finally { rmSync(dir, { recursive: true }); }
});
it('ranks all bank sources, reports cosine and overlap, applies boundaries and deterministic ties', async () => {
  const bank = [q('otdb-a', 'Different text', 'Other'), q('b', 'Other subject', 'Other'), q('c', 'No shared words', 'Other'), q('d'), q('e', 'Unrelated', 'Other')];
  const unit = (x: number) => new Float32Array([x, Math.sqrt(1 - x * x)]);
  const embedder = { model: 'fake', embed: () => Promise.resolve([new Float32Array([1, 0])]) };
  const result = await similar(bank, [unit(0.96), unit(0.85), unit(0.79), unit(0.1), unit(0.79)], embedder, 'Capital of Australia?', ['Canberra', 'Sydney'], 5, 'Canberra');
  expect(result.matches.map((r) => [r.id, r.verdict])).toEqual([['otdb-a', 'reject'], ['b', 'review'], ['c', 'ok'], ['e', 'ok'], ['d', 'review']]);
  expect(result.matches[4]?.overlap).toBe(1);
  expect(cosine(new Float32Array([1, 0]), new Float32Array([0.9, Math.sqrt(0.19)]))).toBeCloseTo(0.9);
  expect(cosine(new Float32Array([0]), new Float32Array([0]))).toBe(0);
});
it('calibrates each unordered pair once with histogram and known duplicate threshold counts', () => {
  const result = calibrate([q('a'), q('b'), q('c', 'Other topic', 'Other')], [new Float32Array([1, 0]), new Float32Array([1, 0]), new Float32Array([0, 1])]);
  expect(result.total).toBe(3); expect(result.pairs).toHaveLength(1);
  expect(result.pairs[0]).toMatchObject({ a: 'a', b: 'b', cosine: 1, promptA: 'Capital of Australia?' });
  expect(result.histogram.reduce((n, b) => n + b.count, 0)).toBe(3);
  expect(result.knownDuplicates).toBe(1);
  expect(result.thresholds.map((t) => t.count)).toEqual([1, 1, 1]);
});

it('keeps low ranked flags at k=4 and reports the whole-bank verdict', async () => {
  const bank = [q('a', 'a', 'Other'), q('b', 'b', 'Other'), q('c', 'c', 'Other'), q('d', 'd', 'Other'), q('e')];
  const embedder = { model: 'fake', embed: () => Promise.resolve([new Float32Array([1, 0])]) };
  const result = await similar(bank, [0.9, 0.89, 0.88, 0.87, 0].map((x) => new Float32Array([x, Math.sqrt(1-x*x)])), embedder, 'Capital of Australia?', ['Canberra', 'Sydney'], 4, 'Canberra');
  expect(result.verdict).toBe('review'); expect(result.matches.map((r) => r.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
});
it.each([
  ['In which year did Stamford Raffles land in Singapore?', '1819', 'Which British official set up a trading post in Singapore in 1819?', 'Sir Stamford Raffles', 0.851],
  ['What is the chemical symbol for gold?', 'Au', 'Au on the Periodic Table refers to which element?', 'Gold', 0.796],
  ['What is the smallest country in the world?', 'Vatican City', 'Vatican City, the smallest country in the world, is fully enclosed by which country?', 'Italy', 0.907],
])('reviews D-534 answer leaks at real cosines: %s', async (prompt, answer, other, otherAnswer, score) => {
  const result = await similar([q('pair', other, otherAnswer)], [new Float32Array([score, Math.sqrt(1 - score * score)])], { model: 'fake', embed: () => Promise.resolve([new Float32Array([1,0])]) }, prompt, [], 1, answer);
  expect(result).toMatchObject({ verdict: 'review', matches: [{ answerLeak: true, verdict: 'review' }] });
  expect(result.matches[0]?.cosine).toBeCloseTo(score, 6);
});
it('lists all calibration flags even below the cosine reporting band', () => {
  const result = calibrate([q('a', 'Capital of Australia?', 'Canberra'), q('b', 'Canberra is located where?', 'Australia')], [new Float32Array([1,0]), new Float32Array([0,1])]);
  expect(result.policy).toEqual({ reject: 0.95, review: 0.8, answerLeakMin: 3, answerLeakMinCosine: 0.7 });
  expect(result.pairs).toEqual([{ a: 'a', b: 'b', promptA: 'Capital of Australia?', promptB: 'Canberra is located where?', cosine: 0, sameQuestion: true, answerLeak: true }]);
});

it.each([
  ['Gold', 'Gold is used where?', 0.65, 'ok'],
  ['Rome', 'Romeo and Juliet', 0.75, 'ok'],
  ['Au', 'Au is used where?', 0.75, 'ok'],
  ['Other', 'Unrelated topic', 0.92, 'review'],
  ['Other', 'Unrelated topic', 0.95, 'reject'],
  ['Other', 'Unrelated topic', 0.97, 'reject'],
] as const)('applies leak and cosine boundaries: %s %s %s', async (answer, other, score, verdict) => {
  // Round the nominal 0.95 fixture upwards so Float32 storage stays above the boundary.
  const vector = new Float32Array([score, Math.sqrt(1 - score * score)]);
  if (score === 0.95) vector[0] = 0.95000005;
  const result = await similar([q('pair', other, 'Elsewhere')], [vector], { model: 'fake', embed: () => Promise.resolve([new Float32Array([1, 0])]) }, 'Distinct query', [], 1, answer);
  expect(result.verdict).toBe(verdict);
  expect(result.matches[0]?.answerLeak).toBe(false);
});
it('counts raw answer leaks in all calibration cosine bands', () => {
  for (const [score, index] of [[0.65, 0], [0.75, 1], [0.85, 2], [0.95, 3]]) {
    if (score === undefined || index === undefined) throw new Error('Missing fixture');
    const result = calibrate([q('a', 'Distinct query', 'Gold'), q('b', 'Gold is used where?', 'Elsewhere')], [new Float32Array([1, 0]), new Float32Array([score, Math.sqrt(1 - score * score)])]);
    expect(result.answerLeakBands.map((band) => band.count)).toEqual([0, 1, 2, 3].map((i) => i === index ? 1 : 0));
  }
});
