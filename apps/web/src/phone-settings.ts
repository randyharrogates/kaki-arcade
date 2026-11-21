import type { JsonValue } from '@kaki/platform';
/** DATA-002: display projection only; no storage record or TV measurement. */
export interface PhoneSettings { kind: 'console-settings'; screen: 'settings' | 'lobby'; selected: number; detail: 'Auto' | 'Full' | 'Lower'; music: number; effects: number }
export function phoneSettings(value: JsonValue): PhoneSettings | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.kind !== 'console-settings') return null;
  if ((value.screen !== 'settings' && value.screen !== 'lobby') || !Number.isInteger(value.selected) || Number(value.selected) < 0 || Number(value.selected) > 2 || (value.detail !== 'Auto' && value.detail !== 'Full' && value.detail !== 'Lower')) return null;
  if (![value.music, value.effects].every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100)) return null;
  return { kind: 'console-settings', screen: value.screen, selected: Number(value.selected), detail: value.detail, music: Number(value.music), effects: Number(value.effects) };
}
