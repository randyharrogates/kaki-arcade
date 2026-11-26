// Authoring-only embeddings and pure ranking (RZ-028).
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import type { SourceQuestion } from '../../src/schema';
import { optionKey, promptKey } from '../../src/text';
import { contentWords, overlap, sameQuestion, worded, answerLeak } from './similarity';

import { ANSWER_LEAK_MIN_COSINE, COSINE_REJECT, COSINE_REVIEW } from './thresholds';

export interface Embedder {
  readonly model: string;
  embed(texts: string[]): Promise<Float32Array[]>;
}
export { COSINE_REJECT, COSINE_REVIEW, CALIBRATION_MIN } from './thresholds';
export const embeddingText = (prompt: string, answer: string): string => `${promptKey(prompt)}\n${optionKey(answer)}`;
export const textHash = (text: string): string => createHash('sha256').update(text).digest('hex');
export function cosine(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length || !a.length) throw new Error('Incompatible embedding dimensions');
  let dot = 0; let aa = 0; let bb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] ?? 0; const y = b[i] ?? 0;
    dot += x * y; aa += x * x; bb += y * y;
  }
  return aa && bb ? Math.max(-1, Math.min(1, dot / Math.sqrt(aa * bb))) : 0;
}
export async function bankVectors(bank: readonly SourceQuestion[], embedder: Embedder, dir: string, readOnly = false): Promise<Float32Array[]> {
  const file = join(dir, `embeddings.${encodeURIComponent(embedder.model)}.json`);
  const cache = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Record<string, number[]> : {};
  const texts = bank.map((q) => embeddingText(q.prompt, q.answer));
  const missing = [...new Map(texts.filter((text) => !cache[textHash(text)]).map((text) => [textHash(text), text])).entries()];
  // Modest batches keep the model's peak memory bounded.
  for (let at = 0; at < missing.length; at += 32) {
    const batch = missing.slice(at, at + 32);
    const vectors = await embedder.embed(batch.map(([, text]) => text));
    if (vectors.length !== batch.length) throw new Error('Embedder returned wrong vector count');
    batch.forEach(([hash], i) => { const vector = vectors[i]; if (!vector?.length || !Array.from(vector).every(Number.isFinite)) throw new Error('Invalid embedding'); cache[hash] = Array.from(vector); });
  }
  if (missing.length && !readOnly) {
    mkdirSync(dir, { recursive: true });
    const temp = `${file}.${String(process.pid)}.${randomUUID()}.tmp`;
    writeFileSync(temp, JSON.stringify(cache)); renameSync(temp, file);
  }
  return texts.map((text) => Float32Array.from(cache[textHash(text)] ?? []));
}
export async function similar(bank: readonly SourceQuestion[], vectors: readonly Float32Array[], embedder: Embedder, prompt: string, options: readonly string[] = [], k = 5, answer = '') {
  const vector = (await embedder.embed([embeddingText(prompt, answer)]))[0];
  if (!vector || vectors.length !== bank.length) throw new Error('Missing embeddings');
  const candidate = { prompt, answer, options } as SourceQuestion;
  const words = contentWords(prompt);
  const proposed = worded(candidate);
  const rows = bank.map((q, i) => {
    const score = cosine(vector, vectors[i] ?? new Float32Array());
    const wordOverlap = overlap(words, contentWords(q.prompt));
    const existing = worded(q);
    const leak = score >= ANSWER_LEAK_MIN_COSINE && answerLeak(proposed, existing);
    const same = sameQuestion(proposed, existing);
    const verdict = score >= COSINE_REJECT ? 'reject' : score >= COSINE_REVIEW || leak || same ? 'review' : 'ok';
    return { id: q.id, prompt: q.prompt, cosine: score, overlap: wordOverlap, answerLeak: leak, signals: [...(leak ? ['answer-leak'] : []), ...(same ? ['sameQuestion'] : [])], verdict };
  }).sort((a, b) => b.cosine - a.cosine || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return { verdict: rows.some((r) => r.verdict === 'reject') ? 'reject' : rows.some((r) => r.verdict === 'review') ? 'review' : 'ok', matches: rows.filter((r, i) => i < k || r.verdict !== 'ok') };
}
