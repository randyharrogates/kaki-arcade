// One-time provisioning of the offline MiniLM model into .facts-cache/models (D-524).
// The similarity tools themselves never download (allowRemoteModels stays false there);
// this explicit command is the only place a model download is allowed. Never imported by a build.
import { resolve } from 'node:path';
import { MODEL, createMiniLM } from './embed-minilm';

const cacheDir = resolve(import.meta.dirname, '../../.facts-cache/models');
const { env, pipeline } = await import('@huggingface/transformers');
env.cacheDir = cacheDir;
env.allowRemoteModels = true;
await pipeline('feature-extraction', MODEL, { dtype: 'fp32' });
// Prove the offline loader now works with remote downloads disabled.
const embedder = await createMiniLM(cacheDir);
const [vector] = await embedder.embed(['Kaki Arcade model check']);
if (vector?.length !== 384) throw new Error(`Unexpected embedding size: ${String(vector?.length)}`);
process.stdout.write(`${MODEL} ready in ${cacheDir} (offline load checked, 384 dimensions)\n`);
