import type { Arena, Mover } from '../src/types';
import { FURNITURE } from '../src/stages';
import type { Joint, Rig } from './motion';

interface Step {
  id:string; tick:number; x:number; y:number; vx:number; vy:number;
  leanX:number; leanY:number; drag:number; nextPuff:number;
}
interface Puff extends Joint { seat:number; born:number; vx:number; vy:number }
export interface Dust extends Joint { radius:number; opacity:number }

/** One tracker per local arena, bounded by the eight controller seats. Both the
 * camera and animation may skip ticks, so speeds are measured in metres per tick. */
export function makeFootwork(reduced:()=>boolean,lower:boolean) {
  const steps:(Step|undefined)[]=Array.from({length:8});
  let puffs:Puff[]=[];
  function update(arena:Arena,mover:Mover,rig:Rig,tick:number,yaw:number) {
    const rest={pitch:0,roll:0};
    const seat=mover.seat-1;
    if(seat<0||seat>=steps.length) return rest;
    if(reduced() || !mover.connected) {
      if(steps[seat]) puffs=puffs.filter(p=>p.seat!==seat);
      steps[seat]=undefined;
      return rest;
    }
    const state=steps[seat];
    const elapsed=state ? tick-state.tick : 0;
    const reset=state?.id!==mover.id || elapsed<0 || elapsed>5 ||
      Math.hypot(mover.x-state.x,mover.y-state.y)>Math.max(1,elapsed*.12);
    if(reset) {
      steps[seat]={id:mover.id,tick,x:mover.x,y:mover.y,vx:0,vy:0,leanX:0,leanY:0,drag:0,nextPuff:tick};
      puffs=puffs.filter(p=>p.seat!==seat);
      return rest;
    }
    if(elapsed>0) {
      const vx=(mover.x-state.x)/elapsed,vy=(mover.y-state.y)/elapsed;
      const speed=Math.hypot(vx,vy),ax=vx-state.vx,ay=vy-state.vy;
      const previousSpeed=Math.hypot(state.vx,state.vy);
      const impulse=Math.hypot(ax,ay);
      const retained=Math.pow(.78,elapsed);
      state.leanX=state.leanX*retained+ax*2.2;
      state.leanY=state.leanY*retained+ay*2.2;
      const held=mover.holding===null ? undefined : arena.items[mover.holding];
      const heavy=held && FURNITURE[held.kind].heavy;
      state.drag=heavy ? state.drag+speed*elapsed : 0;
      if(!lower && tick>=state.nextPuff && (impulse>.041 || state.drag>.70)) {
        const v=previousSpeed>speed ? {x:state.vx,y:state.vy} : {x:vx,y:vy};
        const length=Math.hypot(v.x,v.y);
        if(length>.014) {
          const footA=rig.legs[0].tip,footB=rig.legs[1].tip;
          const boot=footA.z<footB.z ? footA : footB;
          const dx=v.x/length,dy=v.y/length;
          puffs.push({seat,born:tick,x:boot.x-dx*.14,y:boot.y-dy*.14,z:mover.z??0,vx:-dx,vy:-dy});
          state.nextPuff=tick+10;state.drag=0;
        }
      }
      Object.assign(state,{x:mover.x,y:mover.y,vx,vy,tick});
    }
    const magnitude=Math.hypot(state.leanX,state.leanY);
    const scale=magnitude>.18 ? .18/magnitude : 1;
    const x=state.leanX*scale,y=state.leanY*scale;
    // Lean around the hips. Leave boot soles and gripping gloves pinned to world contacts.
    for(const arm of rig.arms) {
      arm.root.x+=x*.45;arm.root.y+=y*.45;
      arm.bend.x+=x*.22;arm.bend.y+=y*.22;
    }
    rig.center={...rig.center,x:rig.center.x-x*.59,y:rig.center.y-y*.59};
    return {pitch:x*Math.cos(yaw)+y*Math.sin(yaw),roll:x*Math.sin(yaw)-y*Math.cos(yaw)};
  }
  function draw(tick:number,emit:(dust:Dust)=>void) {
    if(!puffs.length)return;
    if(reduced()) {puffs=[];return;}
    puffs=puffs.filter(p=>tick>=p.born && tick-p.born<15);
    for(const p of puffs) {
      const t=(tick-p.born+1)/15;
      for(let lobe=0;lobe<2;lobe++) {
        const side=lobe===0 ? -.06 : .08;
        emit({x:p.x+p.vx*(.26*t+lobe*.10)-p.vy*side,y:p.y+p.vy*(.26*t+lobe*.10)+p.vx*side,
          z:p.z+.052+t*(lobe===0?.18:.12),radius:(lobe===0?.14:.10)*(.65+t*.75),opacity:(1-t)*.83});
      }
    }
  }
  return {update,draw};
}
