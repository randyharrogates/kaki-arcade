import {createTick} from '@kaki/platform/kit';
import {expect,it} from 'vitest';
import {advanceLift,initLift} from './rules';
import {getStage,STAGES} from './stages';
import {trafficBody,trafficClock,trafficRoutes} from './traffic';
import {insideStage,intersects,obstacles} from './volume';

function first<T>(list:readonly T[]):T {
  const value=list[0];
  if(value===undefined) throw Error('Expected a test fixture');
  return value;
}

const player={id:'mover',seat:1,name:'Mover',colour:'seat-1'} as const;
it.each(STAGES)('keeps every point in the $name traffic lane inside the job and away from fixtures',stage=>{
  const tracks=trafficRoutes(stage);
  expect(tracks.length).toBeGreaterThanOrEqual(1);
  const state=initLift([player],{stage:stage.id},false,{});
  const arena=first(state.arenas);
  for(const track of tracks){
    const start=trafficBody(track,0);
    expect(arena.items.some(item=>intersects(start,item))).toBe(false);
    expect(stage.spawns.some(p=>intersects(start,{...p,w:.54,h:.54,angle:0}))).toBe(false);
    for(let t=0;t<=track.period;t+=3){
      const cart=trafficBody(track,t);
      expect(insideStage(cart,stage)).toBe(true);
      expect(obstacles(stage).some(solid=>intersects(solid,cart))).toBe(false);
    }
  }
});

it('blocks the crossing while the cart occupies it, and opens it at the other end',()=>{
  const stage=getStage(1),track=first(trafficRoutes(stage));
  const run=(tick:number)=>{
    let state=initLift([player],{stage:stage.id},false,{});
    const arena=first(state.arenas),cart=trafficBody(track,0);
    const mover=first(arena.movers);
    mover.x=cart.x-cart.h/2-.28;mover.y=cart.y;state.tick=tick;
    const initial=mover.x;
    for(let i=0;i<8;i++)state=advanceLift(state,createTick({frames:new Map([[player.id,{axes:[1,0,0,0] as [number,number,number,number],held:0,pressed:0,released:0,seq:0,age:0}]])}));
    return first(first(state.arenas).movers).x-initial;
  };
  expect(run(0)).toBe(0);
  expect(run(track.period/2)).toBeGreaterThan(.5);
});

it('waits short of stationary cargo and resumes from its stopped pose once the lane clears',()=>{
  const stage=getStage(2),track=first(trafficRoutes(stage));
  let state=initLift([player],{stage:stage.id},false,{});
  const item=first(first(state.arenas).items);
  item.x=track.start.x;item.y=(track.start.y+track.end.y)/2;
  const idle=createTick({});
  for(let i=0;i<track.period;i++)state=advanceLift(state,idle);
  const arena=first(state.arenas),clock=trafficClock(arena,0,state.tick);
  expect(clock).toBeLessThan(track.period/2);
  expect(intersects(trafficBody(track,clock),first(arena.items))).toBe(false);
  const away={...first(arena.items),x:stage.truck.x+1};
  state={...state,arenas:[{...arena,items:[away,...arena.items.slice(1)]}]};
  state=advanceLift(state,idle);
  expect(trafficClock(first(state.arenas),0,state.tick)).toBe(clock+1);
});
