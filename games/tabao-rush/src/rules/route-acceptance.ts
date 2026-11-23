import { stationAction, stationCross } from './stations';
import type { Cook, TabaoState } from './state';
/** TR-033: ask the actual interaction code, without committing its immutable result.
 * This includes occupancy, container capacity, pot additions and service validation.
 * A refused serve preserves the held object; a successful transfer changes it.
 */
export function stationAcceptsHeld(state: TabaoState, cook: Cook, tile: number): boolean {
  const held = state.inventory.held[cook.id];
  if (!held) return false;
  const target = { ...cook, targetTile: tile };
  if (held.kind === 'extinguisher' && state.stations?.[tile]?.fire) {
    const preview = { ...state, cooks: state.cooks.map(c => c.id === cook.id ? target : c) };
    return stationAction(preview, cook.id) !== preview;
  }
  const next = stationCross(state, target);
  return next.inventory.held[cook.id] !== held;
}
