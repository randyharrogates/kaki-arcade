// This module must never be imported by a build or a runtime entry point (P8).
import { resolve } from 'node:path';
import type { Embedder } from './embeddings';

export const MODEL = 'Xenova/all-MiniLM-L6-v2';
export async function createMiniLM(cacheDir = resolve(import.meta.dirname, '../../.facts-cache/models')): Promise<Embedder> {
  const { env, pipeline } = await import('@huggingface/transformers');
  env.cacheDir = cacheDir;
  env.allowRemoteModels = false;
  const extractor = await pipeline('feature-extraction', MODEL, { dtype: 'fp32' });
  return {
    model: MODEL,
    async embed(texts) {
      const output = await extractor(texts, { pooling: 'mean', normalize: true });
      return (output.tolist() as number[][]).map((row) => Float32Array.from(row));
    },
  };
}
