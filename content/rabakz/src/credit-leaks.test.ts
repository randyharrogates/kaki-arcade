import { expect, it } from 'vitest';
import { buildFromDisk, packagePaths } from '../scripts/io';
import { creditLeaks } from './credit-leaks';
import { toPublicQuestion } from './select';

it('RZ-002 reports leaking source credits as warnings but exposes none before reveal', () => {
  const result = buildFromDisk(packagePaths());
  if (!result.output) throw new Error('Invalid bank');
  const questions = result.output.chunks.flatMap(chunk => chunk.questions).filter(q => q.picture);
  const leaking = questions.filter(q => creditLeaks(q.options[q.correct] ?? '', q.options, q.picture?.credit ?? ''));
  expect(leaking.map(q => q.id)).toContain('pic-0031');
  expect(result.problems).toContainEqual(expect.objectContaining({ severity: 'warning', question: 'pic-0031' }));
  for (const q of questions) {
    expect(toPublicQuestion(q).picture).not.toHaveProperty('credit');
    const shown: { file?: string; credit?: string } = toPublicQuestion(q).picture ?? {};
    expect(creditLeaks(q.options[q.correct] ?? '', q.options, shown.credit ?? '')).toBe(false);
  }
});
