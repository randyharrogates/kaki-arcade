import type {Point} from '../src/stages';
import {add,type Queue} from './gpu';
import {makeTransforms,type Vector} from './transforms';

export const iron:Vector=[.16,.25,.27], brass:Vector=[.90,.65,.29], porcelain:Vector=[.94,.88,.72];
export const steel:Vector=[.57,.68,.67], mint:Vector=[.39,.78,.55];
const lacquer:readonly Vector[]=[
  [.26,.53,.46],[.67,.34,.19],[.21,.44,.58],[.67,.28,.21],[.27,.38,.55],
  [.64,.34,.42],[.19,.42,.43],[.49,.23,.31],[.30,.53,.45],[.32,.46,.58],
];
const floors:readonly Vector[]=[
  [.74,.70,.56],[.77,.58,.40],[.62,.70,.69],[.81,.64,.46],[.68,.72,.74],
  [.84,.72,.66],[.54,.64,.65],[.65,.50,.41],[.77,.76,.65],[.71,.66,.54],
];
export function districtPalette(id:number) {
  return {paint:lacquer[id-1]??iron,floor:floors[id-1]??porcelain};
}
const {pose,rod}=makeTransforms();
/** Dimensions are full extents in metres. Static geometry shares the existing cached instance buffer. */
export function districtParts(queue:Queue,anchor:Point,yaw=0,fixed=false) {
  const c=Math.cos(yaw),s=Math.sin(yaw),boxKey=fixed?'route-block':'block';
  const point=(x:number,y:number,z:number)=>({x:anchor.x+c*x-s*y,y:anchor.y+s*x+c*y,z});
  return {
    box:(x:number,y:number,z:number,w:number,d:number,h:number,tint:Vector,turn=0,pitch=0,roll=0)=>{
      add(queue,boxKey,pose(point(x,y,z),yaw+turn,pitch,roll,w/2,d/2,h/2),tint);
    },
    bar(x:number,y:number,z:number,tx:number,ty:number,tz:number,width:number,tint:Vector) {
      add(queue,boxKey,rod(point(x,y,z),point(tx,ty,tz),width/2),tint);
    },
    shape(key:string,x:number,y:number,z:number,w:number,d:number,h:number,tint:Vector,turn=0,pitch=0,roll=0) {
      add(queue,key,pose(point(x,y,z),yaw+turn,pitch,roll,w/2,d/2,h/2),tint);
    },
  };
}
export type DistrictParts=ReturnType<typeof districtParts>;
