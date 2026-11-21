import type { JsonValue } from '@kaki/platform';
import { LEVELS } from './levels/catalogue';
import type { TabaoState } from './rules/state';
import { stars } from './rules/orders';

/** TR-054, DATA-002: validated by the existing host-device record store. */
export function emptyProgress(): Record<string, number> { return Object.fromEntries(LEVELS.map(level => [level.id, 0])); }
export function validProgress(value: unknown): value is Record<string, number> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Readonly<Record<string, unknown>>;
  return LEVELS.every(level => {
    if (!Object.hasOwn(record, level.id)) return true;
    const best = record[level.id];
    return typeof best === 'number' && Number.isInteger(best) && best >= 0 && best <= 3;
  });
}
export function readProgress(value: unknown): Record<string, number> { return Object.fromEntries(LEVELS.map(level => [level.id, validProgress(value) && Object.hasOwn(value, level.id) ? value[level.id] ?? 0 : 0])); }
export function saveProgress(state: TabaoState): JsonValue {
  const best = readProgress(state.progress);
  const id = state.roundLevelId ?? state.level.id;
  if (state.phase === 'play' && state.tick >= state.endTick && Object.hasOwn(best, id)) {
    best[id] = Math.max(best[id] ?? 0, state.kitchens?.[0] ? stars(state.kitchens[0]) : 0);
  }
  return best;
}
