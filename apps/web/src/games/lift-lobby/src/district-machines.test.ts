import { expect,it } from 'vitest';
import { BUTTON,createTick,type PlayerInfo } from '@kaki/platform';
import { DISTRICT_BONUS, districtActionPoint, districtPose, districtRunning } from './district-machines';
import { districtFor } from './districts';
import { advanceLift,initLift,type LiftState } from './rules';
import { getStage,type Point } from './stages';

const roster:PlayerInfo[]=[{id:'red',name:'Red',colour:'seat-1',seat:1,team:0},{id:'blue',name:'Blue',colour:'seat-2',seat:2,team:1}];
const use=1<<BUTTON.FACE_RIGHT,grip=1<<BUTTON.FACE_BOTTOM;
function step(s:LiftState,press=0,x=0,y=0) {
  return advanceLift(s,createTick({frames:new Map([['red',{axes:[x,y,0,0],pressed:press,held:0,released:0,age:0,seq:0}]])}));
}
function active(s:LiftState) {
  const arena=s.arenas[0],mover=arena?.movers[0],box=arena?.items[0];
  if(!arena||!mover||!box)throw Error('Expected freight crew and carton');
  return {arena,mover,box};
}
function place(s:LiftState,p:Point) {Object.assign(active(s).mover,p);}
function walk(s:LiftState,p:Point) {
  for(let i=0;i<600;i++){
    const m=active(s).mover,dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);
    if(d<.08)return s;
    s=step(s,0,dx/d,dy/d);
  }
  throw Error('Walk blocked');
}
function sleep(s:LiftState,ticks:number) {
  for(let t=0;t<ticks;t++)s=step(s);
  return s;
}

it.each([1,2,3,4,5,6,7,8,9,10])('operates job %i through Use, signs at its receiver once and keeps other crews independent',id=>{
  const stage=getStage(id),d=districtFor(stage);
  let s=initLift(roster,{stage:id},true,{});
  expect(step(s,use).arenas[0]?.districtMachine).toBeUndefined();
  place(s,d.control);s=step(s,use);
  expect(active(s).arena.districtMachine?.step).toBe(1);
  let signed=false;
  for(let t=0;t<600;t++){
    const {arena,mover}=active(s),pose=districtPose(stage,arena,s.tick);
    const p=districtActionPoint(stage,arena);
    if(pose.phase==='ready') {
      place(s,d.exit);
      s=step(s,use);expect(active(s).arena.districtMachine?.changedAt).toBe(s.tick);signed=true;break;
    }
    if(id===10 && t===0)place(s,d.work);
    if(id===6)place(s,p);
    if(pose.target && [1,2,3,5,7,8,9].includes(id)){
      place(s,p);s=step(s,use);
    }else s=step(s);
    if(id===10 && t===179)expect(Math.hypot(mover.x-d.exit.x,mover.y-d.exit.y)).toBeLessThan(.3);
  }
  expect(signed).toBe(true);
  s=step(s,use);
  expect(active(s).arena).toMatchObject({districtMachine:{claimed:true},score:DISTRICT_BONUS,delivered:0});
  expect(s.arenas[1]?.districtMachine).toBeUndefined();
  expect(s.arenas[1]?.score).toBe(0);
});

it('reaches the laundry crank from the ordinary solo spawn and moves an actual parked carton to the receiver',()=>{
  const stage=getStage(1),d=districtFor(stage);
  let s=initLift(roster.slice(0,1),{stage:1},false,{});
  const carton=active(s).box;
  Object.assign(carton,d.work);
  for(const waypoint of [{x:7.7,y:6.15},{x:7.7,y:0},{x:7.7,y:-14.4},d.control])s=walk(s,waypoint);
  for(let n=1;n<=3;n++){
    s=step(s,use);
    expect(active(s).arena.districtMachine?.freight).toBe(carton.id);
    s=sleep(s,65);
    expect(active(s).arena.districtMachine?.travel).toBe(60*n);
  }
  expect(active(s).box.x).toBeCloseTo(d.exit.x);
  expect(active(s).box.y).toBeCloseTo(d.exit.y);
  expect(active(s).arena.districtMachine?.freight).toBeUndefined();
  expect(active(s).arena.districtMachine?.startedWithFreight).toBe(true);
  s=walk(s,{x:d.exit.x-1,y:d.exit.y});
  s=step(s,grip);
  expect(active(s).mover.holding).toBe(carton.id);
});

it('leaves cargo at its last clear position when another mover blocks the line, without pinning the player or the crank',()=>{
  const d=districtFor(getStage(1));
  let s=initLift(roster,{stage:1},false,{});
  place(s,d.control);
  const {arena,box}=active(s),receiver=arena.movers[1];
  if(!receiver)throw Error('Missing second mover');
  Object.assign(box,d.work);
  Object.assign(receiver,{x:d.work.x,y:d.work.y+2.8});
  s=sleep(step(s,use),65);
  const actual=active(s);
  expect(actual.arena.districtMachine?.travel).toBe(60);
  expect(actual.arena.districtMachine?.freight).toBeUndefined();
  expect(actual.arena.districtMachine?.startedWithFreight).toBe(true);
  expect(actual.box.y).toBeGreaterThan(d.work.y);
  expect(actual.box.y).toBeLessThan(receiver.y-box.h/2);
  expect(actual.arena.events.some(e=>e.kind==='blocked' && e.item===box.id)).toBe(true);
});

it('stops the float when its escort walks away and resumes from the same position after a snapshot',()=>{
  const d=districtFor(getStage(6));
  let s=initLift(roster.slice(0,1),{stage:6},false,{});
  place(s,d.control);s=sleep(step(s,use),50);
  expect(active(s).arena.districtMachine?.travel).toBe(0);
  place(s,d.work);s=sleep(s,16);
  const progress=active(s).arena.districtMachine?.travel??0;
  expect(progress).toBeGreaterThan(0);
  place(s,d.control);s=sleep(s,40);
  expect(active(s).arena.districtMachine?.travel).toBe(progress);
  const prior=JSON.stringify(s),resumed=JSON.parse(prior) as LiftState;
  place(resumed,d.work);expect(active(sleep(resumed,4)).arena.districtMachine?.travel).toBeGreaterThan(progress);
  expect(JSON.stringify(s)).toBe(prior);
});

it('only accepts the drum brake during the green interval and never starts a machine from upstairs or with a load held',()=>{
  const stage=getStage(2),d=districtFor(stage);
  let s=initLift(roster.slice(0,1),{stage:2},false,{});
  place(s,d.control);active(s).mover.z=2.4;
  s=step(s,use);
  expect(active(s).arena.districtMachine).toBeUndefined();
  active(s).mover.holding=0;active(s).box.holders=['red'];
  s=step(s,use);
  expect(active(s).arena.districtMachine).toBeUndefined();
  active(s).mover.holding=null;active(s).box.holders=[];
  place(s,d.control);s=step(s,use);
  s=step(s,use);
  expect(active(s).arena.districtMachine).toMatchObject({step:1,travel:0});
  s=sleep(s,48);s=step(s,use);
  expect(active(s).arena.districtMachine).toMatchObject({step:2,travel:1});
});

it.each([3,6,10])('takes the same real carton to the end of the job %i mechanism and lets the crew reclaim it',id=>{
  const stage=getStage(id),site=districtFor(stage);
  let s=initLift(roster.slice(0,1),{stage:id},false,{});
  const carton=active(s).arena.items.find(item=>item.kind==='box');
  if(!carton)throw Error('Expected a packing carton');
  // Leave room on the tram for both the carton and its operator.
  const dx=site.exit.x-site.work.x,dy=site.exit.y-site.work.y,length=Math.hypot(dx,dy);
  const side={x:-dy/length,y:dx/length};
  Object.assign(carton,{x:site.work.x+side.x*.4,y:site.work.y+side.y*.4,z:0});
  place(s,site.control);s=step(s,use);
  expect(active(s).arena.districtMachine?.freight).toBe(carton.id);
  for(let t=0;t<420;t++) {
    const {arena}=active(s),pose=districtPose(stage,arena,s.tick);
    if(pose.phase==='ready')break;
    if(id===10 && t===0)place(s,{x:site.work.x-.72*side.x,y:site.work.y-.72*side.y});
    if(id===6 || (id===3 && pose.target)) {
      const p=districtActionPoint(stage,arena);
      place(s,{x:p.x-side.x*.95,y:p.y-side.y*.95});
    }
    s=step(s,id===3 && pose.target?use:0);
  }
  expect(active(s).arena.districtMachine).toMatchObject({travel:180});
  expect(active(s).arena.items[carton.id]?.x).toBeCloseTo(site.exit.x+side.x*.4);
  expect(active(s).arena.items[carton.id]?.y).toBeCloseTo(site.exit.y+side.y*.4);
  place(s,{x:site.exit.x-side.x*.72,y:site.exit.y-side.y*.72});
  s=step(s,grip);
  expect(active(s).mover.holding).toBe(carton.id);
});

it.each([4,6,10])('lets job %i sleep when unattended and wakes when the mover steps into range',id=>{
  const stage=getStage(id),d=districtFor(stage),station=id===4?d.control:d.work;
  let s=initLift(roster.slice(0,1),{stage:id},false,{});
  place(s,d.control);s=step(s,use);
  const distance=id===4?.95:id===6?2.15:.85;
  place(s,{x:station.x+distance+.025,y:station.y});
  expect(districtRunning(stage,active(s).arena,s.tick+1)).toBe(false);
  const travel=active(s).arena.districtMachine?.travel??0;
  s=step(s,0,-1,0);
  s=sleep(s,2);
  expect(active(s).arena.districtMachine?.travel).toBeGreaterThan(travel);
});

it('boards behind a carton by stick and rides into its vacated footprint without dropping it',()=>{
  const stage=getStage(10),{work,exit,control}=districtFor(stage);
  let s=initLift(roster.slice(0,1),{stage:10},false,{});
  const load=active(s).arena.items.find(item=>item.kind==='box');
  if(!load)throw Error('Expected packing carton');
  // At the near edge of the deck the carton leaves less than a single tick of clearance.
  Object.assign(load,{...work,y:work.y-.12,z:0,angle:0});
  place(s,control);s=step(s,use);
  s=walk(s,{x:work.x-2,y:work.y-2});
  s=walk(s,{x:work.x,y:work.y-2});
  for(let tick=0;tick<40 && !active(s).arena.districtMachine?.travel;tick++)s=step(s,0,0,1);
  expect(active(s).arena.districtMachine?.travel).toBeGreaterThan(0);
  s=sleep(s,200);
  expect(active(s).arena.districtMachine).toMatchObject({travel:180,startedWithFreight:true});
  expect(active(s).arena.items[load.id]?.y).toBeCloseTo(exit.y-.12);
  expect(active(s).mover.y).toBeCloseTo(exit.y-.8,1);
});
