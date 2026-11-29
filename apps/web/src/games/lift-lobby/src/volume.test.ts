import { expect,it } from 'vitest';
import { createTick, BUTTON } from '@kaki/platform/kit';
import { advanceLift,initLift } from './rules';
import type { LiftState } from './rules';
import { gripPoint3D } from './feedback';
import { intersects,verticalSpan,groundAt,insideField,insideStage,offPlanContact,descentContact,obstacles } from './volume';
import { getStage } from './stages';
import { liftLobby } from './index';

it('separates public 3D collision volumes across all three axes',()=>{
  const upright={x:4,y:4,w:2,h:1,angle:0,height:1,z:0};
  const shelf={...upright,x:5.11,w:.20,height:.30,z:.66};
  expect(intersects(upright,shelf)).toBe(false);
  expect(intersects({...upright,pitch:.28},shelf)).toBe(true);
  expect(intersects({...upright,pitch:.28},{...shelf,z:1.80})).toBe(false);
  const roll={...upright,roll:.3,z:.3};
  expect(verticalSpan(roll).lo).toBeCloseTo(.3-Math.sin(.3)/2);
  expect(insideField({...upright,pitch:.28},{x:0,y:0,w:5.06,h:8,tag:'field'})).toBe(false);
});
it('uses the trolley deck and raised handle as separate surfaces',()=>{
  const trolley={kind:'trolley' as const,x:4,y:4,z:0,w:1.45,h:.9,angle:0};
  const parcel={x:4,y:4,w:.2,h:.2,z:.32,height:.2,angle:0};
  expect(intersects(trolley,parcel)).toBe(false);
  expect(intersects(trolley,{...parcel,y:3.67})).toBe(true);
  expect(intersects(trolley,{...parcel,z:.31})).toBe(true);
});
it('raises the gripping end under input and levels both handles when both carriers lift',()=>{
  const players=[{id:'left',seat:1,name:'Left',colour:'seat-1'},{id:'right',seat:2,name:'Right',colour:'seat-2'}] as const;
  let state=initLift(players,{stage:1},false,{});
  const arena=state.arenas[0],sofa=arena?.items.find(i=>i.kind==='sofa');
  const left=arena?.movers[0],right=arena?.movers[1];
  if(!sofa||!left||!right) throw Error('Missing crew');
  left.x=sofa.x-sofa.w/2-.35;right.x=sofa.x+sofa.w/2+.35;left.y=right.y=sofa.y;
  function frame(id:string,held:number,pressed=0) {
    return [id,{held,pressed,axes:[0,0,0,0],seq:0,age:0,released:0}] as const;
  }
  const grip=1<<BUTTON.FACE_BOTTOM,raise=1<<BUTTON.FACE_TOP;
  state=advanceLift(state,createTick({frames:new Map([frame(left.id,0,grip),frame(right.id,0,grip)])}));
  const item=(s:LiftState)=>{const c=s.arenas[0]?.items[sofa.id];if(!c) throw Error('Missing sofa');return c;};
  for(let i=0;i<16;i++) state=advanceLift(state,createTick({frames:new Map([frame(left.id,raise)])}));
  const tilted=item(state);
  expect(gripPoint3D(tilted,left).z-gripPoint3D(tilted,right).z).toBeGreaterThan(.4);
  expect(tilted.z).toBeGreaterThan(.27);
  for(let i=0;i<16;i++) state=advanceLift(state,createTick({frames:new Map([frame(left.id,raise),frame(right.id,raise)])}));
  expect(item(state).pitch).toBeCloseTo(0);
  expect(item(state).z).toBeCloseTo(.53);
  expect(liftLobby.controllerLayout(state,left.id).controls).toContainEqual(expect.objectContaining({label:'Throw / lift'}));
  expect(state.arenas[0]?.movers[0]?.hint).toContain('tilt');
});
it('places deliveries onto the raised deck and lets feet climb its approach',()=>{
  const truck=getStage(1).truck;
  const y=truck.y+truck.h/2;
  expect(groundAt({x:truck.x-.35,y},truck)).toBeCloseTo(0);
  expect(groundAt({x:truck.x-.175,y},truck)).toBeCloseTo(.21);
  expect(groundAt({x:truck.x+.1,y},truck)).toBeCloseTo(.42);
});

it('sweeps to the true tilted top under each edge of the falling footprint',()=>{
  const shelf={x:5,y:4,w:2,h:1,height:.4,z:.35,angle:0,pitch:.30};
  for(const x of [4.4,5.6]) {
    const block={x,y:4,w:.08,h:.08,height:.08,z:2,angle:0};
    const gap=descentContact(block,shelf,2);
    expect(gap).toBeCloseTo(2-(.35+.4/Math.cos(.3)-(x-.04-5)*Math.tan(.3)));
    if(gap===undefined) throw Error('No touch');
    expect(intersects({...block,z:2-gap-.001},shelf)).toBe(true);
    expect(intersects({...block,z:2-gap+.001},shelf)).toBe(false);
  }
  const load={x:4,y:4,w:2,h:1,height:1,z:2,pitch:.28,angle:0};
  const ledge={x:5.1,y:4,w:.10,h:.6,height:.7,z:0,angle:0};
  expect(descentContact(load,ledge,3)).toBeDefined();
});
it('keeps the resting tilt when straightening a carton would clip the jamb',()=>{
  let state=initLift([{id:'a',seat:1,name:'A',colour:'seat-1'}],{stage:1},false,null);
  const box=state.arenas[0]?.items[0],wall=obstacles(getStage(1))[0];
  if(!box||!wall) throw Error('Missing carton or partition');
  Object.assign(box,{x:9.58,y:wall.y,z:.9,vz:-.05,pitch:-.65});
  for(let i=0;i<90;i++) {
    state=advanceLift(state,createTick({}));
    const current=state.arenas[0]?.items[box.id];
    if(!current)throw Error('Lost carton');
    expect(intersects(current,wall)).toBe(false);
  }
  const resting=state.arenas[0]?.items[box.id];
  if(!resting)throw Error('Lost carton');
  expect(verticalSpan(resting).lo).toBeCloseTo(0);
  expect(Math.abs(resting.pitch??0)).toBeGreaterThan(.1);
  expect(resting.vz).toBe(0);
  const mover=state.arenas[0]?.movers[0];
  if(!mover)throw Error('Missing mover');
  mover.x=resting.x-.85;mover.y=resting.y;
  const grip={axes:[0,0,0,0],pressed:1<<BUTTON.FACE_BOTTOM,held:0,released:0,age:0,seq:1};
  const next=advanceLift(state,createTick({frames:new Map([[mover.id,grip]])}));
  expect(next.arenas[0]?.events.filter(e=>e.tick===next.tick).map(e=>e.kind)).toEqual(['reach','grip','lift']);
});
it('drops a supported parcel when the player folds the stall beneath it',()=>{
  let state=initLift([{id:'a',seat:1,name:'A',colour:'seat-1'}],{stage:4},false,null);
  const arena=state.arenas[0],box=arena?.items[0],mover=arena?.movers[0],stall=getStage(4).fold;
  if(!box||!mover||!stall)throw Error('Missing stall');
  box.x=stall.x+stall.w/2;box.y=stall.y+stall.h/2;box.z=.96;
  mover.x=stall.x-.6;mover.y=box.y;
  state=advanceLift(state,createTick({}));
  expect(state.arenas[0]?.items[0]?.z).toBe(.96);
  const fold={axes:[0,0,0,0],pressed:1<<BUTTON.FACE_RIGHT,held:0,released:0,age:0,seq:1};
  state=advanceLift(state,createTick({frames:new Map([['a',fold]])}));
  expect(state.arenas[0]?.folded).toBe(true);
  expect(state.arenas[0]?.items[0]?.vz).toBeLessThan(0);
  for(let i=0;i<60;i++)state=advanceLift(state,createTick({}));
  expect(state.arenas[0]?.items[0]?.z).toBe(0);
});

it('keeps a centred three-load stack stationary above a mover’s normal reach',()=>{
  let state=initLift([{id:'a',seat:1,name:'A',colour:'seat-1'}],{stage:1},false,null);
  const arena=state.arenas[0];
  if(!arena)throw Error('Missing flat');
  arena.items=arena.items.map((item,i)=>({...item,kind:'box',w:.95,h:.75,x:7,y:6.3,z:i*.854}));
  const motion={axes:[0,1,0,0],pressed:0,held:0,released:0,age:0,seq:1};
  for(let i=0;i<90;i++)state=advanceLift(state,createTick({frames:new Map([['a',motion]])}));
  expect(state.arenas[0]?.items.map(i=>[i.x,i.y,i.z,i.vx,i.vy,i.vz])).toEqual(
    arena.items.map((_,i)=>[7,6.3,i*.854,0,0,0]));
});

it('contains airborne cargo over the stepped edges of a floor plan and allows door crossings',()=>{
  const job=getStage(2);
  const raised={x:-3,y:-10.6,w:.8,h:.8,z:2.7,pitch:.2,angle:.1};
  expect(insideField(raised,job.field)).toBe(true);
  expect(insideStage(raised,job)).toBe(false);
  expect(offPlanContact(raised,job)).toBeDefined();
  expect(insideStage({...raised,x:8,y:-5},job)).toBe(true);
  let state=initLift([{id:'m',seat:1,name:'M',colour:'seat-1'}],{stage:2},false,{});
  const load=state.arenas[0]?.items[0];
  if(!load)throw Error('Missing crate');
  Object.assign(load,{x:-3,y:-9,z:2.7,vy:-.15,vz:.03});
  for(let i=0;i<110;i++)state=advanceLift(state,createTick({}));
  const settled=state.arenas[0]?.items[0];
  if(!settled)throw Error('Missing settled crate');
  expect(insideStage(settled,job)).toBe(true);
  expect(settled.y).toBeGreaterThan(-10);
  expect(settled.vz).toBe(0);
  const impact=state.arenas[0]?.events.find(e=>e.kind==='impact');
  expect(impact?.y).toBeCloseTo(-10);
});

it('lands a parcel on the sorting belt and stops a throw against the theatre backboard',()=>{
  const mail=getStage(3);
  let state=initLift([{id:'m',seat:1,name:'Mover',colour:'seat-1'}],{stage:3},false,{});
  const source=state.arenas[0]?.items[0];
  if(!source)throw Error('Missing parcel');
  Object.assign(source,{x:mail.landmark.x,y:mail.landmark.y-.21,z:2,vz:-.02});
  for(let tick=0;tick<80;tick++)state=advanceLift(state,createTick({}));
  const onBelt=state.arenas[0]?.items[0],belt=obstacles(mail).find(w=>w.w===2.04 && w.h===.54);
  if(!onBelt || !belt)throw Error('Missing belt or settled parcel');
  expect(onBelt.vz).toBe(0);
  expect(descentContact(onBelt,belt,.002)).toBeCloseTo(0,3);
  const theatre=getStage(8);
  state=initLift([{id:'m',seat:1,name:'Mover',colour:'seat-1'}],{stage:8},false,{});
  const thrown=state.arenas[0]?.items[0];
  if(!thrown)throw Error('Missing crate');
  Object.assign(thrown,{x:theatre.landmark.x,y:theatre.landmark.y+1.35,z:1.14,vy:-.15,vz:.045});
  for(let tick=0;tick<40;tick++)state=advanceLift(state,createTick({}));
  const contact=state.arenas[0]?.events.find(e=>e.kind==='impact');
  expect(contact?.y).toBeCloseTo(theatre.landmark.y-.42+.037,2);
});

it.each([[9,1.66],[10,1.86]])('gives the machine on job %i its full vertical clearance', (id,top)=>{
  const stage=getStage(id);
  const probe={x:stage.landmark.x,y:stage.landmark.y-.21,w:.12,h:.12,height:.12,angle:0};
  const masses=obstacles(stage);
  expect(masses.some(solid=>intersects({...probe,z:top-.04},solid))).toBe(true);
  expect(masses.some(solid=>intersects({...probe,z:top+.04},solid))).toBe(false);
});
