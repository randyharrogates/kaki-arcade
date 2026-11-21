import { expect, it } from 'vitest';
import { createTick, STEP_MS, STEPS_PER_SECOND, EMPTY_SETUP } from '@kaki/platform';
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
const round1: Readonly<Record<string,number>> = {"1/808/2": 8, "1/808/4": 15, "1/808/8": 17, "1/809/2": 8, "1/809/4": 15, "1/809/8": 15, "1/810/2": 8, "1/810/4": 14, "1/810/8": 17, "1/811/8": 17, "2/808/2": 9, "2/808/4": 16, "2/808/8": 12, "2/809/2": 5, "2/809/4": 14, "2/809/8": 18, "2/810/8": 13, "2/811/8": 13, "3/808/2": 6, "3/808/4": 11, "3/808/8": 13, "3/809/2": 9, "3/809/4": 12, "3/809/8": 14, "3/810/8": 13, "3/811/8": 12, "4/808/2": 5, "4/808/4": 8, "4/808/8": 12, "4/809/2": 5, "4/809/4": 6, "4/809/8": 12, "4/810/8": 9, "4/811/8": 9, "5/808/2": 1, "5/808/4": 14, "5/808/8": 18, "5/809/2": 2, "5/809/4": 12, "5/809/8": 18, "5/810/8": 16, "5/811/8": 17, "6/808/2": 4, "6/808/4": 8, "6/808/8": 11, "6/809/2": 5, "6/809/4": 9, "6/809/8": 13, "6/810/8": 10, "6/811/8": 12, "7/808/2": 5, "7/808/4": 6, "7/808/8": 14, "7/809/2": 2, "7/809/4": 6, "7/809/8": 13, "7/810/8": 14, "7/811/8": 9, "8/808/2": 2, "8/808/4": 3, "8/808/8": 14, "8/809/2": 2, "8/809/4": 6, "8/809/8": 10, "8/810/8": 10, "8/811/8": 13};
/** D-363: cells pinned at an exact floor instead of round 1 − 1 (level 2 team 8 total across seeds 56 → 63); trace in uat/evidence/T-12b-bots-every-level/round4-exceptions.md. */
// T-16 / D-366: delayed secondary-food handoff raises the original pin from 16 to 17.
const PINNED: Readonly<Record<string, number>> = { '2/809/8': 17 };
const cases = [1,2,3,4,5,6,7,8].flatMap(level => [808,809,810,811].flatMap(seed =>
  (seed<810 || level===1 && seed===810 ? [2,4,8] : [8]).map(size => ({level,seed,size}))));
it.each(cases)('TR-053 TR-006 matrix level $level seed $seed team $size', ({level,seed,size}) => {
    const {game,state}=initial(level,size,seed);
    let s: TabaoState=state;
    const served: Record<string,number> = {};
    let full = 0, longestFull = 0; // D-248: consecutive full boards, including any stretch at round end.
    for(let t=0;t<s.endTick;t++) {
      s=game.step(s,createTick(),STEP_MS);
      const board = s.kitchens?.[0];
      full = board && board.orders.length >= board.targetMaximum ? full + 1 : 0;
      longestFull = Math.max(longestFull, full);
      if (process.env.TABAO_BOT_TRACE === `${String(level)}/${String(seed)}/${String(size)}`) process.stdout.write(JSON.stringify({trace:true,tick:s.tick,
        cooks:s.cooks.filter(c=>c.id!==human.id).map(c=>({id:c.id,x:c.x,y:c.y,held:s.inventory.held[c.id],work:s.botPlans?.[c.id]?.work,order:s.botPlans?.[c.id]?.order,ready:s.botPlans?.[c.id]?.ready,target:s.botPlans?.[c.id]?.target,pressed:s.botPlans?.[c.id]?.pressed})),
        stations:Object.values(s.stations ?? {}).filter(t=>t.content).map(t=>({tile:t.tile,type:t.type,content:t.content,progress:t.progress,total:t.total})),jobs:s.botJobs,events:s.serviceEvents})+'\n');
      for(const event of s.serviceEvents ?? []) if(event.type==='served') served[event.dish]=(served[event.dish] ?? 0)+1;
    }
    const k=s.kitchens?.[0]; if(!k) throw new Error('Missing kitchen');
    const baseline=round1[`${String(level)}/${String(seed)}/${String(size)}`];
    const pinned = PINNED[`${String(level)}/${String(seed)}/${String(size)}`];
    if(baseline!==undefined && k.completed<(pinned ?? baseline-1)) process.stdout.write(JSON.stringify({regression:true,level,seed,size,cooks:s.cooks,inventory:s.inventory,stations:s.stations,jobs:s.botJobs,plans:s.botPlans,orders:k.orders})+'\n');
    // D-363: a pinned cell keeps an exact floor at its round-4 count; any further drop still fails. T-16 revisits it.
    if(baseline!==undefined) expect.soft(k.completed,`level ${String(level)}, seed ${String(seed)}, team ${String(size)}`).toBeGreaterThanOrEqual(pinned ?? baseline-1);
    process.stdout.write(JSON.stringify({matrix:true,level,seed,size,dishes:k.completed,score:k.score,stars:k.thresholds.filter(t=>k.score>=t).length,expired:k.expired,fullSeconds:longestFull/STEPS_PER_SECOND,served})+'\n');
}, 60000);
