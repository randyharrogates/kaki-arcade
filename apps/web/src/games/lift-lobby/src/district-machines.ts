import { districtFor } from './districts';
import { signal } from './feedback';
import type { Arena, Load, Mover } from './rules';
import { overlaps } from './geometry';
import { FURNITURE } from './stages';
import type { Point, Stage } from './stages';

export const DISTRICT_BONUS = 150;
const fullTravel = 180;

interface DistrictJob {
  name: string;
  task: string;
  receiver: string;
  instruction: string;
}

const jobs: readonly DistrictJob[] = [
  {name:'Laundry line', task:'Crank the hamper across',receiver:'laundry basket',instruction:'Use the crank three times, waiting for each length of line to stop. Collect the hamper at the far basket.'},
  {name:'Coffee cooling drum',task:'Brake the cooling drum',receiver:'bean sack',instruction:'Start the drum. Tap Use at the switch when the lamp turns green. Collect the beans at the far end.'},
  {name:'Postal sorter',task:'Divert the mail sack',receiver:'sorting cage',instruction:'Start the sorter. When the sack stops halfway, tap Use beside it to divert the mail to the cage.'},
  {name:'Market pallet scale',task:'Weigh the pallet',receiver:'wholesale bay',instruction:'Tap Use at the scale. Stay on its switch until the pallet is weighed, then collect it at the bay.'},
  {name:'Binding press',task:'Stamp and bind the print run',receiver:'print rack',instruction:'Start the press at the switch. When the lamp turns green, tap Use beside the work mat to bind the stack.'},
  {name:'Procession float',task:'Escort the wedding float',receiver:'floral arch',instruction:'Release the float at the switch. Walk beside it to keep it moving, then collect it at the floral arch.'},
  {name:'Depot bilge pump',task:'Prime and purge the pump',receiver:'drain outlet',instruction:'Start the pump. Tap Use at the inlet mat to prime it, then return to the switch to purge the outlet.'},
  {name:'Theatre fly rail',task:'Call the scenery from the far wing',receiver:'far wing',instruction:'Unlock the fly rail at the switch. Cross to the far wing and tap Use to wind the scenery toward you.'},
  {name:'Batch steamer',task:'Vent the steam baskets',receiver:'service hatch',instruction:'Start the steamer. When the lamp turns green, tap Use at the far hatch to vent the baskets.'},
  {name:'Removals tram',task:'Ride the loaded tram',receiver:'tram stop',instruction:'Call the tram. Step onto its work mat empty-handed and ride to the far stop.'},
];

export function districtJob(stageId:number): DistrictJob {
  const job=jobs[stageId-1];
  if(!job)throw Error('Missing district job');
  return job;
}

export interface DistrictMachine {
  step:number;
  travel:number;
  changedAt:number;
  claimed?:boolean;
  freight?:number;
  startedWithFreight?:true;
}
type Phase='idle'|'working'|'ready'|'claimed';
type Dock='control'|'work'|'exit'|'junction';
function live(mover:Mover) {
  return mover.connected && !mover.fall && !mover.vault && mover.holding===null && Math.abs(mover.z??0)<.4;
}
function near(p:Point,q:Point,r=1.35) {
  return Math.hypot(p.x-q.x,p.y-q.y)<=r;
}
function atProgress(stage:Stage,progress:number):Point {
  const {work,exit}=districtFor(stage);
  return {x:work.x+(exit.x-work.x)*progress,y:work.y+(exit.y-work.y)*progress};
}
function green(stage:Stage,state:DistrictMachine,tick:number) {
  if(stage.id===2 && state.step===1) {
    const time=(tick-state.changedAt)%120;
    return time>=46 && time<93;
  }
  return state.travel===targetTravel(stage.id,state.step);
}
function targetTravel(stage:number,step:number) {
  switch(stage) {
    case 1:return Math.min(fullTravel,step*60);
    case 2:return step===1 ? 0 : fullTravel;
    case 3:return step===1 ? 90 : fullTravel;
    case 5:return step===1 ? 32 : fullTravel;
    case 7:return step===1 ? 18 : step===2 ? 72 : fullTravel;
    case 8:return step===1 ? 0 : fullTravel;
    case 9:return step===1 ? 78 : fullTravel;
    default:return fullTravel;
  }
}

export function districtPose(stage:Stage,arena:Arena,tick:number) {
  const state=arena.districtMachine;
  const phase:Phase=!state?'idle':state.claimed?'claimed':state.travel===fullTravel?'ready':'working';
  return {phase,active:phase==='working',progress:(state?.travel??0)/fullTravel,
    target:!!state && green(stage,state,tick),step:state?.step??0};
}
function nextDock(stage:Stage,state:DistrictMachine|undefined):Dock {
  if(!state)return 'control';
  if(state.travel===fullTravel)return 'exit';
  switch(stage.id) {
    case 3:return 'junction';
    case 5:return 'work';
    case 7:return state.step===1?'work':'control';
    case 8:case 9:return 'exit';
    default:return 'control';
  }
}

function dockPoint(stage:Stage,dock:Dock):Point {
  return dock==='junction'?atProgress(stage,.5):districtFor(stage)[dock];
}
export function districtActionPoint(stage:Stage,arena:Arena):Point {
  const state=arena.districtMachine;
  if(state && !state.claimed && state.travel<fullTravel && (stage.id===6 || stage.id===10))
    return atProgress(stage,state.travel/fullTravel);
  return dockPoint(stage,nextDock(stage,state));
}
const dockHints:Readonly<Record<number,readonly string[]>>={
  1:['Use to wind the line one more length'],
  2:['Use on green to brake the cooling drum'],
  3:['Use at the sack to switch the sorting branch'],
  5:['Use at the mat to bind the printed stack'],
  7:['Use at the inlet mat to prime the pump','Use at the switch to purge the outlet'],
  8:['Use at the far wing to call the scenery'],
  9:['Use at the far hatch to vent the baskets'],
};
export function districtHint(stage:Stage,arena:Arena,mover:Mover,tick:number) {
  if(!live(mover))return;
  const state=arena.districtMachine,site=districtFor(stage),job=districtJob(stage.id);
  if(state?.claimed)return;
  if(!state)return near(mover,site.control)?'Use · '+job.task+' (+'+String(DISTRICT_BONUS)+')':undefined;
  if(state.travel===fullTravel)return near(mover,site.exit)?'Use to collect +'+String(DISTRICT_BONUS):undefined;
  if(!site.rooms.some(r=>mover.x>=r.x && mover.x<=r.x+r.w && mover.y>=r.y && mover.y<=r.y+r.h))return;
  if(stage.id===4)return state.travel<90?'Stand at the scale switch to weigh the pallet':'Pallet weighed · collect at the bay';
  if(stage.id===6)return 'Walk beside the procession float to escort it';
  if(stage.id===10)return 'Stand on the tram to ride to the far stop';
  if(state.travel===targetTravel(stage.id,state.step)){
    if(stage.id===2 && !green(stage,state,tick))return 'Cooling drum spinning · brake on green';
    return dockHints[stage.id]?.[stage.id===7 ? state.step-1 : 0];
  }
  return 'Dispatch moving · '+job.receiver;
}
export function acceptsDistrictFreight(stageId:number) {
  return stageId===1 || stageId===3 || stageId===6 || stageId===10;
}
function matFreight(stage:Stage,arena:Arena) {
  if(!acceptsDistrictFreight(stage.id))return;
  const site=districtFor(stage);
  return arena.items.find(item=>near(item,site.work,.85) && !FURNITURE[item.kind].heavy && !item.delivered &&
    !item.holders.length && !item.fall && !item.lowering && !item.vx && !item.vy && !item.vz &&
    item.z<.05 && !item.pitch && !item.roll && !arena.items.some(other=>other.id!==item.id && !other.delivered &&
      other.z>item.z+.05 && overlaps(item,other)));
}
export function matDropHint(stage:Stage,arena:Arena,held:Load) {
  if(!arena.districtMachine && acceptsDistrictFreight(stage.id) && !FURNITURE[held.kind].heavy && near(held,districtFor(stage).work,1.2))
    return 'Drop on the work mat to dispatch this load';
  return undefined;
}
export function useDistrict(stage:Stage,arena:Arena,mover:Mover,tick:number) {
  if(!live(mover))return false;
  const state=arena.districtMachine;
  if(state?.claimed || !near(mover,dockPoint(stage,nextDock(stage,state))))return false;
  if(!state) {
    const freight=matFreight(stage,arena);
    arena.districtMachine={step:1,travel:0,changedAt:tick,...(freight?{freight:freight.id,startedWithFreight:true}:{})};
    signal(arena,tick,'fold',mover,mover.id);
  } else if(state.travel===fullTravel) {
    arena.districtMachine={...state,claimed:true,changedAt:tick};
    arena.score+=DISTRICT_BONUS;
    signal(arena,tick,'unlock',mover,mover.id);
  } else if(state.changedAt!==tick && green(stage,state,tick) && state.travel<fullTravel && (stage.id!==2 || state.step===1)) {
    arena.districtMachine={...state,step:state.step+1,changedAt:tick};
    signal(arena,tick,'fold',mover,mover.id);
  }
  return true;
}
function driveEngaged(stage:Stage,arena:Arena,tick:number,travel:number) {
  if(stage.id===4 && travel<90) {
    const scale=districtFor(stage).control;
    return arena.movers.some(m=>live(m) && near(m,scale,.95));
  }
  if(stage.id!==6 && stage.id!==10)return true;
  if(stage.id===6 && tick%2!==0)return false;
  const workpiece=atProgress(stage,travel/fullTravel);
  const radius=stage.id===6 ? 2.15 : .85;
  return arena.movers.some(m=>live(m) && near(m,workpiece,radius));
}
export function districtRunning(stage:Stage,arena:Arena,tick:number) {
  const state=arena.districtMachine;
  if(!state || state.travel===fullTravel)return false;
  if(state.travel<targetTravel(stage.id,state.step))return driveEngaged(stage,arena,tick,state.travel);
  // A stopped line needs simulation only when its timed brake lamp changes.
  return stage.id===2 && state.step===1 && green(stage,state,tick)!==green(stage,state,tick-1);
}

export function advanceDistrict(stage:Stage,arena:Arena,tick:number,
  canRide:(rider:Mover,to:Point,movingLoad:number|undefined)=>boolean,
  freightClear:(load:Load,riders:ReadonlyMap<string,Point>|undefined)=>boolean) {
  const state=arena.districtMachine;
  if(!state || state.travel>=targetTravel(stage.id,state.step) || !driveEngaged(stage,arena,tick,state.travel))return;
  const site=districtFor(stage),position=atProgress(stage,state.travel/fullTravel);
  const next=state.travel+1;
  const dest=atProgress(stage,next/fullTravel);
  const translated=(p:Point)=>({x:p.x+dest.x-position.x,y:p.y+dest.y-position.y});
  const riders=stage.id===10 ? arena.movers.filter(m=>live(m) && near(m,position,.85)) : undefined;
  const targets=riders?.map(m=>({m,to:translated(m)}));
  const freight=state.freight===undefined ? undefined : arena.items[state.freight];
  const candidate=freight && {...freight,...translated(freight)};
  const onboard=targets && new Map(targets.map(({m,to})=>[m.id,to]));
  const movesFreight=candidate && freightClear(candidate,onboard);
  // Check the tram as a unit. A passenger may occupy space the load leaves on this tick.
  // Stationary freight and freight that detaches remain obstacles for every passenger.
  if(targets?.some(({m,to})=>!canRide(m,to,movesFreight?freight.id:undefined))) {
    if(freight && !movesFreight) {
      arena.districtMachine={...state};
      delete arena.districtMachine.freight;
      signal(arena,tick,'blocked',freight,null,freight.id);
    }
    return;
  }
  if(targets)for(const {m,to} of targets){m.x=to.x;m.y=to.y;}
  arena.districtMachine={...state,travel:next};
  if(candidate) {
    if(movesFreight) {
      freight.x=candidate.x;freight.y=candidate.y;
    } else {
      signal(arena,tick,'blocked',freight,null,freight.id);
      delete arena.districtMachine.freight;
    }
  }
  if(next===fullTravel) {
    delete arena.districtMachine.freight;
    signal(arena,tick,'land',site.exit);
  }
}
