import { expect, it } from 'vitest';
import type { PlayerInfo } from '@kaki/platform';
import { recordedFrames } from '../../../../../../tools/lift-lobby/replay';
import { createTick } from '@kaki/platform/kit';
import recordings from './crew-routes.fixture.json' with { type: 'json' };
import { advanceLift, initLift, medalTimes } from './rules';
import { getStage } from './stages';

function replay(route: typeof recordings[number], versus: boolean) {
  const workers = Array.from({length:route.crew}, (_,index): PlayerInfo => ({
    id:'p' + String(index+1), seat:index+1, colour:'seat-1', name:'Mover ' + String(index+1), team:0,
  }));
  if (versus) workers.push({id:'opponent',seat:5,colour:'seat-5',name:'Opponent',team:1});
  let state = initLift(workers,{stage:route.stage},versus,{});
  let remoteHeavyCarried=false;
  const job=getStage(route.stage);
  const checkHeavy = [5,8,9,10].includes(route.stage);
  for(const frames of recordedFrames(route)) {
    state=advanceLift(state,createTick({frames}));
    if(!remoteHeavyCarried && checkHeavy) {
      const annexLoad=route.stage===10 ? state.arenas[0]?.items.find(item=>item.kind==='washer') : state.arenas[0]?.items.at(-1);
      remoteHeavyCarried=!!annexLoad && annexLoad.holders.length===2 && job.rooms.slice(0,-1)
        .some(r=>r.x<annexLoad.x && annexLoad.x<r.x+r.w && r.y<annexLoad.y && annexLoad.y<r.y+r.h);
    }
  }
  if(checkHeavy)expect(remoteHeavyCarried).toBe(true);
  if(route.stage>=9)expect(state.arenas[0]?.challengeMet).toBe(true);
  return state;
}

it.each(recordings.filter(route=>route.crew>1))('delivers job $stage from the entrance with $crew connected movers', route => {
  const result = replay(route,false);
  const crew = result.arenas[0];
  expect(crew?.delivered).toBe(crew?.total);
  expect(crew?.medal).toBe('gold');
  expect(crew?.finishTick).toBe(route.ticks);
  expect(route.ticks).toBeLessThanOrEqual(medalTimes(getStage(route.stage),route.crew).gold);
});

it.each(recordings.filter(route => route.crew === 4))('runs the same job $stage for unequal versus teams', route => {
  const result=replay(route,true);
  const [working,other] = result.arenas;
  expect(working?.finishTick).toBe(route.ticks);
  expect(other?.total).toBe(working?.total);
  expect(other?.delivered).toBe(0);
  expect(other?.score).toBe(0);
});
