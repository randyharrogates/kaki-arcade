import { secondsToSteps } from '@kaki/platform';
import type { RngState } from '@kaki/sim-core';
import { COOK_RADIUS } from './state';
import type { Level, TabaoState } from './state';
export const TROLLEY_WARNING = secondsToSteps(2);
export const TROLLEY_CADENCE = secondsToSteps(3);
/** Uses the existing seed state without consuming order randomness. */
export function initialTrolley(level: Level, rng: RngState): Pick<TabaoState, 'trolley'> {
  const path = level.twists?.find(t => t.kind === 'moving-trolley')?.path;
  const index = path ? rng.a % path.length : 0;
  const tile = path?.[index];
  return tile === undefined ? {} : { trolley: { index, tile } };
}
/** D-334: seed selects the starting path index; blocked moves wait a full cadence. */
export function advanceTrolley(state: TabaoState): TabaoState {
  const trolley = state.trolley;
  const path = state.level.twists?.find(t => t.kind === 'moving-trolley')?.path;
  if (!trolley || !path || state.tick < TROLLEY_WARNING + TROLLEY_CADENCE || (state.tick - TROLLEY_WARNING) % TROLLEY_CADENCE !== 0) return state;
  const index = (trolley.index + 1) % path.length;
  const tile = path[index];
  if (tile === undefined) return state;
  const x = tile % state.level.width, y = Math.floor(tile / state.level.width);
  if (state.cooks.some(c => c.x + COOK_RADIUS > x && c.x - COOK_RADIUS < x + 1 && c.y + COOK_RADIUS > y && c.y - COOK_RADIUS < y + 1)) return state;
  return { ...state, trolley: { index, tile } };
}
/** Movement sees a solid counter, while the authored level keeps its stable identity. */
export function trolleyCollision(state: TabaoState): Level {
  if (!state.trolley) return state.level;
  return { ...state.level, tiles: state.level.tiles.map((tile, i) => i === state.trolley?.tile ? { kind: 'counter' as const } : tile) };
}
