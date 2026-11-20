import { expect, it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { tabaoRush } from './game';
import { pickStep } from './cook-picker';
import type { TabaoState } from './state';
// Main has no lunch-rush twist: compare that cadence as well as the authored T-11 round.
it('TR-053 preserves level 1 bot rounds with an idle human', () => { for (const mainCadence of [false, true]) for (const seed of [808, 809]) for (const size of [4, 8]) {
  const human = { id: 'human', name: 'H', seat: 1, colour: 'seat-1' as const };
  let s: TabaoState = tabaoRush.init(seed, [human], {}, EMPTY_SETUP);
  s = pickStep(s, createTick({ leader: human.id, actions: [{ player: human.id, control: 'header-action', value: String(size), revision: 0 }] }));
  s = { ...s, phase: 'play', ...(mainCadence ? { level: { ...s.level, twists: [] } } : {}), cooks: s.cooks.map((c, i) => ({ ...c, ...s.level.spawns[(i + seed) % 8], targetTile: null })) };
  for (let t = 0; t < s.endTick; t++) { s = tabaoRush.step(s, createTick(), STEP_MS); }
  const kitchen = s.kitchens?.[0];
  if (!kitchen) throw new Error('Missing kitchen');
  expect([kitchen.completed, kitchen.score]).toEqual(size === 4 ? [12, mainCadence && seed === 808 ? 1152 : 1151] : [14, seed === 808 ? 1343 : 1346]);
  process.stdout.write(JSON.stringify({ cadence: mainCadence ? 'main' : 'authored', level: 1, seed, size, served: kitchen.completed, score: kitchen.score, expired: kitchen.expired }) + '\n');
} }, 600000);
