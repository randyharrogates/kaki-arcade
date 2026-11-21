/** PLAT-022/024, D-352: final/results copy follows the TV's latest driver. */
export type FinalHintInput = { type: 'phone' | 'reset' } | {
  type: 'key'; key: string; repeat: boolean; isTrusted: boolean;
};

export function finalHintInput(keyboard: boolean, input: FinalHintInput): boolean {
  if (input.type !== 'key') return false;
  // C-18 deliberately uses Shift to reveal keyboard copy; other modifiers do nothing.
  if (!input.isTrusted || input.repeat || ['Control', 'Alt', 'Meta', 'AltGraph', 'CapsLock', 'Fn'].includes(input.key)) return keyboard;
  return true;
}

export function finalHintKeyboard(keyboardLeader: boolean, latestKeyboard: boolean): boolean {
  return keyboardLeader || latestKeyboard;
}
