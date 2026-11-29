import {expect,it} from 'vitest';
import {BUTTON,createTick} from '@kaki/platform/kit';
import {cargoState} from '../host/manifest';
import {advanceLift,initLift} from './rules';

const players = [
  {id:'a',seat:1,name:'A',team:0 as const,colour:'seat-1' as const},
  {id:'b',seat:2,name:'B',team:0 as const,colour:'seat-2' as const},
  {id:'c',seat:3,name:'C',team:1 as const,colour:'seat-3' as const},
  {id:'d',seat:4,name:'D',team:1 as const,colour:'seat-4' as const},
];
function press(id:string,button:number) {
  return createTick({frames:new Map([[id,{axes:[0,0,0,0],pressed:1<<button,held:0,released:0,seq:0,age:0}]])});
}
function atTruck() {
  const state=initLift(players,{stage:1},true,{});
  const arena=state.arenas[0],box=arena?.items[0];
  const passer=arena?.movers[0],receiver=arena?.movers[1];
  if(!arena||!box||!passer||!receiver) throw Error('Missing pair or carton');
  Object.assign(box,{x:17.7,y:7.0,z:.51,holders:[passer.id]});
  Object.assign(passer,{x:17.0,y:7,angle:0,holding:box.id});
  Object.assign(receiver,{x:18.4,y:7,angle:Math.PI});
  return state;
}
it.each(['a','b'])('awards a receipt stamp only when another mover catches and delivers the thrown carton (%s)',catcher=>{
  let state=atTruck();
  state=advanceLift(state,press('a',BUTTON.FACE_TOP));
  state=advanceLift(state,press(catcher,BUTTON.FACE_BOTTOM));
  const qualified=catcher==='b';
  expect(state.arenas[0]?.items[0]?.holders).toEqual([catcher]);
  expect(Boolean(state.arenas[0]?.items[0]?.relayCaught)).toBe(qualified);
  expect(state.arenas[0]?.relayStampTick).toBeUndefined();
  state=advanceLift(state,press(catcher,BUTTON.FACE_BOTTOM));
  for(let i=0;i<20;i++)state=advanceLift(state,createTick());
  const arena=state.arenas[0];
  if(!arena)throw Error('Missing red crew');
  expect(arena.score).toBe(100);
  expect(arena.items[0]?.delivered).toBe(true);
  expect(Boolean(arena.relayStampTick)).toBe(qualified);
  expect(cargoState(arena,state.tick).relayStamped).toBe(qualified);
  expect(cargoState(arena,state.tick+48).relayStamped).toBe(false);
  expect(state.arenas[1]?.relayStampTick).toBeUndefined();
});
it('a grounded throw expires before another mover can pick it up',()=>{
  let state=atTruck();
  const box=state.arenas[0]?.items[0],passer=state.arenas[0]?.movers[0];
  if(!box||!passer)throw Error('Missing carton');
  Object.assign(passer,{x:5,y:3,angle:0});
  Object.assign(box,{x:5.6,y:3});
  state=advanceLift(state,press('a',BUTTON.FACE_TOP));
  expect(state.arenas[0]?.items[0]?.pass?.from).toBe('a');
  for(let i=0;i<100;i++)state=advanceLift(state,createTick());
  expect(state.arenas[0]?.items[0]?.pass).toBeUndefined();
  expect(state.arenas[0]?.relayStampTick).toBeUndefined();
});

it('later deliveries retain the original relay tick and stage stamp',()=>{
  let state=atTruck();
  const arena=state.arenas[0];
  if(!arena)throw Error('Missing red crew');
  arena.relayStampTick=0;
  arena.skillStamp='Market relay';
  state=advanceLift(state,press('a',BUTTON.FACE_TOP));
  state=advanceLift(state,press('b',BUTTON.FACE_BOTTOM));
  state=advanceLift(state,press('b',BUTTON.FACE_BOTTOM));
  for(let i=0;i<20;i++)state=advanceLift(state,createTick());
  expect(state.arenas[0]).toMatchObject({score:100,delivered:1,relayStampTick:0,skillStamp:'Market relay'});
});
