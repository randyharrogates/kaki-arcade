import type { Joint } from './motion';

export type Matrix = Float32Array<ArrayBuffer>;
export type Vector = readonly [number,number,number];
export const origin:Joint = {x:0,y:0,z:0};
/** Transforms are copied into an instance batch immediately after calculation. */
export function makeTransforms() {
  const scratch=new Float32Array(16);
  function basis(x:Vector,y:Vector,z:Vector,p:Joint):Matrix {
    scratch.set(x,0);scratch.set(y,4);scratch.set(z,8);
    scratch[12]=p.x;scratch[13]=p.y;scratch[14]=p.z;scratch[15]=1;return scratch;
  }
  function pose(p:Joint,yaw=0,pitch=0,roll=0,sx=1,sy=1,sz=1):Matrix {
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch),d=Math.cos(roll),e=Math.sin(roll);
    return basis([sx*c*a,sx*s*a,-sx*b], [sy*(c*b*e-s*d),sy*(s*b*e+c*d),sy*a*e],
      [sz*(c*b*d+s*e),sz*(s*b*d-c*e),sz*a*d],p);
  }
  function rod(a:Joint,b:Joint,r:number):Matrix {
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
    return pose({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2},
      Math.atan2(dy,dx),Math.atan2(Math.hypot(dx,dy),dz),0,r,r,Math.hypot(dx,dy,dz)/2+r*.35);
  }
  return {basis,pose,rod};
}
export function clipMatrix(right:Vector,up:Vector,eye:Vector,focus:Joint,halfW:number,halfH:number,depth:number):Matrix {
  const dot=(a:Vector) => a[0]*focus.x+a[1]*focus.y+a[2]*focus.z;
  return new Float32Array([right[0]/halfW,up[0]/halfH,-eye[0]/depth,0,
    right[1]/halfW,up[1]/halfH,-eye[1]/depth,0,right[2]/halfW,up[2]/halfH,-eye[2]/depth,0,
    -dot(right)/halfW,-dot(up)/halfH,dot(eye)/depth,1]);
}
/** Orthographic cutaway camera; both crews use the same lens and world scale. */
export function roomCamera(azimuth=Math.PI/9,elevation=40*Math.PI/180) {
  const right:Vector=[Math.cos(azimuth),-Math.sin(azimuth),0];
  const up:Vector=[-Math.sin(azimuth)*Math.sin(elevation),-Math.cos(azimuth)*Math.sin(elevation),Math.cos(elevation)];
  const eye:Vector=[Math.sin(azimuth)*Math.cos(elevation),Math.cos(azimuth)*Math.cos(elevation),Math.sin(elevation)];
  return {right,up,eye,matrix:clipMatrix(right,up,eye,{x:10.12,y:6.72,z:.53},800/61,450/61,64)};
}
export const gameCamera=roomCamera();
export const sun:Vector=[-.48,.36,.8];
export interface CameraField {x:number;y:number;w:number;h:number}
export const originalField:CameraField={x:0,y:0,w:20,h:14};
/** Fit the shadow frustum to the playable floor plus its architecture, independently of the crew's pan. */
export function stageSun(field:CameraField) {
  const right:Vector=[.6,.8,0],up:Vector=[-.64,.48,-.60];
  const halfHeight=3;
  const extent=(axis:Vector)=>Math.abs(axis[0])*field.w/2+Math.abs(axis[1])*field.h/2+
    Math.abs(axis[2])*halfHeight+2;
  const width=extent(right),height=extent(up),depth=extent(sun);
  const focus={x:field.x+field.w/2,y:field.y+field.h/2,z:halfHeight};
  return {matrix:clipMatrix(right,up,sun,focus,width,height,depth),slopeX:width/depth,slopeY:height/depth};
}
