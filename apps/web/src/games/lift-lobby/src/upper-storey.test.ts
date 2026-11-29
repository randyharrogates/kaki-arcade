import {expect,it} from 'vitest';
import {BUTTON,createTick} from '@kaki/platform/kit';
import {recordedFrames} from '../../../../../../tools/lift-lobby/replay';
import recordings from './crew-routes.fixture.json' with {type:'json'};
import {advanceLift,initLift} from './rules';
import {getStage} from './stages';
import {upperStorey} from './upper-storey';
import {floorHeight,galleryCeiling,verticalSpan} from './volume';

const porter={id:'p1',seat:1,name:'Porter',colour:'seat-1'} as const;
const grip=1<<BUTTON.FACE_BOTTOM;
function input(dx=0,dy=0,pressed=0) {
  return createTick({frames:new Map([['p1',{axes:[dx,dy,0,0],held:0,pressed,released:0,age:0,seq:0}]])});
}

it.each([3,8])('climbs from the entrance, picks up the gallery manifest load upstairs and carries it back downstairs on job %i',id=>{
  const stage=getStage(id),floor=upperStorey(stage);
  const route=recordings.find(r=>r.stage===id && r.crew===1);
  if(!floor || !route) throw Error('Missing gallery route');
  let state=initLift([porter],{stage:id},false,{});
  const original=state.arenas[0]?.items.find(i=>i.signature);
  if(!original) throw Error('Missing upstairs consignment');
  expect(original.z).toBe(floor.rise);
  let gotUpstairs=false,climbed=false,descended=false,carriedDown=false;
  for(const frames of recordedFrames(route)) {
    state=advanceLift(state,createTick({frames}));
    const arena=state.arenas[0],mover=arena?.movers[0],item=arena?.items[original.id];
    if(!mover || !item) throw Error('Lost mover or consignment');
    const height=mover.z??0;
    if(!gotUpstairs && height>.7 && height<floor.rise-.7) climbed=true;
    if(mover.holding!==item.id) continue;
    if(height===floor.rise && item.z>=floor.rise) gotUpstairs=true;
    if(gotUpstairs && height>.7 && height<floor.rise-.7) descended=true;
    if(descended && height===0 && item.z<1){carriedDown=true;break;}
  }
  expect([climbed,gotUpstairs,descended,carriedDown]).toEqual([true,true,true,true]);
});

it.each([3,8])('can walk underneath the manifest cargo without gripping it from the lower storey on job %i',id=>{
  let state=initLift([porter],{stage:id},false,{});
  const arena=state.arenas[0],cargo=arena?.items.find(i=>i.signature),mover=arena?.movers[0];
  if(!cargo || !mover) throw Error('Missing upstairs cargo');
  Object.assign(mover,{x:cargo.x-.65,y:cargo.y,z:0});
  const initial=mover.x;
  for(let i=0;i<6;i++) state=advanceLift(state,input(1,0,i===0?grip:0));
  expect(state.arenas[0]?.movers[0]).toMatchObject({z:0,holding:null});
  expect(state.arenas[0]?.movers[0]?.x).toBeGreaterThan(initial+.3);
  expect(state.arenas[0]?.items[cargo.id]?.z).toBe(cargo.z);
});

it('supports an overhanging carton and blocks its underside approach while the centre is clear of the deck',()=>{
  const job=getStage(3),floor=upperStorey(job);
  if(!floor) throw Error('Missing slab');
  const edge={x:floor.room.x+floor.room.w+.12,y:floor.room.y+1.5};
  let state=initLift([porter],{stage:3},false,{});
  const box=state.arenas[0]?.items.find(i=>i.kind==='box');
  if(!box) throw Error('Missing carton');
  // The carton overlaps the deck at its side, outside the stair opening.
  Object.assign(box,edge,{z:floor.rise+.12,vz:-.15});
  expect(floorHeight(box,job)).toBe(0);
  const falling=advanceLift(state,createTick()).arenas[0]?.items[box.id];
  expect(falling && verticalSpan(falling).lo).toBeCloseTo(floor.rise);
  Object.assign(box,edge,{z:floor.rise-.18-.85-.02,vz:.12});
  expect(galleryCeiling({...box,z:box.z+.12},job)).toBeDefined();
  state=advanceLift(state,createTick());
  expect(state.arenas[0]?.items[box.id]?.z).toBeLessThanOrEqual(box.z+.001);
});

it('cannot use the ground-floor secret door from the gallery above its approach',()=>{
  let state=initLift([porter],{stage:3},false,{});
  const mover=state.arenas[0]?.movers[0];
  if(!mover) throw Error('Missing porter');
  Object.assign(mover,{x:-21.85,y:3.15,z:3});
  state=advanceLift(state,input(0,0,1<<BUTTON.FACE_RIGHT));
  expect(state.arenas[0]?.secretOpenedAt).toBeUndefined();
  expect(state.arenas[0]?.movers[0]?.z).toBe(3);
});

it('throws the postal tote over the gallery loading lip onto the lower sorting floor',()=>{
  const route=recordings.find(r=>r.stage===3 && r.crew===1);
  if(!route) throw Error('Missing postal route');
  let state=initLift([porter],{stage:3},false,{});
  const tote=state.arenas[0]?.items.find(item=>item.signature);
  if(!tote) throw Error('Missing tote');
  for(const frames of recordedFrames(route)) {
    state=advanceLift(state,createTick({frames}));
    const a=state.arenas[0];
    if(a?.movers[0]?.holding===tote.id && (a.items[tote.id]?.z??0)>3.28) break;
  }
  expect(state.arenas[0]?.movers[0]?.hint).toContain('arrowed edge');
  for(let i=0;i<72;i++) state=advanceLift(state,input(-1,0));
  for(let i=0;i<23;i++) state=advanceLift(state,input(0,1));
  state=advanceLift(state,input(0,0,1<<BUTTON.FACE_TOP));
  expect(state.arenas[0]?.items[tote.id]?.vz).toBeGreaterThan(0);
  for(let i=0;i<70;i++) state=advanceLift(state,createTick());
  const landed=state.arenas[0]?.items[tote.id];
  if(!landed) throw Error('Missing dropped load');
  expect(landed.y).toBeGreaterThan(10);
  expect(verticalSpan(landed).lo).toBeCloseTo(0);
  expect(state.arenas[0]?.movers[0]?.z).toBe(3);
});
