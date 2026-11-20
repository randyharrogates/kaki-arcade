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
/** TR-050: cooks wait indefinitely; item blocks reverse after two seconds. */
export function advanceTrolley(state: TabaoState): TabaoState {
  const trolley = state.trolley;
  const path = state.level.twists?.find(t => t.kind === 'moving-trolley')?.path;
  if (!trolley || !path || state.tick < TROLLEY_WARNING + TROLLEY_CADENCE) return state;
  const direction = trolley.direction ?? 1;
  const index = (trolley.index + direction + path.length) % path.length;
  const tile = path[index];
  if (tile === undefined) return state;
  const x = tile % state.level.width, y = Math.floor(tile / state.level.width);
  if (state.cooks.some(c => c.x + COOK_RADIUS > x && c.x - COOK_RADIUS < x + 1 && c.y + COOK_RADIUS > y && c.y - COOK_RADIUS < y + 1)) {
    if (trolley.blockedSince === undefined) return state;
    return { ...state, trolley: { index: trolley.index, tile: trolley.tile, ...(trolley.direction ? { direction } : {}) } };
  }
  if (state.inventory.floor[tile]?.length || state.inventory.reserved[tile]) {
    const blockedSince = trolley.blockedSince ?? state.tick;
    if (state.tick - blockedSince >= TROLLEY_WARNING) return { ...state, trolley: { index: trolley.index, tile: trolley.tile, direction: direction === 1 ? -1 : 1 } };
    return { ...state, trolley: { ...trolley, blockedSince } };
  }
  if ((state.tick - TROLLEY_WARNING) % TROLLEY_CADENCE !== 0) {
    if (trolley.blockedSince === undefined) return state;
    return { ...state, trolley: { index: trolley.index, tile: trolley.tile, ...(trolley.direction ? { direction } : {}) } };
  }
  return { ...state, trolley: { index, tile, ...(trolley.direction ? { direction } : {}) } };
}
const collisionLevels = new WeakMap<Level, Map<number, Level>>();
/** Cache immutable collision views per authored level/path position; no per-step tile array. */
export function trolleyCollision(state: TabaoState): Level {
  if (!state.trolley) return state.level;
  let positions = collisionLevels.get(state.level);
  if (!positions) { positions = new Map(); collisionLevels.set(state.level, positions); }
  const tile = state.trolley.tile;
  let collision = positions.get(tile);
  if (!collision) {
    collision = { ...state.level, tiles: state.level.tiles.map((entry, i) => i === tile ? { kind: 'counter' as const } : entry) };
    positions.set(tile, collision);
  }
  return collision;
}
