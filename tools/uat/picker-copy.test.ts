import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { phonePickerHintCopy } from './picker-copy';

it('PLAT-024 reads the component phone copy for expanded settings and collapsed picker', async () => {
  const source = await readFile(new URL('../../apps/web/src/picker-route.tsx', import.meta.url), 'utf8');
  expect(phonePickerHintCopy(source, true)).toEqual(['↑ ↓ focus · ← → change', '○ Start · × Back']);
  expect(phonePickerHintCopy(source, false)).toEqual(['Stick: choose', '○ Select · × Back']);
  expect(phonePickerHintCopy(source.replace('○ Start · × Back', 'updated component copy'), true)[1]).toBe('updated component copy');
});

it('PLAT-024 fails explicitly when the component copy structure disappears', () => {
  expect(() => phonePickerHintCopy('', true)).toThrow('not found');
  expect(() => phonePickerHintCopy('<p class="host-hints">unexpected</p>', true)).toThrow('structure changed');
});
