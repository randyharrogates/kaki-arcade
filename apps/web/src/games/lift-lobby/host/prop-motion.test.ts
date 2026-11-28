import {expect,it} from 'vitest';
import {getStage} from '../src/stages';
import {initLift} from '../src/rules';
import {signal} from '../src/feedback';
import {cargoResponse,makePropMotion,truckFinish,wheelTravel} from './prop-motion';
import type {Queue} from './gpu';
import type {Arena,Kind} from '../src/types';

function floor(stage:number) {
  const crew=Array.from({length:8},(_,n)=>({id:'p'+String(n),seat:n+1,name:'Mover',team:0 as const,colour:'seat-1'}));
  const arena=initLift(crew,{stage},false,null).arenas[0];
  if(!arena) throw Error('Missing test arena');
  return arena;
}
function load(a:Arena,kind:Kind) {
  const found=a.items.find(i=>i.kind===kind);
  if(!found)throw Error('Fixture missing '+kind);
  return found;
}
it('compresses contents on the contact tick sequence with vertical impact strength',()=>{
  const a=floor(1),item=load(a,'box');
  signal(a,5,'land',item,'p0',item.id);
  const gentle=cargoResponse(a,item,8,false);
  signal(a,10,'land',item,null,item.id,0,undefined,0,.25);
  expect(cargoResponse(a,item,13,false)).toBeGreaterThan(gentle*3);
  expect(cargoResponse(a,item,38,false)).toBe(0);
  expect(cargoResponse(a,item,13,true)).toBe(0);
  expect(cargoResponse(a,load(a,'sofa'),13,false)).toBe(0);
});
it('turns the caster toward travel, coasts after release, skids on wet ground and freezes in the air',()=>{
  const item=load(floor(5),'chair');item.angle=0;
  const start=wheelTravel(undefined,item,1,false,false,true);item.y+=.16;
  const dry=wheelTravel(start,item,2,false,false,true),wet=wheelTravel(start,item,2,true,false,true);
  expect(dry.heading).toBeGreaterThan(wet.heading);
  expect(dry.spin).toBeGreaterThan(wet.spin);
  expect(wheelTravel(wet,item,3,false,false,true).spin).toBe(wet.spin);
  item.y+=.16;item.holders=[];
  expect(wheelTravel(wet,item,4,false,false,true).heading).toBeGreaterThan(wet.heading);
  expect(wheelTravel(wet,item,4,false,false,false).spin).toBe(wet.spin);
  expect(wheelTravel(wet,{...item,x:item.x+4},4,false,false,true).spin).toBe(0);
});
it('closes the hinged gate only for the clearing crew and settles a heavy delivery before the final pose',()=>{
  const a=floor(8),b=floor(8),sofa=load(a,'sofa');
  a.finishTick=90;signal(a,90,'delivery',sofa,null,sofa.id);
  expect(truckFinish(a,94,false).dip).toBeLessThan(-.06);
  expect(truckFinish(a,94,false).closed).toBe(0);
  expect(truckFinish(a,109,false).closed).toBeGreaterThan(.35);
  expect(truckFinish(a,122,false)).toEqual({dip:0,closed:1});
  expect(truckFinish(a,90,true)).toEqual({dip:0,closed:1});
  expect(truckFinish(b,122,false)).toEqual({dip:0,closed:0});
  const q:Queue=new Map();makePropMotion(getStage(8)).fixtures(q,a,122,false);
  const m=q.get('stage-8-tailgate')?.data,truck=getStage(8).truck;
  if(!m) throw Error('Missing articulated gate');
  const y=truck.y+truck.h,z=.16;
  expect((m[5]??NaN)*y+(m[9]??NaN)*z+(m[13]??NaN)).toBeCloseTo(y);
  expect((m[6]??NaN)*y+(m[10]??NaN)*z+(m[14]??NaN)).toBeCloseTo(z);
});
it('lights the destination sill in either service direction and keeps a blocked transfer local',()=>{
  const stage=getStage(3),a=floor(3);
  if(!stage.lift)throw Error('Missing service lift');
  const {exit:pad,entry:far}=stage.lift;
  signal(a,10,'blocked',{x:pad.x+1,y:pad.y+1},'p0',null,0,{x:far.x+1,y:far.y+1});
  const q:Queue=new Map();makePropMotion(stage).fixtures(q,a,15,true);
  const batch=q.get('round');
  if(!batch)throw Error('Missing light marks');
  const warningXs=Array.from({length:batch.count},(_,i)=>i*20).filter(i=>batch.data[i+16]===Math.fround(.93)).map(i=>batch.data[i+12]);
  expect(warningXs).toHaveLength(2);
  expect(warningXs[0]).toBeCloseTo(far.x+far.w/2);
});
it('removes the lorry opening marker at the end of the opening manifest cue',()=>{
  const a=floor(1),props=makePropMotion(getStage(1));
  const q:Queue=new Map(),settled:Queue=new Map();
  a.delivered=1;
  props.fixtures(q,a,119,false);props.fixtures(settled,a,120,false);
  expect(q.get('round')?.count).toBe(3);
  expect(settled.has('round')).toBe(false);
});
it('marks an outstanding table on a refused piano grip, then lights both piano ends',()=>{
  const a=floor(6),props=makePropMotion(getStage(6)),piano=load(a,'piano'),table=load(a,'table');
  signal(a,150,'miss',piano,'p0',piano.id);
  const locked:Queue=new Map();props.fixtures(locked,a,152,true);
  expect(locked.get('round')?.count).toBe(3);
  expect(locked.get('round')?.data[12]).toBeCloseTo(table.x);
  for(const item of a.items) if(item.kind==='table') item.delivered=true;
  signal(a,170,'unlock',piano,null,piano.id);
  const free:Queue=new Map();props.fixtures(free,a,174,true);
  expect(free.get('round')?.count).toBe(2);
  expect(free.get('round')?.data[12]).not.toBe(free.get('round')?.data[32]);
});
