import { rackGuide } from './rack-guide';
import * as fs from 'node:fs';
import { VersusModel } from '../../host/versus-model';
import type { View } from '../../host/model';
import { expect, it } from 'vitest';
import { createInputFrame } from '@kaki/sim-core';
import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import { checkResults, conformanceTimeout, formatReport, fuzzScript, makePlayers, readSources, runConformance } from '@kaki/platform/kit';
import { ARENAS, FIRST_KITCHEN } from '../levels/catalogue';
import { compileLevel, loadLevel } from '../levels/loader';
import { validateLevel } from '../levels/validator';
import { createRound, tabaoRush } from './game';
import { takeCooks } from './picker.fixture';
import { advanceVersus, GOLD_INTERVAL, PANTRY_REFILL, SABO_FLIGHT, versusResults } from './versus';
import { botInputs } from './bots';
import { inventory } from './state';
import { ageOrders } from './orders';
import type { Item, TabaoState } from './state';
import { targetTile } from './target';
import { itemPress, landItems } from './items';

function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('Missing test fixture');
  return value;
}
const people = makePlayers(8, true);
const context = { firstInRoom: true, teams: true, data: {}, saved: null };
function setup(index = 0, players = people): TabaoState {
  const arena = ARENAS[index];
  if (!arena) throw new Error('Arena missing');
  const loaded = loadLevel(arena, 42, players);
  expect(loaded.problems).toEqual([]);
  if (!loaded.state) throw new Error('Arena did not load');
  return advanceVersus({ ...loaded.state, phase: 'play' });
}
function face(state: TabaoState, team: number, tile: number): TabaoState {
  const cook = state.cooks.find(c => c.kitchen === `team-${String(team)}`);
  if (!cook) throw new Error('Missing cook');
  const x = tile % 15 + 0.5 + (team === 0 ? -1 : 1), y = Math.floor(tile / 15) + 0.5;
  expect(targetTile(state.level, x, y, team === 0 ? 0 : 4)).toBe(tile);
  return { ...state, cooks: state.cooks.map(c => c !== cook ? c : { ...c, targetTile: tile,
    x: tile % 15 + 0.5 + (team === 0 ? -1 : 1), y: Math.floor(tile / 15) + 0.5, facing: team === 0 ? 0 : 4 }) };
}
function cookId(state: TabaoState, team: number) { return state.cooks.find(c => c.kitchen === `team-${String(team)}`)?.id ?? ''; }
function hold(state: TabaoState, team: number, item: Partial<Item>): TabaoState {
  const id = cookId(state, team);
  return { ...state, inventory: inventory([{ id: 1000 + team, kind: 'raw', ...item, place: { kind: 'held', cook: id } }]) };
}
it('bases ticket deadlines on human cooks on each side of the arena', () => {
  const state = setup(0, people.filter(p => p.team === 0 || p === people.find(other => other.team === 1)));
  expect(state.kitchens?.map(k => [k.cooks, k.orders[0]?.total])).toEqual([[4, 3276], [1, 3600]]);
});
it.each([0, 1, 2])('can put a dirty dish back on either team’s returns in arena %i', arena => {
  for (const team of [0, 1]) {
    let state = hold(setup(arena), team, { kind: 'dirty-plate', container: 'plate' });
    const id = cookId(state, team);
    const cook = required(state.cooks.find(c => c.id === id));
    const returns = required(Object.values(state.stations ?? {}).find(s => s.kitchen === cook.kitchen && s.type === 'return-counter'));
    const sink = required(Object.values(state.stations ?? {}).find(s => s.kitchen === cook.kitchen && s.type === 'sink'));
    const dirty = required(state.inventory.held[id]);
    state = { ...state, stations: { ...state.stations, [sink.tile]: { ...sink, content: { ...dirty, id: 2000, place: { kind: 'counter', tile: sink.tile } } } },
      cooks: state.cooks.map(c => c === cook ? { ...c, targetTile: returns.tile } : c) };
    const botState = { ...state, players: state.players.map(p => p.id === id ? { ...p, bot: true } : p) };
    expect(botInputs(botState, createTick()).state.botPlans?.[id]?.work).toBe(returns.tile);
    state = itemPress(state, id, 'cross');
    expect(state.inventory.held[id]).toBeUndefined();
    expect(state.stations?.[returns.tile]?.supply?.at(-1)).toMatchObject({ id: dirty.id, kind: 'dirty-plate' });
    expect(itemPress(state, id, 'cross').inventory.held[id]).toEqual(dirty);
  }
});
const dish: Partial<Item> = { kind: 'dish', container: 'plate', contents: [
  { id: 1100, kind: 'cooked', ingredient: 'rice', processes: ['rice'] },
  { id: 1101, kind: 'chopped', ingredient: 'chicken', processes: ['chop'] },
  { id: 1102, kind: 'chopped', ingredient: 'cucumber', processes: ['chop'] },
] };
it.each(ARENAS)('TR-052 TR-057 TR-058 $name validates and mirrors at co-op tile scale', arena => {
  expect(validateLevel(arena)).toEqual([]);
  expect(arena.width).toBe(15); expect(arena.height).toBe(6);
  expect(compileLevel(arena).spawns).toHaveLength(8);
  expect(validateLevel({ ...arena, twists: [...arena.twists, { kind: 'gold-order', tiles: [1] }] }).join()).toContain('Arena interaction pieces');
});
it('TR-052 seats by team, keeps co-op unchanged and rejects empty or oversized teams', () => {
  const s = tabaoRush.init(42, people, {}, context);
  for (const p of people) expect(s.cooks.find(c => c.id === p.id)?.kitchen).toBe(`team-${String(p.team)}`);
  expect(tabaoRush.init(1, makePlayers(1, false), {}, { ...context, teams: false }).level).toEqual(compileLevel(FIRST_KITCHEN));
  expect(tabaoRush.init(1, people, {}, context).tutorial).toBeUndefined();
  expect(() => tabaoRush.init(1, people.map(p => ({ ...p, team: 0 })), {}, context)).toThrow('at least one');
  const uneven = people.filter(p => p.team === 0 || p.seat === 2);
  expect(setup(0, uneven).cooks).toHaveLength(5);
});
it('points both teams to clean plates at the stocked shared pantry', () => {
  const state = setup();
  const stations = Object.fromEntries(Object.values(state.stations ?? {}).map(s =>
    [s.tile, s.type === 'dish-rack' ? {...s,supply:[]} : s]));
  const pantry = required(state.level.twists?.find(t => t.kind === 'shared-pantry')?.tiles?.[1]);
  for (const rack of Object.values(stations).filter(s => s.type === 'dish-rack' && s.container === 'plate')) {
    expect(rackGuide({...state,stations},rack)).toEqual({tile:pantry,source:'pantry'});
  }
});
it('TR-058 pantry is reachable by both teams, first come first served, capped slow refill', () => {
  let s = face(face(setup(), 0, 22), 1, 22);
  s = { ...s, pantry: { ...required(s.pantry), ingredient: 2 } };
  const before = JSON.stringify(s);
  const a = itemPress(s, cookId(s, 0), 'cross');
  expect(JSON.stringify(s)).toBe(before);
  s = itemPress(a, cookId(a, 1), 'cross');
  expect(s.pantry?.ingredient).toBe(0);
  expect(Object.values(s.inventory.held).filter(Boolean)).toHaveLength(2);
  s = { ...s, inventory: inventory() };
  expect(itemPress(s, cookId(s, 0), 'cross')).toBe(s);
  expect(advanceVersus({ ...s, tick: PANTRY_REFILL - 1 }).pantry?.ingredient).toBe(0);
  s = advanceVersus({ ...s, tick: PANTRY_REFILL });
  expect(s.pantry?.ingredient).toBe(1);
  expect(advanceVersus({ ...s, tick: PANTRY_REFILL * 2 }).pantry?.ingredient).toBe(2);
  s = face(s, 1, 37);
  expect(itemPress(s, cookId(s, 1), 'cross').inventory.held[cookId(s, 1)]?.container).toBe('plate');
});
it.each([0, 1])('TR-058 gold scores double once when team %i serves first', team => {
  let s = advanceVersus({ ...setup(), tick: GOLD_INTERVAL });
  s = face(hold(s, team, dish), team, 52);
  const served = itemPress(s, cookId(s, team), 'cross');
  expect(served.gold?.dish).toBeNull();
  expect(served.kitchens?.find(k => k.id === `team-${String(team)}`)?.score).toBe(200);
  expect(served.kitchens?.find(k => k.id === `team-${String(team)}`)?.orders).toEqual(s.kitchens?.find(k => k.id === `team-${String(team)}`)?.orders);
  const second = face(hold(served, 1 - team, dish), 1 - team, 52);
  expect(itemPress(second, cookId(second, 1 - team), 'cross')).toBe(second);
  expect(advanceVersus({ ...served, tick: GOLD_INTERVAL * 2 }).gold?.dish).toBe('chicken-rice');
});
it.each([0, 1])('TR-058 team %i sabo arcs into the other sink; player throw refuses plates', team => {
  let s = face(hold(setup(2), team, { kind: 'dirty-plate', container: 'plate' }), team, team === 0 ? 66 : 68);
  expect(itemPress(s, cookId(s, team), 'triangle')).toBe(s);
  s = itemPress(s, cookId(s, team), 'cross');
  const flight = s.sabo?.[0];
  expect(flight).toBeDefined();
  expect(s.stations?.[flight?.sink ?? -1]?.kitchen).toBe(`team-${String(1 - team)}`);
  const landed = advanceVersus({ ...s, tick: SABO_FLIGHT });
  expect(landed.sabo).toEqual([]);
  expect(landed.stations?.[flight?.sink ?? -1]?.content?.kind).toBe('dirty-plate');
});
it.each([0, 1])('TR-009 TR-058 trade to team %i needs a throw across the centre', team => {
  let s = face(hold(setup(1), 1 - team, { ingredient: team === 0 ? 'chicken' : 'cucumber' }), 1 - team, 37);
  s = face(s, team, 37);
  expect(itemPress(s, cookId(s, 1 - team), 'cross')).toBe(s);
  const thrown = pressStep(s, cookId(s, 1 - team), BUTTON.FACE_TOP);
  expect(thrown.inventory.flights).toHaveLength(1);
  let caught = thrown;
  for (let tick = 2; tick < 30; tick++) caught = landItems({ ...caught, tick });
  expect(caught.inventory.held[cookId(caught, team)]?.ingredient).toBe(team === 0 ? 'chicken' : 'cucumber');
});
it('TR-052 normalises uneven teams, gives both team rows, raw points and stars, draws ties', () => {
  let s = setup(0, people.filter(p => p.team === 0 || p.seat === 2));
  s = { ...s, kitchens: (s.kitchens ?? []).map(k => ({ ...k, score: k.id === 'team-0' ? 400 : 100 })) };
  const result = versusResults(s);
  expect(result.teams.map(t => [t.score, t.place, t.extras.rawPoints, t.extras.cooks])).toEqual([[100, 1, 400, 4], [100, 1, 100, 1]]);
  expect(result.teams.every(t => typeof t.extras.stars === 'number')).toBe(true);
  expect(tabaoRush.results(s)).toEqual({ ...result, clearsFirstRun: false });
});
it.each(ARENAS)('PLAT-025 TR-052 $id versus module passes team-results conformance', { timeout: conformanceTimeout(131404) }, arena => {
  const game = createRound({ levelId: arena.id, versus: true });
  const playing: typeof game = { ...game, meta: { ...game.meta, teams: 'optional' }, init(...args) { return { ...(args[3].teams ? game : tabaoRush).init(...args), phase: 'play' }; } };
  const report = runConformance(playing, [{ name: 'solo co-op', players: 1, steps: 12601, seed: 41, script: fuzzScript() }, { name: 'eight cooks versus', players: 8, teams: true, seed: 42, steps: 12601, script: fuzzScript() }], { sources: readSources(fs, new URL('../', import.meta.url).pathname) });
  expect(report.ok, formatReport(report)).toBe(true);
});

function pressStep(state: TabaoState, id: string, button: number = BUTTON.FACE_BOTTOM) {
  const frame = createInputFrame(4); frame.pressed = 1 << button; frame.held = frame.pressed;
  return tabaoRush.step(state, createTick({ frames: new Map([[id, frame]]) }), STEP_MS);
}
it('TR-052 TR-056 oversized team keeps excess players watching', () => {
  const players = people.map((p, i): typeof people[number] => ({ ...p, team: (i < 5 ? 0 : 1) }));
  const s = tabaoRush.init(1, players, {}, context);
  expect(s.players).toHaveLength(8); expect(s.cooks).toHaveLength(7);
  const watcher = required(players[4]);
  expect(s.players.find(p => p.id === watcher.id)?.spectating).toBe(true);
  expect(tabaoRush.controllerLayout(s, watcher.id).controls).toEqual([{ kind: 'text', id: 'watch', text: 'Watch until the next round' }, ...[{ kind: 'stick', id: 'unused-stick', disabled: true }, ...(['face-right', 'face-bottom', 'face-left', 'face-top'] as const).map(button => ({ kind: 'button', id: `unused-${button}`, button, label: ({ 'face-right': 'Circle', 'face-bottom': 'Cross', 'face-left': 'Square', 'face-top': 'Triangle' } as const)[button], disabled: true }))]]);
  expect(s.picks).toHaveLength(7);
  const playing = tabaoRush.step({ ...s, phase: 'play' }, createTick(), STEP_MS);
  const result = versusResults({ ...playing, kitchens: required(playing.kitchens).map((k, i) => ({ ...k, score: i ? 300 : 800 })) });
  expect(checkResults(result, players)).toEqual([]);
  expect(result.players.find(p => p.id === watcher.id)).toMatchObject({ score: 0, place: 8 });
  expect(result.players.filter(p => p.score === 100).map(p => p.place)).toEqual([5, 5, 5]);
});
it('TR-053 TR-056 keeps the displayed bot number through successive watcher joins', () => {
  const players = people.slice(0, 4).map((p, i): typeof people[number] => ({ ...p, team: i < 3 ? 0 : 1 }));
  const game = createRound({ versus: true, levelId: 'arena-3' });
  const ready = takeCooks(game.init(808, players, {}, context), players.map(p => p.id), game);
  const bot = required(ready.players.find(p => p.bot && p.seat === 5));
  const first = game.join(ready, { ...required(people[4]), team: 1 });
  const second = game.join(first, { ...required(people[6]), team: 1 });
  expect(first.players.find(p => p.id === bot.id)).toMatchObject({ seat: 7, botSeat: 5 });
  expect(second.players.find(p => p.id === bot.id)).toMatchObject({ seat: 8, botSeat: 5 });
  expect(second.cooks).toEqual(ready.cooks);
  expect(second.players.filter(p => p.spectating).map(p => p.seat)).toEqual([5, 7]);
  expect(new Set(second.players.map(p => p.seat)).size).toBe(second.players.length);
});
it('TR-052 late leave uses time averaged cooks; equal half-up scores draw', () => {
  let s = setup();
  s = { ...s, tick: 12599, kitchens: required(s.kitchens).map((k, i) => ({ ...k, score: i ? 1000 : 1001, cookSteps: 50396, elapsedSteps: 12599 })) };
  s = tabaoRush.leave(s, cookId(s, 0));
  const result = versusResults(tabaoRush.step(s, createTick(), STEP_MS));
  expect(result.teams.map(t => [t.team, t.place, t.score])).toEqual([[0, 1, 250], [1, 1, 250]]);
});
it('TR-009 arena 2 column-three throw lands on accessible floor and is retrieved', () => {
  let s = hold(setup(1), 0, { ingredient: 'rice' });
  const id = cookId(s, 0);
  s = { ...s, cooks: s.cooks.map(c => c.id === id ? { ...c, x: 3.5, y: 1.5, facing: 0, targetTile: null } : c) };
  s = pressStep(s, id, BUTTON.FACE_TOP);
  const flight = s.inventory.flights[0]; expect(flight?.place.kind).toBe('flight');
  if (flight?.place.kind !== 'flight') throw new Error('Missing flight');
  const end = flight.place.end;
  for (let i = 0; i < 30; i++) s = tabaoRush.step(s, createTick(), STEP_MS);
  expect(Object.values(s.inventory.counters).filter(Boolean)).toHaveLength(0);
  s = { ...s, cooks: s.cooks.map(c => c.id === id ? { ...c, ...end, targetTile: null } : c) };
  s = pressStep(s, id);
  expect(s.inventory.held[id]?.ingredient).toBe('rice');
});
it.each([[0, 0], [0, 1], [2, 0], [2, 1]])('TR-058 arena index %i team %i cannot throw across the centre', (index, team) => {
  let s = face(hold(setup(index), team, { ingredient: 'rice' }), team, 22);
  s = pressStep(s, cookId(s, team), BUTTON.FACE_TOP);
  const flight = s.inventory.flights[0];
  expect(flight?.place.kind).toBe('flight');
  if (flight?.place.kind === 'flight') {
    if (team === 0) expect(flight.place.end.x).toBeLessThan(7);
    else expect(flight.place.end.x).toBeGreaterThan(8);
  }
});
it.each([0, 1])('TR-058 busy sink team %i still receives sabo on an arc beside it', team => {
  let s = face(hold(setup(2), team, { kind: 'dirty-plate', container: 'plate' }), team, team ? 68 : 66);
  const sink = Object.values(required(s.stations)).find(st => st.type === 'sink' && st.kitchen === `team-${String(1-team)}`);
  if (!sink) throw new Error('Missing sink');
  const occupied: Item = { id: 2000, kind: 'dirty-plate', place: { kind: 'counter', tile: sink.tile } };
  s = { ...s, stations: { ...s.stations, [sink.tile]: { ...sink, content: occupied } } };
  s = pressStep(s, cookId(s, team));
  const flight = s.sabo?.[0]; expect(flight).toBeDefined();
  expect(s.saboEvents?.at(-1)?.type).toBe('launched');
  const shown = (tabaoRush.publicView(s) as { items: readonly Item[] }).items;
  expect(shown.some(i => i.id === flight?.item.id)).toBe(false);
  s = advanceVersus({ ...s, tick: s.tick + SABO_FLIGHT });
  expect(s.sabo).toEqual([]); expect(s.stations?.[sink.tile]?.content).toEqual(occupied);
  expect(s.saboEvents?.at(-1)).toMatchObject({ type: 'landed', sink: sink.tile });
  expect(Object.values(s.inventory.floor).flat().some(i => i?.kind === 'dirty-plate')).toBe(true);
  expect(s.inventory.floorCount).toBe(1);
  const receiver = cookId(s, 1 - team);
  s = { ...s, cooks: s.cooks.map(c => c.id === receiver ? { ...c, ...required(flight).end, targetTile: null } : c) };
  expect(pressStep(s, receiver).inventory.held[receiver]?.kind).toBe('dirty-plate');
});
it('TR-058 pantry and gold work through step', () => {
  let s = face(setup(), 0, 22);
  s = pressStep(s, cookId(s, 0));
  expect(s.inventory.held[cookId(s, 0)]?.ingredient).toBe('chicken');
  s = face(hold(advanceVersus({ ...s, tick: GOLD_INTERVAL }), 0, dish), 0, 52);
  s = pressStep(s, cookId(s, 0));
  expect(s.kitchens?.[0]?.score).toBe(200);
});
it.each(ARENAS)('TR-057 $id detects asymmetric collision, spawns and extra team-1 stations', arena => {
  expect(validateLevel({ ...arena, collision: arena.collision.map((v, i) => i === 16 ? 'wall' : v) }).join()).toContain('collision map must mirror');
  expect(validateLevel({ ...arena, spawns: arena.spawns.map((s, i) => i ? s : { ...s, facing: 2 }) }).join()).toContain('spawns must mirror');
  expect(validateLevel({ ...arena, stations: [...arena.stations, { id: 'extra', tile: 74, kitchen: 'team-1', facing: 4, kind: 'bin' }] }).join()).toContain('work stations must mirror');
});

// Supply/order capacity probe: recipe preparation and travel are fixture-assisted;
// pantry consumption, order arrival, service, expiry, clock and stars run through step.
it.each([0, 2])('TR-058 arena index %i four-cook kitchen supply ceiling', index => {
  let s = setup(index);
  let pending: number | undefined;
  const taken = [0, 0];
  for (let tick = 0; tick < 12600; tick++) {
    if (pending !== undefined) {
      const team = pending, id = cookId(s, team), ingredient = s.inventory.held[id];
      expect(ingredient?.ingredient).toBe('chicken');
      const serving = Object.values(required(s.stations)).find(st => st.type === 'serving' && st.kitchen === `team-${String(team)}`);
      if (!serving) throw new Error('Missing serving hatch');
      s = { ...s, inventory: { ...s.inventory, held: { ...s.inventory.held, [id]: { ...required(ingredient), ...dish, kind: 'dish' } } }, cooks: s.cooks.map(c => c.id === id ? { ...c, targetTile: serving.tile } : c) };
      s = pressStep(s, id); pending = undefined;
    } else if (tick % 240 === 0) {
      const team = Math.floor(tick / 240) % 2;
      s = face(s, team, 22); s = pressStep(s, cookId(s, team));
      pending = team; taken[team] = (taken[team] ?? 0) + 1;
    } else s = tabaoRush.step(s, createTick(), STEP_MS);
  }
  expect(taken.every(n => n >= 26)).toBe(true);
  const teams = versusResults(s).teams;
  expect(teams.every(t => t.extras.stars >= 2)).toBe(true);
  if (process.env.T14A_THROUGHPUT_EVIDENCE === '1') {
    const dir = 'uat/evidence/T-14a-versus-rules'; fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/throughput-arena-${String(index + 1)}.json`, JSON.stringify({ arena: s.level.id, steps: s.tick, cooksPerTeam: 4, pantryTaken: taken, method: 'Supply ceiling only: fixture-assisted preparation and travel; not end-to-end two-star evidence', teams }, null, 2));
  }
});

it('TR-058 pantry clocks refill independently to cap four', () => {
  const s = { ...setup(), pantry: { ingredient: 0, plates: 0, refillAt: 240, plateRefillAt: 360 } };
  expect(advanceVersus({ ...s, tick: 239 }).pantry).toMatchObject({ ingredient: 0, plates: 0 });
  expect(advanceVersus({ ...s, tick: 240 }).pantry).toMatchObject({ ingredient: 1, plates: 0 });
  expect(advanceVersus({ ...s, tick: 360 }).pantry).toMatchObject({ ingredient: 1, plates: 1 });
  expect(advanceVersus({ ...s, tick: 2400 }).pantry).toMatchObject({ ingredient: 4, plates: 4 });
});
it('TR-052 equal published scores draw when team 1 has more raw points', () => {
  const s = setup();
  const result = versusResults({ ...s, kitchens: required(s.kitchens).map((k, i) => ({ ...k, score: 1000 + i, cookSteps: 4, elapsedSteps: 1 })) });
  expect(result.teams.map(t => [t.team, t.place, t.score])).toEqual([[0, 1, 250], [1, 1, 250]]);
});

it.each([false, true])('TR-052 decisive player ranking conforms, uneven=%s', uneven => {
  const players = uneven ? people.filter(p => p.team === 1 || p.seat === 1) : people;
  const s = setup(0, players);
  const result = tabaoRush.results({ ...s, kitchens: required(s.kitchens).map((k, i) => ({ ...k, score: i ? 1000 : 1200 })) });
  expect(checkResults(result, players)).toEqual([]);
  expect(result.teams?.map(t => t.place)).toEqual([1, 2]);
  expect(result.players.map(p => p.place)).toEqual(uneven ? [1, 2, 2, 2, 2] : [1, 1, 1, 1, 5, 5, 5, 5]);
});
it('TR-058 round end clears published sabo events', () => {
  const s = setup(2);
  const ended = tabaoRush.step({ ...s, tick: s.endTick, saboEvents: [{ type: 'landed', step: s.endTick - 1, sink: 59, tile: 59 }] }, createTick(), STEP_MS);
  expect(ended.saboEvents).toEqual([]);
  expect(tabaoRush.publicView(ended)).toMatchObject({ saboEvents: [] });
});
it.each([0, 1])('TR-058 sink filled mid-flight gives team %i plate a short hop', team => {
  let s = face(hold(setup(2), team, { kind: 'dirty-plate', container: 'plate' }), team, team ? 68 : 66);
  s = pressStep(s, cookId(s, team));
  const flight = required(s.sabo?.[0]), sink = required(s.stations?.[flight.sink]);
  const occupied: Item = { id: 2000, kind: 'dirty-plate', place: { kind: 'counter', tile: sink.tile } };
  s = advanceVersus({ ...s, tick: flight.due, saboEvents: [], stations: { ...s.stations, [sink.tile]: { ...sink, content: occupied } } });
  const hop = required(s.sabo?.[0]);
  expect(hop.start).toEqual(flight.end);
  expect(hop.end).not.toEqual(flight.end);
  expect(hop.due - hop.startStep).toBe(9);
  expect(s.saboEvents).toEqual([]);
  expect(s.inventory.floorCount).toBe(0);
  s = advanceVersus({ ...s, tick: hop.due });
  const tile = Math.floor(hop.end.y) * s.level.width + Math.floor(hop.end.x);
  expect(s.sabo).toEqual([]);
  expect(s.stations?.[sink.tile]?.content).toEqual(occupied);
  expect(s.inventory.floor[tile]?.[0]?.id).toBe(flight.item.id);
  expect(s.saboEvents).toEqual([{ type: 'landed', step: hop.due, sink: sink.tile, tile }]);
});

it('TR-058 refuses late sabo launches and lands a late fallback without a hop', () => {
  let s = face(hold(setup(2), 0, { kind: 'dirty-plate', container: 'plate' }), 0, 66);
  const late = { ...s, tick: s.endTick - SABO_FLIGHT - 9 };
  expect(itemPress(late, cookId(late, 0), 'cross')).toBe(late);
  s = pressStep(s, cookId(s, 0));
  const flight = required(s.sabo?.[0]), sink = required(s.stations?.[flight.sink]);
  // Shorten the fixture round after launch to exercise the defensive landing guard.
  s = { ...s, tick: flight.due, endTick: flight.due + 9,
    stations: { ...s.stations, [sink.tile]: { ...sink, content: { id: 2000, kind: 'dirty-plate', place: { kind: 'counter', tile: sink.tile } } } } };
  s = tabaoRush.step(s, createTick(), STEP_MS);
  expect(s.sabo).toEqual([]);
  expect(s.saboEvents?.[0]).toMatchObject({ type: 'landed', step: flight.due });
  expect(s.inventory.floorCount).toBe(1);
  while (s.tick < s.endTick) s = tabaoRush.step(s, createTick(), STEP_MS);
  expect(s.sabo).toEqual([]);
});
it('TR-058 occupied planned adjacent counter re-hops through step', () => {
  let s = face(hold(setup(2), 0, { kind: 'dirty-plate', container: 'plate' }), 0, 66);
  const sink = required(Object.values(required(s.stations)).find(st => st.type === 'sink' && st.kitchen === 'team-1'));
  const adjacent = sink.tile - s.level.width;
  // Fixture adds a free adjacent counter and fallback floor for counter-first selection.
  s = { ...s, level: { ...s.level, tiles: s.level.tiles.map((tile, i) => i === adjacent ? { kind: 'counter' as const } : i === sink.tile - 1 ? { kind: 'floor' as const } : tile) },
    stations: { ...s.stations, [sink.tile]: { ...sink, content: { id: 2000, kind: 'dirty-plate', place: { kind: 'counter', tile: sink.tile } } } } };
  s = pressStep(s, cookId(s, 0));
  const flight = required(s.sabo?.[0]);
  expect(flight.end).toEqual({ x: adjacent % s.level.width + 0.5, y: Math.floor(adjacent / s.level.width) + 0.5 });
  const occupied: Item = { id: 2001, kind: 'plate', place: { kind: 'counter', tile: adjacent } };
  s = { ...s, inventory: { ...s.inventory, counters: { ...s.inventory.counters, [adjacent]: occupied } } };
  while (s.tick <= flight.due) s = tabaoRush.step(s, createTick(), STEP_MS);
  const hop = required(s.sabo?.[0]);
  expect(hop.start).toEqual(flight.end);
  expect(hop.end).not.toEqual(flight.end);
  expect(hop.due - hop.startStep).toBe(9);
  expect(s.saboEvents).toEqual([]);
  while (s.tick <= hop.due) s = tabaoRush.step(s, createTick(), STEP_MS);
  expect(s.sabo).toEqual([]);
  expect(s.inventory.counters[adjacent]).toEqual(occupied);
  const tile = Math.floor(hop.end.y) * s.level.width + Math.floor(hop.end.x);
  expect(s.inventory.floor[tile]?.[0]?.id).toBe(flight.item.id);
  expect(s.saboEvents).toEqual([{ type: 'landed', step: hop.due, sink: sink.tile, tile }]);
});
it('TR-058 co-op round-end event clearing keeps saboEvents absent', () => {
  const s = tabaoRush.init(1, makePlayers(1, false), {}, { ...context, teams: false });
  const ended = tabaoRush.step({ ...s, phase: 'play', tick: s.endTick, serviceEvents: [{ type: 'served', dish: 'chicken-rice', cook: cookId(s, 0), seat: 1, step: s.endTick - 1, counter: 0 }] }, createTick(), STEP_MS);
  expect(ended).not.toHaveProperty('saboEvents');
  expect(ended.serviceEvents).toEqual([]);
});

// X-39: the slice observes raw kitchen points; TV chips publish per-cook points.
it('TR-052 TR-058 a 2v2 gold serve pays 200 raw and publishes 100 on the TV chip', () => {
  const players = people.slice(0, 4).map((p, i) => ({ ...p, team: (i % 2) as 0 | 1 }));
  const state = face(hold(advanceVersus({ ...setup(0, players), tick: GOLD_INTERVAL }), 0, dish), 0, 52);
  expect(state.gold?.dish).toBe('chicken-rice');
  const served = itemPress(state, cookId(state, 0), 'cross');
  expect(served.gold?.dish).toBeNull();
  expect(served.kitchens?.find(k => k.id === 'team-0')?.score).toBe(200);
  expect(served.orderEvents?.at(-1)).toMatchObject({ points: 200, delta: 200, tip: 0 });
  const game = createRound({ versus: true, levelId: 'arena-1' });
  const view = game.publicView(served) as View;
  const model = new VersusModel();
  model.update(view);
  expect(model.teams[0]).toMatchObject({ score: 100, raw: 200 });
  expect(view.standings?.find(t => t.team === 0)?.score).toBe(100);
});

it('TR-052 TR-058 chip and results share normalisation after legal expiry losses', () => {
  const players = people.slice(0, 4).map((p, i) => ({ ...p, team: (i % 2) as 0 | 1 }));
  const game = createRound({ versus: true, levelId: 'arena-1' });
  for (const [raw, dishes, expected] of [
    [200, ['chicken-rice','chicken-rice','chicken-rice','chicken-rice','chicken-rice','chicken-rice','chicken-rice'], 13],
    [108, ['chicken-rice','chicken-rice','chicken-rice','chicken-rice','chicken-rice'], 0],
  ] as const) {
    const state = setup(0, players);
    const kitchens = required(state.kitchens).map((k, i) => ({ ...k, score:i===0?raw:0, cookSteps:200, elapsedSteps:100,
      orders:i===0?dishes.map((dish,id)=>({id,dish,arrivalStep:0,remaining:1,total:3600,warning:true})):[] }));
    const before = {...state,kitchens};
    const chip = new VersusModel(); chip.update(game.publicView(before) as View);
    expect(chip.teams[0]?.score).toBe(raw/2);
    expect(game.results(before).teams?.find(t=>t.team===0)?.score).toBe(raw/2);
    const after=ageOrders(before);
    chip.update(game.publicView(after) as View);
    expect(chip.teams[0]?.score).toBe(expected);
    expect(game.results(after).teams?.find(t=>t.team===0)?.score).toBe(expected);
    expect(after.orderEvents?.filter(e=>e.type==='expired').reduce((n,e)=>n-e.delta,0)).toBe(raw-(expected===13?25:0));
    const again=ageOrders(after);
    expect(again.kitchens?.[0]?.score).toBe(after.kitchens?.[0]?.score);
  }
});
