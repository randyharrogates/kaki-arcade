import { expect, it } from 'vitest';
import { createTick, STEP_MS, STEPS_PER_SECOND, EMPTY_SETUP } from '@kaki/platform';
import { createRound } from './game';
import { chooseSize, takeCooks } from './picker.fixture';
import { LEVELS } from '../levels/catalogue';
import type { TabaoState } from './state';

// Seeded round records. T-87 remeasured the three layouts with relocated serving windows.
// The original throughput floors below still apply to every layout.
const MAIN_RECORDS: Readonly<Record<string, unknown>> = {
  "1/808/2": {"matrix": true, "level": 1, "seed": 808, "size": 2, "dishes": 8, "score": 819, "stars": 1, "expired": 1, "fullSeconds": 22.783333333333335, "served": {"chicken-rice": 8}},
  "1/808/4": {"matrix": true, "level": 1, "seed": 808, "size": 4, "dishes": 15, "score": 1558, "stars": 2, "expired": 1, "fullSeconds": 13.2, "served": {"chicken-rice": 15}},
  "1/808/8": {"matrix": true, "level": 1, "seed": 808, "size": 8, "dishes": 17, "score": 1705, "stars": 2, "expired": 3, "fullSeconds": 11.383333333333333, "served": {"chicken-rice": 17}},
  "1/809/2": {"matrix": true, "level": 1, "seed": 809, "size": 2, "dishes": 8, "score": 793, "stars": 1, "expired": 2, "fullSeconds": 22.983333333333334, "served": {"chicken-rice": 8}},
  "1/809/4": {"matrix": true, "level": 1, "seed": 809, "size": 4, "dishes": 15, "score": 1536, "stars": 2, "expired": 2, "fullSeconds": 12.916666666666666, "served": {"chicken-rice": 15}},
  "1/809/8": {"matrix": true, "level": 1, "seed": 809, "size": 8, "dishes": 17, "score": 1699, "stars": 2, "expired": 3, "fullSeconds": 14.516666666666667, "served": {"chicken-rice": 17}},
  "1/810/2": {"matrix": true, "level": 1, "seed": 810, "size": 2, "dishes": 8, "score": 788, "stars": 1, "expired": 2, "fullSeconds": 22.583333333333332, "served": {"chicken-rice": 8}},
  "1/810/4": {"matrix": true, "level": 1, "seed": 810, "size": 4, "dishes": 14, "score": 1421, "stars": 2, "expired": 2, "fullSeconds": 12.633333333333333, "served": {"chicken-rice": 14}},
  "1/810/8": {"matrix": true, "level": 1, "seed": 810, "size": 8, "dishes": 17, "score": 1688, "stars": 2, "expired": 3, "fullSeconds": 14.5, "served": {"chicken-rice": 17}},
  "1/811/8": {"matrix": true, "level": 1, "seed": 811, "size": 8, "dishes": 16, "score": 1585, "stars": 2, "expired": 3, "fullSeconds": 14.516666666666667, "served": {"chicken-rice": 16}},
  "2/808/2": {"matrix": true, "level": 2, "seed": 808, "size": 2, "dishes": 10, "score": 573, "stars": 1, "expired": 3, "fullSeconds": 14.6, "served": {"chicken-rice": 3, "kopi-teh": 7}},
  "2/808/4": {"matrix": true, "level": 2, "seed": 808, "size": 4, "dishes": 18, "score": 919, "stars": 1, "expired": 3, "fullSeconds": 14.116666666666667, "served": {"chicken-rice": 3, "kopi-teh": 15}},
  "2/808/8": {"matrix": true, "level": 2, "seed": 808, "size": 8, "dishes": 21, "score": 943, "stars": 1, "expired": 5, "fullSeconds": 15.533333333333333, "served": {"chicken-rice": 3, "kopi-teh": 18}},
  "2/809/2": {"matrix": true, "level": 2, "seed": 809, "size": 2, "dishes": 8, "score": 475, "stars": 0, "expired": 3, "fullSeconds": 31.416666666666668, "served": {"chicken-rice": 3, "kopi-teh": 5}},
  "2/809/4": {"matrix": true, "level": 2, "seed": 809, "size": 4, "dishes": 17, "score": 885, "stars": 1, "expired": 4, "fullSeconds": 11.183333333333334, "served": {"kopi-teh": 13, "chicken-rice": 4}},
  "2/809/8": {"matrix": true, "level": 2, "seed": 809, "size": 8, "dishes": 19, "score": 894, "stars": 1, "expired": 8, "fullSeconds": 19.516666666666666, "served": {"chicken-rice": 4, "kopi-teh": 15}},
  "2/810/8": {"matrix": true, "level": 2, "seed": 810, "size": 8, "dishes": 18, "score": 1019, "stars": 1, "expired": 6, "fullSeconds": 25.683333333333334, "served": {"chicken-rice": 6, "kopi-teh": 12}},
  "2/811/8": {"matrix": true, "level": 2, "seed": 811, "size": 8, "dishes": 19, "score": 983, "stars": 1, "expired": 6, "fullSeconds": 12.316666666666666, "served": {"chicken-rice": 5, "kopi-teh": 14}},
  "3/808/2": {"matrix": true, "level": 3, "seed": 808, "size": 2, "dishes": 9, "score": 758, "stars": 1, "expired": 1, "fullSeconds": 18.216666666666665, "served": {"kopi-teh": 2, "chicken-rice": 5, "char-kway-teow": 2}},
  "3/808/4": {"matrix": true, "level": 3, "seed": 808, "size": 4, "dishes": 13, "score": 931, "stars": 1, "expired": 5, "fullSeconds": 16.433333333333334, "served": {"kopi-teh": 4, "chicken-rice": 6, "char-kway-teow": 3}},
  "3/808/8": {"matrix": true, "level": 3, "seed": 808, "size": 8, "dishes": 14, "score": 856, "stars": 1, "expired": 9, "fullSeconds": 23.5, "served": {"kopi-teh": 5, "char-kway-teow": 5, "chicken-rice": 4}},
  "3/809/2": {"matrix": true, "level": 3, "seed": 809, "size": 2, "dishes": 9, "score": 624, "stars": 1, "expired": 2, "fullSeconds": 29.5, "served": {"chicken-rice": 1, "kopi-teh": 3, "char-kway-teow": 5}},
  "3/809/4": {"matrix": true, "level": 3, "seed": 809, "size": 4, "dishes": 12, "score": 856, "stars": 1, "expired": 5, "fullSeconds": 16.25, "served": {"chicken-rice": 3, "kopi-teh": 3, "char-kway-teow": 6}},
  "3/809/8": {"matrix": true, "level": 3, "seed": 809, "size": 8, "dishes": 16, "score": 1048, "stars": 1, "expired": 8, "fullSeconds": 24.75, "served": {"chicken-rice": 3, "kopi-teh": 5, "char-kway-teow": 8}},
  "3/810/8": {"matrix": true, "level": 3, "seed": 810, "size": 8, "dishes": 12, "score": 842, "stars": 1, "expired": 9, "fullSeconds": 23.6, "served": {"char-kway-teow": 5, "chicken-rice": 5, "kopi-teh": 2}},
  "3/811/8": {"matrix": true, "level": 3, "seed": 811, "size": 8, "dishes": 13, "score": 692, "stars": 1, "expired": 9, "fullSeconds": 14.05, "served": {"kopi-teh": 6, "char-kway-teow": 6, "chicken-rice": 1}},
  "4/808/2": {"matrix": true, "level": 4, "seed": 808, "size": 2, "dishes": 6, "score": 402, "stars": 0, "expired": 4, "fullSeconds": 20.983333333333334, "served": {"char-kway-teow": 1, "satay": 2, "kopi-teh": 2, "chicken-rice": 1}},
  "4/808/4": {"matrix": true, "level": 4, "seed": 808, "size": 4, "dishes": 12, "score": 658, "stars": 1, "expired": 6, "fullSeconds": 14.95, "served": {"char-kway-teow": 4, "satay": 2, "kopi-teh": 6}},
  "4/808/8": {"matrix": true, "level": 4, "seed": 808, "size": 8, "dishes": 12, "score": 613, "stars": 0, "expired": 11, "fullSeconds": 21.9, "served": {"char-kway-teow": 5, "kopi-teh": 5, "satay": 2}},
  "4/809/2": {"matrix": true, "level": 4, "seed": 809, "size": 2, "dishes": 5, "score": 403, "stars": 0, "expired": 5, "fullSeconds": 27.766666666666666, "served": {"chicken-rice": 2, "char-kway-teow": 1, "satay": 2}},
  "4/809/4": {"matrix": true, "level": 4, "seed": 809, "size": 4, "dishes": 10, "score": 681, "stars": 1, "expired": 7, "fullSeconds": 20.416666666666668, "served": {"chicken-rice": 1, "char-kway-teow": 4, "satay": 3, "kopi-teh": 2}},
  "4/809/8": {"matrix": true, "level": 4, "seed": 809, "size": 8, "dishes": 12, "score": 691, "stars": 1, "expired": 10, "fullSeconds": 14.9, "served": {"chicken-rice": 1, "char-kway-teow": 4, "satay": 3, "kopi-teh": 4}},
  "4/810/8": {"matrix": true, "level": 4, "seed": 810, "size": 8, "dishes": 12, "score": 524, "stars": 0, "expired": 10, "fullSeconds": 17.3, "served": {"kopi-teh": 7, "char-kway-teow": 5}},
  "4/811/8": {"matrix": true, "level": 4, "seed": 811, "size": 8, "dishes": 11, "score": 635, "stars": 0, "expired": 10, "fullSeconds": 28.15, "served": {"chicken-rice": 1, "kopi-teh": 3, "char-kway-teow": 5, "satay": 2}},
  "5/808/2": {"matrix": true, "level": 5, "seed": 808, "size": 2, "dishes": 6, "score": 419, "stars": 0, "expired": 4, "fullSeconds": 24.333333333333332, "served": {"kopi-teh": 1, "satay": 1, "laksa": 1, "chicken-rice": 1, "char-kway-teow": 2}},
  "5/808/4": {"matrix": true, "level": 5, "seed": 808, "size": 4, "dishes": 19, "score": 1581, "stars": 2, "expired": 1, "fullSeconds": 19.883333333333333, "served": {"kopi-teh": 3, "satay": 3, "laksa": 6, "char-kway-teow": 5, "chicken-rice": 2}},
  "5/808/8": {"matrix": true, "level": 5, "seed": 808, "size": 8, "dishes": 17, "score": 1238, "stars": 1, "expired": 7, "fullSeconds": 14.616666666666667, "served": {"kopi-teh": 4, "satay": 2, "laksa": 4, "chicken-rice": 3, "char-kway-teow": 4}},
  "5/809/2": {"matrix": true, "level": 5, "seed": 809, "size": 2, "dishes": 7, "score": 506, "stars": 0, "expired": 5, "fullSeconds": 27.4, "served": {"char-kway-teow": 1, "satay": 2, "kopi-teh": 2, "chicken-rice": 1, "laksa": 1}},
  "5/809/4": {"matrix": true, "level": 5, "seed": 809, "size": 4, "dishes": 15, "score": 1058, "stars": 1, "expired": 3, "fullSeconds": 15.733333333333333, "served": {"char-kway-teow": 4, "laksa": 3, "kopi-teh": 5, "satay": 2, "chicken-rice": 1}},
  "5/809/8": {"matrix": true, "level": 5, "seed": 809, "size": 8, "dishes": 17, "score": 1172, "stars": 1, "expired": 8, "fullSeconds": 22.483333333333334, "served": {"char-kway-teow": 4, "laksa": 4, "kopi-teh": 5, "satay": 2, "chicken-rice": 2}},
  "5/810/8": {"matrix": true, "level": 5, "seed": 810, "size": 8, "dishes": 18, "score": 1456, "stars": 2, "expired": 6, "fullSeconds": 15, "served": {"chicken-rice": 6, "char-kway-teow": 4, "kopi-teh": 3, "satay": 2, "laksa": 3}},
  "5/811/8": {"matrix": true, "level": 5, "seed": 811, "size": 8, "dishes": 16, "score": 1217, "stars": 1, "expired": 7, "fullSeconds": 15.783333333333333, "served": {"char-kway-teow": 4, "laksa": 3, "kopi-teh": 3, "satay": 5, "chicken-rice": 1}},
  "6/808/2": {"matrix": true, "level": 6, "seed": 808, "size": 2, "dishes": 5, "score": 406, "stars": 0, "expired": 5, "fullSeconds": 18.6, "served": {"laksa": 1, "char-kway-teow": 1, "satay": 2, "rojak": 1}},
  "6/808/4": {"matrix": true, "level": 6, "seed": 808, "size": 4, "dishes": 10, "score": 839, "stars": 1, "expired": 5, "fullSeconds": 20.416666666666668, "served": {"laksa": 1, "char-kway-teow": 1, "satay": 5, "chicken-rice": 2, "kopi-teh": 1}},
  "6/808/8": {"matrix": true, "level": 6, "seed": 808, "size": 8, "dishes": 13, "score": 1058, "stars": 1, "expired": 8, "fullSeconds": 31.266666666666666, "served": {"laksa": 2, "satay": 4, "char-kway-teow": 2, "rojak": 1, "chicken-rice": 3, "kopi-teh": 1}},
  "6/809/2": {"matrix": true, "level": 6, "seed": 809, "size": 2, "dishes": 5, "score": 394, "stars": 0, "expired": 5, "fullSeconds": 33.6, "served": {"chicken-rice": 1, "char-kway-teow": 1, "kopi-teh": 1, "rojak": 2}},
  "6/809/4": {"matrix": true, "level": 6, "seed": 809, "size": 4, "dishes": 13, "score": 1063, "stars": 1, "expired": 4, "fullSeconds": 21.5, "served": {"chicken-rice": 2, "kopi-teh": 3, "char-kway-teow": 3, "rojak": 2, "laksa": 1, "satay": 2}},
  "6/809/8": {"matrix": true, "level": 6, "seed": 809, "size": 8, "dishes": 12, "score": 823, "stars": 1, "expired": 9, "fullSeconds": 22.866666666666667, "served": {"kopi-teh": 3, "chicken-rice": 3, "char-kway-teow": 3, "rojak": 1, "satay": 1, "laksa": 1}},
  "6/810/8": {"matrix": true, "level": 6, "seed": 810, "size": 8, "dishes": 10, "score": 771, "stars": 1, "expired": 10, "fullSeconds": 20.9, "served": {"char-kway-teow": 3, "rojak": 2, "laksa": 1, "chicken-rice": 2, "satay": 2}},
  "6/811/8": {"matrix": true, "level": 6, "seed": 811, "size": 8, "dishes": 12, "score": 985, "stars": 1, "expired": 6, "fullSeconds": 25.95, "served": {"laksa": 3, "kopi-teh": 2, "char-kway-teow": 1, "rojak": 4, "chicken-rice": 1, "satay": 1}},
  "7/808/2": {"matrix": true, "level": 7, "seed": 808, "size": 2, "dishes": 4, "score": 251, "stars": 0, "expired": 5, "fullSeconds": 33.6, "served": {"rojak": 1, "char-kway-teow": 1, "kopi-teh": 1, "satay": 1}},
  "7/808/4": {"matrix": true, "level": 7, "seed": 808, "size": 4, "dishes": 9, "score": 868, "stars": 1, "expired": 7, "fullSeconds": 28.15, "served": {"rojak": 2, "char-kway-teow": 1, "kaya-toast": 2, "laksa": 1, "satay": 2, "chicken-rice": 1}},
  "7/808/8": {"matrix": true, "level": 7, "seed": 808, "size": 8, "dishes": 13, "score": 939, "stars": 1, "expired": 8, "fullSeconds": 15.9, "served": {"rojak": 1, "char-kway-teow": 2, "laksa": 3, "kopi-teh": 3, "satay": 2, "kaya-toast": 1, "chicken-rice": 1}},
  "7/809/2": {"matrix": true, "level": 7, "seed": 809, "size": 2, "dishes": 4, "score": 335, "stars": 0, "expired": 5, "fullSeconds": 27.4, "served": {"satay": 2, "kaya-toast": 1, "char-kway-teow": 1}},
  "7/809/4": {"matrix": true, "level": 7, "seed": 809, "size": 4, "dishes": 9, "score": 754, "stars": 1, "expired": 6, "fullSeconds": 17.716666666666665, "served": {"satay": 4, "kaya-toast": 1, "char-kway-teow": 3, "laksa": 1}},
  "7/809/8": {"matrix": true, "level": 7, "seed": 809, "size": 8, "dishes": 15, "score": 1241, "stars": 1, "expired": 5, "fullSeconds": 23.15, "served": {"char-kway-teow": 7, "satay": 4, "laksa": 3, "chicken-rice": 1}},
  "7/810/8": {"matrix": true, "level": 7, "seed": 810, "size": 8, "dishes": 13, "score": 958, "stars": 1, "expired": 9, "fullSeconds": 11.65, "served": {"char-kway-teow": 6, "laksa": 3, "satay": 1, "rojak": 2, "kopi-teh": 1}},
  "7/811/8": {"matrix": true, "level": 7, "seed": 811, "size": 8, "dishes": 9, "score": 731, "stars": 1, "expired": 10, "fullSeconds": 28.866666666666667, "served": {"kaya-toast": 2, "satay": 3, "rojak": 2, "chicken-rice": 1, "kopi-teh": 1}},
  "8/808/2": {"matrix": true, "level": 8, "seed": 808, "size": 2, "dishes": 3, "score": 200, "stars": 0, "expired": 6, "fullSeconds": 33.6, "served": {"rojak": 1, "char-kway-teow": 1, "satay": 1}},
  "8/808/4": {"matrix": true, "level": 8, "seed": 808, "size": 4, "dishes": 8, "score": 583, "stars": 0, "expired": 7, "fullSeconds": 21.3, "served": {"rojak": 1, "char-kway-teow": 1, "kaya-toast": 2, "kopi-teh": 2, "laksa": 1, "satay": 1}},
  "8/808/8": {"matrix": true, "level": 8, "seed": 808, "size": 8, "dishes": 14, "score": 1162, "stars": 1, "expired": 7, "fullSeconds": 17.25, "served": {"rojak": 2, "char-kway-teow": 3, "kaya-toast": 2, "laksa": 3, "satay": 2, "kopi-teh": 2}},
  "8/809/2": {"matrix": true, "level": 8, "seed": 809, "size": 2, "dishes": 4, "score": 315, "stars": 0, "expired": 4, "fullSeconds": 30.616666666666667, "served": {"satay": 1, "kaya-toast": 1, "char-kway-teow": 2}},
  "8/809/4": {"matrix": true, "level": 8, "seed": 809, "size": 4, "dishes": 12, "score": 979, "stars": 1, "expired": 5, "fullSeconds": 17.4, "served": {"char-kway-teow": 6, "satay": 3, "laksa": 2, "chicken-rice": 1}},
  "8/809/8": {"matrix": true, "level": 8, "seed": 809, "size": 8, "dishes": 14, "score": 1077, "stars": 1, "expired": 7, "fullSeconds": 20.733333333333334, "served": {"char-kway-teow": 6, "satay": 4, "laksa": 3, "kopi-teh": 1}},
  "8/810/8": {"matrix": true, "level": 8, "seed": 810, "size": 8, "dishes": 14, "score": 1054, "stars": 1, "expired": 7, "fullSeconds": 17.233333333333334, "served": {"char-kway-teow": 4, "laksa": 4, "kaya-toast": 1, "rojak": 1, "satay": 1, "kopi-teh": 2, "chicken-rice": 1}},
  "8/811/8": {"matrix": true, "level": 8, "seed": 811, "size": 8, "dishes": 13, "score": 1064, "stars": 1, "expired": 7, "fullSeconds": 22.2, "served": {"kaya-toast": 2, "rojak": 3, "satay": 3, "char-kway-teow": 2, "kopi-teh": 3}},
};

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
    const record = {matrix:true,level,seed,size,dishes:k.completed,score:k.score,stars:k.thresholds.filter(t=>k.score>=t).length,expired:k.expired,fullSeconds:longestFull/STEPS_PER_SECOND,served};
    process.stdout.write(JSON.stringify(record)+'\n');
    expect.soft(record, 'TR-006 exact main record').toEqual(MAIN_RECORDS[`${String(level)}/${String(seed)}/${String(size)}`]);
}, 60000);
