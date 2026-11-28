import { walkToAccess } from './journey.fixture';
import { expect, it } from 'vitest';
import { recipeInstruction } from '../rules/recipe-instruction';
import { ARENAS, LEVELS } from './catalogue';
import { loadLevel } from './loader';
import { Journey, circle } from '../rules/recipe-journey.fixture';
import { COOK_STEPS, WORK_STEPS, ASSEMBLY_STEPS, RETURN_STEPS, FIRE_STEPS, BURN_STEPS, EXTINGUISH_STEPS } from '../rules/stations';
import { checkRecipe } from '../rules/recipes';
import type { Anchor, LevelDefinition } from './format';
const player = { id: 'p0', seat: 1, name: 'Cook', colour: 'seat-1' as const };
class Cook extends Journey {
  constructor(readonly def: LevelDefinition, dish: string) {
    super();
    const loaded = loadLevel(def, 808, [player]).state;
    if (!loaded?.kitchens) throw new Error('load');
    this.state = { ...loaded, phase: 'play', endTick: 10 ** 9, kitchens: loaded.kitchens.map(k => ({ ...k, nextArrival: 10 ** 9,
      orders: [{ id: 0, dish, arrivalStep: 0, remaining: 10 ** 8, total: 10 ** 8, warning: false }] })) };
  }
  a(p: (a: Anchor) => boolean) { const x = this.def.stations.find(p); if (!x) throw new Error('Missing anchor'); return x.tile; }
  go(tile: number, facing?: number) {
    walkToAccess(this, tile, facing ?? this.def.stations.find(s => s.tile === tile)?.facing ?? 0);
  }
  get stash() { const t = this.state.level.tiles.findIndex((t, i) => t.kind === 'counter' && i !== this.state.level.extinguisherTile && [15,-15,1,-1].some(d => this.state.level.tiles[i+d]?.kind === 'floor')); return t; }
  get stashFacing() { const dirs = [[15,2],[-15,6],[1,0],[-1,4]] as const; return dirs.find(([d]) => this.state.level.tiles[this.stash+d]?.kind === 'floor')?.[1] ?? 0; }
  get P() { return this.a(s => s.kind === 'plating'); }
  crate(i: string) { return this.a(s => s.ingredient === i); }
  st(k: string) { return this.a(s => s.kind === k); }
  rack(c: string) { return this.a(s => s.kind === 'dish-rack' && (s.container ?? 'plate') === c); }
  prep(i: string, type: string) {
    this.go(this.crate(i)); this.press(); this.go(this.st(type)); this.press();
    if (type === 'grill') { this.wait(COOK_STEPS / 2); this.tick(circle); this.wait(COOK_STEPS / 2 + 2); }
    else this.wait(type === 'chop' || type === 'drinks' ? WORK_STEPS + 2 : COOK_STEPS + 2, type === 'chop' || type === 'drinks' ? circle : 0);
    if (i !== 'laksa-broth') this.press();
  }
  container(c: string) { this.go(this.rack(c)); this.press(); this.go(this.P); this.press(); }
  override add() { this.go(this.P); this.press(); }
  make(id: string) {
    const P = this.P;
    if (id === 'kopi-teh' || id === 'kaya-toast') { this.container('cup'); this.prep('kopi', 'drinks'); this.add(); this.press(); }
    if (id === 'kaya-toast') { this.go(this.stash, this.stashFacing); this.press(); }
    if (id === 'chicken-rice') { this.container('plate'); this.prep('rice', 'rice'); this.add(); this.prep('chicken', 'chop'); this.add(); this.prep('cucumber', 'chop'); this.add(); }
    if (id === 'char-kway-teow') { this.container('plate'); this.prep('kway-teow', 'chop'); this.go(this.st('wok')); this.press(); this.wait(COOK_STEPS + 2); this.press(); this.add(); }
    if (id === 'satay') { this.container('plate'); this.prep('satay', 'chop'); this.go(this.st('grill')); this.press(); this.wait(COOK_STEPS / 2); this.tick(circle); this.wait(COOK_STEPS / 2 + 2); this.press(); this.add(); this.prep('cucumber', 'chop'); this.add(); }
    if (id === 'laksa') { this.container('bowl'); this.go(this.crate('laksa-broth')); this.press(); const pot = this.st('pot'); this.go(pot); this.press(); const t0 = this.state.tick; this.go(this.crate('noodles')); this.press(); this.go(pot); expect(this.state.tick - t0).toBeLessThan(COOK_STEPS + BURN_STEPS); for (let i = 0; i < 2000 && (this.state.stations?.[pot]?.progress ?? 0) < (this.state.stations?.[pot]?.total ?? 1); i++) this.tick(); this.press(); this.press(); this.add(); }
    if (id === 'rojak') { this.container('plate'); for (const i of ['pineapple', 'turnip', 'cucumber']) { this.prep(i, 'chop'); this.add(); } this.wait(ASSEMBLY_STEPS + 2, circle); }
    if (id === 'kaya-toast') { this.container('plate'); this.prep('bread', 'grill'); this.add(); expect(recipeInstruction(this.state, 'p0')).toBe('Hold ○ to spread kaya'); this.wait(ASSEMBLY_STEPS + 2, circle); this.go(this.stash, this.stashFacing); this.press(); this.go(P); this.press(); }
    if (id !== 'kopi-teh') this.press(); // pick up dish
    const held = this.state.inventory.held.p0;
    if (!held) throw new Error(id + ': nothing held; plating=' + JSON.stringify(this.state.stations?.[P]?.content));
    const c = checkRecipe(held);
    if (!('dish' in c) || c.dish !== id) throw new Error(id + ' made ' + JSON.stringify(c) + ' held=' + JSON.stringify(held) + ' P=' + JSON.stringify(this.state.stations?.[P]?.content) + ' pot=' + JSON.stringify(this.state.stations?.[this.st('pot')]));
    this.go(this.st('serving')); this.tick(1 << 4); this.tick();
    return this.state.serviceEvents;
  }
}
for (const level of [...LEVELS, ...ARENAS]) it('shows rice prep clues in ' + level.name, () => {
  for (const [team, kitchen] of level.kitchens.entries()) {
    const state = loadLevel(level, 808, level.kitchens.map((_, i) => ({
      ...player, id: 'p' + String(i), seat: i + 1, team: i === 0 ? 0 as const : 1 as const,
    }))).state;
    if (!state) throw new Error('Level failed to load');
    const id = 'p' + String(team);
    const crate = level.stations.find(s => s.kitchen === kitchen && s.ingredient === 'rice');
    const cooker = level.stations.find(s => s.kitchen === kitchen && s.kind === 'rice');
    if (!crate || !cooker) throw new Error('Missing rice equipment');
    const face = (tile: number) => state.cooks.map(c => c.id === id ? { ...c, targetTile: tile } : c);
    const before = { ...state, phase: 'play' as const, cooks: face(crate.tile) };
    expect(recipeInstruction(before, id)).toBe('✕ Take rice');
    const after = { ...before, cooks: face(cooker.tile), inventory: { ...state.inventory, held: {
      [id]: { id: 700, kind: 'raw' as const, ingredient: 'rice', place: { kind: 'held' as const, cook: id } },
    } } };
    expect(recipeInstruction(after, id)).toBe('✕ Load rice');
  }
});
for (const level of LEVELS) for (const dish of level.allowedDishes) it(level.id + ' ' + dish, () => {
  const cook = new Cook(level, dish);
  cook.make(dish);
  expect(cook.state.kitchens?.[0]?.completed).toBe(1);
});
it('guides each addition to chicken rice when rojak is also ordered', () => {
  const level = LEVELS.find(l => l.allowedDishes.includes('rojak') && l.allowedDishes.includes('chicken-rice'));
  if (!level) throw new Error('Missing shared cucumber stage');
  const cook = new Cook(level, 'chicken-rice');
  const kitchens = cook.state.kitchens;
  if (!kitchens) throw new Error('Missing kitchens');
  cook.state = { ...cook.state, kitchens: kitchens.map(k => ({ ...k, orders: [
    ...k.orders, ...k.orders.map(o => ({ ...o, id: o.id + 1, dish: 'rojak' })),
  ] })) };
  cook.container('plate');
  for (const [name, station] of [['rice', 'rice'], ['chicken', 'chop'], ['cucumber', 'chop']] as const) {
    cook.prep(name, station);
    cook.go(cook.P);
    expect(recipeInstruction(cook.state, 'p0')).toBe('✕ Add ' + name + ' to plate');
    cook.press();
  }
  expect(recipeInstruction(cook.state, 'p0')).toBe('✕ Take finished dish');
});

it('guides a cook adding noodles after the broth is already in a bowl', () => {
  const level = LEVELS.find(l => l.allowedDishes.includes('laksa'));
  if (!level) throw new Error('Missing laksa stage');
  const cook = new Cook(level, 'laksa');
  const instruction = () => recipeInstruction(cook.state, 'p0');
  cook.container('bowl');
  cook.prep('laksa-broth', 'pot');
  expect(instruction()).toBe('Get noodles or ✕ take broth');
  cook.press(); cook.add();
  expect(instruction()).toBe('Add noodles to broth');
  cook.go(cook.crate('noodles')); cook.press(); cook.go(cook.st('pot'));
  expect(instruction()).toBe('Take noodles to broth bowl');
  cook.go(cook.P);
  expect(instruction()).toBe('✕ Add noodles');
  cook.press();
  expect(instruction()).toBe('✕ Take finished dish');
});

it('identifies an empty level eight cup rack and names Wash', () => {
  const level = LEVELS.find(l => l.ordinal === 8);
  if (!level) throw new Error('Missing full-house stage');
  const cook = new Cook(level, 'kopi-teh');
  const rack = cook.rack('cup');
  cook.go(rack);
  const supply = cook.state.stations?.[rack]?.supply;
  if (!supply?.length) throw new Error('Missing stock');
  const station = cook.state.stations?.[rack];
  if (!station) throw new Error('Missing cup rack');
  cook.state = { ...cook.state, stations: { ...cook.state.stations, [rack]: { ...station, supply: [] } } };
  expect(recipeInstruction(cook.state,'p0')).toBe('Cups empty · Check Wash');
  const plate = cook.state.stations?.[cook.P];
  const cup = supply[0];
  if (!plate || !cup) throw new Error('Missing plating fixture');
  cook.state = { ...cook.state, stations: { ...cook.state.stations, [cook.P]: {
    ...plate, content: { ...cup, place: {kind:'counter',tile:cook.P} },
  } } };
  expect(recipeInstruction(cook.state,'p0')).toBe('Clean cup on counter');
});

it('guides a level eight cook through washing and returning a used cup', () => {
  const level = LEVELS.find(l => l.ordinal === 8);
  if (!level) throw new Error('Missing full-house stage');
  const cook = new Cook(level, 'kopi-teh');
  const instruction = () => recipeInstruction(cook.state, 'p0');
  cook.make('kopi-teh');
  cook.wait(RETURN_STEPS + 2);
  cook.go(cook.st('return-counter'));
  expect(instruction()).toBe('✕ Take dirty dish');
  cook.press(); cook.go(cook.st('sink'));
  expect(instruction()).toBe('✕ Put dish in Wash');
  cook.press();
  expect(instruction()).toBe('Hold ○ to wash');
  cook.wait(WORK_STEPS + 2, circle);
  expect(instruction()).toBe('✕ Take clean cup');
  cook.press(); cook.go(cook.rack('cup'));
  expect(instruction()).toBe('✕ Return clean cup');
});

it.each(LEVELS.slice(1))('wash loop $id', level => {
  const cook = new Cook(level, 'chicken-rice');
  const racks = () => level.stations.filter(s => s.kind === 'dish-rack' && (s.container ?? 'plate') === 'plate').reduce((n, s) => n + (cook.state.stations?.[s.tile]?.supply?.length ?? 0), 0);
  const before = racks();
  cook.make('chicken-rice');
  expect(racks()).toBe(before - 1);
  cook.wait(RETURN_STEPS + 2);
  cook.go(cook.st('return-counter')); cook.press();
  expect(cook.state.inventory.held.p0?.kind).toBe('dirty-plate');
  cook.go(cook.st('sink')); cook.press(); cook.wait(WORK_STEPS + 60, circle); cook.press();
  expect(cook.state.inventory.held.p0?.kind).toBe('plate');
  cook.go(cook.rack('plate')); cook.press();
  expect(racks()).toBe(before);
});
it.each(LEVELS.filter(l => l.firesEnabled))('fire out $id', level => {
  const cook = new Cook(level, 'chicken-rice');
  cook.go(cook.crate('rice')); cook.press(); cook.go(cook.st('rice')); cook.press();
  cook.wait(COOK_STEPS + BURN_STEPS + FIRE_STEPS + 30);
  const rice = cook.st('rice');
  expect(cook.state.stations?.[rice]?.fire).toBe(true);
  cook.go(7); cook.press();
  expect(cook.state.inventory.held.p0?.kind).toBe('extinguisher');
  cook.go(rice); for (let i = 0; i < EXTINGUISH_STEPS * 3 && cook.state.stations?.[rice]?.fire; i++) cook.tick(circle);
  expect(cook.state.stations?.[rice]?.fire).toBe(false);
});
it.each(LEVELS.filter(l => l.twists.some(t => t.kind === 'pass-counter')))('TR-050 pass-counter hand-off $id', level => {
  const cook = new Cook(level, 'chicken-rice');
  const tiles = cook.state.level.tiles;
  const counter = tiles.findIndex((t, i) => t.kind === 'counter' && tiles[i - level.width]?.kind === 'floor' && tiles[i + level.width]?.kind === 'floor');
  expect(counter).toBeGreaterThan(0);
  cook.go(cook.crate('cucumber')); cook.press();
  const id = cook.state.inventory.held.p0?.id;
  cook.go(counter, 6); cook.press();
  expect(cook.state.inventory.held.p0).toBeUndefined();
  cook.go(counter, 2); cook.press();
  expect(cook.state.inventory.held.p0?.id).toBe(id);
});
