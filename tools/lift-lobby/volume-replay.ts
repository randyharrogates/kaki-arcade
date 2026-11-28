import type { PlayerInfo } from '../../packages/platform/src/game/types';
import type { SampledInput } from '../../packages/sim-core/src/input';
import type { advanceLift, initLift, LiftState } from '../../apps/web/src/games/lift-lobby/src/rules';

import { rehearsal } from './first-flat';
import { getStage } from '../../apps/web/src/games/lift-lobby/src/stages';
import { obstacles } from '../../apps/web/src/games/lift-lobby/src/volume';

export type ThrowJob = 'over'|'blocked'|'stack'|'tilt';
interface Sim {initLift:typeof initLift; advanceLift:typeof advanceLift};
const cast = ['seat-1','seat-2','seat-3','seat-4'] as const;

/** Three repeatable throws from the actual First Flat entrance. All mutations go through
 * the same analogue stick and button input frames as the phones. The low return separates
 * the main room and bedroom; a different lane targets the top of the real fruit crate. */
export function volumeRehearsal(sim:Sim,job:ThrowJob) {
  if(job==='tilt') {
    const {snapshots,events}=rehearsal(sim,false,undefined,true);
    return {snapshots,events};
  }
  const players:PlayerInfo[]=cast.map((colour,index)=>({id:'p'+String(index+1),name:'Mover '+String(index+1),colour,seat:index+1}));
  let state=sim.initLift(players,{stage:1},false,null);
  const snapshots:{state:LiftState;label:string;input:{id:string;axes:number[];pressed:number;held:number}[]}[]=[];
  const crew=()=>{const a=state.arenas[0];if(!a) throw Error('Missing First Flat arena');return a;};
  const mover=()=>{const m=crew().movers[0];if(!m) throw Error('Missing mover');return m;};
  const box=()=>{const b=crew().items.find(i=>i.kind==='box');if(!b) throw Error('Missing carton');return b;};
  const crate=crew().items.find(i=>i.kind==='crate');
  if(!crate) throw Error('The four-seat manifest must include a fruit crate');
  function step(label:string,x=0,y=0,pressed=0) {
    const f:SampledInput={axes:[x,y,0,0],pressed,held:0,released:0,age:0,seq:state.tick+1};
    state=sim.advanceLift(state,{frames:new Map([['p1',f]]),connected:new Map(),disconnected:[],actions:[],leader:null});
    snapshots.push({state,label,input:[{id:'p1',axes:[x,y],pressed,held:0}]});
  }
  function walk(target:()=>{x:number;y:number},x:number,y:number,label:string) {
    for(let i=0;i<200;i++) {
      const p=target(),dx=x-p.x,dy=y-p.y,length=Math.hypot(dx,dy);
      if(length<.045) return;
      step(label,dx/length,dy/length);
    }
    throw Error(label+' blocked at '+JSON.stringify(target()));
  }
  walk(mover,3.14,6.10,'Approach the carton');
  step('Take the carton',0,0,16);
  if(!box().holders.length) throw Error('Carton not held');
  // TV cabinet on the west side of the lounge is a physically taller solid (1.67 m).
  const stage=getStage(1);
  const fixtureIndex=stage.walls.findIndex(r=>r.tag===(job==='blocked' ? 'tv' : 'room-return'));
  const fixture=obstacles(stage)[fixtureIndex];
  if(fixture?.height!==(job==='blocked' ? 1.67 : 1.22)) throw Error('Wrong rehearsal obstacle');
  if(job==='blocked') {
    walk(box,2.40,6.10,'Line up with the television cabinet');
    walk(box,2.40,4.08,'Reach the television lane');
    step('Face the television cabinet',-1,0);
  } else {
    const x=job==='stack' ? crate.x : 2.76;
    walk(box,x,6.10,'Line up the throw');
    walk(box,x,job==='stack' ? 7.25 : 7.55,'Carry to the release point');
    step('Face the bedroom',0,1);
  }
  step('Release the carton',0,0,128);
  let crossed=false, collision=false;
  for(let i=0;i<90;i++) {
    step('Watch the carton settle');
    if(box().y>10.13 && box().z>1.22) crossed=true;
    if(crew().events.some(e=>e.kind==='impact'&&e.item===box().id && Math.abs(e.x-(fixture.x+fixture.w/2))<.16 && Math.abs(e.y-fixture.y)<fixture.h/2)) collision=true;
  }
  if(job==='over' && (!crossed || box().y<=10.5 || box().z!==0)) throw Error('Carton failed to clear the low return');
  if(job==='blocked' && (!collision || box().x<fixture.x+fixture.w/2 || box().z!==0)) throw Error('Carton failed to hit the taller television cabinet '+JSON.stringify([box(),crew().events]));
  if(job==='stack' && (Math.hypot(box().x-crate.x,box().y-crate.y)>.6 || Math.abs(box().z-.859)>.003 || box().vz!==0))
    throw Error('Carton failed to rest on crate: '+JSON.stringify(box()));
  return {snapshots,events:crew().events};
}
