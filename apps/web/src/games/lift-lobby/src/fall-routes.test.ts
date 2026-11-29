import {it,expect} from 'vitest';
import {createTick} from '@kaki/platform/kit';
import {recordedFrames} from '../../../../../../tools/lift-lobby/replay';
import {advanceLift,initLift} from './rules';
import {FALL_TICKS} from './falls';
import routes from './fall-routes.fixture.json' with {type:'json'};

it.each(routes)('recovers from the job $stage fall and finishes the full solo manifest using controller input',route=>{
  let state=initLift([{id:'p1',seat:1,name:'Mover',colour:'seat-1'}],{stage:route.stage},false,{});
  const interval:number[]=[];
  let falling=false,lowest=0;
  for(const frames of recordedFrames(route)){
    state=advanceLift(state,createTick({frames}));
    const crew=state.arenas[0];
    const subject=route.stage===7 ? crew?.items.find(load=>load.kind==='crate' && load.signature) : crew?.movers[0];
    if(!subject)throw Error('Missing recorded mover or cargo');
    if(Boolean(subject.fall)!==falling){
      falling=Boolean(subject.fall);
      interval.push(state.tick);
    }
    lowest=Math.min(lowest,subject.z??0);
  }
  const start=route.stage===7 ? 2495 : 1219;
  expect(interval).toEqual([start,start+FALL_TICKS]);
  expect(lowest).toBe(route.stage===7 ? -2.8 : -3.4);
  const crew=state.arenas[0];
  expect(crew?.finishTick).toBe(route.ticks);
  expect(crew?.delivered).toBe(route.stage===7 ? 7 : 8);
  expect(crew?.delivered).toBe(crew?.total);
  expect(crew?.medal).toBe('gold');
});
