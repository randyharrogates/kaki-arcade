import {BUTTON,createTick} from '@kaki/platform/kit';
import {expect,it} from 'vitest';
import {advanceLift,initLift,type LiftState} from './rules';
import {getStage} from './stages';
import {crossingBody,crossingFor,crossingPhase} from './timed-crossings';
import {trafficClock,trafficRoutes} from './traffic';
import {intersects,obstacles} from './volume';

const mover={id:'p',seat:1,name:'Mover',colour:'seat-1'} as const;
function advance(state:LiftState,x=0,y=0,ticks=1,pressed=0) {
  for(let t=0;t<ticks;t++) state=advanceLift(state,createTick({frames:new Map([[mover.id,{
    axes:[x,y,0,0],held:0,pressed:t===0?pressed:0,released:0,seq:0,age:0,
  }]])}));
  return state;
}
function fixture(id:number) {
  const stage=getStage(id),gate=crossingFor(stage);
  const state=initLift([mover],{stage:id},false,{});
  const arena=state.arenas[0],worker=arena?.movers[0],box=arena?.items.find(i=>i.kind==='box');
  if(!gate||!worker||!box) throw Error('Missing crossing fixture');
  return {state,stage,gate,arena,worker,box};
}
function carried(state:LiftState) {
  const item=state.arenas[0]?.items.find(i=>i.kind==='box');
  if(item?.holders[0]!==mover.id) throw Error('Carton lost its grip');
  return item;
}

it.each([1,9])('stops the closing gate before contact with carried cargo and resumes after the load clears on job %i',id=>{
  const {state,stage,gate,worker,box}=fixture(id);
  const index=trafficRoutes(stage).length;
  state.tick=Math.ceil(gate.period*.7);
  // A wide, held carton straddles the threshold as the opening begins to close.
  Object.assign(box,{x:gate.x,y:gate.y,z:.51,holders:[mover.id]});
  Object.assign(worker,{x:gate.x-.73,y:gate.y,holding:box.id});
  let next=advance(state,0,0,gate.period);
  const arena=next.arenas[0];
  if(!arena) throw Error('Missing crew');
  const stalled=trafficClock(arena,index,next.tick);
  expect(arena.traffic?.[index]?.stoppedAt).toBeDefined();
  expect(intersects(crossingBody(gate,stalled),carried(next))).toBe(false);
  next=advance(next,id===1?1:0,id===9?1:0,14);
  const clear=next.arenas[0];
  if(!clear) throw Error('Missing crew');
  expect(trafficClock(clear,index,next.tick)).toBeGreaterThan(stalled);
});

it('carries a carton through the retracted laundry grille by the cabinet',()=>{
  const {state,gate,worker,box}=fixture(1);
  state.tick=Math.round(gate.period*.30);
  Object.assign(box,{x:9.35,y:gate.y});Object.assign(worker,{x:8.61,y:gate.y});
  const held=advance(state,0,0,1,1<<BUTTON.FACE_BOTTOM);
  expect(carried(held).id).toBe(box.id);
  const past=advance(held,1,0,36);
  expect(carried(past).x).toBeGreaterThan(11.45);
  expect(past.arenas[0]?.movers[0]?.x).toBeGreaterThan(10.85);
});

it('turns around the tray bench, follows the terrace shelf and carries the carton under the rolling hatch',()=>{
  const {state,gate,worker,box}=fixture(9);
  state.tick=Math.round(gate.period*.22);
  Object.assign(box,{x:16.4,y:-4.60});Object.assign(worker,{x:15.66,y:-4.60});
  let next=advance(state,0,0,1,1<<BUTTON.FACE_BOTTOM);
  next=advance(next,0,1,24);
  expect(carried(next).y).toBeLessThan(-3.35);
  next=advance(next,-1,0,16);
  next=advance(next,0,1,46);
  expect(carried(next).y).toBeGreaterThan(-.8);
  next=advance(next,1,0,42);
  expect(carried(next).x).toBeGreaterThan(18);
  next=advance(next,0,1,28);
  expect(carried(next).y).toBeGreaterThan(.9);
});

it.each([1,9])('gives three distinct countdown steps while the shortcut is still fully open on job %i',id=>{
  const {gate}=fixture(id);
  const counts=[.45,.55,.64].map(phase=>crossingPhase(gate,Math.round(phase*gate.period)));
  expect(counts.map(phase=>phase.lamps)).toEqual([3,2,1]);
  expect(counts.every(phase=>phase.open===1)).toBe(true);
});

it.each([1,9])('keeps the visible overhead track solid above an open passage on job %i',id=>{
  const {stage,gate}=fixture(id);
  const open=crossingBody(gate,gate.period*.50);
  const person={x:gate.x,y:gate.y,w:.54,h:.54,z:0,height:1.66,angle:0};
  const overhead={...person,z:id===1?1.71:2.47,height:.09};
  expect(intersects(person,open)).toBe(false);
  expect(obstacles(stage).some(w=>intersects(person,w))).toBe(false);
  expect(obstacles(stage).some(w=>intersects(overhead,w))).toBe(true);
});
