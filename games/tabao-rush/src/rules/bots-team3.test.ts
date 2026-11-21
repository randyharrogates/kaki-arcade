import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { BUTTON, createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { createRound } from './game';
import { chooseSize, takeCooks } from './picker.fixture';
import { LEVELS } from '../levels/catalogue';
import { botInputs, serialWorkStall } from './bots';
import { prepareStations } from './stations';
import { ensureOrders } from './orders';
import type { TabaoState } from './state';

const human = { id: 'human', name: 'H', seat: 1, colour: 'seat-1' as const };
function initial(ordinal: number, size: number, seed: number) {
  const level = LEVELS.find(l => l.ordinal === ordinal);
  if (!level) throw new Error('Missing level');
  const game = createRound({ levelId: level.id });
  let state = game.init(seed, [human], {}, EMPTY_SETUP);
  state = chooseSize(state, size, human.id, game);
  state = takeCooks(state, [human.id], game);
  state = { ...state, phase: 'play', cooks: state.cooks.map((c, i) => ({
    ...c, ...state.level.spawns[(i + seed) % 8], targetTile: null,
  })) };
  return { game, state };
}
// TR-006/TR-053: D-379 production idle-human floors (round-two ruling).
const FLOORS: Readonly<Record<number, number>> = { 5: 7, 6: 6, 7: 5, 8: 4 };
const evidence = fileURLToPath(new URL('../../../../uat/evidence/T-16b-follow-ups/', import.meta.url));
const label = process.env.TABAO_TRACE_LABEL;
if (label) mkdirSync(evidence, { recursive: true });
const cases = [5, 6, 7, 8].flatMap(level => [808, 809, 810, 812, 813, 814, 815].flatMap(seed =>
  (seed < 812 ? [3] : [2, 3]).map(size => ({ level, seed, size }))));
it.each(cases)('TR-006 TR-053 idle human level $level seed $seed team $size', ({ level, seed, size }) => {
  const { game, state } = initial(level, size, seed);
  let s: TabaoState = state;
  // Save one-second snapshots for the two seed-813 regression cells.
  const trace: unknown[] = [];
  const transitions: unknown[] = [];
  const entries: number[] = [], exits: number[] = [];
  let violations = 0;
  for (let tick = 0; tick < s.endTick; tick++) {
    const before = prepareStations(ensureOrders(s));
    s = game.step(s, createTick(), STEP_MS);
    for (const c of s.cooks) if (s.botPlans?.[c.id]?.serialWork && !before.botPlans?.[c.id]?.serialWork) {
      const valid = serialWorkStall(before, c);
      if (!valid) violations++;
      transitions.push({ tick: before.tick, valid });
      entries.push(before.tick);
    }
    for (const c of s.cooks) if (!s.botPlans?.[c.id]?.serialWork && before.botPlans?.[c.id]?.serialWork) exits.push(before.tick);
    if (label && seed === 813 && size === 2 && (level === 5 || level === 6) && s.tick % 60 === 0) trace.push({ tick: s.tick, completed: s.kitchens?.[0]?.completed,
      cooks: s.cooks, held: s.inventory.held, stations: s.stations, jobs: s.botJobs, plans: s.botPlans });
  }
  const kitchen = s.kitchens?.[0];
  if (!kitchen) throw new Error('Missing kitchen');
  const floor = size === 2 ? 3 : FLOORS[level];
  if (floor === undefined) throw new Error('Missing served floor');
  if (label) writeFileSync(`${evidence}/${label}-cell-${String(level)}-${String(seed)}-${String(size)}.json`,
    JSON.stringify({ level, seed, size, dishes: kitchen.completed, score: kitchen.score, stars: kitchen.thresholds.filter(t => kitchen.score >= t).length, transitions, floor, unseen: seed >= 812 }, null, 2) + '\n');
  if (label && seed === 813 && size === 2 && (level === 5 || level === 6))
    writeFileSync(`${evidence}/${label}-trace-${String(level)}-813-2.json`,
      JSON.stringify({ level, seed, size, trace, final: { cooks: s.cooks, inventory: s.inventory,
        stations: s.stations, jobs: s.botJobs, plans: s.botPlans, orders: kitchen.orders } }) + '\n');
  expect(violations).toBe(0);
  // Independent of serialWorkStall (T-16b review 2): the seed-813 stalls start late in the round,
  // not during the early wait at the hatch, and each recovery ends.
  if (seed === 813 && size === 2 && level === 5) {
    expect(entries).toHaveLength(1);
    expect(entries[0]).toBeGreaterThan(7000);
    expect(exits.some(t => t > (entries[0] ?? 0) && t < 7500)).toBe(true);
  }
  if (seed === 813 && size === 2 && level === 6) {
    expect(entries).toHaveLength(1);
    expect(entries[0]).toBeGreaterThan(4300);
    expect(entries[0]).toBeLessThan(4500);
    expect(exits.some(t => t > (entries[0] ?? 0) && t < 5000)).toBe(true);
  }
  expect(kitchen.completed, `level ${String(level)}, seed ${String(seed)}, team ${String(size)}`).toBeGreaterThanOrEqual(floor);
}, 60000);

// TR-053: the existing cooking script supplies real human controls; the real
// participant stays human, so the lone helper takes the production mixed path.
it.each([5, 6].flatMap(level => [808, 813].map(seed => ({ level, seed }))))(
  'TR-006 TR-053 active human level $level seed $seed', ({ level, seed }) => {
    const { game, state } = initial(level, 2, seed);
    let s = state, humanPlans: TabaoState['botPlans'];
    let moves = 0, pickups = 0, acts = 0, violations = 0;
    const transitions: unknown[] = [];
    for (let tick = 0; tick < s.endTick; tick++) {
      const script = botInputs(prepareStations(ensureOrders({ ...s,
        players: s.players.map(p => ({ ...p, bot: p.id === human.id })),
        botPlans: { ...s.botPlans, ...humanPlans },
      })), createTick());
      const frame = script.inputs.frames.get(human.id);
      const plan = script.state.botPlans?.[human.id];
      if (!frame || !plan) throw new Error('Missing scripted human');
      humanPlans = { [human.id]: plan };
      if (Math.hypot(frame.axes[0] ?? 0, frame.axes[1] ?? 0)) moves++;
      if (frame.pressed & (1 << BUTTON.FACE_BOTTOM)) pickups++;
      if (frame.held & (1 << BUTTON.FACE_RIGHT)) acts++;
      const before = prepareStations(ensureOrders(s));
      s = game.step(s, createTick({ frames: new Map([[human.id, frame]]) }), STEP_MS);
      for (const c of s.cooks) if (s.botPlans?.[c.id]?.serialWork && !before.botPlans?.[c.id]?.serialWork) {
        const valid = serialWorkStall(before, c);
        if (!valid) violations++;
        transitions.push({ tick: before.tick, valid });
      }
    }
    const kitchen = s.kitchens?.[0];
    if (!kitchen) throw new Error('Missing kitchen');
    if (label) writeFileSync(`${evidence}/${label}-active-${String(level)}-${String(seed)}.json`,
      JSON.stringify({ level, seed, dishes: kitchen.completed, moves, pickups, acts, violations, transitions }, null, 2) + '\n');
    expect(moves).toBeGreaterThan(100);
    expect(pickups).toBeGreaterThan(5);
    expect(acts).toBeGreaterThan(100);
    expect(violations).toBe(0);
    expect(kitchen.completed).toBeGreaterThanOrEqual(3);
  }, 60000);

it('TR-006 TR-053 seven idle humans and one bot level 8 seed 808', () => {
  const { game, state } = initial(8, 8, 808);
  // Keep the eight-seat picker/spawn fixture, connect seven human participants.
  let s: TabaoState = { ...state, players: state.players.map((p, i) => ({ ...p, bot: i === 1 })) };
  let violations = 0;
  const transitions: unknown[] = [];
  for (let tick = 0; tick < s.endTick; tick++) {
    const before = prepareStations(ensureOrders(s));
    s = game.step(s, createTick(), STEP_MS);
    for (const c of s.cooks) if (s.botPlans?.[c.id]?.serialWork && !before.botPlans?.[c.id]?.serialWork) {
      const valid = serialWorkStall(before, c);
      if (!valid) violations++;
      transitions.push({ tick: before.tick, valid });
    }
  }
  const dishes = s.kitchens?.[0]?.completed;
  if (label) writeFileSync(`${evidence}/${label}-seven-humans.json`, JSON.stringify({ dishes, violations, transitions }, null, 2) + '\n');
  expect(s.players.filter(p => p.bot)).toHaveLength(1);
  expect(violations).toBe(0);
  expect(dishes).toBeGreaterThanOrEqual(3);
}, 60000);
