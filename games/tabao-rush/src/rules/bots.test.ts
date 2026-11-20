import { deepFreeze, hashState, cloneState } from '@kaki/sim-core';
import { describe, expect, it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { tabaoRush } from './game';
import type { TabaoState } from './state';
import { inventory, items } from './state';
import { pickStep } from './cook-picker';
const human = { id: 'human', name: 'Human', seat: 1, colour: 'seat-1' as const };
function initial(size: number, seed = 808): TabaoState {
  let s = tabaoRush.init(seed, [human], {}, EMPTY_SETUP);
  s = pickStep(s, createTick({ leader: human.id, actions: [{ player: human.id, control: 'header-action', value: String(size), revision: 0 }] }));
  return { ...s, phase: 'play' as const };
}
describe('TR-053 bots', () => {
  it('defaults to no bots, restricts team choice to the leader, and admits a new phone', () => {
    const base = tabaoRush.init(808, [human], {}, EMPTY_SETUP);
    expect(base.players.some(p => p.bot)).toBe(false);
    const ignored = pickStep(base, createTick({ leader: 'someone-else', actions: [{ player: human.id, control: 'header-action', value: '8', revision: 0 }] }));
    expect(ignored.cooks).toHaveLength(1);
    const picked = { ...initial(8), phase: 'pick' as const };
    const joined = tabaoRush.join(picked, { ...human, id: 'second-phone', seat: 2 });
    expect(joined.cooks).toHaveLength(8);
    expect(new Set(joined.players.map(p => p.seat)).size).toBe(8);
    expect(joined.players.find(p => p.id === 'second-phone')?.bot).toBeUndefined();
  });
  it('keeps prior states intact and replays cached navigation exactly', () => {
    let s = initial(8, 92), twin = cloneState(s);
    for (let i = 0; i < 600; i++) {
      const before = hashState(s); deepFreeze(s);
      const next = tabaoRush.step(s, createTick(), STEP_MS);
      expect(hashState(s)).toBe(before);
      twin = tabaoRush.step(twin, createTick(), STEP_MS);
      expect(hashState(next)).toBe(hashState(twin)); s = next;
    }
  });
  it('chooses free characters and counts bots for scaling', () => {
    const s = initial(8);
    expect(s.cooks).toHaveLength(8);
    expect(new Set(s.picks?.map(p => p.head)).size).toBe(8);
    const next = tabaoRush.step(s, createTick(), STEP_MS);
    expect(next.kitchens?.[0]?.cooks).toBe(8);
  });
  it('yields a single-tile doorway to a human walking towards it', () => {
    const base = initial(2, 91), width = 9;
    const rows = ['#########', '#.......#', '#.......#', '####.####', '#.......#', '#.......#', '####s####'];
    let s = { ...base, level: { ...base.level, id: 'bot-yield', width, height: 7,
      tiles: rows.flatMap(row => Array.from(row, mark => mark === '.' ? { kind: 'floor' as const } : mark === 's' ? { kind: 'station' as const, stationId: 'rice', stationType: 'rice' as const, kitchen: 'coop' } : { kind: 'wall' as const })) },
      cooks: base.cooks.map(c => ({ ...c, x: 4.5, y: c.id === human.id ? 4.5 : 2.5, targetTile: null })),
      inventory: inventory([{ id: 100, kind: 'raw', ingredient: 'rice', processes: [], place: { kind: 'held', cook: 'wok-bot-2' } }]) };
    let doorwaySteps = 0, longest = 0;
    for (let tick = 0; tick < 180; tick++) {
      s = tabaoRush.step(s, createTick({ frames: new Map([[human.id, { axes: [0,-1,0,0], held: 0, pressed: 0, released: 0, seq: tick, age: 0 }]]) }), STEP_MS) as typeof s;
      const bot = s.cooks.find(c => c.id !== human.id);
      doorwaySteps = bot && Math.floor(bot.y) === 3 ? doorwaySteps + 1 : 0;
      longest = Math.max(longest, doorwaySteps);
    }
    expect(s.cooks.find(c => c.id === human.id)?.y).toBeLessThan(3);
    expect(longest).toBeLessThan(60);
  });
  it('makes progress across seeds with seven bots and with no humans', () => {
    for (let seed = 0; seed < 20; seed++) for (const humanPresent of [true, false]) {
      let s = initial(8, seed);
      s = { ...s, cooks: s.cooks.map((c, i) => ({ ...c, ...s.level.spawns[(i + seed) % 8], targetTile: null })) };
      if (!humanPresent) s = { ...s, players: s.players.filter(p => p.bot), cooks: s.cooks.filter(c => c.id !== human.id) };
      let previous = '', moved = false;
      for (let tick = 0; tick < s.endTick; tick++) {
        s = tabaoRush.step(s, createTick(), STEP_MS);
        const signature = JSON.stringify(items(s).map(i => [i.id, i.kind, i.place, i.contents]));
        if (signature !== previous) moved = true;
        previous = signature;
        if ((tick + 1) % 3600 === 0) { expect(moved, `seed ${String(seed)} at ${String(tick)}`).toBe(true); moved = false; }
      }
      expect(s.kitchens?.[0]?.completed, `seed ${String(seed)}`).toBeGreaterThan(0);
    }
  }, 60000);
  it('measures eight-cook steps with seven bots against PERF-040', () => {
    const costs: number[] = [];
    for (let seed = 808; seed < 810; seed++) {
      let s = initial(8, seed);
      s = { ...s, cooks: s.cooks.map((c, i) => ({ ...c, ...s.level.spawns[(i + seed) % 8], targetTile: null })) };
      for (let tick = 0; tick < s.endTick; tick++) {
        const input = createTick(), start = performance.now();
        s = tabaoRush.step(s, input, STEP_MS);
        if (seed > 808) costs.push(performance.now() - start);
      }
    }
    costs.sort((a,b) => a-b);
    const p95 = costs[Math.floor(costs.length * 0.95)] ?? Infinity;
    const p99 = costs[Math.floor(costs.length * 0.99)] ?? Infinity;
    // eslint-disable-next-line no-console -- Report measured PERF-040 evidence.
    console.info('TR-053 PERF-040', { samples: costs.length, p95, p99 });
    expect(p95).toBeLessThanOrEqual(1.67); expect(p99).toBeLessThanOrEqual(3.34);
  });
  it('serves chicken rice with an idle human', () => {
    let s = initial(2);
    for (let i = 0; i < s.endTick; i++) s = tabaoRush.step(s, createTick(), STEP_MS);
    expect(s.kitchens?.[0]?.completed).toBeGreaterThan(0);
  });
});
