import { setImmediate } from 'node:timers/promises';
import { selectQuestions } from '../../content/rabakz/src/select.js';
import { createRng, nextFloat } from '../../packages/sim-core/src/rng.js';
import type { BankIndex } from '../../content/rabakz/src/schema';

/** RZ-002/024: search shipped content with production selection, outside the TV event loop. */
export async function findPictureSeed(bank: { index: BankIndex; files: readonly { name: string; text: string }[] }, limit = 100000) {
  const chunks = bank.index.categories.map(entry => {
    const file = bank.files.find(file => file.name === entry.file);
    if (!file) throw new Error(`Missing built chunk: ${entry.file}`);
    return { category: entry.id, hash: entry.hash, data: JSON.parse(file.text) as unknown };
  });
  for (let seed = 1; seed <= limit; seed++) {
    const rng = createRng(seed);
    const selected = selectQuestions({ index: bank.index, chunks, recentlyUsed: [],
      settings: { count: 10, categories: 'mixed', difficulty: 'mixed', region: 'mixed' }, random: () => nextFloat(rng) });
    if (!selected.ok) throw new Error(`Selection failed: ${selected.reason}`);
    const early = selected.questions.slice(0, 5).filter(q => q.picture);
    if (new Set(early.map(q => q.picture?.file)).size >= 3) return {
      seed, questions: selected.questions,
      bankPictureCount: bank.index.categories.reduce((sum, c) => sum + c.pictures.length, 0),
    };
    // Keep runner deadlines responsive even when no qualifying seed exists.
    if (seed % 25 === 0) await setImmediate();
  }
  throw new Error(`No seed puts three different pictures in the first five questions (searched ${String(limit)})`);
}
