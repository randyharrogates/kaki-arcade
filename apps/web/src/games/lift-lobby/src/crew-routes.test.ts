import { expect, it } from 'vitest';
import type { PlayerInfo } from '@kaki/platform';
import { createTick } from '@kaki/platform/kit';
import recordings from './crew-routes.fixture.json' with { type: 'json' };
import { advanceLift, initLift, medalTimes } from './rules';
import { getStage } from './stages';

function replay(route: typeof recordings[number], versus: boolean) {
  const workers = Array.from({length:route.crew}, (_,index): PlayerInfo => ({
    id:'p' + String(index+1), seat:index+1, colour:'seat-1', name:'Mover ' + String(index+1), team:0,
  }));
  if (versus) workers.push({id:'opponent',seat:5,colour:'seat-5',name:'Opponent',team:1});
  let settlingTicks=0;
  let state = initLift(workers,{stage:route.stage},versus,{});
  // The first two controllers work the manifest; other connected seats retain their spawn.
  // A hold records controller 0/1 (or both as 2), stick X/Y, pressed button mask and duration.
  for (const [who,x,y,pressed,duration] of route.inputs) {
    if (who === undefined || x === undefined || y === undefined || pressed === undefined || duration === undefined)
      throw Error('Incomplete recorded controller input');
    const ids = who === 2 ? ['p1','p2'] : ['p' + String(who+1)];
    const frames = new Map(ids.map(id => [id,{axes:[x,y,0,0],pressed,held:0,released:0,seq:0,age:0}]));
    const inputs = createTick({frames});
    for (let tick=0; tick<duration; tick++) state = advanceLift(state,inputs);
    // Preserve the archived controller inputs. Wait for hands to finish each physical set-down.
    while(state.arenas.some(a=>a.items.some(item=>item.lowering)) && !state.over) {
      state=advanceLift(state,createTick({}));
      settlingTicks++;
    }
  }
  return {state,settlingTicks};
}

it.each(recordings)('delivers job $stage from the entrance with $crew connected movers', route => {
  const result = replay(route,false);
  const crew = result.state.arenas[0];
  expect(crew?.delivered).toBe(crew?.total);
  expect(crew?.medal).toBe('gold');
  expect(crew?.finishTick).toBe(route.ticks+result.settlingTicks);
  expect(route.ticks).toBeLessThanOrEqual(medalTimes(getStage(route.stage),route.crew).gold);
});

it.each(recordings.filter(route => route.crew === 4))('runs the same job $stage for unequal versus teams', route => {
  const result=replay(route,true);
  const [working,other] = result.state.arenas;
  expect(working?.finishTick).toBe(route.ticks+result.settlingTicks);
  expect(other?.total).toBe(working?.total);
  expect(other?.delivered).toBe(0);
  expect(other?.score).toBe(0);
});
