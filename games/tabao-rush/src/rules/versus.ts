import { secondsToSteps } from '@kaki/platform';
import { cloneRng, pick } from '@kaki/sim-core';
import { heldItem } from './items';
import { checkRecipe } from './recipes';
import { DISH_POINTS, stars } from './orders';
import type { Cook, Item, TabaoState } from './state';

export const PANTRY_STOCK = 4;
export const PANTRY_REFILL = secondsToSteps(4);
export const PANTRY_PLATE_REFILL = secondsToSteps(6);
export const GOLD_INTERVAL = secondsToSteps(30);
export const SABO_FLIGHT = secondsToSteps(0.377);
const SABO_HOP = secondsToSteps(0.144);
const tiles = (state: TabaoState, kind: string) => state.level.twists?.find(t => t.kind === kind)?.tiles ?? [];

/** All adjacent candidates stay in the destination kitchen; counters win over floor. */
function besideSink(state: TabaoState, sink: number): number | undefined {
  const w = state.level.width;
  const reserved = new Set((state.sabo ?? []).map(f => Math.floor(f.end.y) * w + Math.floor(f.end.x)));
  const beside = [sink - w, sink - 1, sink + 1, sink + w].filter(t => t >= 0 && t < state.level.tiles.length && Math.abs(t % w - sink % w) <= 1 && (t % w < w / 2) === (sink % w < w / 2));
  return beside.find(t => state.level.tiles[t]?.kind === 'counter' && !state.inventory.counters[t] && !state.inventory.reserved[t] && !reserved.has(t))
    ?? beside.find(t => state.level.tiles[t]?.kind === 'floor' && !state.inventory.floor[t]?.length && !reserved.has(t))
    ?? beside.find(t => state.level.tiles[t]?.kind === 'floor');
}

/** Seeded shared order stream; ingredient and plate supply have independent clocks. */
export function advanceVersus(state: TabaoState): TabaoState {
  if (!state.versus) return state;
  if (tiles(state, 'shared-pantry').length) {
    const old = state.pantry ?? { ingredient: PANTRY_STOCK, plates: PANTRY_STOCK, refillAt: PANTRY_REFILL, plateRefillAt: PANTRY_PLATE_REFILL };
    const ingredientTicks = Math.max(0, Math.floor((state.tick - old.refillAt) / PANTRY_REFILL) + 1);
    const plateTicks = Math.max(0, Math.floor((state.tick - old.plateRefillAt) / PANTRY_PLATE_REFILL) + 1);
    state = { ...state, pantry: { ingredient: Math.min(PANTRY_STOCK, old.ingredient + ingredientTicks), plates: Math.min(PANTRY_STOCK, old.plates + plateTicks), refillAt: old.refillAt + ingredientTicks * PANTRY_REFILL, plateRefillAt: old.plateRefillAt + plateTicks * PANTRY_PLATE_REFILL } };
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
    if (state.tick < flight.due || !sink) continue;
    const planned = Math.floor(flight.end.y) * state.level.width + Math.floor(flight.end.x);
    const tile = planned === sink.tile && sink.content || state.inventory.counters[planned] ? besideSink(state, sink.tile) : planned;
    if (tile === undefined) continue;
    if (tile !== planned && state.tick + SABO_HOP < state.endTick) {
      state = { ...state, sabo: (state.sabo ?? []).map(f => f !== flight ? f : {
        ...flight, start: flight.end,
        end: { x: tile % state.level.width + 0.5, y: Math.floor(tile / state.level.width) + 0.5 },
        startStep: state.tick, due: state.tick + SABO_HOP,
      }) };
      continue;
    }
    const item: Item = { ...flight.item, place: { kind: (tile === sink.tile ? 'counter' : state.level.tiles[tile]?.kind === 'counter' ? 'counter' : 'floor'), tile } };
    state = { ...state, sabo: (state.sabo ?? []).filter(f => f !== flight),
      saboEvents: [...(state.saboEvents ?? []), { type: 'landed', step: state.tick, sink: sink.tile, tile }],
      ...(tile === sink.tile && !sink.content ? { stations: { ...state.stations, [sink.tile]: { ...sink, content: item, progress: 0 } } } : { inventory: { ...state.inventory,
        ...(item.place.kind === 'counter' ? { counters: { ...state.inventory.counters, [tile]: item } } : { floorCount: state.inventory.floorCount + 1, floor: { ...state.inventory.floor, [tile]: [...(state.inventory.floor[tile] ?? []), { ...item, place: { kind: 'floor' as const, tile } }].sort((a, b) => a.id - b.id) } }) } }) };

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
      ...(ingredient ? { ingredient: state.level.twists?.find(t => t.kind === 'shared-pantry')?.ingredient ?? '', processes: [] } : { container: 'plate', contents: [], processes: [] }), place: { kind: 'held', cook: cook.id } };
    return { ...state, nextItemId: state.nextItemId + 1, pantry: { ...state.pantry, [key]: state.pantry[key] - 1 },
      inventory: { ...state.inventory, held: { ...state.inventory.held, [cook.id]: item } } };
  }
  const hatches = tiles(state, 'sabo');
  if (hatches.includes(tile)) {
    const team = state.players.find(p => p.id === cook.id)?.team;
    if (team === undefined || tile !== hatches[team] || held?.kind !== 'dirty-plate' || state.tick + SABO_FLIGHT + SABO_HOP >= state.endTick) return state;
    const sink = Object.values(state.stations ?? {}).find(s => s.type === 'sink' && s.kitchen !== cook.kitchen);
    if (!sink) return state;
    const landing = sink.content || state.sabo?.some(f => f.sink === sink.tile) ? besideSink(state, sink.tile) : sink.tile;
    if (landing === undefined) return state;
    return { ...state, inventory: { ...state.inventory, held: { ...state.inventory.held, [cook.id]: undefined } },
      saboEvents: [...(state.saboEvents ?? []), { type: 'launched', step: state.tick, sink: sink.tile, tile: landing }],
      sabo: [...(state.sabo ?? []), { item: held, sink: sink.tile,
        start: { x: tile % state.level.width + 0.5, y: Math.floor(tile / state.level.width) + 0.5 },
        end: { x: landing % state.level.width + 0.5, y: Math.floor(landing / state.level.width) + 0.5 }, startStep: state.tick, due: state.tick + SABO_FLIGHT }] };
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
    const average = k && k.elapsedSteps > 0 ? k.cookSteps / k.elapsedSteps : count;
    return { team, place: 1, score: Math.floor((k?.score ?? 0) / Math.max(1, average) + 0.5), extras: { rawPoints: k?.score ?? 0, stars: k ? stars(k) : 0, cooks: count } };
  });
  for (const row of teams) row.place = teams.some(other => other.score > row.score) ? 2 : 1;
  teams.sort((a, b) => a.place - b.place || a.team - b.team);
  const players = state.players.filter(p => !p.bot).map(p => ({
    id: p.id, place: 1, score: p.spectating ? 0 : teams.find(t => t.team === p.team)?.score ?? 0, joinedMidGame: p.joinedMidGame,
  }));
  for (const row of players) row.place = 1 + players.filter(other => other.score > row.score).length;
  return { mode: 'teams' as const, teams: teams.map(row => ({ team: row.team, place: row.place, score: row.score, extras: row.extras })), players: players.sort((a, b) => a.place - b.place) };
}
