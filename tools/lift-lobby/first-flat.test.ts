import { expect, it } from 'vitest';
import { advanceLift, initLift } from '../../apps/web/src/games/lift-lobby/src/rules';
import { rehearsal } from './first-flat';

it('turns and sets down both sofas in the crew camera rehearsal', () => {
  const run = rehearsal({initLift,advanceLift}, true, players => initLift(players,{stage:1},true,null));
  const final = run.snapshots.at(-1)?.state;
  expect(final?.arenas.map(a=>a.movers.length)).toEqual([4,4]);
  for (const arena of final?.arenas ?? []) {
    const sofa = arena.items.find(item=>item.kind==='sofa');
    expect(sofa?.holders).toEqual([]);
    expect(run.events.some(event=>event.team===arena.team && event.item===sofa?.id && event.kind==='land')).toBe(true);
  }
});
