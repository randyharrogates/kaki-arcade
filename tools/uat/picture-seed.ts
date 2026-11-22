import { DEFAULT_SETTINGS } from '../../games/rabakz/src/rules/model';
import { setImmediate } from 'node:timers/promises';
import { selectQuestions } from '../../content/rabakz/src/select';
import { createRng, nextFloat } from '../../packages/sim-core/src/rng';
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
      settings: { count: DEFAULT_SETTINGS.length, categories: DEFAULT_SETTINGS.categories?.length ? DEFAULT_SETTINGS.categories : 'mixed', difficulty: DEFAULT_SETTINGS.difficulty, region: 'mixed' }, random: () => nextFloat(rng) });
    if (!selected.ok) throw new Error(`Selection failed: ${selected.reason}`);
    // D-408: pictures are at least two slots apart in production, so three fit first at questions 2, 4 and 6.
    const early = selected.questions.slice(0, 6).filter(q => q.picture);
    if (new Set(early.map(q => q.picture?.file)).size >= 3) return {
      seed, questions: selected.questions,
      bankPictureCount: bank.index.categories.reduce((sum, c) => sum + c.pictures.length, 0),
    };
    // Keep runner deadlines responsive even when no qualifying seed exists.
    if (seed % 25 === 0) await setImmediate();
  }
  const bankPictureCount = chunks.reduce((sum, chunk) => sum + (chunk.data as { questions: { picture?: unknown }[] }).questions.filter(q => q.picture).length, 0);
  throw new Error(`No seed puts three different pictures in the first six questions (searched ${String(limit)}); bank picture questions: ${String(bankPictureCount)}. Production excludes question one and spaces picture slots at least two apart: at most two pictures in the first five.`);
}
