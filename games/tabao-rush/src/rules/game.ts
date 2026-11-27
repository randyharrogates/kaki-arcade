import { recipeInstruction } from './recipe-instruction';
import { wokSettings, type WokSettings } from '../settings';
import { standardController } from '@kaki/platform/layout';
import { readProgress, saveProgress } from '../level-progress';
import { advanceVersus, versusResults } from './versus';
import { advanceTrolley, initialTrolley, trolleyCollision } from './trolley';
import { botInputs } from './bots';
import { TUTORIAL_STEPS, tutorialStep } from './tutorial';
import { HEADS, pickLayout, pickStep } from './cook-picker';
import { controllerImages } from '../controller-images';
import { meta } from './meta';
import { ageOrders, arriveOrders, ensureOrders, resizeOrders, stars } from './orders';
import { createRng } from '@kaki/sim-core';
import { secondsToSteps, teamsInUse } from '@kaki/platform';
import type { ControllerLayout, GameModule, PlayerInfo, SetupContext } from '@kaki/platform';
import { prepareStations, advanceStations, stationViews } from './stations';
import { roundLevel } from '../levels/round';
import type { RoundOptions } from '../levels/round';
import { dropLeaving, floorPickup, interactItems, landItems, actionPreview } from './items';
import { moveCooks } from './movement';
import { inventory, items, participant, SOFT_SEPARATION } from './state';
import type { Cook, TabaoState } from './state';
import { targetTile } from './target';

export const ROUND_STEPS = secondsToSteps(210);
/** At tick zero, level duration replaces only the default endpoint; custom endTick wins. */
function endTick(state: TabaoState): number {
  if (state.tick !== 0 || state.level.roundSeconds === undefined || state.endTick !== ROUND_STEPS) return state.endTick;
  const steps = secondsToSteps(state.level.roundSeconds);
  if (!Number.isSafeInteger(steps) || steps < 1) throw new Error('Round length must be positive');
  return steps;
}
const PLAY_LAYOUT: ControllerLayout = {
  revision: 0,
  controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'shake', id: 'wok-toss', button: 'face-right' },
    { kind: 'button', id: 'cross', button: 'face-bottom', label: 'Pick up' },
    { kind: 'button', id: 'circle', button: 'face-right', label: 'Act' },
    { kind: 'button', id: 'square', button: 'face-left', label: 'Dash' },
    { kind: 'button', id: 'triangle', button: 'face-top', label: 'Throw' },
  ],
};
// Instructions come from the finite set of recipe actions. Reuse an unchanged
// layout so station progress and movement do not republish the controls.
const recipePads = new Map<string | undefined, ControllerLayout>([[undefined, PLAY_LAYOUT]]);
function playPad(instruction: string | undefined, revision: number): ControllerLayout {
  const existing = recipePads.get(instruction);
  if (existing?.revision === revision) return existing;
  const controls: ControllerLayout['controls'] = existing?.controls ?? (instruction
    ? [{ kind: 'text', id: 'header-heading', text: instruction, tone: 'note' }, ...PLAY_LAYOUT.controls]
    : PLAY_LAYOUT.controls);
  const layout = { revision, controls };
  recipePads.set(instruction, layout);
  return layout;
}
const WATCH_LAYOUT: ControllerLayout = standardController({
  revision: 0,
  controls: [{ kind: 'text', id: 'watch', text: 'Watch until the next round' }],
});

function spawn(state: TabaoState, player: PlayerInfo): Cook {
  const at = state.level.spawns.find((point) => (!state.versus || point.kitchen === state.level.kitchenIds?.[player.team ?? 0]) && state.cooks.every((cook) =>
    Math.hypot(cook.x - point.x, cook.y - point.y) >= SOFT_SEPARATION));
  if (at === undefined) throw new Error('Movement fixture needs a free spawn');
  return {
    id: player.id,
    x: at.x,
    y: at.y,
    vx: 0,
    vy: 0,
    ...(at.kitchen ? { kitchen: at.kitchen } : {}),
    facing: at.facing ?? 2,
    targetTile: targetTile(state.level, at.x, at.y, at.facing ?? 2),
  };
}

function initialiseRound(seed: number, players: readonly PlayerInfo[], options: RoundOptions, context: SetupContext, settings: WokSettings): TabaoState {
  const versus = context.teams;
  if (versus && (players.some(p => p.team === undefined) || !players.some(p => p.team === 0) || !players.some(p => p.team === 1))) throw new Error('Versus needs at least one person on each team');
  const rng = createRng(seed), level = roundLevel({ ...options, versus });
  let state: TabaoState = {
    phase: 'pick', ...(settings.stationHints ? { stationHints: true } : {}), pickRevision: 0, progress: readProgress(context.saved),
    ...(versus ? { versus: true } : {}),
    ...(!versus && context.firstInRoom ? { tutorial: { step: 0 } } : {}),
    inventory: inventory(),
    nextItemId: 0,
    rng, level, ...initialTrolley(level, rng),
    ...(options.levelId === undefined ? {} : { roundLevelId: options.levelId }),
    players: [],
    cooks: [],
    tick: 0,
    endTick: ROUND_STEPS,
  };
  for (const player of players) state = tabaoRush.join(state, player);
  return { ...state, picks: state.players.filter(p => !p.spectating).map(p => ({ player: p.id, head: p.seat - 1, cursor: p.seat - 1, ready: false })) };
}

export const tabaoRush: GameModule<TabaoState, WokSettings> = {
  meta,
  controllerImages,
  settings: wokSettings,
  init(seed, players, settings, context) {
    return initialiseRound(seed, players, {}, context, settings);
  },
  step(state, inputs) {
    if (state.phase === 'pick') return pickStep(state, inputs);
    if (state.phase === 'tutorial') return tutorialStep(state, inputs);
    const end = endTick(state);
    if (state.tick >= end) return state.orderEvents?.length || state.serviceEvents?.length || state.saboEvents?.length
      ? { ...state, orderEvents: [], serviceEvents: [], ...(state.versus ? { saboEvents: [] } : {}) } : state;
    if (end !== state.endTick) state = { ...state, endTick: end };
    state = advanceVersus(prepareStations(ensureOrders(advanceTrolley(state.saboEvents?.length ? { ...state, saboEvents: [] } : state))));
    const driven = botInputs(prepareStations(ensureOrders(state)), inputs);
    state = driven.state; inputs = driven.inputs;
    const ready = ensureOrders({ ...state, serviceEvents: [], orderEvents: [] });
    const interacted = ageOrders(advanceStations(interactItems(prepareStations(ready), inputs)));
    const next = landItems({
      ...interacted,
      tick: state.tick + 1,
      cooks: moveCooks(trolleyCollision(state), state.cooks, inputs, state.tick, state.players),
    });
    return next.tick < next.endTick ? arriveOrders(next) : next;
  },
  joinTeam(state) {
    // Reserve next-round human places; current-round bots keep their kitchens.
    const humans = state.players.filter(p => !p.bot);
    return humans.filter(p => p.team === 0).length <= humans.filter(p => p.team === 1).length ? 0 : 1;
  },
  join(state, player) {
    const hadBots = state.players.some(p => p.bot);
    // Free a simulation seat in every phase before admitting a phone.
    if (!state.players.some(p => p.id === player.id)) {
      const replaced = state.versus ? undefined : state.players.find(p => p.bot && p.seat === player.seat) ?? (state.players.length >= (state.teamSize ?? 8) ? state.players.findLast(p => p.bot) : undefined);
      if (replaced) state = tabaoRush.leave(state, replaced.id);
      if (state.versus && state.players.some(p => p.bot && p.seat === player.seat)) {
        const spare = Array.from({ length: state.players.length + 1 }, (_, i) => i + 1).find(seat => seat !== player.seat && !state.players.some(p => p.seat === seat));
        if (spare !== undefined) state = { ...state, players: state.players.map(p => p.bot && p.seat === player.seat ? {
          ...p, seat: spare, botSeat: p.botSeat ?? p.seat,
          colour: spare <= 8 ? `seat-${String(spare)}` as typeof p.colour : p.colour,
        } : p) };
      }
    }
    if (state.versus && (player.team === undefined || state.cooks.filter(c => c.kitchen === state.level.kitchenIds?.[player.team ?? 0] && !state.players.some(p => p.id === c.id && p.bot)).length >= 4)) {
      if (state.players.some(p => p.id === player.id)) return state;
      return { ...state, players: [...state.players, { ...participant(player, state.tick), spectating: true }].sort((a, b) => a.seat - b.seat) };
    }
    if (state.players.some((entry) => entry.id === player.id) || state.players.filter(p => !p.bot).length >= 8) {
      return state;
    }
    const joined = participant(player, state.tick);
    const midGame = state.tick > 0 || (state.pickSteps ?? 0) > 0;
    const players = [...state.players, { ...joined, joinedMidGame: midGame, spectating: state.phase === undefined ? joined.spectating : state.phase !== 'pick' && !(state.phase === 'tutorial' && !hadBots) }]
      .sort((a, b) => a.seat - b.seat);
    const cooks = (state.tick === 0 || (state.phase === 'tutorial' && !hadBots)) && (state.phase !== 'tutorial' || !hadBots) && !(state.phase === 'play' && (state.pickSteps ?? 0) > 0) ? [...state.cooks, spawn(state, player)] : state.cooks;
    const taken = new Set(state.picks?.map(p => p.head));
    const head = HEADS.findIndex((_, i) => !taken.has(i));
    return { ...state, players, cooks, ...(state.picks ? { picks: [...state.picks, { player: player.id, head, cursor: head, ready: false }], pickRevision: (state.pickRevision ?? 0) + (state.phase === 'pick' ? 1 : 0) } : {}) };
  },
  leave(state, id) {
    if (!state.players.some((entry) => entry.id === id)) return state;
    const dropped = dropLeaving(state, id);
    const botPlans = Object.fromEntries(Object.entries(state.botPlans ?? {}).filter(([player]) => player !== id));
    return resizeOrders({
      ...dropped,
      ...(state.botPlans ? { botPlans } : {}),
      ...(state.picks ? { picks: state.picks.filter(p => p.player !== id), pickRevision: (state.pickRevision ?? 0) + (state.phase === 'pick' ? 1 : 0) } : {}),
      players: state.players.filter((entry) => entry.id !== id),
      cooks: state.cooks.filter((cook) => cook.id !== id),
    });
  },
  publicView(state) {
    const prepared = prepareStations(state.phase === 'tutorial' ? state : ensureOrders(state));
    // A sabo plate in flight is drawn on its arc (publicView.sabo), never still in the launcher's hands.
    const inTransit = new Set([...(prepared.returns?.map((r) => r.item.id) ?? []), ...(prepared.sabo ?? []).map((f) => f.item.id)]);
    return {
      phase: state.phase ?? 'play',
      ...(state.versus ? { versus: true, pantry: state.pantry ?? null, gold: state.gold ?? null, sabo: state.sabo ?? [], saboEvents: state.saboEvents ?? [], standings: versusResults(prepared).teams } : {}),
      ...(state.stationHints ? { stationHints: true } : {}),
      ...(state.roundLevelId === undefined ? {} : { roundLevelId: state.roundLevelId }),
      ...(state.phase === 'tutorial' ? { tutorial: state.tutorial } : {}),
      picks: state.picks ?? [],
      pickLeader: state.pickLeader ?? null,
      heads: Object.fromEntries((state.picks ?? []).map(p => [p.player, HEADS[p.head] ?? 'cap'])),
      ...(state.trolley ? { trolley: state.trolley } : {}),
      level: state.level,
      items: items(prepared).filter((item) => !inTransit.has(item.id)),
      stations: stationViews(prepared),
      serviceEvents: state.serviceEvents ?? [],
      kitchens: (prepared.kitchens ?? []).map((k) => ({ id: k.id, orders: k.orders,
        score: k.score, tips: k.tips, expired: k.expired, completed: k.completed,
        cooks: k.cooks, maximum: k.maximum, targetMaximum: k.targetMaximum,
        thresholds: k.thresholds, stars: stars(k) })),
      orderEvents: state.orderEvents ?? [],
      timer: { remaining: Math.max(0, endTick(state) - state.tick), total: endTick(state) },
      players: state.players,
      cooks: state.cooks.map((cook) => {
        // Explicit public projection: private aim/collision plans have no wire field or type.
        return { id: cook.id, x: cook.x, y: cook.y, vx: cook.vx, vy: cook.vy, facing: cook.facing, targetTile: cook.targetTile,
          ...(cook.kitchen === undefined ? {} : { kitchen: cook.kitchen }),
          ...(cook.dashReadyAt === undefined ? {} : { dashReadyAt: cook.dashReadyAt }),
          floorItem: floorPickup(state, cook)?.id ?? null, actions: actionPreview(prepared, cook) };
      }),
      tick: state.tick,
      endTick: endTick(state),
    };
  },
  privateView() { return null; },
  controllerLayout(state, id) {
    if (state.phase === 'pick' && state.players.some(p => p.id === id && !p.spectating)) {
      const layout = pickLayout(state, id);
      return standardController(layout);
    }
    if (state.phase === 'tutorial' && state.tutorial && state.cooks.some(c => c.id === id)) {
      const step = state.tutorial.step;
      return { revision: state.pickRevision ?? 0, controls: [
        { kind: 'text', id: 'header-heading', text: `Step ${String(step + 1)} of ${String(TUTORIAL_STEPS.length)}`, tone: 'note' },
        { kind: 'options', id: 'header-action', audience: 'leader', options: [{ id: 'skip-tutorial', label: 'Skip tutorial' }] },
        ...PLAY_LAYOUT.controls.map(c => ({ ...c, ...(c.kind === 'button' ? { disabled: false } : {}), highlighted: c.id === TUTORIAL_STEPS[step]?.control })),
      ] };
    }
    if (!state.players.some(player => player.id === id && !player.spectating)) return WATCH_LAYOUT;
    return playPad(recipeInstruction(state, id), state.picks ? state.pickRevision ?? 0 : 0);
  },
  // The tutorial has no clock, so it never pauses for a missing player.
  pauseOnDisconnect: (state) => state.phase !== 'tutorial' && state.tick < endTick(state),
  isOver: (state) => state.phase !== 'tutorial' && state.tick >= endTick(state),
  results: (state) => {
    const kitchens = state.phase === 'tutorial' ? [] : ensureOrders(state).kitchens ?? [];
    if (state.versus) return { ...versusResults({ ...state, kitchens }), clearsFirstRun: false };
    const score = kitchens.reduce((sum, k) => sum + k.score, 0);
    return {
      mode: 'coop', score,
      clearsFirstRun: state.phase !== 'tutorial' && state.tick >= endTick(state),
      // A shared kitchen can retain team assignments through setup/round fixtures.
      // Both sides share the co-op score rather than competing for kitchen points.
      ...(teamsInUse(state.players) ? {
        teams: ([0, 1] as const).map(team => ({ team, place: 1, score })),
      } : {}),
      ...(state.phase !== 'tutorial' && state.players.length ? { extras: { stars: kitchens[0] ? stars(kitchens[0]) : 0 } } : {}),
      players: state.players.filter(p => !p.bot).map((player) => ({
        id: player.id, place: 1, score, joinedMidGame: player.joinedMidGame,
      })),
    };
  },
  save: saveProgress,
  assets: () => [],
  secrets: () => [],
};

/** T-11: select a round programmatically without adding a lobby setting (T-13). */
export function createRound(options: RoundOptions = {}): GameModule<TabaoState, WokSettings> {
  // Refuse an unknown id before a session starts. Without an explicit mode the id may name a
  // kitchen or an arena: Teams chosen on the TV decides which one init compiles (C-70).
  if (options.versus !== undefined || options.levelId === undefined) roundLevel(options);
  else try { roundLevel({ ...options, versus: false }); } catch { roundLevel({ ...options, versus: true }); }
  return { ...tabaoRush, init(seed, players, settings, context) {
    return initialiseRound(seed, players, options, context, settings);
  } };
}
