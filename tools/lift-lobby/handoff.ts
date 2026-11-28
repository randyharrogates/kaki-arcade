import type { LiftState } from '../../apps/web/src/games/lift-lobby/src/rules';
import { advanceLift,joinLift } from '../../apps/web/src/games/lift-lobby/src/rules';

/** Continue the real paired sofa route with a third controller joining at its normal spawn. */
export function handoff(paired:LiftState) {
  let state=joinLift(paired,{id:'p3',seat:3,colour:'seat-3',name:'Mover 3',team:0});
  const frames:LiftState[]=[];
  function input(id:string,x=0,y=0,pressed=0) {
    const frame={axes:[x,y,0,0],pressed,held:0,released:0,seq:state.tick+1,age:0};
    state=advanceLift(state,{frames:new Map([[id,frame]]),disconnected:[],connected:new Map(),actions:[],leader:null});
    frames.push(state);
  }
  function walk(id:string,x:number,y:number) {
    for(let i=0;i<160;i++) {
      const m=state.arenas[0]?.movers.find(mover=>mover.id===id);
      if(!m)throw Error('Missing handoff mover');
      const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);
      if(d<.05)return;
      input(id,dx/d,dy/d);
    }
    throw Error('Blocked handoff approach '+id);
  }
  input('p2',0,0,16);
  for(let t=0;t<8;t++)input('p2');
  walk('p2',8.35,4.25);
  walk('p3',2.55,7.1);walk('p3',7.12,7.1);walk('p3',7.12,4.25);
  input('p3',0,0,16);
  for(let t=0;t<14;t++)input('p3');
  const sofa=state.arenas[0]?.items.find(i=>i.kind==='sofa');
  if(sofa?.holders.join(',')!=='p1,p3')throw Error('Replacement failed to take the free end');
  return frames;
}

/** Receiver tries early while the carton is still beyond their reach, then leaves hands open. */
export function earlyCatch(ready:LiftState) {
  let state=ready;
  const frames:LiftState[]=[];
  const step=(id:string,x:number,pressed:number)=>{
    const frame={axes:[x,0,0,0],pressed,held:0,released:0,seq:state.tick+1,age:0};
    state=advanceLift(state,{frames:new Map([[id,frame]]),disconnected:[],connected:new Map(),actions:[],leader:null});
    frames.push(state);
  };
  for(let i=0;i<9;i++)step('p2',1,0);
  step('p1',0,128);
  step('p2',0,16);
  for(let i=0;i<7;i++)step('p2',0,0);
  const a=state.arenas[0];
  if(!a?.events.some(e=>e.kind==='miss' && e.mover==='p2') || !a.items[0]?.vz || a.items[0].holders.length)
    throw Error('Early grip did not leave the carton in flight');
  return frames;
}
