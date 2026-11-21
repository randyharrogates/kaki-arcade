import { FIRST_KITCHEN, LEVELS } from './catalogue';
import { compileLevel } from './loader';

/** TR-051: catalogue level 1 is the real co-op round. */
export const ROUND_LEVEL = compileLevel(FIRST_KITCHEN);

/** Programmatic round options until T-13 supplies level selection. */
export interface RoundOptions { readonly levelId?: string }
export function roundLevel(options: RoundOptions = {}) {
  if (options.levelId === undefined) return ROUND_LEVEL;
  const definition = LEVELS.find(level => level.id === options.levelId);
  if (!definition) throw new Error(`Unknown co-op level: ${options.levelId}`);
  return compileLevel(definition);
}
