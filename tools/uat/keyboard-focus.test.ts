import { expect, it } from 'vitest';
import { focusAxis, focusKey } from './keyboard-focus';

it('PLAT-024 follows hints before layout and uses container orientation without hints', () => {
  expect(focusAxis('↑ ↓ focus · ← → change', null, 'row')).toBe('vertical');
  expect(focusAxis('Up/Down: focus · Left/Right: change', null, '')).toBe('vertical');
  expect(focusAxis('Left and Right: choose', null, 'column')).toBe('horizontal');
  expect(focusAxis('', 'vertical', 'row')).toBe('vertical');
  expect(focusAxis('', null, 'grid-row')).toBe('vertical');
  expect(focusAxis('Stick: choose', null, 'row')).toBe('horizontal');
  expect(() => focusAxis('', null, '')).toThrow('orientation');
});

it('CTRL-009 moves towards targets above/below and left/right', () => {
  expect(focusKey('vertical', 0, 3)).toBe('ArrowDown');
  expect(focusKey('vertical', 3, 0)).toBe('ArrowUp');
  expect(focusKey('horizontal', 0, 2)).toBe('ArrowRight');
  expect(focusKey('horizontal', 2, 0)).toBe('ArrowLeft');
});
