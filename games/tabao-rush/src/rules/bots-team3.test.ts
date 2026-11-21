import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { createRound } from './game';
import { chooseSize, takeCooks } from './picker.fixture';
import { LEVELS } from '../levels/catalogue';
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
const evidence = 'uat/evidence/T-16b-follow-ups';
mkdirSync(evidence, { recursive: true });
const cases = [5, 6, 7, 8].flatMap(level => [808, 809, 810, 812, 813, 814, 815].flatMap(seed =>
  (seed < 812 ? [3] : [2, 3]).map(size => ({ level, seed, size }))));
it.each(cases)('TR-006 TR-053 idle human level $level seed $seed team $size', ({ level, seed, size }) => {
  const { game, state } = initial(level, size, seed);
  let s: TabaoState = state;
  // Save one-second snapshots for the two seed-813 regression cells.
  const trace: unknown[] = [];
  for (let tick = 0; tick < s.endTick; tick++) {
    s = game.step(s, createTick(), STEP_MS);
    if (s.tick % 60 === 0) trace.push({ tick: s.tick, completed: s.kitchens?.[0]?.completed,
      cooks: s.cooks, held: s.inventory.held, stations: s.stations, jobs: s.botJobs, plans: s.botPlans });
  }
  const kitchen = s.kitchens?.[0];
  if (!kitchen) throw new Error('Missing kitchen');
  const floor = size === 2 ? 3 : FLOORS[level];
  if (floor === undefined) throw new Error('Missing served floor');
  writeFileSync(`${evidence}/r2-cell-${String(level)}-${String(seed)}-${String(size)}.json`,
    JSON.stringify({ level, seed, size, dishes: kitchen.completed, floor, unseen: seed >= 812 }, null, 2) + '\n');
  if (seed === 813 && size === 2 && (level === 5 || level === 6))
    writeFileSync(`${evidence}/${process.env.TABAO_TRACE_LABEL ?? 'r2'}-trace-${String(level)}-813-2.json`,
      JSON.stringify({ level, seed, size, trace, final: { cooks: s.cooks, inventory: s.inventory,
        stations: s.stations, jobs: s.botJobs, plans: s.botPlans, orders: kitchen.orders } }) + '\n');
  expect(kitchen.completed, `level ${String(level)}, seed ${String(seed)}, team ${String(size)}`).toBeGreaterThanOrEqual(floor);
}, 60000);
