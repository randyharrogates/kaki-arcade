import { equipmentActive } from '../src/service-equipment';
import { eventsOf } from '../src/feedback';
import { FURNITURE } from '../src/stages';
import { add, white } from './gpu';
import { makeTransforms, origin } from './transforms';
import type { Queue } from './gpu';
import type { Arena, Kind, Load, Rect, Stage } from '../src/types';
import type { Joint } from './motion';
import type { Vector } from './transforms';

export const movingParts:Partial<Record<Kind,string>> = {sofa:'cushions',fan:'head',box:'flap',table:'top'};
const amber:Vector=[1,.72,.25], ivory:Vector=[1,.95,.76], warning:Vector=[.93,.28,.15];
const tools=makeTransforms();
const partTools=makeTransforms();
const limit=(value:number)=>Math.max(0,Math.min(1,value));
const ease=(value:number)=>{const t=limit(value);return t*t*(3-2*t);};
const radiansBetween=(current:number,target:number)=>Math.atan2(Math.sin(target-current),Math.cos(target-current));
const isInside=(x:number,y:number,r?:Rect)=>Boolean(r && x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h);

const latestContact=(arena:Arena,item:Load)=>eventsOf(arena).findLast(e=>e.item===item.id && (e.kind==='land' || e.kind==='impact'));
export function cargoResponse(arena:Arena,item:Load,tick:number,reduced:boolean) {
  const event=latestContact(arena,item);
  if(reduced || !event || tick<event.tick || tick-event.tick>25) return 0;
  const age=tick-event.tick;
  const weight=event.kind==='impact' ? 1 : event.mover!==null ? .28 : .34+.66*limit((event.fallSpeed??.12)/.23);
  return weight*Math.sin(age*.39)*Math.exp(-age*.14);
}

export function truckFinish(arena:Arena,tick:number,reduced:boolean) {
  const age=arena.finishTick===null ? -1 : tick-arena.finishTick;
  if(age<0) return {dip:0,closed:0};
  if(age>=32 || reduced) return {dip:0,closed:1};
  const delivery=eventsOf(arena).findLast(e=>e.kind==='delivery');
  const last=arena.items.find(i=>i.id===delivery?.item);
  const heavy=last!==undefined && FURNITURE[last.kind].heavy;
  const dip=age>23 ? 0 : -(heavy?.175:.092)*Math.sin(age*.29)*Math.exp(-age*.15);
  const closed=ease((age-7)/25);
  return {dip,closed};
}

export function foldPhase(arena:Arena,tick:number,reduced:boolean) {
  if(!arena.folded) return 0;
  const start=eventsOf(arena).findLast(e=>e.kind==='fold');
  return reduced || !start ? 4 : Math.min(4,1+Math.floor(Math.max(0,tick-start.tick)/4));
}

interface Wheel {bodyAngle:number;x:number;y:number;z:number;tick:number;heading:number;spin:number}
export function wheelTravel(previous:Wheel|undefined,item:Load,tick:number,wet:boolean,reduced:boolean,grounded:boolean):Wheel {
  const reset={bodyAngle:item.angle,x:item.x,y:item.y,z:item.z,tick,heading:item.angle,spin:0};
  if(reduced || !previous || tick<previous.tick || tick-previous.tick>12) return reset;
  const elapsed=tick-previous.tick,dx=item.x-previous.x,dy=item.y-previous.y,distance=Math.hypot(dx,dy);
  if(distance>1.2) return reset; // Service lift, replay jump or a replaced item.
  const next={...reset,heading:previous.heading,spin:previous.spin};
  if(!grounded || item.vz!==0 || item.lowering) {next.heading+=item.angle-previous.bodyAngle;return next;}
  if(!elapsed || distance<.0001) return next;
  const direction=Math.atan2(dy,dx);
  // A caster is pulled into line. Sideways travel in the wet produces a smaller wheel rotation.
  next.heading+=radiansBetween(previous.heading,direction)*(1-Math.exp(-elapsed*(wet?.12:.42)));
  const rolling=wet ? Math.cos(direction-next.heading) : 1;
  next.spin=(previous.spin+distance*rolling/.091)%(Math.PI*2);
  return next;
}

export function makePropMotion(stage:Stage) {
  const wheels=new Map<number,Wheel>();
  const product=new Float32Array(16);
  function articulated(solid:Queue,name:string,body:Load,pivot:Joint,pitch:number,roll:number,sz:number,lift:number,opacity:number) {
    const parent=tools.pose(body,body.angle,body.pitch,body.roll);
    const child=partTools.pose(origin,0,pitch,roll,1,1,sz);
    for(let i=0;i<3;i++)
      child[12+i]=([pivot.x,pivot.y,pivot.z+lift][i]??0)-(child[i]??0)*pivot.x-(child[4+i]??0)*pivot.y-(child[8+i]??0)*pivot.z;
    compose(solid,name,parent,child,opacity);
  }
  function compose(solid:Queue,name:string,parent:Float32Array,child:Float32Array,opacity:number) {
    // Multiplying the local hinge matrix by the cargo matrix also preserves an elevated or tilted grip.
    for(let col=0;col<4;col++) for(let row=0;row<4;row++) {
      const k=col*4;
      product[k+row]=(parent[row]??0)*(child[k]??0)+(parent[4+row]??0)*(child[k+1]??0)+
        (parent[8+row]??0)*(child[k+2]??0)+(parent[12+row]??0)*(child[k+3]??0);
    }
    add(solid,name,product,white,false,opacity);
  }

  function cargo(solid:Queue,arena:Arena,item:Load,body:Load,tick:number,reduced:boolean,opacity:number,grounded:boolean) {
    const part=movingParts[item.kind];
    if(part) {
      const value=cargoResponse(arena,item,tick,reduced);
      const name='furniture-'+item.kind+'-'+part;
      if(!value) add(solid,name,tools.pose(body,body.angle,body.pitch,body.roll),white,false,opacity);
      else if(item.kind==='sofa') articulated(solid,name,body,{x:0,y:0,z:.54},0,0,1-value*.30,-value*.025,opacity);
      else if(item.kind==='fan') articulated(solid,name,body,{x:0,y:0,z:1.04},value*.23,value*.19,1,0,opacity);
      else if(item.kind==='box') articulated(solid,name,body,{x:item.w*.49,y:0,z:.82},Math.max(0,value)*.54,0,1,0,opacity);
      else {
        const event=latestContact(arena,item);
        const corner=event?.kind==='impact' ? event.localContact : undefined;
        const pitch=corner ? Math.sign(corner.x)*.052 : 0,roll=corner ? -Math.sign(corner.y)*.075 : 0;
        articulated(solid,name,body,{x:0,y:0,z:.83},pitch*value,roll*value,1,0,opacity);
      }
    }
    if(!FURNITURE[item.kind].rolls) return;
    const wet=!equipmentActive(arena,tick) && isInside(item.x,item.y,stage.wet);
    const wheel=wheelTravel(wheels.get(item.id),item,tick,wet,reduced,grounded);
    wheels.set(item.id,wheel);
    function caster(x:number,y:number) {
      const yaw=wheel.heading-item.angle, parent=tools.pose(body,body.angle,body.pitch,body.roll);
      const pin={x,y,z:.093},axle={x:x-Math.cos(yaw)*.038,y:y-Math.sin(yaw)*.038,z:pin.z};
      compose(solid,'caster-fork',parent,partTools.pose(pin,yaw),opacity);
      compose(solid,'caster-wheel',parent,partTools.pose(axle,yaw,wheel.spin),opacity);
    }
    if(item.kind==='chair') {
      for(let i=0;i<5;i++) caster(item.w*.37*Math.cos(i*Math.PI*2/5),-item.h*.37*Math.sin(i*Math.PI*2/5));
    } else {
      for(const sx of [-1,1]) for(const sy of [-1,1]) caster(sx*item.w*.35,sy*item.h*.35);
    }
  }

  function fixtures(solid:Queue,arena:Arena,tick:number,reduced:boolean) {
    const {pose,rod}=tools, events=eventsOf(arena);
    const line=(a:Joint,b:Joint,r:number,c:Vector)=>{add(solid,'round',rod(a,b,r),c);};
    const truck=stage.truck,{dip,closed}=truckFinish(arena,tick,reduced);
    const hinge={x:truck.x+truck.w/2,y:truck.y+truck.h,z:.16},angle=closed*Math.PI*.49;
    add(solid,'stage-'+String(stage.id)+'-chassis',pose({x:0,y:0,z:dip}));
    // The exported tailgate sits in world coordinates. Hold its across-bed hinge fixed during rotation.
    const c=Math.cos(angle),s=Math.sin(angle);
    add(solid,'stage-'+String(stage.id)+'-tailgate',pose({x:0,y:hinge.y*(1-c)+hinge.z*s,
      z:dip+hinge.z*(1-c)-hinge.y*s},0,0,angle));
    if(tick>=0 && tick<120 && arena.finishTick===null) {
      const z=reduced?1.1:.60+.65*ease(tick/16),x=truck.x+.7,y=truck.y+truck.h*.53;
      line({x,y,z:z+.6},{x,y,z},.077,amber);
      for(const dx of [-.29,.29]) line({x:x+dx,y,z:z+.26},{x,y,z},.069,ivory);
    }
    if(stage.fold) {
      const phase=foldPhase(arena,tick,reduced),angle=([0,21,43,66,86][phase]??86)*Math.PI/180;
      const {x,y,w,h}=stage.fold;
      // The latch is fixed just beyond the seam on the exposed face of the returning leaf.
      const length=(h-.28)*.5,above=.09;
      const at={x:x+w*.5,y:y+.17+1.06*length*Math.cos(angle)+above*Math.sin(angle),
        z:.90+.94*length*Math.sin(angle)+above*Math.cos(angle)};
      add(solid,'block',pose(at,0,0,-angle,.22,.075,.045),amber);
    }
    const transfer=events.findLast(e=>e.kind==='blocked'||e.kind==='transfer');
    if(stage.lift && transfer && tick>=transfer.tick && tick-transfer.tick<54) {
      const source=isInside(transfer.x,transfer.y,stage.lift.entry)?stage.lift.entry:stage.lift.exit;
      const destination=source===stage.lift.entry?stage.lift.exit:stage.lift.entry;
      const age=tick-transfer.tick;
      for(const pad of [source,destination]) {
        const x=pad.x+pad.w/2,y=pad.y+pad.h/2,z=.15;
        if(transfer.kind==='blocked' && pad===destination) {
          for(const sign of [-1,1]) line({x:x-.55,y:y-.45*sign,z},{x:x+.55,y:y+.45*sign,z},.082,warning);
        } else {
          const direction=Math.sign(destination.x-source.x)||1;
          const progress=reduced?0:((age%21)/21-.5)*.50;
          const bright=transfer.kind==='transfer' && (reduced || (pad===source?age<15:age>=10));
          for(const side of [-.37,.37]) for(const end of [-1,1]) {
            const cx=x+side+progress*direction;
            line({x:cx-.21*direction,y:y+end*.39,z},{x:cx+.14*direction,y,z},bright?.067:.041,bright?amber:ivory);
          }
        }
      }
    }
    if(stage.id===6) {
      const piano=arena.items.find(i=>i.kind==='piano'&&!i.delivered);
      const table=arena.items.find(i=>i.kind==='table'&&!i.delivered);
      const cue=events.findLast(e=>e.kind==='unlock'||(e.kind==='miss' && e.item===piano?.id));
      if(!piano||!cue||tick<cue.tick||tick-cue.tick>65) return;
      const age=tick-cue.tick;
      if(table && cue.kind==='miss') {
        const z=table.z+1.25+(reduced?0:.16*Math.sin(age*.17));
        line({x:table.x,y:table.y,z:z+.45},{x:table.x,y:table.y,z},.068,amber);
        for(const side of [-1,1]) line({x:table.x+side*.24,y:table.y,z:z+.20},{x:table.x,y:table.y,z},.063,ivory);
      } else if(!table && cue.kind==='unlock') {
        for(const end of [-1,1]) {
          const d=end*piano.w*.51,x=piano.x+d*Math.cos(piano.angle),y=piano.y+d*Math.sin(piano.angle);
          const z=piano.z+.7+(reduced?0:.34*Math.sin(Math.PI*limit(age/26)));
          add(solid,'round',pose({x,y,z},0,0,0,.108,.108,.108),amber);
        }
      }
    }
  }
  return {cargo,fixtures};
}
