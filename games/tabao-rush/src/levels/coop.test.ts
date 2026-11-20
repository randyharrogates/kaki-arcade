import { required, walkToAccess } from './journey.fixture';
import { readFileSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { expect, it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP, secondsToSteps } from '@kaki/platform';
import { createBots, createMatch } from '@kaki/platform/harness';
import { LEVELS, FIRST_KITCHEN, FULL_KITCHEN } from './catalogue';
import { compileLevel, loadLevel } from './loader';
import { validateCatalogue, validateLevel } from './validator';
import { tabaoRush, createRound } from '../rules/game';
import { Journey, circle } from '../rules/recipe-journey.fixture';
import { COOK_STEPS, WORK_STEPS, FIRE_STEPS, advanceStations } from '../rules/stations';
import { arriveOrders, orderInterval, scaling } from '../rules/orders';
import type { TabaoState } from '../rules/state';
import type { Anchor, LevelDefinition } from './format';
const player = { id: 'p0', seat: 1, name: 'Cook', colour: 'seat-1' as const };

it('TR-050/TR-057 eight valid, distinct layouts with cumulative introductions and baked source parity', () => {
  expect(LEVELS).toHaveLength(8);
  expect(validateCatalogue(LEVELS)).toEqual([]);
  let previous: readonly string[] = [];
  for (const level of LEVELS) {
    expect(previous.every(d => level.allowedDishes.includes(d))).toBe(true);
    expect(level.allowedDishes.filter(d => !previous.includes(d)).length).toBeLessThanOrEqual(2);
    previous = level.allowedDishes;
    expect(level.twists.length).toBeGreaterThan(0);
    const { id, venue, width, height, collision, stations, spawns } = level;
    const expected = JSON.stringify({ id, venue, width, height, collision, stations, spawns }, null, 2) + '\n';
    expect(readFileSync(new URL(`../../../../assets/src/tabao-rush/levels/${id}.json`, import.meta.url), 'utf8')).toBe(expected);
    expect(level.firesEnabled).toBe(level.ordinal >= 5);
  }
  const floors = LEVELS.map(d => new Set(compileLevel(d).tiles.flatMap((t, i) => t.kind === 'floor' ? [`${String(i % d.width)},${String(Math.floor(i / d.width))}`] : [])));
  for (let i = 1; i < floors.length; i++) for (let j = 0; j < i; j++) {
    const a = required(floors[i]), b = required(floors[j]);
    expect([...a].filter(t => !b.has(t)).length + [...b].filter(t => !a.has(t)).length).toBeGreaterThanOrEqual(13);
  }
  expect(previous).toHaveLength(7);
});
it('TR-050/D-330 level 1 matches its baked source and level 2 matches its spawn fixture', () => {
  const baked = readFileSync(new URL('../../../../assets/src/tabao-rush/levels/kopitiam-first-shift.json', import.meta.url), 'utf8');
  const { id, venue, width, height, collision, stations, spawns } = FIRST_KITCHEN;
  expect(JSON.stringify({ id, venue, width, height, collision, stations, spawns }, null, 2) + '\n').toBe(baked);
  expect(LEVELS[1]?.spawns.map(spawn => spawn.tile)).toEqual([16,17,18,19,20,21,22,23]);
});
it('TR-050/D-330 lunch rush halves the arrival interval exactly at the last minute, announces once and replays', () => {
  const loaded = loadLevel(FIRST_KITCHEN, 808, [player]).state;
  if (!loaded?.kitchens) throw new Error('Missing kitchen');
  const boundary = loaded.endTick - secondsToSteps(60);
  const before = { ...loaded, tick: boundary - 1 };
  expect(orderInterval(before, 1)).toBe(scaling(1).interval);
  const start = { ...loaded, tick: boundary, kitchens: loaded.kitchens.map(k => ({ ...k, orders: [], nextArrival: boundary })) };
  const rush = arriveOrders(start);
  expect(rush).toEqual(arriveOrders(JSON.parse(JSON.stringify(start)) as typeof start));
  expect(orderInterval(rush, 1)).toBe(Math.ceil(scaling(1).interval / 2));
  expect(rush.kitchens?.[0]?.nextArrival).toBe(boundary + Math.ceil(scaling(1).interval / 2));
  expect(rush.orderEvents?.filter(e => e.type === 'lunch-rush')).toHaveLength(1);
  const next = tabaoRush.step(rush, createTick(), STEP_MS);
  expect(next.orderEvents?.filter(e => e.type === 'lunch-rush')).toHaveLength(0);
  for (const count of [1, 8]) expect(orderInterval({ ...rush, tick: rush.endTick - 1 }, count)).toBe(Math.ceil(scaling(count).interval / 2));
  const arrivals = (tick: number) => {
    let current: TabaoState = { ...loaded, tick, kitchens: (loaded.kitchens ?? []).map(k => ({ ...k, orders: [], nextArrival: tick })) };
    let count = 0;
    for (let step = 0; step < secondsToSteps(48); step++) {
      current = arriveOrders(current);
      count += current.kitchens?.[0]?.orders.length ?? 0;
      current = { ...current, tick: current.tick + 1, kitchens: (current.kitchens ?? []).map(k => ({ ...k, orders: [] })) };
    }
    return count;
  };
  expect(arrivals(boundary)).toBe(2 * arrivals(0));
  expect(validateLevel({ ...FIRST_KITCHEN, twists: [{ kind: 'lunch-rush' }, { kind: 'lunch-rush' }] }).join()).toContain('unique');
});
it.each(LEVELS)('TR-050 $id survives picker and tutorial skip with its chosen level', level => {
  const start = createRound({ levelId: level.id }).init(808, [player], {}, { ...EMPTY_SETUP, firstInRoom: true });
  const tutorial = tabaoRush.step(start, createTick({ actions: [{ player: 'p0', control: 'ready', value: 'ready', revision: 0 }] }), STEP_MS);
  expect(tutorial.phase).toBe('tutorial');
  const round = tabaoRush.step(tutorial, createTick({ leader: 'p0', actions: [{ player: 'p0', control: 'header-action', value: 'skip-tutorial', revision: tabaoRush.controllerLayout(tutorial, 'p0').revision }] }), STEP_MS);
  expect(round.phase).toBe('play');
  expect(round.level).toEqual(compileLevel(level));
  expect(!!round.trolley).toBe(level.twists.some(t => t.kind === 'moving-trolley'));
  expect(tabaoRush.init(1, [player], {}, EMPTY_SETUP).level.id).toBe(FIRST_KITCHEN.id);
  expect(() => createRound({ levelId: 'absent' })).toThrow('Unknown');
});

/** Uses Journey's sampled input driver, with four-way routes over the actual level. */
class ShiftCook extends Journey {
  constructor(readonly definition: LevelDefinition) {
    super();
    // Choose a real seed whose first random order is the menu's first dish.
    for (let seed = 1; seed < 1000; seed++) {
      const loaded = loadLevel(definition, seed, [player]).state;
      if (loaded && loaded.kitchens?.[0]?.orders[0]?.dish === definition.allowedDishes[0]) { this.state = loaded; return; }
    }
    throw new Error('No first-dish seed');
  }
  anchor(predicate: (a: Anchor) => boolean) {
    const anchor = this.definition.stations.find(predicate);
    if (!anchor) throw new Error('Missing anchor');
    return anchor;
  }
  override walk(tile: number) {
    walkToAccess(this, tile, this.anchor(a => a.tile === tile).facing);
  }
  serveFirstDish() {
    const plating = this.anchor(a => a.kind === 'plating').tile;
    this.walk(this.anchor(a => a.kind === 'dish-rack' && a.container === 'plate').tile); this.press();
    this.walk(plating); this.press();
    for (const ingredient of ['rice', 'chicken', 'cucumber']) {
      this.walk(this.anchor(a => a.ingredient === ingredient).tile); this.press();
      this.walk(this.anchor(a => a.kind === (ingredient === 'rice' ? 'rice' : 'chop')).tile); this.press();
      this.wait(ingredient === 'rice' ? COOK_STEPS : WORK_STEPS, ingredient === 'rice' ? 0 : circle);
      this.press(); this.walk(plating); this.press();
    }
    this.press(); this.walk(this.anchor(a => a.kind === 'serving').tile); this.tick(1 << 4);
    expect(this.state.serviceEvents?.some(e => e.type === 'served' && e.dish === 'chicken-rice')).toBe(true);
    expect(this.state.kitchens?.[0]?.completed).toBe(1);
  }
}
it.each(LEVELS)('TR-040/TR-050 $id bot-free solo cook serves its first dish through real inputs', level => {
  new ShiftCook(level).serveFirstDish();
});

it('PERF-040/TR-050 busiest co-op level, eight seeded bots, complete warm-up and >=10000 timed steps', { timeout: 120000 }, () => {
  const level = LEVELS[7];
  if (!level) throw new Error('Missing busiest level');
  const samples: number[] = [];
  const contentionBefore = (loadavg()[0] ?? 0) > availableParallelism();
  let measured = false;
  const game = { ...createRound({ levelId: level.id }), step(...args: Parameters<typeof tabaoRush.step>) {
    const start = performance.now();
    const next = tabaoRush.step(...args);
    const elapsed = performance.now() - start;
    if (measured && args[0].phase === 'play') samples.push(elapsed);
    return next;
  } };
  for (const seed of [807, 808]) {
    const match = createMatch(game, { seed, players: 8, record: false });
    for (const p of match.players) match.tap(p.id, 'ready', 'ready');
    match.step();
    expect(match.state.phase).toBe('play');
    const bots = createBots(match, { seed });
    for (let step = 0; step < 14000 && !match.isOver; step++) bots.step(1);
    expect(match.isOver).toBe(true);
    process.stdout.write(`T-11 PERF-040 seed=${String(seed)} completed=${String(match.state.kitchens?.reduce((n,k)=>n+k.completed,0))} expired=${String(match.state.kitchens?.reduce((n,k)=>n+k.expired,0))}\n`);
    measured = true;
  }
  samples.sort((a, b) => a - b);
  const p95 = samples[Math.floor(samples.length * 0.95)] ?? Infinity;
  const p99 = samples[Math.floor(samples.length * 0.99)] ?? Infinity;
  process.stdout.write(`T-11 PERF-040 ${level.id}: samples=${String(samples.length)} p95=${p95.toFixed(6)}ms p99=${p99.toFixed(6)}ms contention=${String(contentionBefore || (loadavg()[0] ?? 0) > availableParallelism())}\n`);
  expect(samples.length).toBeGreaterThanOrEqual(10000);
  expect(p95).toBeLessThanOrEqual(1.67); expect(p99).toBeLessThanOrEqual(3.34);
});

it.each(LEVELS)('TR-010 $id only ignites burnt food from level 5', level => {
  const loaded = loadLevel(level, 808, [player]).state;
  const rice = Object.values(loaded?.stations ?? {}).find(s => s.type === 'rice');
  if (!loaded || !rice) throw new Error('Missing rice cooker');
  const state = { ...loaded, stations: { ...loaded.stations, [rice.tile]: { ...rice, burntAge: FIRE_STEPS - 1,
    content: { id: 1000, kind: 'burnt' as const, ingredient: 'rice', processes: ['rice' as const], place: { kind: 'counter' as const, tile: rice.tile } } } } };
  const next = advanceStations(state);
  expect(next.stations?.[rice.tile]?.fire).toBe(level.ordinal >= 5);
});

it('TR-057 legacy test kitchen export remains guarded', () => {
  const { id, venue, width, height, collision, stations, spawns } = FULL_KITCHEN;
  expect(JSON.parse(readFileSync(new URL(`../../../../assets/src/tabao-rush/levels/${id}.json`, import.meta.url), 'utf8'))).toEqual({ id, venue, width, height, collision, stations, spawns });
});

it.each(LEVELS.filter(d => d.twists.some(t => t.kind === 'pass-counter')))('TR-050 $id pantry and plating straddle the pass', level => {
  const row = level.ordinal === 5 ? 3 : 2;
  expect(level.stations.filter(s => s.kind === 'crate').every(s => Math.floor(s.tile / level.width) < row)).toBe(true);
  expect(level.stations.some(s => s.kind === 'plating' && Math.floor(s.tile / level.width) > row)).toBe(true);
});
