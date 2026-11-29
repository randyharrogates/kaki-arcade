import { heightOf, transformPoint } from '../src/volume';
import type { Arena } from '../src/types';
import { gameCamera, originalField } from './transforms';
import type { CameraField, Matrix } from './transforms';

const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value));
const wide=gameCamera.matrix;
const xAxis=[wide[0]??0,wide[4]??0,wide[8]??0,wide[12]??0] as const;
const yAxis=[wide[1]??0,wide[5]??0,wide[9]??0,wide[13]??0] as const;
function frame(out:Matrix,x:number,y:number,span:number) {
  for(const offset of [0,4,8,12]) {
    out[offset]=((wide[offset]??0)-(offset===12?x:0))/span;
    out[offset+1]=((wide[offset+1]??0)-(offset===12?y:0))/span;
  }
  return out;
}
interface Bounds {left:number;right:number;bottom:number;top:number}
const empty=():Bounds=>({left:Infinity,right:-Infinity,bottom:Infinity,top:-Infinity});
function extend(b:Bounds,x:number,y:number,z:number,margin=0) {
  const u=x*xAxis[0]+y*xAxis[1]+z*xAxis[2]+xAxis[3];
  const v=x*yAxis[0]+y*yAxis[1]+z*yAxis[2]+yAxis[3];
  b.left=Math.min(b.left,u-margin);b.right=Math.max(b.right,u+margin);
  b.bottom=Math.min(b.bottom,v-margin);b.top=Math.max(b.top,v+margin);
}
/** Camera coordinates are fractions of the wide overview, so pan cannot change world rotation. */
export function followCrew(reduced:boolean,field:CameraField=originalField,quadrant=false) {
  const minimumSpan=quadrant ? .52 : .65;
  const floor=empty();
  for(const x of [field.x,field.x+field.w]) for(const y of [field.y,field.y+field.h]) {
    extend(floor,x,y,0);extend(floor,x,y,3.5);
  }
  const middleX=(floor.left+floor.right)/2,middleY=(floor.bottom+floor.top)/2;
  const opening=Math.max((floor.right-floor.left)/1.84,(floor.top-floor.bottom)/1.84);
  const overview=frame(new Float32Array(wide),middleX,middleY,opening);
  const matrix:Matrix=new Float32Array(overview);
  let centerX=middleX,centerY=middleY,span=opening,last=-1,start=0;
  return (arena:Arena,tick:number):Matrix=>{
    if(reduced) return overview;
    if(last<0 || tick<last) {
      centerX=middleX;centerY=middleY;span=opening;start=tick;last=tick;matrix.set(overview);
    }
    const dt=Math.min(12,Math.max(0,tick-last));last=tick;
    if(!dt || tick-start<24) return matrix;
    const active=empty(),resting=empty();
    for(const mover of arena.movers) {
      const b=mover.connected ? active : resting;
      extend(b,mover.x,mover.y,mover.z??0,.042);
      extend(b,mover.x,mover.y,(mover.z??0)+2.08,.042);
    }
    if(!Number.isFinite(active.left)) return matrix;
    for(const item of arena.items) {
      if(item.delivered || (!item.holders.length && !item.vz)) continue;
      const h=heightOf(item);
      for(const x of [-item.w/2,item.w/2]) for(const y of [-item.h/2,item.h/2]) for(const z of [0,h]) {
        const p=transformPoint(item,x,y,z);
        extend(active,p.x,p.y,p.z,.022);
      }
    }
    // A compact crew can see their hands. The room opens up as their playable span grows.
    const desired=clamp(Math.max((active.right-active.left)/1.36,(active.top-active.bottom)/1.23),minimumSpan,opening*1.24);
    const smooth=(rate:number)=>1-Math.exp(-dt/rate);
    span+=(desired-span)*smooth(desired>span?13:47);
    const targetX=clamp((active.left+active.right)/2,floor.left,floor.right);
    const targetY=clamp((active.bottom+active.top)/2+.025,floor.bottom,floor.top);
    // A small framing dead zone prevents static work and carried-load bob from rocking the backdrop.
    function pan(value:number,target:number) {
      const delta=target-value;
      return value+Math.sign(delta)*Math.max(0,Math.abs(delta)-.045)*smooth(22);
    }
    centerX=pan(centerX,targetX);centerY=pan(centerY,targetY);
    // Even a disconnected mover stays inside the outer margin before their phone returns.
    const left=Math.min(active.left,resting.left),right=Math.max(active.right,resting.right);
    const bottom=Math.min(active.bottom,resting.bottom),top=Math.max(active.top,resting.top);
    // Before forcing a translation at a frame edge, open the lens about the present centre.
    const required=Math.max((right-left)/(2*.88),(top-bottom)/(2*.82));
    span=Math.max(required,clamp(Math.max(span,(right-centerX)/.88,(centerX-left)/.88,
      (top-centerY)/.82,(centerY-bottom)/.82),minimumSpan,opening*1.24));
    centerX=clamp(centerX,right-.88*span,left+.88*span);
    centerY=clamp(centerY,top-.82*span,bottom+.82*span);
    frame(matrix,centerX,centerY,span);
    return matrix;
  };
}

// Capture tools read the projection actually submitted for a given pane and frame.
export const displayedCamera=new WeakMap<HTMLCanvasElement,Matrix>();
