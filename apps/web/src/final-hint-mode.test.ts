import { expect, it } from 'vitest';
import { finalHintInput, finalHintKeyboard } from './final-hint-mode';

const key = { type: 'key', key: 'Enter', repeat: false, isTrusted: true } as const;

it('PLAT-024 always addresses a keyboard leader', () => {
  expect(finalHintKeyboard(true, false)).toBe(true);
  expect(finalHintKeyboard(true, finalHintInput(true, { type: 'phone' }))).toBe(true);
});
it('PLAT-022/024 starts with phone copy and follows both input orders', () => {
  expect(finalHintKeyboard(false, false)).toBe(false);
  const keyboard = finalHintInput(false, key);
  expect(finalHintKeyboard(false, keyboard)).toBe(true);
  expect(finalHintInput(keyboard, { type: 'phone' })).toBe(false);
  expect(finalHintInput(finalHintInput(true, { type: 'phone' }), key)).toBe(true);
});
it('PLAT-024 ignores synthetic, repeated and modifier-only keys except the C-18 Shift shortcut', () => {
  for (const previous of [false, true]) {
    for (const input of [{ ...key, isTrusted: false }, { ...key, repeat: true }, ...['Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock', 'Fn'].map(name => ({ ...key, key: name }))]) {
      expect(finalHintInput(previous, input)).toBe(previous);
    }
  }
  expect(finalHintInput(false, { ...key, key: 'Shift' })).toBe(true);
});
it('PLAT-022 resets earlier keyboard use at each new final screen', () => {
  const reset = finalHintInput(finalHintInput(false, key), { type: 'reset' });
  expect(finalHintKeyboard(false, reset)).toBe(false);
  expect(finalHintKeyboard(true, reset)).toBe(true);
});
