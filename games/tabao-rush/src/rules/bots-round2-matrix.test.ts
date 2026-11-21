import { expect, it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { createRound } from './game';
import { pickStep } from './cook-picker';
import { LEVELS } from '../levels/catalogue';
import type { TabaoState } from './state';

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
const round1: Readonly<Record<string,number>> = {"1/808/2": 8, "1/808/4": 15, "1/809/2": 8, "1/809/4": 15, "2/808/2": 9, "2/808/4": 16, "2/809/2": 5, "2/809/4": 14, "3/808/2": 6, "3/808/4": 11, "3/809/2": 9, "3/809/4": 12, "4/808/2": 5, "4/808/4": 8, "4/809/2": 5, "4/809/4": 6, "5/808/2": 1, "5/808/4": 14, "5/809/2": 2, "5/809/4": 12, "6/808/2": 4, "6/808/4": 8, "6/809/2": 5, "6/809/4": 9, "7/808/2": 5, "7/808/4": 6, "7/809/2": 2, "7/809/4": 6, "8/808/2": 2, "8/808/4": 3, "8/809/2": 2, "8/809/4": 6};
it('TR-053 TR-006 round-two diagnostic matrix', () => {
  for (const level of [1,2,3,4,5,6,7,8]) for (const seed of [808,809,810,811]) for (const size of (seed<810 || level===1 && seed===810 ? [2,4,8] : [8])) {
    const {game,state}=initial(level,size,seed);
    let s: TabaoState=state;
    for(let t=0;t<s.endTick;t++) s=game.step(s,createTick(),STEP_MS);
    const k=s.kitchens?.[0]; if(!k) throw new Error('Missing kitchen');
    const baseline=round1[`${String(level)}/${String(seed)}/${String(size)}`];
    if(baseline!==undefined) expect.soft(k.completed,`level ${String(level)}, seed ${String(seed)}, team ${String(size)}`).toBeGreaterThanOrEqual(baseline);
    process.stdout.write(JSON.stringify({matrix:true,level,seed,size,dishes:k.completed,score:k.score,stars:k.thresholds.filter(t=>k.score>=t).length,expired:k.expired})+'\n');
  }
}, 1100000);
