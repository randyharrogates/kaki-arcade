import * as fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createRng, createInputFrame, nextFloat } from '@kaki/sim-core';
import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import { formatReport, fuzzScript, makePlayers, readSources, runConformance } from '@kaki/platform/kit';
import { ARENAS, FIRST_KITCHEN } from '../levels/catalogue';
import { compileLevel, loadLevel } from '../levels/loader';
import { validateLevel } from '../levels/validator';
import { createRound, tabaoRush } from './game';
import { advanceVersus, GOLD_INTERVAL, PANTRY_REFILL, SABO_FLIGHT, versusResults } from './versus';
import { inventory } from './state';
import type { Item, TabaoState } from './state';
import { targetTile } from './target';
import { itemPress, landItems } from './items';
import { prepareStations } from './stations';
import { ensureOrders } from './orders';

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
const dish: Partial<Item> = { kind: 'dish', container: 'plate', contents: [
  { id: 1100, kind: 'cooked', ingredient: 'rice', processes: ['rice'] },
  { id: 1101, kind: 'chopped', ingredient: 'chicken', processes: ['chop'] },
  { id: 1102, kind: 'chopped', ingredient: 'cucumber', processes: ['chop'] },
] };
it.each(ARENAS)('TR-052 TR-057 TR-058 $name validates and mirrors at co-op tile scale', arena => {
  expect(validateLevel(arena)).toEqual([]);
  expect(arena.width).toBe(15); expect(arena.height).toBe(6);
  expect(compileLevel(arena).spawns).toHaveLength(8);
  expect(validateLevel({ ...arena, twists: [...arena.twists, { kind: 'gold-order', tiles: [1] }] }).length).toBeGreaterThan(0);
});
it('TR-052 seats by team, keeps co-op unchanged and rejects empty or oversized teams', () => {
  const s = setup();
  for (const p of people) expect(s.cooks.find(c => c.id === p.id)?.kitchen).toBe(`team-${String(p.team)}`);
  expect(tabaoRush.init(1, makePlayers(1, false), {}, { ...context, teams: false }).level).toEqual(compileLevel(FIRST_KITCHEN));
  expect(tabaoRush.init(1, people, {}, context).tutorial).toBeUndefined();
  expect(() => tabaoRush.init(1, people.map(p => ({ ...p, team: 0 })), {}, context)).toThrow('one to four');
  const uneven = people.filter(p => p.team === 0 || p.seat === 2);
  expect(setup(0, uneven).cooks).toHaveLength(5);
});
it('TR-058 pantry is reachable by both teams, first come first served, capped slow refill', () => {
  let s = face(face(setup(), 0, 22), 1, 22);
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
  const thrown = itemPress(s, cookId(s, 1 - team), 'triangle');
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
  expect(tabaoRush.results(s)).toEqual(result);
});
it('PLAT-025 TR-052 versus module passes team-results conformance', { timeout: 120000 }, () => {
  const game = tabaoRush;
  const playing: typeof game = { ...game, init(...args) { return { ...game.init(...args), phase: 'play' }; } };
  const report = runConformance(playing, [{ name: 'solo co-op', players: 1, steps: 12601, seed: 41, script: fuzzScript() }, { name: 'eight cooks versus', players: 8, teams: true, seed: 42, steps: 12601, script: fuzzScript() }], { sources: readSources(fs, new URL('../', import.meta.url).pathname) });
  expect(report.ok, formatReport(report)).toBe(true);
});
it('PERF-040 eight human cooks random-walk for a complete round on every arena', { timeout: 120000 }, () => {
  const measurements = [];
  for (const arena of ARENAS) {
    const game = createRound({ levelId: arena.id, versus: true });
    const samples: number[] = [];
    for (const measured of [false, true]) {
    let s: TabaoState = { ...game.init(808, people, {}, context), phase: 'play' };
    s = prepareStations(ensureOrders(s));
    const rng = createRng(808), frames = new Map(people.map(p => [p.id, createInputFrame(4)]));
    const tick = createTick({ frames, actions: [], disconnected: [] });
    while (!game.isOver(s)) {
      if (s.tick % 30 === 0) for (const f of frames.values()) { f.axes[0] = nextFloat(rng) * 2 - 1; f.axes[1] = nextFloat(rng) * 2 - 1; }
      for (const f of frames.values()) { f.pressed = s.tick % 47 === 0 ? 1 << BUTTON.FACE_BOTTOM : s.tick % 71 === 0 ? 1 << BUTTON.FACE_TOP : 0; f.held = f.pressed; }
      const start = performance.now();
      s = game.step(s, tick, STEP_MS);
      if (measured) samples.push(performance.now() - start);
    }
    }
    samples.sort((a, b) => a - b);
    const p95 = samples[Math.ceil(samples.length * 0.95) - 1] ?? Infinity;
    const p99 = samples[Math.ceil(samples.length * 0.99) - 1] ?? Infinity;
    measurements.push({ arena: arena.id, samples: samples.length, p95Ms: p95, p99Ms: p99 });
    expect(p99).toBeLessThanOrEqual(3.34);
    expect(samples.length).toBe(12600); expect(p95).toBeLessThanOrEqual(1.67);
  }
  if (process.env.T14A_EVIDENCE === '1') {
    const dir = 'uat/evidence/T-14a-versus-rules'; mkdirSync(dir, { recursive: true });
    writeFileSync(`${dir}/perf.json`, JSON.stringify({ seed: 808, cooks: 8, warmupRounds: 1, harness: 'random-walk human inputs, no bots', measurements }, null, 2));
  }
});
