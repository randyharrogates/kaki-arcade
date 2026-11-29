import type {Kind, Point} from './stages';
import type {Staircase} from './stairs';

export const balconyMouth = {x:-20.8,y:11.22,z:2.4};
export const receivingMat = {x:-20.8,y:7.55};
export const laundryStairs:Staircase = {
  x:-16.35,y:4.55,dx:-1,dy:0,width:3.34,run:2.63,landing:2.55,rise:2.4,steps:14,
};

export function onReceivingMat(mover:Point & {z?:number},stage:number) {
  return stage===10 && (mover.z??0)<.1 && Math.hypot(mover.x-receivingMat.x,mover.y-receivingMat.y)<.84;
}

export function atBalconyMouth(mover:Point & {z?:number},stage:number) {
  return stage===10 && (mover.z??0)>=balconyMouth.z-.06
    && Math.abs(mover.x-balconyMouth.x)<.93 && Math.abs(mover.y-balconyMouth.y)<.68;
}

export function balconyHandoff(stage:number,mover:Point & {z?:number},item:Point & {kind:Kind}) {
  if(!atBalconyMouth(mover,stage) || (item.kind!=='box' && item.kind!=='crate')) return;
  // A short underarm pass reaches the receiving mat at the lower porter's hand height.
  // Gravity, obstructions, catching and the landing still use the normal cargo rules.
  return {vx:(receivingMat.x-item.x)/28,vy:(receivingMat.y-item.y)/28,vz:.042};
}
