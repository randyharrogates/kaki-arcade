import {expect,it} from 'vitest';
import {BUTTON,createTick} from '@kaki/platform';
import type {PlayerInfo} from '@kaki/platform';
import {advanceLift,initLift,type LiftState} from './rules';
import {hoistTicks} from './stock-hoist';
import {stockBay,stockFeed} from './stock-hoist-site';

const roster:[PlayerInfo,PlayerInfo]=[{id:'p1',name:'Roaster',colour:'seat-1',seat:1,team:0},{id:'p2',name:'Porter',colour:'seat-2',seat:2,team:0}];
const use=1<<BUTTON.FACE_RIGHT, grip=1<<BUTTON.FACE_BOTTOM;
function step(s:LiftState,player='',pressed=0,x=0,y=0){
  return advanceLift(s,createTick({frames:new Map([[player,{axes:[x,y,0,0],held:0,pressed,released:0,age:0,seq:0}]])}));
}
function floor(s:LiftState){
  const arena=s.arenas[0],worker=arena?.movers[0],crate=arena?.items.find(item=>item.signature);
  if(!arena||!worker||!crate) throw Error('Expected the upper roastery consignment');
  return {arena,worker,crate};
}
it('sends kopi tins across the partition and lowers them to a second mover who grips the same cargo',()=>{
  let s=initLift(roster,{stage:2},false,{});
  const {arena,worker,crate}=floor(s),receiver=arena.movers[1];
  if(!receiver) throw Error('Missing receiver');
  Object.assign(worker,stockFeed,{y:stockFeed.y+1.2});
  Object.assign(receiver,stockBay,{x:stockBay.x+1.05});
  s=step(s,worker.id,use);
  expect(floor(s).arena.stockHoist?.item).toBe(crate.id);
  for(let i=0;i<70;i++) s=step(s);
  expect(floor(s).crate.z).toBeGreaterThan(3.5);
  expect(floor(s).crate.y).toBeGreaterThan(stockFeed.y+2);
  for(let i=0;i<hoistTicks;i++)s=step(s);
  expect(floor(s).crate).toMatchObject(stockBay);
  expect(floor(s).arena.score).toBe(0);
  s=step(s,receiver.id,grip);
  expect(floor(s).arena.movers[1]?.holding).toBe(crate.id);
  s=step(s,receiver.id,0,1,0);
  expect(floor(s).crate.x).toBeGreaterThan(stockBay.x);
});
it('lets a solo mover call from downstairs and waits when the landing is occupied',()=>{
  let s=initLift(roster.slice(0,1),{stage:2},false,{});
  const initial=floor(s);
  Object.assign(initial.worker,stockBay);
  s=step(s,initial.worker.id,use);
  for(let i=0;i<hoistTicks+20;i++)s=step(s);
  const suspended=floor(s);
  expect(suspended.arena.stockHoist?.blocked).toBe(true);
  expect(suspended.crate.z).toBeGreaterThan(1.6);
  const resumed=JSON.parse(JSON.stringify(s)) as LiftState;
  s=step(resumed,initial.worker.id,grip);
  expect(floor(s).worker.holding).toBeNull();
  for(let i=0;i<18;i++)s=step(s,initial.worker.id,0,1);
  for(let i=0;i<hoistTicks;i++)s=step(s);
  expect(floor(s).crate).toMatchObject(stockBay);
  expect(floor(s).arena.stockHoist).toBeUndefined();
});
it('keeps an opposing crew’s hook idle and will not lift stock out of a carrier’s hands',()=>{
  let s=initLift([roster[0],{...roster[1],team:1}],{stage:2},true,{});
  const {worker}=floor(s);
  Object.assign(worker,stockFeed,{y:stockFeed.y+.94});
  s=step(s,worker.id,grip);
  expect(floor(s).worker.holding).toBe(floor(s).crate.id);
  s=step(s,worker.id,use);
  expect(floor(s).arena.stockHoist).toBeUndefined();
  let race=initLift([roster[0],{...roster[1],team:1}],{stage:2},true,{});
  Object.assign(floor(race).worker,stockBay,{x:stockBay.x+1});
  race=step(race,worker.id,use);
  expect(floor(race).arena.stockHoist?.step).toBe(1);
  expect(race.arenas[1]?.stockHoist).toBeUndefined();
});

it('walks from spawn to the downstairs call point, takes the stock and carries it away',()=>{
  let s=initLift(roster.slice(0,1),{stage:2},false,{});
  const moveTo=(x:number,y:number)=>{
    for(let tick=0;tick<240;tick++){
      const p=floor(s).worker,dx=x-p.x,dy=y-p.y,distance=Math.hypot(dx,dy);
      if(distance<.10) return;
      s=step(s,p.id,0,dx/distance,dy/distance);
    }
    throw Error('Receiver did not reach '+String(x)+', '+String(y));
  };
  moveTo(3.9,6.1);
  moveTo(4.42,2.85);
  expect(floor(s).worker.hint).toBe('Use to send stock to the loading bay');
  s=step(s,'p1',use);
  for(let t=0;t<hoistTicks;t++)s=step(s);
  s=step(s,'p1',grip);
  expect(floor(s).worker.holding).toBe(floor(s).crate.id);
  moveTo(6.2,4.4);
  expect(floor(s).crate.x).toBeGreaterThan(stockBay.x+1.5);
});

it('returns a blocked consignment to its original mark when the operator reverses the winch',()=>{
  let s=initLift(roster.slice(0,1),{stage:2},false,{});
  Object.assign(floor(s).worker,stockBay);
  s=step(s,'p1',use);
  for(let t=0;t<hoistTicks;t++)s=step(s);
  expect(floor(s).arena.stockHoist?.blocked).toBe(true);
  s=step(s,'p1',use);
  for(let t=0;t<hoistTicks;t++)s=step(s);
  expect(floor(s).crate).toMatchObject(stockFeed);
  expect(floor(s).arena.stockHoist).toBeUndefined();
});
