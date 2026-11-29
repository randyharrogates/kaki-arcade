import { containerOf } from './recipes';
import { versusCross } from './versus';
import { wasPressed } from '@kaki/sim-core';
import { BUTTON, secondsToSteps } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { tileAt } from './level';
import { COOK_RADIUS } from './state';
import type { Cook, Item, ItemLocation, Point, TabaoState } from './state';
import { assemblyAction } from './recipes';
import { stationAction, stationCross } from './stations';
import { isHeld } from '@kaki/sim-core';
import { FACING_X, FACING_Y } from './target';

export const THROW_RANGE = 4;
// D-051 slow motion token: 377 ms (D-078 d); rules do not depend on the UI package.
export const THROW_STEPS = secondsToSteps(0.377);
export const FLOOR_LIMIT = 24;

export const trolleyPath = (state: TabaoState): readonly number[] => state.level.twists?.find(t => t.kind === 'moving-trolley')?.path ?? (state.trolley ? [state.trolley.tile] : []);

export function heldItem(state: TabaoState, id: string): Item | undefined {
  return state.inventory.held[id];
}

/** Copy only the affected location index, never the full item population. */
export function relocate(state: TabaoState, item: Item, place: ItemLocation): TabaoState {
  let index = state.inventory;
  const old = item.place;
  if (old.kind === 'held') index = { ...index, held: { ...index.held, [old.cook]: undefined } };
  else if (old.kind === 'counter' && !state.stations?.[old.tile]) index = { ...index, counters: { ...index.counters, [old.tile]: undefined } };
  else if (old.kind === 'floor') index = { ...index, floorCount: index.floorCount - 1,
    floor: { ...index.floor, [old.tile]: index.floor[old.tile]?.filter((i) => i.id !== item.id) } };
  else if (old.kind === 'counter') {
    const station = state.stations?.[old.tile];
    if (station) state = { ...state, stations: { ...state.stations, [old.tile]: { ...station, content: null, progress: 0, ...(station.type === 'plating' ? { total: 0 } : {}), doneAge: 0, burntAge: 0, warning: false, turned: false } } };
  }
  else index = { ...index, flights: index.flights.filter((i) => i.id !== item.id),
    reserved: { ...index.reserved, [old.rest.tile]: (index.reserved[old.rest.tile] ?? 1) - 1 } };
  const moved = { ...item, place };
  if (place.kind === 'held') index = { ...index, held: { ...index.held, [place.cook]: moved } };
  else if (place.kind === 'counter' && !state.stations?.[place.tile]) index = { ...index, counters: { ...index.counters, [place.tile]: moved } };
  else if (place.kind === 'floor') index = { ...index, floorCount: index.floorCount + 1,
    floor: { ...index.floor, [place.tile]: [...(index.floor[place.tile] ?? []), moved].sort((a, b) => a.id - b.id) } };
  else if (place.kind === 'counter') {
    const station = state.stations?.[place.tile];
    if (station) state = { ...state, stations: { ...state.stations, [place.tile]: { ...station, content: moved, progress: 0, ...(station.type === 'plating' ? { total: 0 } : {}), doneAge: 0, burntAge: 0, warning: false, turned: false } } };
  }
  else index = { ...index, flights: [...index.flights, moved],
    reserved: { ...index.reserved, [place.rest.tile]: (index.reserved[place.rest.tile] ?? 0) + 1 } };
  return { ...state, inventory: index };
}

/** A resting relocation must not cut through a station, wall or counter corner. */
function clearFloorSegment(state: TabaoState, start: Point, tile: number): boolean {
  const end = { x: tile % state.level.width + 0.5, y: Math.floor(tile / state.level.width) + 0.5 };
  const dx = end.x - start.x, dy = end.y - start.y;
  let x = Math.floor(start.x), y = Math.floor(start.y);
  const sx = Math.sign(dx), sy = Math.sign(dy);
  let tx = dx === 0 ? Infinity : ((dx > 0 ? x + 1 : x) - start.x) / dx;
  let ty = dy === 0 ? Infinity : ((dy > 0 ? y + 1 : y) - start.y) / dy;
  const floor = (column: number, row: number) => tileAt(state.level, column, row)?.kind === 'floor';
  while (Math.min(tx, ty) <= 1) {
    const crossX = tx <= ty + 1e-12, crossY = ty <= tx + 1e-12;
    if ((crossX && !floor(x + sx, y)) || (crossY && !floor(x, y + sy)) ||
      (crossX && crossY && !floor(x + sx, y + sy))) return false;
    if (crossX) { x += sx; tx += 1 / Math.abs(dx); }
    if (crossY) { y += sy; ty += 1 / Math.abs(dy); }
  }
  return true;
}

/** Nearest off-path floor by floor-adjacent steps, then squared distance and tile index.
 * Emergency fallback for a leave or a path with no unoccupied floor tile.
 * Only floor-adjacent tiles in the origin component are eligible.
 */
export function floorTile(state: TabaoState, point: Point): number {
  const origin = Math.floor(point.y) * state.level.width + Math.floor(point.x);
  const reachable = new Map<number, number>();
  const width = state.level.width;
  const queue = state.level.tiles[origin]?.kind === 'floor' ? [origin] : [
    origin - width, origin + width,
    ...(origin % width > 0 ? [origin - 1] : []),
    ...(origin % width < width - 1 ? [origin + 1] : []),
  ];
  const steps = new Map(queue.map(tile => [tile, 0]));
  for (const tile of queue) {
    if (reachable.has(tile) || state.level.tiles[tile]?.kind !== 'floor') continue;
    const depth = steps.get(tile) ?? 0;
    reachable.set(tile, depth);
    const x = tile % state.level.width;
    for (const next of [tile - width, tile + width, ...(x > 0 ? [tile - 1] : []), ...(x < width - 1 ? [tile + 1] : [])]) {
      if (!steps.has(next)) { steps.set(next, depth + 1); queue.push(next); }
    }
  }
  let best = -1;
  let distance = Infinity;
  let nearestSteps = Infinity;
  let foundFree = false;
  for (let tile = 0; tile < state.level.tiles.length; tile += 1) {
    if (!reachable.has(tile) || trolleyPath(state).includes(tile) ||
      state.level.tiles[origin]?.kind === 'floor' && !clearFloorSegment(state, point, tile)) continue;
    const free = !state.inventory.floor[tile]?.length && !state.inventory.reserved[tile];
    if (foundFree && !free) continue;
    if (free && !foundFree) { foundFree = true; distance = Infinity; nearestSteps = Infinity; }
    const d = (tile % state.level.width + 0.5 - point.x) ** 2 +
      (Math.floor(tile / state.level.width) + 0.5 - point.y) ** 2;
    const depth = reachable.get(tile) ?? Infinity;
    if (depth < nearestSteps || depth === nearestSteps && d < distance) {
      best = tile; distance = d; nearestSteps = depth;
    }
  }
  if (best < 0) throw new Error('Items need a floor tile');
  return best;
}

export function floorPickup(state: TabaoState, cook: Cook): Item | undefined {
  if (cook.targetTile !== null || heldItem(state, cook.id)) return undefined;
  const tile = Math.floor(cook.y) * state.level.width + Math.floor(cook.x);
  return state.inventory.floor[tile]?.[0];
}

function pickPut(state: TabaoState, cook: Cook): TabaoState {
  const held = heldItem(state, cook.id);
  const tile = cook.targetTile;
  if (tile !== null) {
    const target = state.level.tiles[tile];
    const onCounter = state.inventory.counters[tile];
    if (target?.kind === 'counter') {
      if (held && !onCounter && !state.inventory.reserved[tile]) return relocate(state, held, { kind: 'counter', tile });
      if (!held && onCounter) return relocate(state, onCounter, { kind: 'held', cook: cook.id });
    }
    if (!held && target?.kind === 'station' && target.ingredient !== undefined &&
      state.inventory.floorCount < FLOOR_LIMIT) {
      const item: Item = { id: state.nextItemId, kind: 'raw', processes: [], ingredient: target.ingredient,
        place: { kind: 'held', cook: cook.id } };
      return { ...state, nextItemId: state.nextItemId + 1, inventory: { ...state.inventory,
        held: { ...state.inventory.held, [cook.id]: item } } };
    }
    return state;
  }
  const floor = floorPickup(state, cook);
  return floor ? relocate(state, floor, { kind: 'held', cook: cook.id }) : state;
}

/** Grid traversal clips against walls, boundaries and non-counter station footprints.
 * Counters can be thrown across. Corner ties test both sides before entering the diagonal.
 */
function throwEnd(state: TabaoState, cook: Cook): Point {
  const dx = FACING_X[cook.traffic?.aim ?? cook.facing];
  const dy = FACING_Y[cook.traffic?.aim ?? cook.facing];
  let x = Math.floor(cook.x);
  let y = Math.floor(cook.y);
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);
  let tx = dx === 0 ? Infinity : ((dx > 0 ? x + 1 : x) - cook.x) / dx;
  let ty = dy === 0 ? Infinity : ((dy > 0 ? y + 1 : y) - cook.y) / dy;
  const blocked = (column: number, row: number) => {
    const tile = tileAt(state.level, column, row);
    return tile === undefined || tile.kind === 'wall' || tile.kind === 'station';
  };
  let range = THROW_RANGE;
  while (Math.min(tx, ty) <= THROW_RANGE) {
    const distance = Math.min(tx, ty);
    const crossX = tx <= ty + 1e-12;
    const crossY = ty <= tx + 1e-12;
    if ((crossX && blocked(x + sx, y)) || (crossY && blocked(x, y + sy)) ||
      (crossX && crossY && blocked(x + sx, y + sy))) {
      range = Math.max(0, distance - 1e-9);
      break;
    }
    if (crossX) { x += sx; tx += 1 / Math.abs(dx); }
    if (crossY) { y += sy; ty += 1 / Math.abs(dy); }
  }
  return { x: cook.x + dx * range, y: cook.y + dy * range };
}

/** Sample the bounded four-tile segment backwards, recording each crossed tile once.
 * The selected point stays on that segment, so publication and resting agree.
 */
function resting(state: TabaoState, start: Point, end: Point): {
  end: Point; rest: { kind: 'counter' | 'floor'; tile: number };
} {
  const middle = state.level.width / 2;
  const allowed = (x: number) => !state.versus || (state.level.twists?.some(t => t.kind === 'trade-across') ?? false) || (start.x < middle ? x < Math.floor(middle) : x > Math.ceil(middle));
  const pieces = state.versus ? state.level.twists?.flatMap(t => t.tiles ?? []) ?? [] : [];
  const endpoint = Math.floor(end.y) * state.level.width + Math.floor(end.x);
  if (allowed(end.x) && !pieces.includes(endpoint) && endpoint !== state.level.extinguisherTile && state.level.tiles[endpoint]?.kind === 'counter' && !state.inventory.counters[endpoint] && !state.inventory.reserved[endpoint]) {
    return { end, rest: { kind: 'counter', tile: endpoint } };
  }
  // Tile-boundary parameters give exact traversal even for very short corner intersections.
  const ts = [0, 1];
  for (const axis of ['x', 'y'] as const) {
    const delta = end[axis] - start[axis];
    if (delta === 0) continue;
    for (let v = Math.ceil(Math.min(start[axis], end[axis])); v <= Math.max(start[axis], end[axis]); v++) {
      const t = (v - start[axis]) / delta;
      if (t > 0 && t < 1) ts.push(t);
    }
  }
  ts.sort((a, b) => b - a);
  const candidates = [1, ...ts.slice(0, -1).map((t, i) => (t + (ts[i + 1] ?? 0)) / 2), 0];
  for (const t of candidates) {
    const point = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
    const tile = Math.floor(point.y) * state.level.width + Math.floor(point.x);
    if (allowed(point.x) && state.level.tiles[tile]?.kind === 'floor' && !state.inventory.floor[tile]?.length && !state.inventory.reserved[tile]) {
      return { end: point, rest: { kind: 'floor', tile } };
    }
  }
  // If the whole path is occupied, conserve on the start floor pile.
  const own = Math.floor(start.y) * state.level.width + Math.floor(start.x);
  const tile = state.level.tiles[own]?.kind === 'floor' ? own : floorTile(state, start);
  return { end: start, rest: { kind: 'floor', tile } };
}

function throwItem(state: TabaoState, cook: Cook): TabaoState {
  const item = heldItem(state, cook.id);
  if (!item || (item.kind !== 'raw' && item.kind !== 'chopped') ||
    state.tick + THROW_STEPS > state.endTick) return state;
  const start = { x: cook.x, y: cook.y };
  const destination = resting(state, start, throwEnd(state, cook));
  // Main's walked-back endpoint remains the catch segment. Only path rests hop.
  const hopTile = trolleyPath(state).includes(destination.rest.tile) ? floorTile(state, destination.end) : undefined;
  const hop = hopTile === undefined ? undefined : {
    start: destination.end,
    end: { x: hopTile % state.level.width + 0.5, y: Math.floor(hopTile / state.level.width) + 0.5 },
    duration: secondsToSteps(0.144), // D-051 fast motion token.
  };
  if (state.tick + THROW_STEPS + (hop?.duration ?? 0) > state.endTick) return state;
  return relocate(state, item, { kind: 'flight', start, ...destination, ...(hop && hopTile !== undefined ? { hop, rest: { kind: 'floor' as const, tile: hopTile } } : {}),
    startStep: state.tick, duration: THROW_STEPS, thrower: cook.id });
}

export function itemPress(state: TabaoState, id: string, control: string): TabaoState {
  const cook = state.cooks.find((entry) => entry.id === id);
  if (!cook) return state;
  if (control === 'cross') {
    const versus = versusCross(state, cook);
    if (versus !== undefined) return versus;
    if (cook.targetTile !== null && (state.stations?.[cook.targetTile] || state.level.extinguisherTile === cook.targetTile)) return stationCross(state, cook);
    return pickPut(state, cook);
  }
  if (control === 'triangle') return throwItem(state, cook);
  return state;
}

export function interactItems(state: TabaoState, inputs: StepInputs): TabaoState {
  let next = state;
  for (const player of state.players) {
    const frame = inputs.frames.get(player.id);
    if (!frame) continue;
    if (wasPressed(frame, BUTTON.FACE_BOTTOM)) next = itemPress(next, player.id, 'cross');
    const cook = next.cooks.find(c => c.id === player.id);
    const station = cook && cook.targetTile !== null ? next.stations?.[cook.targetTile] : undefined;
    const toss = wasPressed(frame, BUTTON.SHAKE) && station?.type === 'wok' && !station.fire;
    if (isHeld(frame, BUTTON.FACE_RIGHT) || wasPressed(frame, BUTTON.FACE_RIGHT) || toss) next = stationAction(next, player.id);
    if (wasPressed(frame, BUTTON.FACE_TOP)) next = itemPress(next, player.id, 'triangle');
  }
  return next;
}

export function landItems(state: TabaoState): TabaoState {
  let next = state;
  for (const item of state.inventory.flights) {
    const flight = item.place;
    if (flight.kind !== 'flight') continue;
    const elapsed = state.tick - flight.startStep;
    // step() increments the tick before resolving. Always publish creation first.
    if (elapsed <= 1) continue;
    const before = Math.max(0, (elapsed - 1) / flight.duration);
    const after = Math.min(1, elapsed / flight.duration);
    const dx = flight.end.x - flight.start.x;
    const dy = flight.end.y - flight.start.y;
    let receiver: Cook | undefined;
    let first = Infinity;
    for (const cook of state.cooks) {
      if (flight.hop && elapsed > flight.duration || cook.id === flight.thrower || heldItem(next, cook.id)) continue;
      const length2 = dx * dx + dy * dy;
      const t = length2 === 0 ? after : Math.max(before, Math.min(after,
        ((cook.x - flight.start.x) * dx + (cook.y - flight.start.y) * dy) / length2));
      if (Math.hypot(cook.x - flight.start.x - dx * t,
        cook.y - flight.start.y - dy * t) <= COOK_RADIUS && t < first) {
        receiver = cook; first = t;
      }
    }
    if (receiver) next = relocate(next, item, { kind: 'held', cook: receiver.id });
    else if (elapsed >= flight.duration + (flight.hop?.duration ?? 0)) next = relocate(next, item, flight.rest);
  }
  return next;
}

export function dropLeaving(state: TabaoState, id: string): TabaoState {
  const cook = state.cooks.find((entry) => entry.id === id);
  const item = heldItem(state, id);
  if (!cook || !item) return state;
  const rest = resting(state, cook, cook).rest;
  const destination = trolleyPath(state).includes(rest.tile) ? { kind: 'floor' as const, tile: floorTile(state, cook) } : rest;
  return relocate(state, item, destination.kind === 'floor' &&
    (state.inventory.floor[destination.tile]?.length || state.inventory.reserved[destination.tile])
    ? { kind: 'floor', tile: floorTile(state, cook) } : destination);
}

/** Same pure transition functions as input resolution, evaluated against the published state. */
export function actionPreview(state: TabaoState, cook: Cook) {
  const cross = itemPress(state, cook.id, 'cross');
  const circle = stationAction(state, cook.id);
  const station = cook.targetTile === null ? undefined : state.stations?.[cook.targetTile];
  const held = heldItem(state, cook.id);
  const event = station?.type === 'serving' && cross !== state ? cross.serviceEvents?.at(-1) : undefined;
  const offer = event?.type === 'served' ? `serve ${event.dish}` : event?.type === 'rejected'
    ? `reject: ${event.reason.code}${'ingredient' in event.reason ? ` ${event.reason.ingredient}` : ''}${'step' in event.reason ? ` ${event.reason.step}` : ''}` : 'nothing';
  return {
    cross: cross === state ? 'nothing' : station?.type === 'serving' ? offer
      : station?.type === 'dish-rack' || station?.type === 'return-counter' ? held ? `return ${held.container ?? 'plate'}` : `take ${station.supply?.[0]?.container ?? 'plate'}`
      : station?.type === 'plating' && !held && station.content?.cup && cross.inventory.held[cook.id]?.id === station.content.cup.id ? 'pick up cup'
      : station?.type === 'pot' && held && station.content ? `add ${held.ingredient ?? 'food'}`
      : station?.type === 'plating' && held && containerOf(held) === 'plate' && station.content?.container === 'cup' ? 'combine toast set'
      : station?.type === 'plating' && !held && station.content?.cup ? 'lift whole plate'
      : station?.type === 'plating' && held?.container === 'cup' && held.contents?.length && station.content?.container === 'plate' && !station.content.cup ? `place cup on ${station.content.container ?? 'plate'}`
      : station?.type === 'plating' && held?.container && station.content ? `pour ${held.container}`
      : station?.type === 'plating' && held && station.content ? `add ${held.ingredient ?? 'contents'} to ${station.content.container ?? 'plate'}`
      : held ? station?.type === 'bin' ? 'bin food' : 'put down' : 'pick up',
    circle: circle === state ? 'nothing' : station?.fire ? 'extinguish'
      : station?.type === 'plating' ? station.content ? assemblyAction(station.content)?.action ?? 'nothing' : 'nothing'
      : station?.type === 'grill' ? 'turn' : station?.type === 'sink' ? 'wash' : station?.type ?? 'nothing',
  };
}
