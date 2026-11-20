import { BUTTON } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { accepts, automatic } from './stations';
import { assemblyAction, checkRecipe, containerOf, RECIPES, readyForContainer } from './recipes';
import { items } from './state';
import type { Cook, Station, TabaoState } from './state';

export interface BotPlan { readonly target: number; readonly path: readonly number[]; readonly blocked?: string; readonly x?: number; readonly y?: number; readonly stalled?: number }
const ownTile = (s: TabaoState, c: Cook) => Math.floor(c.y) * s.level.width + Math.floor(c.x);
function neighbours(s: TabaoState, tile: number): number[] {
  return [-s.level.width, 1, s.level.width, -1].map(d => tile + d).filter(t =>
    Math.abs(t % s.level.width - tile % s.level.width) + Math.abs(Math.floor(t / s.level.width) - Math.floor(tile / s.level.width)) === 1 && s.level.tiles[t]?.kind === 'floor');
}
function distance(s: TabaoState, c: Cook, tile: number): number {
  return Math.hypot(tile % s.level.width + 0.5 - c.x, Math.floor(tile / s.level.width) + 0.5 - c.y);
}
function parking(
  s: TabaoState, c: Cook, owner: Cook | undefined, tile: number,
  blocked: Set<number>, claimed: Set<number>, plans: Readonly<Record<string, BotPlan>>,
): boolean {
  return s.level.tiles[tile]?.kind === 'floor' && neighbours(s, tile).length === 4 &&
    !blocked.has(tile) && !claimed.has(tile) &&
    (!owner || owner.id === c.id || distance(s, owner, tile) > 1.5) &&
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
function task(s: TabaoState, c: Cook, reserved: Set<number>): { tile: number; act?: boolean } | undefined {
  const stations = Object.values(s.stations ?? {}).filter(t => !t.fire && (!t.kitchen || t.kitchen === c.kitchen) && !reserved.has(t.tile));
  const find = (type: Station['type'], predicate: (t: Station) => boolean = () => true) => stations.find(t => t.type === type && predicate(t));
  const held = s.inventory.held[c.id];
  const plate = find('plating');
  const order = s.kitchens?.find(k => k.id === (c.kitchen ?? 'coop'))?.orders[0];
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
    if (readyForContainer(held) && plate?.content && containerOf(plate.content)) return result(plate);
    return result(stations.find(t => !t.content && accepts(t.type, held) && !['bin', 'serving', 'plating'].includes(t.type)));
  }
  const burnt = stations.find(t => t.content?.kind === 'burnt');
  if (burnt) return result(burnt);
  const working = stations.find(t => t.content && !['plating', 'dish-rack', 'return-counter'].includes(t.type));
  if (working) return automatic(working.type) && working.type !== 'wok' && (working.type !== 'grill' || working.turned || working.progress < working.total / 2) && working.progress < working.total ? undefined : result(working, working.progress < working.total);
  if (!recipe || !plate) return undefined;
  if (plate.content) {
    if ('dish' in checkRecipe(plate.content)) return result(plate);
    if (assemblyAction(plate.content)) return result(plate, true);
  } else {
    const rack = find('dish-rack', t => t.container === recipe.container && Boolean(t.supply?.length));
    if (rack) return result(rack);
    const dirty = find('return-counter', t => Boolean(t.supply?.length));
    return result(dirty);
  }
  const all = items(s);
  const ingredient = recipe.ingredients.find(p => !plate.content?.contents?.some(f => f.ingredient === p.ingredient || p.ingredient === 'drink' && (f.ingredient === 'kopi' || f.ingredient === 'teh')) &&
    !all.some(i => !containerOf(i) && i.ingredient === p.ingredient));
  if (!ingredient) return undefined;
  const tile = s.level.tiles.findIndex(t => t.kind === 'station' && t.ingredient === (ingredient.ingredient === 'drink' ? 'kopi' : ingredient.ingredient));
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
  const frames = new Map(inputs.frames), plans = { ...state.botPlans }, reserved = new Set<number>();
  const humans = state.cooks.filter(c => !state.players.find(p => p.id === c.id)?.bot);
  const claimed = new Set<number>();
  for (const cook of state.cooks) {
    if (!state.players.find(p => p.id === cook.id)?.bot) continue;
    // One recipe owner per kitchen avoids duplicate portions and plate contention.
    const owner = state.cooks.find(c => c.kitchen === cook.kitchen && state.players.find(p => p.id === c.id)?.bot);
    const choice = owner?.id === cook.id ? task(state, cook, reserved) : support(state, cook, reserved);
    let target = choice?.tile ?? -1;
    const blocked = new Set<number>();
    for (const human of humans) {
      blocked.add(ownTile(state, human));
      const frame = inputs.frames.get(human.id);
      if (frame) blocked.add(Math.floor(human.y + (frame.axes[1] ?? 0) * 0.6) * state.level.width + Math.floor(human.x + (frame.axes[0] ?? 0) * 0.6));
    }
    for (const other of state.cooks) if (other.id !== cook.id && state.players.find(p => p.id === other.id)?.bot) blocked.add(ownTile(state, other));
    // Reserve work positions, and park idle cooks in open floor rather than passages.
    if (blocked.has(ownTile(state, cook))) target = -1;
    const approaches = target < 0 ? [] : neighbours(state, target).filter(t => !blocked.has(t) && !claimed.has(t));
    let goal = approaches.sort((a, b) => distance(state, cook, a) - distance(state, cook, b))[0];
    if (goal === undefined) {
      target = -1;
      const parked = plans[cook.id]?.target;
      if (parked !== undefined && parking(state, cook, owner, parked, blocked, claimed, plans)) goal = parked;
      else goal = state.level.tiles.map((_, tile) => tile)
        .filter(tile => parking(state, cook, owner, tile, blocked, claimed, plans))
        .sort((a, b) => distance(state, cook, a) - distance(state, cook, b))[0];
    }
    let x = 0, y = 0, mask = 0;
    if (goal !== undefined) {
      claimed.add(goal); if (target >= 0) reserved.add(target);
      let plan = plans[cook.id];
      const obstacles = [...blocked].sort((a,b) => a-b).join(',');
      const stalled = plan?.x === cook.x && plan.y === cook.y && plan.path.length ? (plan.stalled ?? 0) + 1 : 0;
      if (plan?.target !== goal || stalled >= 60 || plan.blocked !== obstacles && (plan.path.some(t => blocked.has(t)) || !plan.path.length && ownTile(state, cook) !== goal)) plan = { target: goal, path: path(state, cook, goal, blocked), blocked: obstacles };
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
    frames.set(cook.id, { axes: [x,y,0,0], held: mask, pressed: mask, released: 0, age: 0, seq: state.tick });
  }
  return { state: { ...state, botPlans: plans }, inputs: { ...inputs, frames } };
}
