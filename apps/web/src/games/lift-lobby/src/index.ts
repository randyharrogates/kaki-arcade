import { TEAM_COLOURS, TEAM_LABELS } from '@kaki/platform';
import type { ControllerLayout, GameModule, PrivateView, Results } from '@kaki/platform';
import { tutorialLayout, tutorialPrivateView } from './tutorial';
import { seatReturning } from './feedback';
import { CREW, crewLayout, makePick } from './crew';
import { meta } from './meta';
import { advanceLift, initLift, joinLift, leaveLift, liftProgress, validCrewSave } from './rules';
import type { LiftSettings, LiftState, LiftView } from './rules';
import { STAGES } from './stages';
export { meta, STAGES };
export { emptyLiftRecord, validCrewSave, validLiftRecord } from './rules';
export type { Arena, LiftView, Load, Medal, Mover } from './rules';
const controls: ControllerLayout = {
  revision: 0,
  controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'button', id: 'grip', button: 'face-bottom', label: 'Grip / drop' },
    { kind: 'button', id: 'throw', button: 'face-top', label: 'Throw / lift' },
    { kind: 'button', id: 'use', button: 'face-right', label: 'Use / turn' },
    { kind: 'button', id: 'turn', button: 'face-left', label: 'Turn left' },
  ],
};
const playingControls: ControllerLayout = { ...controls, revision: 2 };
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
    if (mover) {
      const returning=seatReturning(mover,state.tick);
      const badge=returning ? {text:'P'+String(mover.seat)+' · Back',colour:mover.colour}
        : state.mode==='versus' ? {text:TEAM_LABELS[arena.team]+' crew',colour:TEAM_COLOURS[arena.team] ?? mover.colour} : undefined;
      return {
        revision: mover.hintRevision*3+(mover.rejoinedAt===undefined?0:returning?1:2), blocks: [{ kind: 'text', tone: 'title', text: mover.hint }],
        ...(badge ? {headerBadge:badge} : {}),
      };
    }
  }
  return null;
}
export const liftLobby: GameModule<LiftState, LiftSettings, LiftView> = {
  meta, settings: { fields: [{
        id: 'stage', kind: 'choice', label: 'Job',
        options: STAGES.map(stage => ({ value: stage.id, label: `${String(stage.id)}. ${stage.name}` })), default: 1,
      }] },
  preload: () => [], assets: () => [], secrets: () => [],
  init: (seed, players, selected, ctx) => {
    const state = initLift(players, selected, ctx.teams, ctx.saved, seed);
    const previous = validCrewSave(ctx.saved) ? ctx.saved.characters : [];
    return { ...state, crew: state.arenas.flatMap(a=>a.movers.map(m=>makePick(m,previous[m.seat-1]))).sort((a,b)=>a.seat-b.seat) };
  },
  step: advanceLift, join: joinLift, leave: leaveLift,
  publicView: state => ({
    ...(state.crew ? { crew:state.crew } : {}), ...(state.tutorial ? {tutorial:state.tutorial} : {}), stage: state.stage, mode: state.mode, tick: state.tick, remaining: state.remaining, over: state.over, arenas: state.arenas,
  }),
  privateView: (state,id) => {
    if(state.crew) return null;
    if(state.tutorial) {
      const reader=state.tutorial.find(r=>r.id===id);
      return reader ? tutorialPrivateView(reader,state) : null;
    }
    return privateView(state,id);
  },
  controllerLayout: (state,id) => {
    const pick = state.crew?.find(p=>p.id===id);
    if (pick && state.crew) return crewLayout(state.crew,pick);
    if(state.tutorial) {
      const reader=state.tutorial.find(r=>r.id===id);
      return reader ? tutorialLayout(reader,state) : waitingControls;
    }
    for (const a of state.arenas) {
      const mover = a.movers.find(m=>m.id===id);
      if (mover) return mover.controlRevision ? playingControls : controls;
    }
    return waitingControls;
  },
  save: state => {
    const records = liftProgress(state);
    const characters = Array<number>(CREW.length).fill(-1);
    for (const a of state.arenas) for (const m of a.movers) {
      const pick = state.crew?.find(p=>p.id===m.id);
      characters[m.seat-1] = pick?.choice ?? pick?.cursor ?? m.characterIndex ?? m.seat-1;
    }
    return { records, characters };
  }, isOver: state => state.over, results,
};
