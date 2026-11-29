import { expect, it } from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import { advanceLift, initLift } from './rules';
import { drainControl, equipmentActive, printControl } from './service-equipment';

const worker={id:'p',name:'Porter',seat:1,colour:'seat-1' as const,team:0 as const};
const button=(bit:number)=>createTick({frames:new Map([['p',{seq:0,axes:[0,0,0,0],pressed:1<<bit,held:0,released:0,age:0}]])});

it('dispatches a placed print carton across the doorway when a mover runs the rollers',()=>{
  let state=initLift([worker],{stage:5},false,{});
  const arena=state.arenas[0], mover=arena?.movers[0], parcel=arena?.items.find(item=>item.signature);
  if(!arena || !mover || !parcel)throw Error('Missing print shop');
  // A remote Use cannot turn on equipment.
  state=advanceLift(state,button(BUTTON.FACE_RIGHT));
  expect(state.arenas[0]?.equipmentUntil).toBeUndefined();
  const setup=state.arenas[0], operator=setup?.movers[0], load=setup?.items[parcel.id];
  if(!operator || !load)throw Error('Missing print crew');
  Object.assign(operator,printControl);
  load.x=printControl.x+.15;
  state=advanceLift(state,button(BUTTON.FACE_BOTTOM));
  expect(state.arenas[0]?.movers[0]?.holding).toBe(parcel.id);
  state=advanceLift(state,button(BUTTON.FACE_BOTTOM));
  for(let i=0;i<12;i++)state=advanceLift(state,createTick());
  expect(state.arenas[0]?.items[parcel.id]?.holders).toEqual([]);
  expect(state.arenas[0]?.items[parcel.id]?.x).toBe(load.x);
  state=advanceLift(state,button(BUTTON.FACE_RIGHT));
  for(let i=0;i<90;i++)state=advanceLift(state,createTick());
  const received=state.arenas[0]?.items[parcel.id];
  expect(received?.x).toBeGreaterThan(5);
  expect(received?.x).toBeLessThan(6);
  expect(received?.y).toBeCloseTo(-9.32);
});

it('drains the apron only for the activating crew and reapplies wet braking and the crossing challenge when water returns',()=>{
  const opponent={...worker,id:'b',seat:2,team:1 as const};
  let state=initLift([worker,opponent],{stage:7},true,{});
  for(const side of state.arenas) {
    const mover=side.movers[0], trolley=side.items.find(item=>item.kind==='trolley');
    if(!mover || !trolley)throw Error('Missing depot');
    Object.assign(mover,drainControl);
    Object.assign(trolley,{x:11.2,y:8.5,vx:0,vy:-.05});
  }
  state=advanceLift(state,button(BUTTON.FACE_RIGHT));
  const [dry,wet]=state.arenas;
  if(!dry || !wet || !dry.equipmentUntil)throw Error('Drain failed');
  expect(dry.challengeMet).toBe(true);
  expect(wet.challengeMet).toBe(false);
  expect(wet.equipmentUntil).toBeUndefined();
  expect(dry.items.find(i=>i.kind==='trolley')?.vy).toBeCloseTo(-.05*.85);
  expect(wet.items.find(i=>i.kind==='trolley')?.vy).toBeCloseTo(-.05*.985);
  const expiry=dry.equipmentUntil;
  while(state.tick<expiry)state=advanceLift(state,createTick());
  expect(equipmentActive(dry,state.tick)).toBe(false);
  expect(state.arenas[0]?.challengeMet).toBe(false);
  expect(state.arenas[0]?.movers[0]?.hint).toContain('drain the wet apron');
});
