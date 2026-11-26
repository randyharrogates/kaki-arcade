import { beforeAll, expect, it } from 'vitest';
import { createTick, EMPTY_SETUP, STEP_MS, STEPS_PER_SECOND } from '@kaki/platform';
import { LEVELS } from '../levels/catalogue';
import { choppingOrderFloor } from '../levels/validator';
import { createRound } from './game';
import { chooseSize, takeCooks } from './picker.fixture';
import { scaling, stars } from './orders';
import { CALIBRATED_STAR_FACTORS, proposedStars } from './tuning.fixture';

it('TR-006 approved star boundaries agree with T-16 including fractional crews', () => {
  for (const cooks of [1, 1.5, 2, 4, 8]) for (const score of [0, 299, 300, 409, 410, 599, 600, 1279, 1280, 1919, 1920]) {
    const bases = [200, 400, 600];
    expect(proposedStars(score, cooks, bases, CALIBRATED_STAR_FACTORS)).toBe(scaling(cooks, bases).thresholds.filter(t => score >= t).length);
  }
});
it.each([1, 8])('TR-050 chopping floor uses documented scaling at %i cooks', cooks => {
  const seconds = 210; // Default round from D-093.
  const orders = choppingOrderFloor(seconds, cooks);
  expect(orders).toBe(1 + Math.floor(seconds * STEPS_PER_SECOND / scaling(cooks).interval));
  expect(orders).toBe(cooks === 1 ? 9 : 47);
});

const measured: { level: number; seed: number; size: number; production: number; stars: number; score: number; elapsedSteps: number; longest: number }[] = [];
const cases = LEVELS.flatMap(level => [808, 809, 810].flatMap(seed => [1, 2, 4, 8].map(size => ({ level, seed, size }))));
beforeAll(() => {
  for (const { level, seed, size } of cases) {
    const human = { id: 'human', name: 'H', seat: 1, colour: 'seat-1' as const };
    const game = createRound({ levelId: level.id });
    let s = takeCooks(chooseSize(game.init(seed, [human], {}, EMPTY_SETUP), size, human.id, game), [human.id], game);
    s = { ...s, phase: 'play', players: s.players.map(p => ({ ...p, bot: true })), cooks: s.cooks.map((c, i) => ({ ...c, ...s.level.spawns[(i + seed) % 8], targetTile: null })) };
    let full = 0, longest = 0;
    for (let tick = 0; tick < s.endTick; tick++) {
      s = game.step(s, createTick(), STEP_MS);
      if (process.env.TABAO_BOT_TRACE === `${String(level.ordinal)}/${String(seed)}/${String(size)}` && tick % 60 === 0) process.stdout.write(JSON.stringify({tick, cooks:s.cooks, held:s.inventory.held, stations:s.stations, jobs:s.botJobs, plans:s.botPlans}) + "\n");
      const k = s.kitchens?.[0];
      full = k && k.orders.length >= k.targetMaximum ? full + 1 : 0;
      longest = Math.max(longest, full);
    }
    const k = s.kitchens?.[0];
    if (!k) throw new Error('Missing kitchen');
    measured.push({ elapsedSteps: k.elapsedSteps, longest, level: level.ordinal, seed, size, score: k.score, production: stars(k), stars: proposedStars(k.score, size, level.soloThresholds, CALIBRATED_STAR_FACTORS) });
    process.stdout.write(JSON.stringify({ tuning: true, level: level.ordinal, seed, size, score: k.score, stars: stars(k), proposed: proposedStars(k.score, size, level.soloThresholds, CALIBRATED_STAR_FACTORS), dishes: k.completed, fullSeconds: longest / STEPS_PER_SECOND }) + '\n');
  }
}, 600000);
it.each(cases)('TR-005 TR-006 D-248 measured level $level.ordinal seed $seed cooks $size', ({ level, seed, size }) => {
  const cell = measured.find(c => c.level === level.ordinal && c.seed === seed && c.size === size);
  if (!cell) throw new Error('Incomplete matrix');
  expect(cell.production).toBe(cell.stars);
  if (level.ordinal === 1) expect(cell.production).toBe(2);
  expect(cell.elapsedSteps).toBeGreaterThan(0);
  expect(cell.longest).toBeLessThanOrEqual(cell.elapsedSteps);
});

it('TR-006 production stars differ by at most one across every measured crew and seed', () => {
  for (const level of LEVELS) {
    const values = measured.filter(c => c.level === level.ordinal).map(c => c.production);
    expect(values).toHaveLength(12); // Four crew sizes on three seeds per level.
    expect(Math.max(...values) - Math.min(...values), level.id).toBeLessThanOrEqual(1);
  }
});

it('TR-005 two-cook entry stars stay within one of adjacent levels on each seed', () => {
  for (const seed of [808, 809, 810]) for (let level = 1; level < LEVELS.length; level++) {
    const a = measured.find(c => c.level === level && c.seed === seed && c.size === 2);
    const b = measured.find(c => c.level === level + 1 && c.seed === seed && c.size === 2);
    if (!a || !b) throw new Error('Incomplete matrix');
    expect(Math.abs(a.production - b.production)).toBeLessThanOrEqual(1);
  }
});

// TR-005/TR-006: compare the same level, seed and active-player fixture.
it.each(LEVELS.flatMap(level => [808, 809, 810].map(seed => ({ level: level.ordinal, seed }))))(
  'TR-005 two active cooks match solo level $level seed $seed', ({ level, seed }) => {
    const solo = measured.find(c => c.level === level && c.seed === seed && c.size === 1);
    const duo = measured.find(c => c.level === level && c.seed === seed && c.size === 2);
    if (!solo || !duo) throw new Error('Incomplete active-crew matrix');
    expect(duo.score).toBeGreaterThanOrEqual(solo.score);
  },
);
