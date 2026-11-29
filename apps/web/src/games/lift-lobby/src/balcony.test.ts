import {expect,it} from 'vitest';
import {BUTTON,createTick} from '@kaki/platform/kit';
import {recordedFrames} from '../../../../../../tools/lift-lobby/replay';
import recordings from './crew-routes.fixture.json' with {type:'json'};
import {advanceLift,initLift,type LiftState} from './rules';
import {balconyMouth,receivingMat} from './balcony';

const porter={id:'p1',seat:1,name:'Pack',colour:'seat-1'} as const;
const receiver={id:'p2',seat:2,name:'Receive',colour:'seat-2'} as const;
const grip=1<<BUTTON.FACE_BOTTOM, toss=1<<BUTTON.FACE_TOP;
function tick(state:LiftState,id:string,x=0,y=0,pressed=0,held=0) {
  return advanceLift(state,createTick({frames:new Map([[id,{axes:[x,y,0,0],pressed,held,released:0,seq:0,age:0}]])}));
}
function walk(state:LiftState,id:string,path:number[][]) {
  for(const [x,y] of path) {
    if(x===undefined || y===undefined) throw Error('Missing waypoint');
    let arrived=false;
    for(let i=0;i<600;i++) {
      const mover=state.arenas[0]?.movers.find(p=>p.id===id);
      if(!mover) throw Error('Missing mover');
      const dx=x-mover.x,dy=y-mover.y,d=Math.hypot(dx,dy);
      if(d<.065) {arrived=true;break;}
      state=tick(state,id,dx/d,dy/d);
    }
    if(!arrived) throw Error('Cannot reach '+String(x)+', '+String(y));
  }
  return state;
}
const hall=[[1.15,6.15],[.55,6.15],[.55,8.85],[-3.65,8.85],[-3.65,9.75],[-6.35,9.75],[-6.35,11.85]];
const toMat=[[-16.65,11.85],[-16.65,8.75],[-20.48,8.75],[-20.48,8.20],[receivingMat.x,receivingMat.y]];
it.each([false,true])('carries the actual upstairs crockery chest to the balcony for a solo or paired handoff (paired %s)',paired=>{
  let state=initLift(paired?[porter,receiver]:[porter],{stage:10},false,{});
  if(paired) state=walk(state,receiver.id,[...hall,...toMat]);
  state=walk(state,porter.id,[...hall,[-20.45,11.85]]);
  const chest=state.arenas[0]?.items.find(c=>c.signature);
  if(!chest) throw Error('Missing crockery chest');
  expect(chest.z).toBe(2.4);
  state=tick(state,porter.id,0,0,grip);
  expect(state.arenas[0]?.movers[0]?.holding).toBe(chest.id);
  state=walk(state,porter.id,[[balconyMouth.x,balconyMouth.y]]);
  expect(state.arenas[0]?.movers[0]?.hint).toContain('Throw to the receiving mat');
  if(paired) state=tick(state,receiver.id,0,0,grip,grip);
  state=tick(state,porter.id,0,0,toss);
  expect(state.arenas[0]?.items[chest.id]?.vz).toBeGreaterThan(0);
  for(let t=0;t<80;t++) state=tick(state,paired?receiver.id:porter.id,0,0,0,paired?grip:0);
  if(paired) {
    expect(state.arenas[0]?.items[chest.id]).toMatchObject({holders:[receiver.id],relayCaught:true});
  } else {
    const landed=state.arenas[0]?.items[chest.id];
    expect(landed).toMatchObject({z:0,holders:[]});
    state=walk(state,porter.id,[[-20.8,11.85],[-16.65,11.85],[-16.65,8.75],[-20.48,8.75],[-20.48,8.20]]);
    state=tick(state,porter.id,0,0,grip);
    expect(state.arenas[0]?.movers[0]?.holding).toBe(chest.id);
  }
});
it('has two movers grip the washer upstairs, carry it down the steps and complete the existing gold job',()=>{
  const route=recordings.find(r=>r.stage===10 && r.crew===2);
  if(!route) throw Error('Missing maisonette replay');
  let state=initLift([porter,receiver],{stage:10},false,{});
  const id=state.arenas[0]?.items.find(i=>i.kind==='washer')?.id;
  if(id===undefined) throw Error('Missing washer');
  expect(state.arenas[0]?.items[id]?.z).toBe(2.4);
  let lifted=false,descending=false,down=false;
  for(const frames of recordedFrames(route)) {
    state=advanceLift(state,createTick({frames}));
    const item=state.arenas[0]?.items[id];
    if(item?.holders.length!==2) continue;
    if(item.z>=2.4) lifted=true;
    if(lifted && item.z<2.2 && item.z>.65) descending=true;
    if(descending && item.z<.35) down=true;
  }
  expect([lifted,descending,down]).toEqual([true,true,true]);
  expect(state.arenas[0]).toMatchObject({medal:'gold',finishTick:route.ticks});
});
