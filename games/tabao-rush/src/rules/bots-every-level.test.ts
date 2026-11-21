import { expect, it } from 'vitest';
import { cloneState, deepFreeze, hashState } from '@kaki/sim-core';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { createRound } from './game';
import { pickStep } from './cook-picker';
import { LEVELS } from '../levels/catalogue';
import { patience } from './orders';
import { RECIPES } from './recipes';
import type { Cook, TabaoState } from './state';

const SEEDS = [808, 809, 810, 811];
const human = { id: 'human', name: 'H', seat: 1, colour: 'seat-1' as const };
function initial(ordinal: number, size: number, seed: number) {
  const level = LEVELS.find(l => l.ordinal === ordinal);
  if (!level) throw new Error('Missing level');
  const game = createRound({ levelId: level.id });
  let state = game.init(seed, [human], {}, EMPTY_SETUP);
  state = pickStep(state, createTick({ leader: human.id, actions: [
    { player: human.id, control: 'header-action', value: String(size), revision: 0 },
  ] }));
  state = { ...state, phase: 'play', cooks: state.cooks.map((c, i) => ({
    ...c, ...state.level.spawns[(i + seed) % 8], targetTile: null,
  })) };
  return { game, state };
}
const tileOf = (s: TabaoState, c: Cook) => Math.floor(c.y) * s.level.width + Math.floor(c.x);
interface Anchor { x: number; y: number; at: number; held: number }
/** A parked cook is idle only if nobody needs its tile. Empty failed routes count.
 * Manual work and held-item changes count as cook-caused progress, never passive cooking. */
function longestStill(s: TabaoState, anchors: Map<string, Anchor>): number {
  let longest = 0;
  for (const c of s.cooks.filter(c => s.players.find(p => p.id === c.id)?.bot)) {
    const held = s.inventory.held[c.id]?.id ?? -1, a = anchors.get(c.id);
    const plan = s.botPlans?.[c.id], tile = tileOf(s, c);
    const parked = plan?.work === undefined && plan?.target === tile && s.botParking?.includes(tile) &&
      !Object.entries(s.botPlans ?? {}).some(([id, p]) => id !== c.id && (p.waitingFor === tile || p.path.includes(tile)));
    const worked = Object.values(s.stations ?? {}).some(t => t.workedAt === s.tick - 1 && t.worker === s.players.find(p => p.id === c.id)?.seat);
    if (!a || parked || Math.hypot(c.x - a.x, c.y - a.y) > 0.3 || a.held !== held || worked) {
      anchors.set(c.id, { x: c.x, y: c.y, at: s.tick, held });
    } else longest = Math.max(longest, s.tick - a.at);
  }
  return longest;
}
function parallelOrders(s: TabaoState): boolean {
  const preparing = new Set<number>();
  for (const c of s.cooks) {
    const held = s.inventory.held[c.id], order = s.botPlans?.[c.id]?.order;
    const dish = s.kitchens?.flatMap(k => k.orders).find(o => o.id === order)?.dish;
    if (held?.ingredient && order !== undefined && RECIPES.find(r => r.id === dish)?.ingredients.some(p =>
      p.ingredient === held.ingredient || p.ingredient === 'drink' && ['kopi', 'teh'].includes(held.ingredient ?? ''))) preparing.add(order);
  }
  return preparing.size > 1;
}
for (const ordinal of [1, 2, 3, 4, 5, 6, 7, 8]) it(`TR-053 level ${String(ordinal)} whole rounds`, () => {
  const dishes = new Set<string>(), measured: number[] = [];
  let parallel = false;
  for (const seed of SEEDS) {
    const { game, state } = initial(ordinal, 8, seed);
    let s = state, longest = 0;
    const anchors = new Map<string, Anchor>(), costs: number[] = [], served = new Set<string>();
    const services: {dish:string;step:number}[]=[];
    for (let t = 0; t < s.endTick; t++) {
      const input = createTick(), at = performance.now();
      s = game.step(s, input, STEP_MS); costs.push(performance.now() - at);
      for (const event of s.serviceEvents ?? []) if (event.type === 'served') { dishes.add(event.dish); served.add(event.dish); services.push({dish:event.dish,step:event.step}); }
      longest = Math.max(longest, longestStill(s, anchors));
      parallel ||= parallelOrders(s);
    }
    const k = s.kitchens?.[0]; if (!k) throw new Error('Missing kitchen');
    if(k.completed<8) process.stdout.write(JSON.stringify({diagnostic:true,level:ordinal,seed,services,held:s.inventory.held,stations:Object.values(s.stations ?? {}).filter(t=>t.content),plans:s.botPlans,cooks:s.cooks,jobs:s.botJobs,orders:k.orders})+'\n');
    costs.sort((a, b) => a - b);
    if (seed !== 808) measured.push(...costs);
    process.stdout.write(JSON.stringify({ level: ordinal, seed, dishes: k.completed, score: k.score,
      stars: k.thresholds.filter(t => k.score >= t).length, longest: longest / 60,
      p95: costs[Math.floor(costs.length * 0.95)], served: [...served] }) + '\n');
    expect.soft(k.completed, `level ${String(ordinal)}, seed ${String(seed)}`).toBeGreaterThanOrEqual(8);
    expect.soft(longest, `level ${String(ordinal)}, seed ${String(seed)}`).toBeLessThanOrEqual(600);
  }
  measured.sort((a, b) => a - b);
  process.stdout.write(JSON.stringify({ perf: true, level: ordinal, samples: measured.length,
    p95: measured[Math.floor(measured.length * 0.95)], p99: measured[Math.floor(measured.length * 0.99)] }) + '\n');
  expect([...dishes].sort()).toEqual([...(LEVELS.find(l => l.ordinal === ordinal)?.allowedDishes ?? [])].sort());
  expect(parallel).toBe(true);
}, 120000);
for (const ordinal of [1, 4, 8]) it(`TR-006 level ${String(ordinal)} scales dishes with crew size`, () => {
  for (const seed of [808, 809]) {
    let previous = 0;
    for (const size of [2, 4, 8]) {
      const { game, state } = initial(ordinal, size, seed);
      let s = state;
      for (let t = 0; t < s.endTick; t++) s = game.step(s, createTick(), STEP_MS);
      const completed = s.kitchens?.[0]?.completed ?? 0;
      process.stdout.write(JSON.stringify({ scaling: true, level: ordinal, seed, size, dishes: completed }) + '\n');
      expect.soft(completed).toBeGreaterThanOrEqual(previous); previous = completed;
    }
  }
}, 120000);
it('TR-053 uses the rack and Act control to extinguish a level-5 fire', () => {
  const { game, state } = initial(5, 8, 808);
  let s = game.step(state, createTick(), STEP_MS);
  const station = Object.values(s.stations ?? {}).find(t => t.type === 'rice');
  if (!station) throw new Error('Missing cooker');
  s = { ...s, stations: { ...s.stations, [station.tile]: { ...station, fire: true, content: null } } };
  let used = false;
  for (let t = 0; t < 1800; t++) {
    s = game.step(s, createTick(), STEP_MS); used ||= Object.values(s.inventory.held).some(i => i?.kind === 'extinguisher');
  }
  expect(used).toBe(true);
  expect(Object.values(s.stations ?? {}).some(t => t.fire)).toBe(false);
  expect(s.inventory.counters[s.level.extinguisherTile ?? -1]?.kind).toBe('extinguisher');
}, 60000);
it('TR-053 brews and serves teh through the same phone controls as kopi', () => {
  const { game, state } = initial(2, 8, 809);
  let s: TabaoState = { ...state, level: { ...state.level, tiles: state.level.tiles.map(t =>
    t.kind === 'station' && t.ingredient === 'kopi' ? { ...t, ingredient: 'teh' } : t) } };
  let served = 0;
  for (let t = 0; t < s.endTick; t++) {
    s = game.step(s, createTick(), STEP_MS);
    served += s.serviceEvents?.filter(e => e.type === 'served' && e.drink === 'teh').length ?? 0;
  }
  expect(served).toBeGreaterThan(0);
}, 60000);
it.each([4, 6, 8])('TR-053 level %i replays frozen cooking and navigation state', ordinal => {
  const { game, state } = initial(ordinal, 8, 808);
  let s = state, twin = cloneState(state);
  for (let t = 0; t < 1200; t++) {
    deepFreeze(s);
    s = game.step(s, createTick(), STEP_MS);
    twin = game.step(twin, createTick(), STEP_MS);
    expect(hashState(s)).toBe(hashState(twin));
  }
}, 60000);

it('TR-053 reserves cup workspace when simultaneous toast orders arrive', () => {
  const { game,state }=initial(7,8,811);
  let s=game.step(state,createTick(),STEP_MS);
  const kitchen=s.kitchens?.[0], base=kitchen?.orders[0];
  if(!kitchen || !base) throw new Error('Missing initial order');
  const total=patience('kaya-toast');
  s={...s,kitchens:[{...kitchen,nextId:2,orders:[0,1].map(id=>({...base,id,dish:'kaya-toast',total,remaining:total}))}]};
  const served=new Set<number>();
  for(let t=s.tick;t<s.endTick;t++) {
    s=game.step(s,createTick(),STEP_MS);
    expect(Object.values(s.botJobs ?? {}).filter(j=>j.dish==='kaya-toast').length).toBeLessThanOrEqual(1);
    for(const e of s.orderEvents ?? []) if(e.type==='served' && e.dish==='kaya-toast' && e.order<2) served.add(e.order);
  }
  expect(served.size).toBeGreaterThan(0);
},60000);
