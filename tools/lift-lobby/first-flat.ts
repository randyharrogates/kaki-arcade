import type { PlayerInfo } from '../../packages/platform/src/game/types';
import type { SampledInput } from '../../packages/sim-core/src/input';
import type { LiftState, initLift, advanceLift } from '../../apps/web/src/games/lift-lobby/src/rules';
import type { LiftEvent } from '../../apps/web/src/games/lift-lobby/src/feedback';

interface Simulation {initLift:typeof initLift; advanceLift:typeof advanceLift}
type Control=[number,number,number?,number?]|null;
interface Snapshot {state:LiftState;label:string;input:{id:string;axes:number[];pressed:number;held:number}[]}
const colours=['seat-1','seat-2','seat-3','seat-4','seat-5','seat-6','seat-7','seat-8'] as const;
function required<T>(value:T|undefined):T {
  if(value===undefined)throw Error('First Flat rehearsal could not find a required mover or item');
  return value;
}
// Drives the production simulation from its normal First Flat spawns using only controller frames.
export function rehearsal({initLift,advanceLift}:Simulation,split=false,
  selectedCrew?: (players:PlayerInfo[])=>LiftState, tilt=false, parkBlueCrew=false) {
  const count=split ? 8 : 2;
  const players=Array.from({length:count},(_,i):PlayerInfo=>({id:'p'+String(i+1),seat:i+1,name:'Mover '+String(i+1),colour:required(colours[i]),team:i%2===0 ? 0 : 1}));
  let state=selectedCrew ? selectedCrew(players) : initLift(players,{stage:1},split,null);
  const snapshots:Snapshot[]=[],events:(LiftEvent & {team:number})[]=[],seen=new Map<number,number>();
  const press={grip:16,turn:32,toss:128};
  function record(label:string,controls:Control[]) {
    const frames=new Map<string,SampledInput>();
    for (const arena of state.arenas) controls.forEach((v,i)=>{
      if (!v || (parkBlueCrew && arena.team===1)) return;
      const mover=required(arena.movers[i]);
      frames.set(mover.id,{axes:[v[0],v[1],0,0],pressed:v[2]??0,held:v[3]??0,released:0,age:0,seq:state.tick+1});
    });
    state=advanceLift(state,{frames,connected:new Map(),disconnected:[],actions:[],leader:null});
    for(const arena of state.arenas) for(const e of arena.events) {
      if (e.seq<=(seen.get(arena.team)??0)) continue;
      seen.set(arena.team,e.seq);events.push({...e,team:arena.team});
    }
    snapshots.push({state,label,input:Array.from(frames,([id,f])=>({id,axes:f.axes.slice(0,2),pressed:f.pressed,held:f.held}))});
  }
  const wait=(n:number,label:string)=>{for(let i=0;i<n;i++) record(label,[])};
  const hold=(n:number,controls:Control[],label:string)=>{for(let i=0;i<n;i++)record(label,controls)};
  function walk(targets:([number,number]|null)[],label:string) {
    for(let i=0;i<240;i++) {
      const controls=targets.map((target,idx):Control=>{
        if(!target) return null;
        const p=required(required(state.arenas[0]).movers[idx]),dx=target[0]-p.x,dy=target[1]-p.y;
        const d=Math.hypot(dx,dy);
        if(d<.065)return null;
        return [dx/d,dy/d];
      });
      if(controls.every(control=>control===null))return;
      record(label,controls);
    }
    throw Error('Path blocked: '+label+' '+JSON.stringify(required(state.arenas[0]).movers.map(m=>[m.x,m.y])));
  }
  function button(idx:number,which:keyof typeof press,label:string) {
    const controls:Control[]=[];controls[idx]=[0,0,press[which]];record(label,controls);
  }
  function check(kind:LiftEvent['kind'],id:number) {
    if(!events.some(e=>e.team===0 && e.kind===kind && e.item===id))
      throw Error('Missing '+kind+' for '+String(id)+' at '+String(state.tick)+' events '+JSON.stringify(events.slice(-7)));
  }
  const a=required(state.arenas[0]),box=required(a.items.find(i=>i.kind==='box')).id,sofa=required(a.items.find(i=>i.kind==='sofa')).id;
  wait(16,'First Flat');
  walk([[2.4,6.10],[2.1,7.10]],'Walk');
  walk([[3.13,6.10],[5.65,7.1]],'Turn beside the carton');
  walk([null,[5.67,6.12]],'Catch position');
  button(0,'grip','Grip carton');wait(20,'Take the weight');
  hold(5,[[-1,0]],'Step back with carton');hold(6,[[1,0]],'Face the catcher');
  button(0,'toss','Throw carton');hold(4,[],'Carton in flight');
  button(1,'grip','Catch carton');check('catch',box);wait(20,'Absorb catch');
  hold(52,[null,[0,1]],'Carry carton clear');
  button(1,'grip','Place carton');wait(18,'Open hands');
  walk([[3.25,4.25],[7.25,9.65]],'Approach the sofa');
  walk([[3.44,4.25],[7.14,6.1]],'Reach first handle');
  button(0,'grip','Hold the first end');
  walk([null,[7.08,4.25]],'Approach the opposite handle');
  button(1,'grip','Take opposite ends');wait(19,'Lift together');
  if(tilt) {
    const load=()=>required(required(state.arenas[0]).items.find(i=>i.id===sofa));
    hold(18,[[.3,0,0,press.toss],[.3,0]],'Carry with the left end raised');
    if(Math.abs(load().pitch??0)<.12 || load().holders.length!==2) throw Error('Sofa failed to tilt in motion');
    hold(16,[[0,0,0,press.toss],[0,0,0,press.toss]],'Raise both ends of the sofa');
    if(Math.abs(load().pitch??0)>.001 || load().z<.50) throw Error('Sofa failed to rise level');
    button(0,'grip','Begin controlled set-down');
    const start=load().z;
    wait(2,'Lower the sofa with hands attached');
    if(load().holders.length!==2 || load().z>=start || load().z<=0) throw Error('Hands lost during controlled lowering');
    wait(8,'Make contact with the floor');
    button(1,'grip','Open the remaining hand');
    wait(7,'Released sofa');
    if(load().holders.length || Math.abs(load().z)>.001 || !events.some(e=>e.kind==='land' && e.item===sofa))
      throw Error('Sofa failed to rest on the floor');
    return {snapshots,events};
  }
  hold(59,[[1,0],[1,0]],'Back the sofa toward the jamb');
  check('impact',sofa);wait(10,'Brace at the jamb');
  hold(15,[[-1,0],[-1,0]],'Back away');
  hold(49,[[0,1],[0,1]],'Line up the doorway');
  hold(9,[[0,0,0,press.turn],[0,0,0,press.turn]],'Pivot through the doorway');
  wait(114,'Let the laundry trolley cross');
  hold(111,[[1,0],[1,0]],'Carry through the doorway');
  const load=required(required(state.arenas[0]).items.find(i=>i.id===sofa));
  if(load.x<10.5)throw Error('Sofa did not clear doorway: '+JSON.stringify([load.x,load.y,load.angle]));
  if (selectedCrew) {
    // Move both handles beyond the moving trolley lane before making the full turn.
    const firstSofa=()=>required(required(state.arenas[0]).items.find(item=>item.id===sofa));
    while (firstSofa().x < 16.2) {
      const before=firstSofa().x;
      record('Carry into the open loading bay',[[1,0],[1,0]]);
      if (firstSofa().x<=before) throw Error('Could not reach the loading bay');
    }
    const start=firstSofa().angle;
    const turns=new Map<number,number>();
    const previous=new Map<number,number>();
    for (let i=0;i<120;i++) {
      record('Turn together with the sofa screening the far mover',[[0,0,0,press.turn],[0,0,0,press.turn]]);
      for (const arena of state.arenas) {
        const sofaLoad=required(arena.items.find(item=>item.id===sofa));
        if (sofaLoad.holders.length!==2) throw Error('A carrier lost the sofa during the full turn');
        const delta=sofaLoad.angle-(previous.get(arena.team)??start);
        turns.set(arena.team,(turns.get(arena.team)??0)+Math.atan2(Math.sin(delta),Math.cos(delta)));
        previous.set(arena.team,sofaLoad.angle);
      }
    }
    if (turns.size!==2 || [...turns.values()].some(turn=>turn<Math.PI*2))
      throw Error('Both teams must turn every sofa fully past the fixed gameplay camera');
  }
  button(0,'grip','Lower the sofa');wait(9,'Weight reaches floor');
  button(1,'grip','Release the second handle');wait(24,'Open hands and stand');
  check('land',sofa);
  return {snapshots,events};
}
