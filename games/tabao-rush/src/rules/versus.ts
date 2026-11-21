import { secondsToSteps } from '@kaki/platform';
import { cloneRng, pick } from '@kaki/sim-core';
import { heldItem } from './items';
import { checkRecipe } from './recipes';
import { DISH_POINTS, stars } from './orders';
import type { Cook, Item, TabaoState } from './state';

export const PANTRY_STOCK = 2;
export const PANTRY_REFILL = secondsToSteps(12);
export const GOLD_INTERVAL = secondsToSteps(30);
export const SABO_FLIGHT = secondsToSteps(0.377);
const tiles = (state: TabaoState, kind: string) => state.level.twists?.find(t => t.kind === kind)?.tiles ?? [];

/** Seeded shared order stream; refill adds one of each up to two, never a burst. */
export function advanceVersus(state: TabaoState): TabaoState {
  if (!state.versus) return state;
  if (tiles(state, 'shared-pantry').length) {
    const old = state.pantry ?? { ingredient: PANTRY_STOCK, plates: PANTRY_STOCK, refillAt: PANTRY_REFILL };
    state = { ...state, pantry: state.tick < old.refillAt ? old : {
      ingredient: Math.min(PANTRY_STOCK, old.ingredient + 1), plates: Math.min(PANTRY_STOCK, old.plates + 1), refillAt: old.refillAt + PANTRY_REFILL } };
  }
  if (tiles(state, 'gold-order').length) {
    const old = state.gold ?? { dish: null, nextAt: GOLD_INTERVAL };
    if (state.tick >= old.nextAt) {
      const rng = cloneRng(state.rng);
      state = { ...state, rng, gold: { dish: pick(rng, state.level.allowedDishes ?? ['chicken-rice']), nextAt: old.nextAt + GOLD_INTERVAL } };
    } else if (!state.gold) state = { ...state, gold: old };
  }
  for (const flight of state.sabo ?? []) {
    const sink = state.stations?.[flight.sink];
    if (state.tick < flight.due || !sink || sink.content) continue;
    state = { ...state, sabo: (state.sabo ?? []).filter(f => f !== flight), stations: { ...state.stations,
      [sink.tile]: { ...sink, content: { ...flight.item, place: { kind: 'counter', tile: sink.tile } }, progress: 0 } } };
  }
  return state;
}

/** Undefined delegates to ordinary counter/station rules; handled pieces are exclusive. */
export function versusCross(state: TabaoState, cook: Cook): TabaoState | undefined {
  if (!state.versus || cook.targetTile === null) return undefined;
  const tile = cook.targetTile, held = heldItem(state, cook.id);
  const pantry = tiles(state, 'shared-pantry');
  if (pantry.includes(tile)) {
    if (held || !state.pantry) return state;
    const ingredient = tile === pantry[0], key = ingredient ? 'ingredient' : 'plates';
    if (state.pantry[key] === 0) return state;
    const item: Item = { id: state.nextItemId, kind: ingredient ? 'raw' : 'plate',
      ...(ingredient ? { ingredient: 'chicken', processes: [] } : { container: 'plate', contents: [], processes: [] }), place: { kind: 'held', cook: cook.id } };
    return { ...state, nextItemId: state.nextItemId + 1, pantry: { ...state.pantry, [key]: state.pantry[key] - 1 },
      inventory: { ...state.inventory, held: { ...state.inventory.held, [cook.id]: item } } };
  }
  const hatches = tiles(state, 'sabo');
  if (hatches.includes(tile)) {
    const team = state.players.find(p => p.id === cook.id)?.team;
    if (team === undefined || tile !== hatches[team] || held?.kind !== 'dirty-plate' || state.tick + SABO_FLIGHT >= state.endTick) return state;
    const sink = Object.values(state.stations ?? {}).find(s => s.type === 'sink' && s.kitchen !== cook.kitchen);
    if (!sink || sink.content || state.sabo?.some(f => f.sink === sink.tile)) return state;
    return { ...state, inventory: { ...state.inventory, held: { ...state.inventory.held, [cook.id]: undefined } },
      sabo: [...(state.sabo ?? []), { item: held, sink: sink.tile,
        start: { x: tile % state.level.width + 0.5, y: Math.floor(tile / state.level.width) + 0.5 },
        end: { x: sink.tile % state.level.width + 0.5, y: Math.floor(sink.tile / state.level.width) + 0.5 }, startStep: state.tick, due: state.tick + SABO_FLIGHT }] };
  }
  if (tiles(state, 'gold-order').includes(tile)) {
    if (!held || !state.gold?.dish) return state;
    const checked = checkRecipe(held, [state.gold.dish]);
    if (!('dish' in checked)) return state;
    const kitchen = state.kitchens?.find(k => k.id === cook.kitchen);
    const target = Object.values(state.stations ?? {}).find(s => s.type === 'return-counter' && s.kitchen === cook.kitchen);
    if (!kitchen || !target) return state;
    const points = 2 * (DISH_POINTS[checked.dish] ?? 0);
    const seat = state.players.find(p => p.id === cook.id)?.seat ?? 0;
    return { ...state, gold: { ...state.gold, dish: null }, kitchens: (state.kitchens ?? []).map(k => k !== kitchen ? k : { ...k, score: k.score + points, completed: k.completed + 1 }),
      inventory: { ...state.inventory, held: { ...state.inventory.held, [cook.id]: undefined } },
      returns: [...(state.returns ?? []), { due: state.tick + secondsToSteps(5), tile: target.tile,
        item: { ...held, kind: 'dirty-plate', contents: [], processes: [], place: { kind: 'counter', tile: target.tile } } }],
      orderEvents: [...(state.orderEvents ?? []), { type: 'served', kitchen: kitchen.id, order: -1, dish: checked.dish, step: state.tick, cook: cook.id, seat, points, tip: 0, delta: points }],
      serviceEvents: [...(state.serviceEvents ?? []), { type: 'served', dish: checked.dish, cook: cook.id, seat, step: state.tick, counter: tile }] };
  }
  // Trade lanes cannot be used to hand an item across: ingredients travel by throw.
  if (tiles(state, 'trade-across').includes(tile)) return state;
  return undefined;
}

export function versusResults(state: TabaoState) {
  const teams = ([0, 1] as const).map(team => {
    const k = state.kitchens?.find(k => k.id === state.level.kitchenIds?.[team]);
    const count = state.cooks.filter(c => c.kitchen === k?.id).length;
    return { team, place: 1, score: (k?.score ?? 0) / Math.max(1, count), extras: { rawPoints: k?.score ?? 0, stars: k ? stars(k) : 0, cooks: count } };
  });
  for (const row of teams) row.place = teams.some(other => other.score > row.score) ? 2 : 1;
  teams.sort((a, b) => a.place - b.place || a.team - b.team);
  return { mode: 'teams' as const, teams, players: state.players.filter(p => !p.bot).map(p => {
    const team = teams.find(t => t.team === p.team);
    return { id: p.id, place: team?.place ?? 1, score: team?.score ?? 0, joinedMidGame: p.joinedMidGame };
  }).sort((a, b) => a.place - b.place) };
}
