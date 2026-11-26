import type { SourceQuestion } from '../../src/schema';
import { CALIBRATION_MIN, COSINE_REJECT, COSINE_REVIEW, cosine } from './embeddings';
import { ANSWER_LEAK_MIN, ANSWER_LEAK_MIN_COSINE } from './thresholds';
import { sameQuestion, worded, answerLeak } from './similarity';

/** Compute each unordered pair once; do not allocate a quadratic matrix. */
export function calibrate(bank: readonly SourceQuestion[], vectors: readonly Float32Array[]) {
  if (vectors.length !== bank.length) throw new Error('Missing bank vectors');
  const pairs: { a: string; b: string; promptA: string; promptB: string; cosine: number; sameQuestion: boolean; answerLeak: boolean }[] = [];
  const histogram = Array.from({ length: 20 }, (_, i) => ({ from: -1 + i / 10, to: -1 + (i + 1) / 10, count: 0 }));
  const thresholds = [CALIBRATION_MIN, COSINE_REVIEW, COSINE_REJECT].map((threshold) => ({ threshold, count: 0 }));
  const answerLeakBands = [{ from: null, to: 0.70, count: 0 }, { from: 0.70, to: 0.80, count: 0 }, { from: 0.80, to: 0.90, count: 0 }, { from: 0.90, to: null, count: 0 }];
  const words = bank.map(worded); let knownDuplicates = 0; let total = 0;
  for (let i = 0; i < bank.length; i++) for (let j = i + 1; j < bank.length; j++) {
    const a = bank[i]; const b = bank[j]; const va = vectors[i]; const vb = vectors[j];
    const wa = words[i]; const wb = words[j];
    if (!a || !b || !va || !vb || !wa || !wb) throw new Error('Missing pair');
    const score = cosine(va, vb); total++;
    const bin = histogram[Math.min(19, Math.max(0, Math.floor((score + 1) * 10)))]; if (bin) bin.count++;
    const same = sameQuestion(wa, wb); const leak = answerLeak(wa, wb);
    if (leak) { const band = answerLeakBands[score < 0.70 ? 0 : score < 0.80 ? 1 : score < 0.90 ? 2 : 3]; if (band) band.count++; }
    if (score >= CALIBRATION_MIN || same || leak) pairs.push({ a: a.id, b: b.id, promptA: a.prompt, promptB: b.prompt, cosine: score, sameQuestion: same, answerLeak: leak });
    if (same) { knownDuplicates++; for (const t of thresholds) if (score >= t.threshold) t.count++; }
  }
  return { policy: { reject: COSINE_REJECT, review: COSINE_REVIEW, answerLeakMin: ANSWER_LEAK_MIN, answerLeakMinCosine: ANSWER_LEAK_MIN_COSINE }, answerLeakBands, total, knownDuplicates, thresholds, histogram, pairs: pairs.sort((a, b) => b.cosine - a.cosine || (a.a < b.a ? -1 : a.a > b.a ? 1 : a.b < b.b ? -1 : a.b > b.b ? 1 : 0)) };
}
