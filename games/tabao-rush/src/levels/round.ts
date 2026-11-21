import { ARENAS, FIRST_KITCHEN, LEVELS } from './catalogue';
import { compileLevel } from './loader';

/** TR-051: catalogue level 1 is the real co-op round. */
export const ROUND_LEVEL = compileLevel(FIRST_KITCHEN);

/** Programmatic round options until T-13 supplies level selection. */
export interface RoundOptions { readonly levelId?: string; readonly versus?: boolean }
export function roundLevel(options: RoundOptions = {}) {
  if (options.levelId === undefined && !options.versus) return ROUND_LEVEL;
  if (options.levelId === undefined) {
    const first = ARENAS[0];
    if (!first) throw new Error('Versus needs an arena');
    return compileLevel(first);
  }
  const definition = (options.versus ? ARENAS : LEVELS).find(level => level.id === options.levelId);
  if (!definition) throw new Error(`Unknown round level: ${options.levelId}`);
  return compileLevel(definition);
}
