import type { ControllerLayout, GameModule, PrivateView, Results } from '@kaki/platform';
import { meta } from './meta';
import { advanceLift, initLift, joinLift, leaveLift, liftProgress } from './rules';
import type { LiftSettings, LiftState, LiftView } from './rules';
import { STAGES } from './stages';
export { meta, STAGES };
export { emptyLiftRecord, validLiftRecord } from './rules';
export type { Arena, LiftView, Load, Medal, Mover } from './rules';
const controls: ControllerLayout = {
  revision: 0,
  controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'button', id: 'grip', button: 'face-bottom', label: 'Grip / drop' },
    { kind: 'button', id: 'throw', button: 'face-top', label: 'Throw' },
    { kind: 'button', id: 'use', button: 'face-right', label: 'Use / turn' },
    { kind: 'button', id: 'turn', button: 'face-left', label: 'Turn left' },
  ],
};
const waitingControls: ControllerLayout = { revision: 1, controls: [] };
function results(state: LiftState): Results {
  const teams = state.arenas.map(a => ({
    team: a.team, score: a.score,
    place: 1 + state.arenas.filter(r => r.score > a.score).length,
    extras: { detail: a.medal
        ? `${a.medal} · ${String(a.delivered)} delivered${a.challengeMet ? ' · Challenge complete' : ''}`
        : `${String(a.delivered)} / ${String(a.total)} delivered` },
  })).sort((a, b) => a.place - b.place);
  const players = state.arenas.flatMap(a => a.movers.map(m => ({
    id: m.id, joinedMidGame: m.joinedMidGame, score: a.score,
    place: 1 + state.arenas.filter(r => r.score > a.score).reduce((count, rival) => count + rival.movers.length, 0),
  }))).sort((a, b) => a.place - b.place);
  return state.mode === 'coop'
    ? { mode: 'coop', players, score: teams[0]?.score ?? 0, extras: { detail: teams[0]?.extras.detail ?? '' } }
    : { mode: 'teams', players, teams };
}
function privateView(state: LiftState, id: string): PrivateView | null {
  for (const arena of state.arenas) {
    const mover = arena.movers.find(player => player.id === id);
    if (mover)
      return {
        revision: mover.hintRevision, blocks: [{ kind: 'text', tone: 'title', text: mover.hint }],
        ...(state.mode === 'versus' ? { headerBadge: { text: arena.team === 0 ? 'Red crew' : 'Blue crew', colour: arena.team === 0 ? 'team-red' : 'team-blue' } } : {}),
      };
  }
  return null;
}
export const liftLobby: GameModule<LiftState, LiftSettings, LiftView> = {
  meta, settings: { fields: [{
        id: 'stage', kind: 'choice', label: 'Job',
        options: STAGES.map(stage => ({ value: stage.id, label: `${String(stage.id)}. ${stage.name}` })), default: 1,
      }] },
  preload: () => [], assets: () => [], secrets: () => [],
  init: (seed, players, selected, ctx) => initLift(players, selected, ctx.teams, ctx.saved, seed),
  step: advanceLift, join: joinLift, leave: leaveLift,
  publicView: state => ({
    stage: state.stage, mode: state.mode, tick: state.tick, remaining: state.remaining, over: state.over, arenas: state.arenas,
  }),
  privateView, controllerLayout: (state, id) => state.arenas.some(a => a.movers.some(m => m.id === id)) ? controls : waitingControls,
  save: liftProgress, isOver: state => state.over, results,
};
