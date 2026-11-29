import { crewGesture, crewIndex } from './crew-motion';
import { carryMode, eventsOf, gripPoint, gripPoint3D } from '../src/feedback';
import type { LiftEvent } from '../src/feedback';
import { transformPoint } from '../src/volume';
import { FURNITURE } from '../src/stages';
import type { Arena, Load, Mover, Point } from '../src/types';

export interface Joint extends Point { z: number }
export interface Limb { root: Joint; bend: Joint; tip: Joint; open: boolean }
export interface Rig { center: Joint; angle: number; torsoTurn?:number; arms: [Limb,Limb]; legs: [Limb,Limb] }
interface Gait { at: Point; angle: number; feet: [Point,Point]; start: Point; step: number; side: 0|1; tick:number; height:number; backSteps?:number; grip?: { id:number; angle:number; reach:number } }
export const clamp = (v:number) => Math.min(1,Math.max(0,v));
const ease = (v:number) => { const t=clamp(v); return t*t*(3-2*t); };
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
const blend = (a:Joint,b:Joint,t:number):Joint => ({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),z:mix(a.z,b.z,t)});
const dist = (a:Point,b:Point) => Math.hypot(a.x-b.x,a.y-b.y);
export function local(at:Point,angle:number,forward:number,side:number,z:number):Joint {
  return {x:at.x+Math.cos(angle)*forward-Math.sin(angle)*side,
    y:at.y+Math.sin(angle)*forward+Math.cos(angle)*side,z};
}
function recent(arena:Arena,tick:number,match:(e:LiftEvent)=>boolean) {
  return eventsOf(arena).findLast(e=>tick>=e.tick && tick-e.tick<=38 && match(e));
}
export function loadPose(arena:Arena,item:Load,tick:number) {
  const mode=carryMode(arena,item);
  const z=item.z;
  const delivery=item.delivered ? recent(arena,tick,e=>e.item===item.id && e.kind==='delivery') : undefined;
  const opacity=item.delivered ? delivery ? 1-ease((tick-delivery.tick-9)/9) : 0 : 1;
  return {z,mode,opacity};
}
function losingFooting(mover:Mover,age:number,reduced:boolean):Rig {
  const angle=mover.angle,center={x:mover.x,y:mover.y,z:mover.z??0};
  // Open hands brace against the air; knees fold in under the body as the feet lose support.
  const reaction=reduced ? 1 : ease(age/10);
  const at=(fore:number,side:number,height:number)=>local(center,angle,fore,side,center.z+height);
  function arm(sign:number):Limb {
    return {root:at(.01,sign*.24,1.04),bend:at(-.06,sign*(.30+.12*reaction),.91+.20*reaction),
      tip:at(.13,sign*(.34+.16*reaction),.73+.53*reaction),open:true};
  }
  function leg(sign:number):Limb {
    return {root:at(0,sign*.143,.62),bend:at(.08+.16*reaction,sign*.17,.34+.10*reaction),
      tip:at(-.13*reaction,sign*.21,.015+.18*reaction),open:false};
  }
  return {center,angle,arms:[arm(-1),arm(1)],legs:[leg(-1),leg(1)]};
}
export function makeMotion(reduced:boolean) {
  const gaits=new Map<string,Gait>();
  let lastTick=-1;
  return (arena:Arena,mover:Mover,tick:number,stage=1):Rig => {
    if (tick<lastTick) gaits.clear();
    lastTick=tick;
    if(mover.fall) {
      gaits.delete(mover.id);
      return losingFooting(mover,tick-mover.fall.since,reduced);
    }
    const held=arena.items.find(i=>i.id===mover.holding);
    const action=recent(arena,tick,e=>e.mover===mover.id &&
      ['release','throw','catch','grip','miss','fold'].includes(e.kind));
    const age=action ? tick-action.tick : Infinity;
    const released=action?.kind==='release' && age<14;
    const target=held ?? (released ? arena.items.find(i=>i.id===action.item) : undefined);
    const active=!!target;
    // Release describes the source handle, even when the load transfers or a
    // replacement immediately moves it. End the gesture when the mover teleports.
    const heldGrip=held ? gripPoint3D(held,mover) : undefined;
    const handle=released && !held && dist(action,mover)<=1.25 ? action
      : heldGrip;
    const reaching=action && (action.kind==='miss' || action.kind==='fold') && age<15;
    const airborneMiss=reaching && action.kind==='miss' ? arena.items.find(i=>i.vz!==0 && dist(mover,i)<2.2) : undefined;
    const solo=held && carryMode(arena,held)==='waiting';
    const farEnd=solo && heldGrip ? transformPoint(held,-heldGrip.end*held.w/2,0,.52) : undefined;
    const aim=farEnd ?? handle ?? (reaching ? airborneMiss ?? action : undefined);
    const desiredAngle=aim && dist(aim,mover)>.05 ? Math.atan2(aim.y-mover.y,aim.x-mover.x) : mover.angle;
    let g=gaits.get(mover.id);
    const elapsed=g ? Math.max(0,tick-g.tick) : 1;
    const delta=g ? Math.atan2(Math.sin(desiredAngle-g.angle),Math.cos(desiredAngle-g.angle)) : 0;
    const angle=g && !reduced ? g.angle+Math.sign(delta)*Math.min(Math.abs(delta),elapsed*.32) : desiredAngle;
    const weight=held && FURNITURE[held.kind].heavy;
    const lean=handle ? Math.min(.35,Math.max(0,dist(mover,handle)-.56)) : 0;
    const floor=mover.z??0;
    const origin=local(mover,angle,lean,0,floor);
    const feetAngle=angle;
    const neutral=(side:number) => local(origin,feetAngle,side*.035,side*(weight ? .177 : .142),0);
    if (!g || dist(origin,g.at)>1.6) {
      const feet:[Point,Point]=[neutral(-1),neutral(1)];
      g={at:origin,angle,feet,start:feet[0],step:0,side:0,tick,height:0};gaits.set(mover.id,g);
    }
    const dx=origin.x-g.at.x,dy=origin.y-g.at.y;
    const distance=Math.hypot(dx,dy);
    const turn=Math.atan2(Math.sin(angle-g.angle),Math.cos(angle-g.angle));
    const travel=distance+Math.abs(turn)*.15;
    const stride=weight ? .29 : .36;
    g.step+=travel/stride;
    if (g.step>=1) {
      const landing=neutral(g.side===0 ? -1 : 1);
      const advance=Math.min(.17,distance*2.8);
      g.feet[g.side]={x:landing.x+dx/(distance||1)*advance,y:landing.y+dy/(distance||1)*advance};
      g.side=g.side===0 ? 1 : 0;g.start=g.feet[g.side];g.step%=1;
    }
    const swing=neutral(g.side===0 ? -1 : 1);
    const advance=Math.min(.23,distance*3.3);
    const t=ease(g.step);
    if (travel>.0001) g.feet[g.side]={x:mix(g.start.x,swing.x+dx/(distance||1)*advance,t),
      y:mix(g.start.y,swing.y+dy/(distance||1)*advance,t)};
    const backwards=weight && !solo && dx*Math.cos(angle)+dy*Math.sin(angle)<-.012;
    g.backSteps=backwards ? (g.backSteps??0)+elapsed : 0;
    g.at=origin;g.angle=angle;g.tick=tick;
    const liftFoot=reduced ? 0 : travel>.0001 ? Math.sin(g.step*Math.PI)*(weight ? .10 : .16) : Math.max(0,g.height-elapsed*.027);
    g.height=liftFoot;
    const impact=held && recent(arena,tick,e=>e.kind==='impact' && e.item===held.id);
    const snag=held?.snag;
    const blockedEnd=snag && (!snag.end || snag.end===handle?.end);
    const brace=snag ? blockedEnd ? 1 : .46 : impact && (!impact.end || impact.end===handle?.end) ? 1-ease((tick-impact.tick)/15) : 0;
    const pairLift=weight && held.holders.length===2 && recent(arena,tick,e=>e.kind==='lift' && e.item===held.id);
    const takingWeight=pairLift ? 1-ease((tick-pairLift.tick)/12) : 0;
    const bend=solo ? .19 : weight ? .055+takingWeight*.16 : 0;
    const end=heldGrip?.end??1;
    const backwardBeat=(g.backSteps%54)/54;
    // Turn the upper body toward the route while both gloves stay locked on the rail.
    const torsoTurn=reduced ? 0 : stage===1 && backwards ? end*1.05*Math.sin(Math.PI*backwardBeat)**2 : 0;
    const pickup=action && (action.kind==='grip' || action.kind==='catch') ? 1-ease((age-3)/10) : 0;
    const tossPrep=action?.kind==='throw' ? 1-ease(age/3) : 0;
    const lowering=held?.lowering;
    const lowerBend=lowering ? .19*ease((7-lowering.remaining)/6) : released ? .19*(1-ease((age-6)/8)) : 0;
    const crouch=bend+brace*.14+pickup*.18+tossPrep*.10+lowerBend;
    const lateral=weight ? end*(solo ? .075 : takingWeight*.09) : 0;
    const center=local(origin,angle,(active ? .04 : 0)+brace*.085,lateral,floor-crouch+liftFoot*.15);
    if(!reduced && action?.kind==='catch' && held && age<13) {
      const incoming=action.incoming;
      if(incoming) {
        const length=Math.hypot(incoming.x,incoming.y);
        const recoil=.19*Math.sin(Math.PI*clamp((age+2)/15));
        if(length>.001) {center.x+=incoming.x/length*recoil;center.y+=incoming.y/length*recoil;}
      }
    }
    const savedGrip=target && g.grip?.id===target.id ? g.grip : undefined;
    const restHeight=target && FURNITURE[target.kind].heavy ? .52 : .31;
    const targetZ=heldGrip?.z ?? (released ? action.z : undefined) ?? (target?.z??floor)+restHeight;
    if (held && handle) g.grip={id:held.id,angle:held.angle,reach:dist(handle,mover)};
    const gripAngle=(released ? savedGrip?.angle : undefined)??target?.angle??angle;
    const gait = g;
    const delivery=recent(arena,tick,e=>e.kind==='delivery' && dist(e,mover)<3.4);
    const signatureAge=delivery ? tick-delivery.tick : tick;
    const signature=!reduced && mover.connected && !active && !reaching && age>=14 && travel<.001
      && signatureAge<(delivery ? 33 : 52);
    function arm(side:number):Limb {
      const shoulder=local(center,angle+torsoTurn,.01,side*.24,center.z+1.04);
      const loose=local(center,angle,.025+side*(gait.side===0 ? 1 : -1)*liftFoot,side*.31,center.z+.66);
      let tip=loose,open=true;
      if (handle && target) {
        // The two glove centres straddle the accepted grip along the item's edge.
        const tangent=FURNITURE[target.kind].heavy || handle.end ? gripAngle+Math.PI/2 : gripAngle;
        const handOrder=Math.cos(tangent-(angle+Math.PI/2))>=0 ? 1 : -1;
        const offset=side*.16*handOrder;
        let contact=local(handle,tangent,offset,0,targetZ);
        if (held && heldGrip) {
          // Both gloves stay on the pitched/rolled rail, including its vertical component.
          const across=FURNITURE[held.kind].heavy || !!handle.end;
          const delta=transformPoint({...held,x:0,y:0,z:0},across?0:offset,across?offset:0,0);
          contact={x:heldGrip.x+delta.x,y:heldGrip.y+delta.y,z:heldGrip.z+delta.z};
        }
        let reach=1;
        if (released) reach=(1-ease((age-7)/7))*(1-ease((dist(handle,mover)-(savedGrip?.reach??.96))/.30));
        else if (!lowering && action?.kind==='grip') reach=ease((age+1)/4);
        tip=blend(loose,contact,reach);open=released || (!lowering && action?.kind==='grip' && age<3);
      } else if (reaching) {
        const extent=Math.sin(clamp((age+1)/15)*Math.PI);
        if(action.kind==='fold' && side===1) {
          const reach=Math.min(.75,dist(center,action));
          tip=blend(loose,local(center,angle,reach,-.04,floor+.89),extent);
        } else if(action.kind==='miss') {
          const height=airborneMiss ? Math.min(1.32,Math.max(.70,airborneMiss.z+.23)) : .76;
          tip=blend(loose,local(center,angle,.58,side*(.18+.14*extent),floor+height),extent);
        }
      } else if (action?.kind==='throw' && age<13) {
        const throwing=arena.items.find(i=>i.id===action.item);
        const from=throwing ? gripPoint({...throwing,x:action.x,y:action.y},mover) : mover;
        const windup=local(from,angle,0,side*.16,.78);
        const stretched=local(center,angle,.74,side*.19,center.z+1.18);
        tip=age<3 ? blend(windup,stretched,ease(age/3)) : blend(stretched,loose,ease((age-3)/10));
        open=age>=2;
      } else if (signature) {
        const gesture=crewGesture(crewIndex(mover),side,signatureAge,!!delivery);
        tip=blend(loose,local(center,angle,gesture.forward,gesture.side,center.z+gesture.height),gesture.weight);
      }
      const elbow=blend(shoulder,tip,.50);
      const bend=local(elbow,angle,-.11,side*.09,elbow.z-.10);
      return {root:shoulder,bend,tip,open};
    }
    function leg(side:number):Limb {
      const idx=side===-1 ? 0 : 1;
      const root=local(center,angle,0,side*.143,center.z+.62);
      const foot=gait.feet[idx];
      const tip={...foot,z:floor+(idx===gait.side ? liftFoot : 0)};
      const knee=blend(root,tip,.47);
      return {root,bend:local(knee,angle,.065+crouch*.32,0,knee.z),tip,open:false};
    }
    return {center,angle,torsoTurn,arms:[arm(-1),arm(1)],legs:[leg(-1),leg(1)]};
  };
}
