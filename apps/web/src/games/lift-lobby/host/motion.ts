import { crewGesture, crewIndex } from './crew-motion';
import { carryMode, eventsOf, gripPoint } from '../src/feedback';
import type { LiftEvent } from '../src/feedback';
import { FURNITURE } from '../src/stages';
import type { Arena, Load, Mover, Point } from '../src/types';

export interface Joint extends Point { z: number }
export interface Limb { root: Joint; bend: Joint; tip: Joint; open: boolean }
export interface Rig { center: Joint; angle: number; arms: [Limb,Limb]; legs: [Limb,Limb] }
interface Gait { at: Point; angle: number; feet: [Point,Point]; start: Point; step: number; side: 0|1; tick:number; height:number; grip?: { id:number; lift:number; angle:number; reach:number } }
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
  const mode=carryMode(arena,item), heavy=FURNITURE[item.kind].heavy;
  const height=heavy ? .27 : .51;
  let z=item.z;
  if (mode==='carried' || mode==='dolly') {
    const lift=recent(arena,tick,e=>e.item===item.id && e.kind==='lift');
    const catchEvent=lift && recent(arena,tick,e=>e.kind==='catch' && e.item===item.id && e.tick===lift.tick);
    const heldHeight=mode==='dolly' ? .26 : height;
    z=catchEvent ? mix(catchEvent.z??heldHeight,heldHeight,ease((tick-catchEvent.tick)/8))
      : heldHeight*(lift ? ease((tick-lift.tick-4)/10) : 1);
  } else {
    const event=recent(arena,tick,e=>e.item===item.id && ['land','throw','lift','transfer'].includes(e.kind));
    if (event?.kind==='throw' && item.z>0) z+=height*(1-ease((tick-event.tick)/12));
    if (event?.kind==='land' && event.mover!==null) z+=height*(1-ease((tick-event.tick)/7));
  }
  const delivery=item.delivered ? recent(arena,tick,e=>e.item===item.id && e.kind==='delivery') : undefined;
  const opacity=item.delivered ? delivery ? 1-ease((tick-delivery.tick-9)/9) : 0 : 1;
  return {z,mode,opacity};
}
export function makeMotion(reduced:boolean) {
  const gaits=new Map<string,Gait>();
  let lastTick=-1;
  return (arena:Arena,mover:Mover,tick:number):Rig => {
    if (tick<lastTick) gaits.clear();
    lastTick=tick;
    const held=arena.items.find(i=>i.id===mover.holding);
    const action=recent(arena,tick,e=>e.mover===mover.id &&
      ['release','throw','catch','grip','miss','fold'].includes(e.kind));
    const age=action ? tick-action.tick : Infinity;
    const released=action?.kind==='release' && age<14;
    const target=held ?? (released ? arena.items.find(i=>i.id===action.item) : undefined);
    const active=!!target;
    // Release describes the source handle, even when the load transfers or a
    // replacement immediately moves it. End the gesture when the mover teleports.
    const handle=released && !held && dist(action,mover)<=1.25 ? action
      : held ? gripPoint(held,mover) : undefined;
    const reaching=action && (action.kind==='miss' || action.kind==='fold') && age<15;
    const aim=handle ?? (reaching ? action : undefined);
    const desiredAngle=aim && dist(aim,mover)>.05 ? Math.atan2(aim.y-mover.y,aim.x-mover.x) : mover.angle;
    let g=gaits.get(mover.id);
    const elapsed=g ? Math.max(0,tick-g.tick) : 1;
    const delta=g ? Math.atan2(Math.sin(desiredAngle-g.angle),Math.cos(desiredAngle-g.angle)) : 0;
    const angle=g && !reduced ? g.angle+Math.sign(delta)*Math.min(Math.abs(delta),elapsed*.32) : desiredAngle;
    const solo=held && carryMode(arena,held)==='waiting';
    const weight=held && FURNITURE[held.kind].heavy;
    const lean=handle ? Math.min(.35,Math.max(0,dist(mover,handle)-.56)) : 0;
    const origin=local(mover,angle,lean,0,0);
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
    g.at=origin;g.angle=angle;g.tick=tick;
    const liftFoot=reduced ? 0 : travel>.0001 ? Math.sin(g.step*Math.PI)*(weight ? .10 : .16) : Math.max(0,g.height-elapsed*.027);
    g.height=liftFoot;
    const impact=held && recent(arena,tick,e=>e.kind==='impact' && e.item===held.id);
    const brace=impact && (!impact.end || impact.end===handle?.end) ? 1-ease((tick-impact.tick)/15) : 0;
    const bend=solo ? .13 : weight ? .08 : 0;
    const pickup=action && (action.kind==='grip' || action.kind==='catch') ? 1-ease((age-3)/10) : 0;
    const tossPrep=action?.kind==='throw' ? 1-ease(age/3) : 0;
    const crouch=bend+brace*.14+pickup*.18+tossPrep*.10+(released ? .19*(1-ease((age-6)/8)) : 0);
    const center=local(origin,angle,(active ? .04 : 0)+brace*.05,0,-crouch+liftFoot*.15);
    const savedGrip=target && g.grip?.id===target.id ? g.grip : undefined;
    const restHeight=target && FURNITURE[target.kind].heavy ? .52 : .31;
    const liftHeight=held ? loadPose(arena,held,tick).z : (savedGrip?.lift??0)*(1-ease(age/7));
    const targetZ=restHeight+liftHeight;
    if (held && handle) g.grip={id:held.id,lift:liftHeight,angle:held.angle,reach:dist(handle,mover)};
    const gripAngle=(released ? savedGrip?.angle : undefined)??target?.angle??angle;
    const gait = g;
    const delivery=recent(arena,tick,e=>e.kind==='delivery' && dist(e,mover)<3.4);
    const signatureAge=delivery ? tick-delivery.tick : tick;
    const signature=!reduced && mover.connected && !active && !reaching && age>=14 && travel<.001
      && signatureAge<(delivery ? 33 : 52);
    function arm(side:number):Limb {
      const shoulder=local(center,angle,.01,side*.24,center.z+1.04);
      const loose=local(center,angle,.025+side*(gait.side===0 ? 1 : -1)*liftFoot,side*.31,center.z+.66);
      let tip=loose,open=true;
      if (handle && target) {
        // The two glove centres straddle the accepted grip along the item's edge.
        const tangent=FURNITURE[target.kind].heavy || handle.end ? gripAngle+Math.PI/2 : gripAngle;
        const handOrder=Math.cos(tangent-(angle+Math.PI/2))>=0 ? 1 : -1;
        const contact=local(handle,tangent,side*.16*handOrder,0,targetZ);
        let reach=1;
        if (released) reach=(1-ease((age-7)/7))*(1-ease((dist(handle,mover)-(savedGrip?.reach??.96))/.30));
        else if (action?.kind==='grip') reach=ease((age+1)/4);
        tip=blend(loose,contact,reach);open=released ? age>=7 : action?.kind==='grip' && age<3;
      } else if (reaching) {
        const extent=Math.sin(clamp((age+1)/15)*Math.PI);
        tip=blend(loose,local(center,angle,.58,side*.21,center.z+.72),extent);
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
      const tip={...foot,z:idx===gait.side ? liftFoot : 0};
      const knee=blend(root,tip,.47);
      return {root,bend:local(knee,angle,.065+crouch*.32,0,knee.z),tip,open:false};
    }
    return {center,angle,arms:[arm(-1),arm(1)],legs:[leg(-1),leg(1)]};
  };
}
