import { expect, it } from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import { advanceLift, initLift } from './rules';
import { getStage } from './stages';
import { staircase } from './stairs';
import { floorHeight } from './volume';

it.each([2,6,10])('grounds upstairs cargo and allows a controller to walk job %i up and down the flight', job => {
  const stage = getStage(job), stairs = staircase(stage);
  if (!stairs) throw Error('Missing flight');
  let state = initLift([{id:'p',name:'Porter',seat:1,colour:'seat-1'}],{stage:job},false,{});
  const arena = state.arenas[0], mover = arena?.movers[0];
  if (!arena || !mover) throw Error('Missing mover');
  const upper = arena.items.find(item => item.z === stairs.rise);
  if (!upper) throw Error('The upstairs landing is empty');

  // Approach in the clear lane beside the load, then retrace the same flight.
  const lane = (upper.y < stairs.y ? 1 : -1) * (stairs.width / 2 - .35);
  mover.x = stairs.x;
  mover.y = stairs.y + lane;
  const walk = (dx:number,dy:number) => {
    state = advanceLift(state, createTick({frames:new Map([['p',{seq:0,axes:[dx,dy,0,0],pressed:0,held:0,released:0,age:0}]])}));
    return state.arenas[0]?.movers[0]?.z ?? 0;
  };
  let last = 0;
  const steps = Math.ceil((stairs.run+.5)/.075);
  for (let tick=0;tick<steps;tick++) {
    const z = walk(stairs.dx,stairs.dy);
    expect(z).toBeGreaterThanOrEqual(last);
    expect(z-last).toBeLessThan(.16);
    last=z;
  }
  expect(last).toBe(stairs.rise);
  for (let tick=0;tick<steps;tick++) {
    const z = walk(-stairs.dx,-stairs.dy);
    expect(z).toBeLessThanOrEqual(last);
    last=z;
  }
  expect(last).toBe(0);
});

it('holds a dropped parcel on the landing, blocks the high edge and supports a carried descent', () => {
  const stage=getStage(2), stairs=staircase(stage);
  if (!stairs) throw Error('Missing flight');
  let state=initLift([{id:'p',name:'Porter',seat:1,colour:'seat-1'}],{stage:2},false,{});
  const arena=state.arenas[0], mover=arena?.movers[0], crate=arena?.items.find(item=>item.z===stairs.rise);
  if (!arena || !mover || !crate) throw Error('Missing upstairs parcel');
  const tick=(x:number,y:number,grip=false)=>{
    state=advanceLift(state,createTick({frames:new Map([['p',{seq:0,axes:[x,y,0,0],pressed:grip ? 1<<BUTTON.FACE_BOTTOM : 0,held:0,released:0,age:0}]])}));
    const next=state.arenas[0],load=next?.items[crate.id],worker=next?.movers[0];
    if(!load || !worker) throw Error('Lost mover or parcel');
    return {load,worker};
  };
  mover.x=crate.x; mover.y=stairs.y+stairs.width/2+.03;
  tick(0,-1);
  const blocked=tick(0,-1);
  expect(blocked.worker.y).toBe(mover.y);
  expect(blocked.worker.z).toBe(0);
  // Start this independent handle interaction on the upper landing.
  blocked.worker.x=crate.x-.92; blocked.worker.y=crate.y; blocked.worker.z=stairs.rise;
  expect(tick(0,0,true).worker.holding).toBe(crate.id);
  for(let i=0;i<12;i++)tick(0,0);
  tick(0,0,true);
  let placed=tick(0,0);
  for(let i=0;i<10;i++)placed=tick(0,0);
  expect(placed.worker.holding).toBeNull();
  expect(placed.load.z).toBeCloseTo(stairs.rise);
  tick(0,0,true);
  let end=tick(1,0);
  for(let i=0;i<48;i++)end=tick(1,0);
  for(let i=0;i<25;i++)end=tick(0,1);
  for(let i=0;i<48;i++)end=tick(1,0);
  expect(end.worker.holding).toBe(crate.id);
  expect(floorHeight(end.load,stage)).toBe(0);
  expect(end.load.z).toBeCloseTo(.51);
});
