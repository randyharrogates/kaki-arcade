import { BUTTON } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { accepts, automatic } from './stations';
import { assemblyAction, checkRecipe, containerOf, RECIPES, readyForContainer } from './recipes';
import { items } from './state';
import type { Cook, Station, TabaoState } from './state';

export interface BotPlan {
  readonly target: number;
  readonly path: readonly number[];
  readonly order?: number;
  readonly recipeOwner?: boolean;
  readonly conflictAt?: number;
  readonly congested?: number;
  readonly yieldUntil?: number;
  readonly yieldGoal?: number;
  readonly pressed?: number;
  readonly x?: number;
  readonly y?: number;
  readonly stalled?: number;
}
const ownTile = (s: TabaoState, c: Cook) => Math.floor(c.y) * s.level.width + Math.floor(c.x);
function neighbours(s: TabaoState, tile: number): number[] {
  return [-s.level.width, 1, s.level.width, -1].map(d => tile + d).filter(t =>
    Math.abs(t % s.level.width - tile % s.level.width) + Math.abs(Math.floor(t / s.level.width) - Math.floor(tile / s.level.width)) === 1 && s.level.tiles[t]?.kind === 'floor');
}
function distance(s: TabaoState, c: Cook, tile: number): number {
  return Math.hypot(tile % s.level.width + 0.5 - c.x, Math.floor(tile / s.level.width) + 0.5 - c.y);
}
function parking(
  s: TabaoState, c: Cook, workingCook: Cook | undefined, tile: number,
  blocked: Set<number>, claimed: Set<number>, plans: Readonly<Record<string, BotPlan>>,
): boolean {
  return (s.botParking?.includes(tile) ?? (s.level.tiles[tile]?.kind === 'floor' && neighbours(s, tile).length === 4 && neighbours(s, tile).every(t => neighbours(s, t).length !== 2))) &&
    !blocked.has(tile) && !claimed.has(tile) &&
    (!workingCook || workingCook.id === c.id || distance(s, workingCook, tile) > 1.5) &&
    !Object.entries(plans).some(([id, plan]) => id !== c.id && plan.path.includes(tile));
}
/** Bounded BFS only on task changes or obstruction, never on every step. */
function path(s: TabaoState, c: Cook, goal: number, blocked: Set<number>): number[] {
  const start = ownTile(s, c), queue = [start], previous = new Map<number, number>([[start, -1]]);
  for (const at of queue) {
    if (at === goal) { const result: number[] = []; let t = at; while (t !== start) { result.unshift(t); t = previous.get(t) ?? start; } return result; }
    for (const next of neighbours(s, at)) if (!previous.has(next) && !blocked.has(next)) { previous.set(next, at); queue.push(next); }
  }
  return [];
}
function task(s: TabaoState, c: Cook, reserved: Set<number>, orderIndex = 0, ownerId = c.id): { tile: number; act?: boolean } | undefined {
  const stations = Object.values(s.stations ?? {}).filter(t => !t.fire && (!t.kitchen || t.kitchen === c.kitchen) && !reserved.has(t.tile));
  const find = (type: Station['type'], predicate: (t: Station) => boolean = () => true) => stations.find(t => t.type === type && predicate(t));
  const held = s.inventory.held[c.id];
  const plate = find('plating');
  const order = s.kitchens?.find(k => k.id === (c.kitchen ?? 'coop'))?.orders[orderIndex];
  const recipe = RECIPES.find(r => r.id === order?.dish);
  const result = (station: Station | undefined, act = false) => station ? { tile: station.tile, act } : undefined;
  if (held) {
    if (held.kind === 'burnt') return result(find('bin'));
    if (held.kind === 'dirty-plate') return result(find('sink', t => !t.content));
    if ('dish' in checkRecipe(held, s.kitchens?.flatMap(k => k.orders.map(o => o.dish)))) return result(find('serving'));
    if (containerOf(held)) {
      if (held.contents?.length) return result(find('bin'));
      if (plate && !plate.content) return result(plate);
      return result(find('dish-rack', t => t.container === containerOf(held)));
    }
    if (held.ingredient === 'noodles' && plate?.content?.contents?.some(f => f.ingredient === 'laksa-broth')) return result(plate);
    if (readyForContainer(held)) return plate?.content && containerOf(plate.content) && !plate.content.contents?.some(f => f.ingredient === held.ingredient) ? result(plate) : undefined;
    return result(stations.find(t => !t.content && accepts(t.type, held) && !['bin', 'serving', 'plating'].includes(t.type)));
  }
  if (recipe && plate) {
    if (plate.content) {
      if ('dish' in checkRecipe(plate.content)) return result(plate);
      if (assemblyAction(plate.content)) return result(plate, true);
    } else if (ownerId === c.id || s.inventory.held[ownerId]) {
      const rack = items(s).some(i => containerOf(i) === recipe.container && i.place.kind === 'held' && i.kind !== 'dirty-plate') ? undefined : find('dish-rack', t => t.container === recipe.container && Boolean(t.supply?.length));
      if (rack) return result(rack);
    }
  }
  const burnt = stations.find(t => t.content?.kind === 'burnt');
  if (burnt) return result(burnt);
  const working = stations.find(t => t.content && !['plating', 'dish-rack', 'return-counter', 'sink'].includes(t.type));
  if (working && !(automatic(working.type) && working.type !== 'wok' && (working.type !== 'grill' || working.turned || working.progress < working.total / 2) && working.progress < working.total)) return result(working, working.progress < working.total);
  if (!recipe || !plate) return undefined;
  const all = items(s);
  const bots = s.players.filter(p => p.bot).length;
  const demand = Math.min(s.kitchens?.[0]?.orders.length ?? 1, Math.max(1, Math.min(2, Math.floor(bots / 3))));
  const count = (p: typeof recipe.ingredients[number]) => all.filter(i => !containerOf(i) && i.ingredient === p.ingredient).length + (plate.content?.contents?.some(f => f.ingredient === p.ingredient) ? 1 : 0);
  const ingredient = [...recipe.ingredients].sort((a,b) => count(a)-count(b)).find(p => {
    return count(p) < demand;
  });
  if (!ingredient) return undefined;
  const tile = s.botCrates?.[ingredient.ingredient === 'drink' ? 'kopi' : ingredient.ingredient] ?? -1;
  return tile < 0 || reserved.has(tile) ? undefined : { tile };
}
function support(s: TabaoState, c: Cook, reserved: Set<number>): { tile: number; act?: boolean } | undefined {
  const stations = Object.values(s.stations ?? {}).filter(t => !t.fire && !reserved.has(t.tile) && (!t.kitchen || t.kitchen === c.kitchen));
  const held = s.inventory.held[c.id];
  const target = held?.kind === 'dirty-plate' ? stations.find(t => t.type === 'sink' && !t.content)
    : held?.kind === 'burnt' ? stations.find(t => t.type === 'bin')
    : held ? stations.find(t => t.type === 'dish-rack' && t.container === containerOf(held))
    : stations.find(t => t.type === 'sink' && t.content) ?? stations.find(t => t.content?.kind === 'burnt') ?? stations.find(t => t.type === 'return-counter' && t.supply?.length);
  return target ? { tile: target.tile, act: target.type === 'sink' && Boolean(target.content) && target.progress < target.total } : undefined;
}
/** Bots issue ordinary sampled controls; all food and scoring transitions remain shared. */
export function botInputs(state: TabaoState, inputs: StepInputs): { state: TabaoState; inputs: StepInputs } {
  if (!state.players.some(p => p.bot)) return { state, inputs };
  if (!state.botCrates) state = { ...state, botCrates: Object.fromEntries(state.level.tiles.flatMap((tile,index) => tile.kind === 'station' && tile.ingredient ? [[tile.ingredient,index] as const] : [])) };
  const parkingTiles = state.botParking ?? state.level.tiles.flatMap((_, tile) => neighbours(state, tile).length === 4 && neighbours(state, tile).every(t => neighbours(state, t).length !== 2) ? [tile] : []);
  const frames = new Map(inputs.frames), plans = { ...state.botPlans }, reserved = new Set<number>();
  const humans = state.cooks.filter(c => !state.players.find(p => p.id === c.id)?.bot);
  const claimed = new Set<number>();
  for (const cook of state.cooks) {
    if (!state.players.find(p => p.id === cook.id)?.bot) continue;
    // Two dishes can be in preparation together; each order has its own recipe owner.
    const crew = state.cooks.filter(c => c.kitchen === cook.kitchen && state.players.find(p => p.id === c.id)?.bot);
    const orders = state.kitchens?.find(k => k.id === (cook.kitchen ?? 'coop'))?.orders ?? [];
    const active = Math.min(orders.length, Math.max(1, Math.min(2, Math.floor(crew.length / 3))));
    const index = crew.findIndex(c => c.id === cook.id);
    const orderIndex = index % Math.max(1, active);
    const workingCook = crew[0];
    const choice = task(state, cook, reserved, orderIndex, crew[orderIndex]?.id ?? cook.id) ?? support(state, cook, reserved);
    let target = choice?.tile ?? -1;
    const blocked = new Set<number>();
    for (const human of humans) {
      blocked.add(ownTile(state, human));
      const frame = inputs.frames.get(human.id);
      if (frame) for (const ahead of [0.6, 1.2, 1.8]) blocked.add(Math.floor(human.y + (frame.axes[1] ?? 0) * ahead) * state.level.width + Math.floor(human.x + (frame.axes[0] ?? 0) * ahead));
    }
    for (const other of state.cooks) if (other.id !== cook.id && state.players.find(p => p.id === other.id)?.bot && !plans[other.id]?.path.length) blocked.add(ownTile(state, other));
    // Reserve work positions, and park idle cooks in open floor rather than passages.
    if (blocked.has(ownTile(state, cook))) target = -1;
    const approaches = target < 0 ? [] : neighbours(state, target).filter(t => !blocked.has(t) && !claimed.has(t));
    let goal = approaches.sort((a, b) => distance(state, cook, a) - distance(state, cook, b))[0];
    if (goal === undefined) {
      target = -1;
      const parked = plans[cook.id]?.target;
      if (parked !== undefined && parking(state, cook, workingCook, parked, blocked, claimed, plans)) goal = parked;
      else goal = parkingTiles
        .filter(tile => parking(state, cook, workingCook, tile, blocked, claimed, plans))
        .sort((a, b) => distance(state, cook, a) - distance(state, cook, b))[0];
    }
    const previous = plans[cook.id];
    let yieldUntil = previous?.yieldUntil ?? 0, yieldGoal = previous?.yieldGoal;
    const conflict = state.cooks.find(other => other.id !== cook.id && state.players.find(p => p.id === other.id)?.bot &&
      (state.players.find(p => p.id === other.id)?.seat ?? 9) < (state.players.find(p => p.id === cook.id)?.seat ?? 0) &&
      Math.hypot(other.x-cook.x,other.y-cook.y) < 0.8 && Math.hypot(other.vx,other.vy) > 0.5 && Math.hypot(cook.vx,cook.vy) > 0.5);
    const conflictAt = conflict ? state.tick : previous?.conflictAt ?? 0;
    let congested = conflict ? (previous?.congested ?? 0)+1 : state.tick-conflictAt > 60 ? 0 : previous?.congested ?? 0;
    if (conflict && congested >= 120 && yieldUntil <= state.tick) {
      congested = 0;
      yieldGoal = parkingTiles.filter(t => !blocked.has(t) && !claimed.has(t) && distance(state,conflict,t)>1.5)
        .sort((a,b) => distance(state,cook,a)-distance(state,cook,b))[0];
      yieldUntil = state.tick+120;
    }
    if (yieldUntil > state.tick && yieldGoal !== undefined && !blocked.has(yieldGoal)) { goal = yieldGoal; target = -1; }
    let x = 0, y = 0, mask = 0;
    if (goal !== undefined) {
      claimed.add(goal); if (target >= 0) reserved.add(target);
      let plan = plans[cook.id];
      const stalled = plan?.x === cook.x && plan.y === cook.y && ownTile(state, cook) !== goal ? (plan.stalled ?? 0) + 1 : 0;
      if (plan?.target !== goal || stalled >= 60 || plan.path.some(t => blocked.has(t))) plan = { target: goal, path: path(state, cook, goal, blocked) };
      let route = plan.path;
      while (route[0] !== undefined && Math.hypot(route[0] % state.level.width + 0.5 - cook.x, Math.floor(route[0] / state.level.width) + 0.5 - cook.y) < 0.06) route = route.slice(1);
      plans[cook.id] = { ...plan, path: route, x: cook.x, y: cook.y, stalled: stalled >= 60 ? 0 : stalled };
      const next = route[0] ?? ownTile(state, cook);
      const dx = next % state.level.width + 0.5 - cook.x, dy = Math.floor(next / state.level.width) + 0.5 - cook.y;
      if (Math.hypot(dx, dy) > 0.04) { x = Math.max(-1, Math.min(1, dx * 20)); y = Math.max(-1, Math.min(1, dy * 20)); }
      else if (target >= 0 && ownTile(state, cook) === goal) {
        if (cook.targetTile === target) mask = 1 << (choice?.act ? BUTTON.FACE_RIGHT : BUTTON.FACE_BOTTOM);
        else { x = (target % state.level.width + 0.5 - cook.x) * 0.2; y = (Math.floor(target / state.level.width) + 0.5 - cook.y) * 0.2; }
      }
    }
    if (plans[cook.id]) plans[cook.id] = { ...plans[cook.id], pressed: mask, recipeOwner: index < active, conflictAt, congested, yieldUntil, ...(yieldGoal === undefined ? {} : { yieldGoal }), ...(orders[orderIndex] ? { order: orders[orderIndex].id } : {}) } as BotPlan;
    frames.set(cook.id, { axes: [x,y,0,0], held: mask, pressed: mask === 1 << BUTTON.FACE_RIGHT ? mask & ~(state.botPlans?.[cook.id]?.pressed ?? 0) : mask, released: 0, age: 0, seq: state.tick });
  }
  return { state: { ...state, botPlans: plans, botParking: parkingTiles }, inputs: { ...inputs, frames } };
}
