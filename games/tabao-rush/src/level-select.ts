import type { WokSettings } from './settings';
import { standardController } from '@kaki/platform/layout';
import { BUTTON } from '@kaki/platform';
import type { ControllerLayout, GameModule, StepInputs } from '@kaki/platform';
import { wasPressed } from '@kaki/sim-core';
import { ARENAS, LEVELS } from './levels/catalogue';
import { createRound, tabaoRush } from './rules/game';
import type { TabaoState } from './rules/state';

export interface LevelSelection {
  readonly index: number;
  readonly direction: number;
  readonly leader: string | null;
  readonly seed: number;
  readonly firstInRoom: boolean;
}
export function selectionLevels(teams = false) { return teams ? ARENAS : LEVELS; }
/** Match option A's board: linear wrap left/right, four-place wrap up/down. */
export function moveHighlight(index: number, x: number, y: number, count = 8): number {
  const delta = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? 0 : Math.abs(x) > Math.abs(y) ? Math.sign(x) : 4 * Math.sign(y);
  return ((index + delta) % count + count) % count;
}
function selectionStep(state: TabaoState, inputs: StepInputs): TabaoState {
  const selection = state.selection;
  if (!selection || state.phase !== 'level-select') return state;
  state = { ...state, pickSteps: (state.pickSteps ?? 0) + 1 };
  const leader = inputs.leader;
  const frame = leader && !inputs.disconnected.includes(leader) && state.players.some(p => p.id === leader) ? inputs.frames.get(leader) : undefined;
  const x = frame?.axes[0] ?? 0, y = frame?.axes[1] ?? 0;
  const direction = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? 0 : Math.abs(x) > Math.abs(y) ? Math.sign(x) : 4 * Math.sign(y);
  const index = direction && (direction !== selection.direction || leader !== selection.leader) ? moveHighlight(selection.index, x, y, selectionLevels(state.versus).length) : selection.index;
  const next = { ...selection, index, direction, leader };
  if (frame && wasPressed(frame, BUTTON.FACE_BOTTOM)) return { ...state, selection: next, phase: 'level-back' };
  if (frame && wasPressed(frame, BUTTON.FACE_RIGHT)) {
    const level = selectionLevels(state.versus)[index];
    if (!level) return state;
    // Keep the established T-11 initialisation path (including tutorial and cook picker).
    const round = createRound({ levelId: level.id, versus: state.versus === true }).init(selection.seed, state.players.filter(p => !p.bot), { stationHints: state.stationHints === true }, {
      firstInRoom: selection.firstInRoom, teams: state.versus === true, data: {}, saved: state.progress ?? null,
    });
    return { ...round, selection: next, pickSteps: state.pickSteps ?? 1, pickRevision: (state.pickRevision ?? 0) + 1 };
  }
  return selection.index === index && selection.direction === direction && selection.leader === leader ? state : { ...state, selection: next };
}
export function selectionLayout(state: TabaoState): ControllerLayout {
  const leader = state.players.find(p => p.id === state.selection?.leader);
  return standardController({ revision: state.pickRevision ?? 0, controls: [
    { kind: 'stick', id: 'move-level', audience: 'leader' },
    { kind: 'button', id: 'choose-level', button: 'face-right', label: 'Choose', audience: 'leader' },
    { kind: 'button', id: 'back-level', button: 'face-bottom', label: 'Back', audience: 'leader' },
    { kind: 'text', id: 'header-heading', text: 'You choose the level', audience: 'leader' },
    { kind: 'text', id: 'choose-title', tone: 'title', text: `Watch the TV.\n${String((state.selection?.index ?? 0) + 1)}. ${selectionLevels(state.versus)[state.selection?.index ?? 0]?.name ?? ''}`, audience: 'leader' },
    { kind: 'text', id: 'choose-wait', text: `${leader?.name ?? 'The leader'} is choosing the level`, audience: 'not-leader' },
  ] });
}
/** Host registry opts in; explicit dev rounds keep their existing initialisation. */
export function createLevelSelect(highlightedLevel?: string): GameModule<TabaoState, WokSettings> {
  return { ...tabaoRush,
    init(seed, players, settings, context) {
      const state = tabaoRush.init(seed, players, settings, context);
      return { ...state, phase: 'level-select', selection: { index: Math.max(0, selectionLevels(context.teams).findIndex(level => level.id === highlightedLevel)), direction: 0, leader: players[0]?.id ?? null, seed, firstInRoom: context.firstInRoom ?? false } };
    },
    step(state, inputs, dt) { return state.phase === 'level-select' || state.phase === 'level-back' ? selectionStep(state, inputs) : tabaoRush.step(state, inputs, dt); },
    controllerLayout(state, id) { return state.phase === 'level-select' || state.phase === 'level-back' ? selectionLayout(state) : tabaoRush.controllerLayout(state, id); },
    publicView(state) {
      return { ...tabaoRush.publicView(state) as object,
        ...(state.selection ? { levelSelect: { teams: state.versus === true, index: state.selection.index, leader: state.players.find(p => p.id === state.selection?.leader)?.name ?? 'The leader', best: state.progress ?? {} } } : {}),
      };
    },
    pauseOnDisconnect(state) { return state.phase === 'level-select' || state.phase === 'level-back' ? false : tabaoRush.pauseOnDisconnect?.(state) ?? true; },
  };
}
function field(view: unknown, key: string): unknown {
  return view !== null && typeof view === 'object' && Object.hasOwn(view, key) ? (view as Readonly<Record<string, unknown>>)[key] : undefined;
}
export function levelBackRequested(view: unknown): boolean { return field(view, 'phase') === 'level-back'; }

/** App-local hand-off; the selected module is prepared before its first step. */
export function roundAfterSelection(view: unknown): GameModule<TabaoState, WokSettings> | null {
  if (field(view, 'phase') !== 'pick' || !field(view, 'levelSelect')) return null;
  const id = field(view, 'roundLevelId');
  return typeof id === 'string' && [...LEVELS, ...ARENAS].some(level => level.id === id) ? createRound({ levelId: id, versus: ARENAS.some(arena => arena.id === id) }) : null;
}
