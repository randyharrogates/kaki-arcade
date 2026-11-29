import { initialTrolley } from './trolley';
import type { StepInputs } from '@kaki/platform';
import { advanceStations, prepareStations } from './stations';
import { interactItems, landItems } from './items';
import { moveCooks } from './movement';
import { roundLevel } from '../levels/round';
import { checkRecipe } from './recipes';
import { inventory } from './state';
import type { Level, TabaoState, Tile } from './state';
import { targetTile } from './target';

export interface Tutorial { readonly step: number }
export const TUTORIAL_SERVING_TILE = 45;
export const TUTORIAL_TARGETS = [9, 11, 43, 30, 11, 42, 41, 41, TUTORIAL_SERVING_TILE] as const;
export const TUTORIAL_CHECKLIST = ['Pick up and chop satay', 'Grill satay', 'Pick up and chop cucumber', 'Plate', 'Serve'] as const;
export const TUTORIAL_STEPS = [
  { title: 'Pick up', group: 0, instruction: 'Pick up satay at Satay with ✕.', control: 'cross' },
  { title: 'Chop', group: 0, instruction: 'Put it at Chop with ✕. Hold ○ until chopped.', control: 'circle' },
  { title: 'Grill', group: 1, instruction: 'Take it with ✕. Put it at Grill with ✕. At halfway, press ○ to turn it once.', control: 'circle' },
  { title: 'Cucumber', group: 2, instruction: 'Leave the satay at Grill. Pick up cucumber at Cucumber with ✕.', control: 'cross' },
  { title: 'Chop side', group: 2, instruction: 'Put cucumber at Chop with ✕. Hold ○ until chopped. Leave it there.', control: 'circle' },
  { title: 'Get a plate', group: 3, instruction: 'Take a plate from Plates with ✕. Put it at Plate with ✕.', control: 'cross' },
  { title: 'Add satay', group: 3, instruction: 'Take cooked satay from Grill with ✕. Add it at Plate with ✕.', control: 'cross' },
  { title: 'Add side', group: 3, instruction: 'Take chopped cucumber from Chop with ✕. Add it at Plate with ✕.', control: 'cross' },
  { title: 'Serve', group: 4, instruction: 'Take the full dish at Plate with ✕. Serve it at Serve with ✕.', control: 'cross' },
] as const;
/** Short counter, eight distinct starts, real crate, chopping board and placement rules. */
// labelInset is display-only (host text placement), the φ step 13 px; rules never read it.
export const TUTORIAL_LEVEL: Level = {
  labelInset: 13, insetCrateLabels: true, id: 'tutorial', name: 'Tutorial', width: 8, height: 6, firesEnabled: false,
  tiles: Array.from({ length: 48 }, (_, tile): Tile => {
    if (tile === 44) return { kind: 'station', stationId: 'tutorial-bin', stationType: 'bin' };
    if (tile === 9) return { kind: 'station', stationId: 'satay', ingredient: 'satay' };
    if (tile === 41) return { kind: 'station', stationId: 'tutorial-plate', stationType: 'plating' };
    if (tile === 42) return { kind: 'station', stationId: 'tutorial-plates', stationType: 'dish-rack', container: 'plate' };
    if (tile === 43) return { kind: 'station', stationId: 'tutorial-grill', stationType: 'grill' };
    if (tile === 30) return { kind: 'station', stationId: 'cucumber', ingredient: 'cucumber', facing: 2, isolatedCrateLabel: true };
    if ([11, 12, 13].includes(tile)) return { kind: 'station', stationId: `chop-${String(tile)}`, stationType: 'chop' };
    if (tile === TUTORIAL_SERVING_TILE) return { kind: 'station', stationId: 'tutorial-serving', stationType: 'serving', facing: 6 };
    return { kind: tile < 8 || tile >= 40 || tile % 8 === 0 || tile % 8 === 7 ? 'wall' : 'floor' };
  }),
  spawns: Array.from({ length: 8 }, (_, index) => ({ x: 1.5 + index % 4, y: 3.5 + Math.floor(index / 4), facing: 6 as const })),
};
export function tutorialKitchen(state: TabaoState): TabaoState {
  return resetKitchen(state, TUTORIAL_LEVEL, 'tutorial');
}
function resetKitchen(state: TabaoState, level: Level, phase: 'tutorial' | 'play'): TabaoState {
  return { phase, ...(state.stationHints ? { stationHints: true } : {}), ...(state.progress ? { progress: state.progress } : {}), ...(state.selection ? { selection: state.selection } : {}), ...(state.roundLevelId === undefined ? {} : { roundLevelId: state.roundLevelId }), ...(state.teamSize === undefined ? {} : { teamSize: state.teamSize }), ...(phase === 'tutorial' && state.tutorial ? { tutorial: state.tutorial } : {}),
    picks: state.picks ?? [], pickRevision: (state.pickRevision ?? 0) + (phase === 'play' ? (state.tutorial?.step ?? 0) + 2 : 1), pickSteps: state.pickSteps ?? 0,
    ...(phase === 'play' ? initialTrolley(level, state.rng) : {}),
    rng: state.rng, level, players: state.players, inventory: inventory(), nextItemId: 0,
    tick: 0, endTick: state.endTick,
    cooks: state.players.filter(p => !p.spectating && (phase !== 'tutorial' || !p.bot)).map((p, index) => {
      const point = level.spawns[index % level.spawns.length];
      if (!point) throw new Error('Tutorial needs a spawn per cook');
      return { id: p.id, ...point, vx: 0, vy: 0, facing: point.facing ?? 2,
        targetTile: targetTile(level, point.x, point.y, point.facing ?? 2) };
    }),
  };
}
export function startRound(state: TabaoState): TabaoState {
  return resetKitchen(state.phase === 'tutorial' ? { ...state, players: state.players.map(p => ({ ...p, spectating: false })) } : state, roundLevel(state.roundLevelId ? { levelId: state.roundLevelId } : {}), 'play');
}
export function tutorialStep(state: TabaoState, inputs: StepInputs): TabaoState {
  const lesson = state.tutorial;
  if (!lesson) return startRound(state);
  if (inputs.actions.some(a => a.control === 'header-action' && a.value === 'skip-tutorial' &&
      state.players.some(p => p.id === a.player && !p.spectating) && !inputs.disconnected.includes(a.player))) return startRound(state);
  // Defensive guard for frames supplied while disconnected, including work holds.
  // Production filters these upstream; replay/test callers can supply them directly.
  const activeInputs = inputs.disconnected.length === 0 ? inputs : { ...inputs, frames: new Map([...inputs.frames].filter(([id]) => !inputs.disconnected.includes(id))) };
  const prepared = prepareStations(state);
  // A lesson has no deadline: completed food waits safely for the next prompt.
  const waiting = { ...prepared, stations: Object.fromEntries(Object.entries(prepared.stations ?? {}).map(([tile, station]) => [tile, station.content?.kind === 'cooked' ? { ...station, doneAge: 0, warning: false } : station])) };
  const next = landItems({ ...advanceStations(interactItems(waiting, activeInputs)), tick: state.tick + 1,
    cooks: moveCooks(state.level, state.cooks, activeInputs, state.tick, state.players) });
  const portions = [...Object.values(next.inventory.held), ...Object.values(next.stations ?? {}).map(station => station.content)];
  const has = (ingredient: string, kind: string) => portions.some(item => item?.ingredient === ingredient && item.kind === kind);
  const plates = Object.values(next.stations ?? {}).filter(station => station.type === 'plating').map(station => station.content);
  const advanced = lesson.step === 0 ? has('satay', 'raw')
    : lesson.step === 1 ? has('satay', 'chopped')
    : lesson.step === 2 ? has('satay', 'cooked')
    : lesson.step === 3 ? has('cucumber', 'raw')
    : lesson.step === 4 ? has('cucumber', 'chopped')
    : lesson.step === 5 ? plates.some(item => item?.container === 'plate' && item.kind !== 'dirty-plate')
    : lesson.step === 6 ? plates.some(item => item?.contents?.some(part => part.ingredient === 'satay' && part.kind === 'cooked'))
    : lesson.step === 7 ? plates.some(item => item && 'dish' in checkRecipe(item) && (checkRecipe(item) as {dish:string}).dish === 'satay')
    : (next.serviceEvents ?? []).some(event => event.type === 'served' && event.dish === 'satay' && event.step === state.tick);
  if (advanced && lesson.step === TUTORIAL_STEPS.length - 1) return startRound(next);
  return { ...next, tutorial: { step: lesson.step + (advanced ? 1 : 0) } };
}
