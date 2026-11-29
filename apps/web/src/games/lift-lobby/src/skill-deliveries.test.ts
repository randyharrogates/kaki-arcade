import {it,expect} from 'vitest';
import {BUTTON,createTick} from '@kaki/platform/kit';
import {advanceLift,initLift} from './rules';
import {getStage} from './stages';
import {floorHeight} from './volume';
const mover={id:'p',seat:1,name:'Mover',colour:'seat-1' as const};
it.each([1,4])('throws a real load for the optional delivery stamp on job %i',stage=>{
  let state=initLift([mover],{stage},false,{});
  const arena=state.arenas[0],cargo=arena?.items[0],carrier=arena?.movers[0];
  if(!cargo || !carrier)throw Error('Missing throw setup');
  Object.assign(cargo,{x:stage===1?14.4:8.3,y:stage===1?8:7.4,z:.51,holders:['p']});
  Object.assign(carrier,{x:cargo.x-.6,y:cargo.y,holding:cargo.id,angle:0});
  state=advanceLift(state,createTick({frames:new Map([['p',{axes:[0,0,0,0],pressed:1<<BUTTON.FACE_TOP,held:0,released:0,seq:0,age:0}]])}));
  for(let i=0;i<100;i++)state=advanceLift(state,createTick());
  if(stage===4) {
    const passed=state.arenas[0]?.items[0];
    if(!passed)throw Error('Missing market crate');
    expect(passed.clearedStall).toBe(true);
    Object.assign(passed,{x:18,y:7,z:floorHeight({x:18,y:7},getStage(stage)),vx:0,vy:0,vz:0});
    state=advanceLift(state,createTick({frames:new Map([['p',{axes:[0,1,0,0],pressed:0,held:0,released:0,seq:0,age:0}]])}));
  }
  expect(state.arenas[0]?.skillStamp).toBe(stage===1?'Air delivery':'Market relay');
});
it.each([[17.43,false],[18.55,true]] as const)('stamps a parked mall chiller only past the marked line at %f',(x,earned)=>{
  let state=initLift([mover],{stage:9},false,{});
  const load=state.arenas[0]?.items.find(item=>item.kind==='chiller');
  if(!load)throw Error('Missing mall chiller');
  Object.assign(load,{x,y:7,angle:0,z:floorHeight({x,y:7},getStage(9))});
  state=advanceLift(state,createTick());
  expect(state.arenas[0]?.items[load.id]?.delivered).toBe(true);
  expect(state.arenas[0]?.skillStamp).toBe(earned?'Cold bay parking':undefined);
});
