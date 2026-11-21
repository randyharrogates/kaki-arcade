import { expect, it, vi } from 'vitest';
import type { BankIndex, Question } from '../../content/rabakz/src/schema';
import { selectQuestions } from '../../content/rabakz/src/select';
import { findPictureSeed } from './picture-seed';
vi.mock('../../content/rabakz/src/select', () => ({ selectQuestions: vi.fn() }));
const bank = { index: { categories: [{ id: 'food', file: 'food.json', hash: 'hash', pictures: ['a', 'b', 'c'] }] } as unknown as BankIndex,
  files: [{ name: 'food.json', text: '{"questions":[]}' }] };
const questions = (files: string[]) => files.map(file => ({ picture: { file } }) as Question);
it('RZ-024 searches past repeated photos and returns production selection unchanged', async () => {
  const mock = vi.mocked(selectQuestions);
  mock.mockReturnValueOnce({ ok: true, questions: questions(['a', 'a', 'b']), pictures: [], reusedRecent: 0, transferBytes: 0 });
  const selected = questions(['a', 'b', 'c']);
  mock.mockReturnValueOnce({ ok: true, questions: selected, pictures: [], reusedRecent: 0, transferBytes: 0 });
  expect(await findPictureSeed(bank, 2)).toEqual({ seed: 2, questions: selected, bankPictureCount: 3 });
  expect(mock.mock.lastCall?.[0].settings).toEqual({ count: 10, categories: 'mixed', difficulty: 'mixed', region: 'mixed' });
  expect(mock.mock.lastCall?.[0].chunks).toEqual([{ category: 'food', hash: 'hash', data: { questions: [] } }]);
});
it('RZ-024 bounds the search and reports missing chunks and production refusal', async () => {
  vi.mocked(selectQuestions).mockReturnValue({ ok: true, questions: questions(['a']), pictures: [], reusedRecent: 0, transferBytes: 0 });
  await expect(findPictureSeed(bank, 26)).rejects.toThrow('bank picture questions: 0. Production excludes question one and spaces picture slots at least two apart: at most two pictures in the first five.');
  await expect(findPictureSeed({ ...bank, files: [] })).rejects.toThrow('Missing built chunk');
  vi.mocked(selectQuestions).mockReturnValue({ ok: false, reason: 'bad-settings', message: 'bad' });
  await expect(findPictureSeed(bank)).rejects.toThrow('Selection failed: bad-settings');
});
