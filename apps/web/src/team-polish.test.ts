import { expect, it } from 'vitest';
import { phoneGridNamePresentations } from './seat-text';

it('PLAT-025 fits controls independently at 21px with grapheme-safe truncation', () => {
  const measure = (text: string, size: number) => Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)).length * size;
  expect(phoneGridNamePresentations([{ name: 'Jo', width: 100 }, { name: '👩‍🍳'.repeat(12), width: 100 }], measure)).toEqual([
    { lines: ['Jo'], size: 21 }, { lines: ['👩‍🍳👩‍🍳👩‍🍳…'], size: 21 },
  ]);
});

