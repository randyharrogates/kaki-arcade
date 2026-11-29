import { BUTTON, createTick } from '@kaki/platform/kit';
import { expect, it } from 'vitest';
import { FALL_TICKS, fallHazard } from './falls';
import { advanceLift, initLift } from './rules';
import { getStage } from './stages';
import { bodyOf, overlaps, pointInside } from './geometry';
import { obstacles, offPlanContact, verticalSpan } from './volume';

const p={id:'p',name:'First',colour:'seat-1',seat:1,team:0} as const;
const q={id:'q',name:'Second',colour:'seat-2',seat:2,team:1} as const;
function step(ids:string[],x=0,y=0,button?:number) {
  return createTick({frames:new Map(ids.map(id=>[id,{seq:0,pressed:button===undefined ? 0 : 1<<button,held:0,released:0,age:0,axes:[x,y,0,0]}]))});
}
it.each([7,8])('drops a moving controller below floor level, ignores input during rescue and keeps the opposing crew independent in job %i', id=>{
  let state=initLift([p,q],{stage:id},true,null);
  const hazard=fallHazard(getStage(id)),a=state.arenas[0],m=a?.movers[0],b=state.arenas[1]?.movers[0];
  if(!hazard||!a||!m||!b)throw Error('Missing hazard or crew');
  const sign=id===7 ? 1 : -1;
  const edge=sign===1?hazard.rect.x:hazard.rect.x+hazard.rect.w;
  m.x=edge-sign*.04;m.y=hazard.rect.y+1.25;
  const other={x:b.x,y:b.y};
  state=advanceLift(state,step(['p'],sign));
  expect(state.arenas[0]?.movers[0]?.fall?.since).toBe(1);
  for(let i=0;i<FALL_TICKS-1;i++)state=advanceLift(state,step(['p'],sign,0,BUTTON.FACE_BOTTOM));
  const down=state.arenas[0]?.movers[0];
  expect(down?.holding).toBeNull();
  expect(down?.z).toBeCloseTo(-hazard.depth);
  expect(down?.hint).toBe('Returning to the safe edge');
  state=advanceLift(state,createTick());
  const back=state.arenas[0]?.movers[0];
  if(!back)throw Error('Lost porter');
  expect(back.fall).toBeUndefined();
  expect(back.z).toBe(0);
  expect((edge-back.x)*sign).toBeGreaterThan(.27);
  expect(state.arenas[1]?.movers[0]).toMatchObject(other);
});

it('releases a two-person carry on the depot pit, gives all three bodies separate safe ground, then lets the parcel be gripped again',()=>{
  let state=initLift([p,{...q,team:0}],{stage:7},false,null);
  const a=state.arenas[0],washer=a?.items.find(i=>i.kind==='washer'),left=a?.movers[0],right=a?.movers[1];
  const hazard=fallHazard(getStage(7));
  if(!a||!washer||!left||!right||!hazard)throw Error('Missing movers');
  washer.x=hazard.rect.x-.05;washer.y=17.4;washer.angle=Math.PI/2;
  Object.assign(left,{x:washer.x,y:washer.y-washer.w/2-.28});
  Object.assign(right,{x:washer.x,y:washer.y+washer.w/2+.28});
  state=advanceLift(state,step(['p','q'],0,0,BUTTON.FACE_BOTTOM));
  expect(state.arenas[0]?.items[washer.id]?.holders).toEqual(['p','q']);
  for(let i=0;i<4;i++)state=advanceLift(state,step(['p','q'],1));
  expect(state.arenas[0]?.movers.every(m=>m.holding===null && m.fall)).toBe(true);
  for(let i=0;i<36;i++)state=advanceLift(state,createTick());
  expect(state.arenas[0]?.items[washer.id]?.fall).toBeDefined();
  expect(state.arenas[0]?.items[washer.id]?.z).toBeCloseTo(-hazard.depth);
  for(let i=0;i<FALL_TICKS;i++)state=advanceLift(state,createTick());
  const live=state.arenas[0],restored=live?.items[washer.id];
  if(!live||!restored)throw Error('Missing load');
  expect(restored.fall).toBeUndefined();
  expect(restored.holders).toEqual([]);
  expect(overlaps(restored,bodyOf(hazard.rect))).toBe(false);
  expect(live.delivered).toBe(0);
  expect(live.score).toBe(0);
  for(const m of live.movers) {
    expect(m.fall).toBeUndefined();
    expect(overlaps(restored,{...m,w:.54,h:.54,angle:0})).toBe(false);
  }
  const rescuer=live.movers[0];
  if(!rescuer)throw Error('No rescuer');
  Object.assign(rescuer,{x:restored.x,y:restored.y-restored.w/2-.22});
  state=advanceLift(state,step(['p'],0,0,BUTTON.FACE_BOTTOM));
  expect(state.arenas[0]?.items[washer.id]?.holders).toContain('p');
});

it.each([{start:7.1,falls:true},{start:10.1,falls:false}])('lets airborne parcels fly over the aperture and drops only a parcel that descends into it from $start',({start,falls})=>{
  const hazard=fallHazard(getStage(7));
  let state=initLift([p],{stage:7},false,null);
  const a=state.arenas[0], m=a?.movers[0], parcel=a?.items.find(i=>i.kind==='crate');
  if(!a||!m||!parcel||!hazard)throw Error('Missing setup');
  Object.assign(m,{x:start,y:17.4,angle:0,holding:parcel.id});
  Object.assign(parcel,{x:start,y:17.4,z:.51,holders:['p']});
  state=advanceLift(state,step(['p'],0,0,BUTTON.FACE_TOP));
  let flew=false,dropped=false;
  for(let i=0;i<75;i++) {
    const flight=state.arenas[0]?.items[parcel.id];
    if(!flight)throw Error('Lost parcel');
    if(pointInside(flight,hazard.rect) && verticalSpan(flight).lo>.2) flew=true;
    dropped ||= Boolean(flight.fall);
    state=advanceLift(state,createTick());
  }
  expect(flew).toBe(true);
  expect(dropped).toBe(falls);
});

it('opens the backstage deck to the exterior and rescues a mover on their approach side from the promenade',()=>{
  const stage=getStage(8),cliff=fallHazard(stage);
  if(!cliff?.openCorner)throw Error('Missing open cliff edge');
  const {x,y}=cliff.openCorner,opened={x:x-.8,y:y+1,w:.5,h:.5,angle:0};
  expect(stage.rooms.some(room=>pointInside(opened,room))).toBe(false);
  expect(pointInside(opened,cliff.rect)).toBe(true);
  expect(offPlanContact(opened,stage)).toBeUndefined();
  expect(obstacles(stage).some(wall=>overlaps(wall,{...opened,x}))).toBe(false);
  expect(offPlanContact({...opened,y:cliff.rect.y+cliff.rect.h+1},stage)).toBeDefined();

  let state=initLift([p],{stage:8},false,null);
  const mover=state.arenas[0]?.movers[0];
  if(!mover)throw Error('Missing mover');
  const south=cliff.rect.y+cliff.rect.h;
  Object.assign(mover,{x:x+.8,y:south+.04});
  state=advanceLift(state,step(['p'],0,-1));
  expect(state.arenas[0]?.movers[0]?.fall?.since).toBe(1);
  for(let i=0;i<FALL_TICKS;i++)state=advanceLift(state,createTick());
  const rescued=state.arenas[0]?.movers[0];
  expect(rescued?.fall).toBeUndefined();
  expect(rescued?.y).toBeGreaterThan(south+.27);
});
