import type { Rect, Stage } from '../src/stages';
import { fallHazard } from '../src/falls';
import { secretDoor } from '../src/secret-rooms';
import type { Mesh } from './live-mesh';

type Axis=0|1;
const stride=12;
const units=512;

/** Beyond the failed deck the service yard continues under the open side of the building.
 * Keep the foundation of the separate optional prop vault intact. These two strips are outdoors. */
export function lowerYard(stage:Stage):Rect[] {
  const corner=fallHazard(stage)?.openCorner,vault=secretDoor(stage)?.room;
  if(!corner || !vault) return [];
  const side=vault.x+vault.w,front=vault.y,end=stage.field.y+stage.field.h+3;
  return [
    {x:vault.x,y:corner.y,w:corner.x-vault.x,h:front-corner.y,tag:'lower-yard'},
    {x:side,y:front,w:corner.x-side,h:end-front,tag:'lower-yard'},
  ];
}

/** Subtract a vertical rectangular shaft from the baked venue, including its foundation.
 * Clip only triangles touching the aperture. Original UV-free colour and normal attributes
 * interpolate at the cut, so tiles outside the opening keep their authored surface. */
export function cutFloorOpening(mesh:Mesh,rect:Rect):Mesh {
  const packed=new DataView(mesh.vertices.buffer,mesh.vertices.byteOffset,mesh.vertices.byteLength);
  const original=mesh.vertices.length/stride;
  // Each new vertex contains xyz in mesh units, three signed normals and three colour channels.
  const extra:number[][]=[];
  const indices:number[]=[];
  const component=(i:number,c:number):number=>{
    if(i>=original) return extra[i-original]?.[c]??0;
    const at=i*stride;
    if(c<3) return packed.getInt16(at+2*c,true);
    return c<6?packed.getInt8(at+3+c):packed.getUint8(at+3+c);
  };
  const makeVertex=(a:number,b:number,t:number)=>{
    if(t<=0) return a;
    if(t>=1) return b;
    const values=Array.from({length:9},(_,c)=>component(a,c)+(component(b,c)-component(a,c))*t);
    return original+extra.push(values)-1;
  };
  const fan=(polygon:number[])=>{
    const first=polygon[0];
    if(first===undefined) return;
    for(let i=2;i<polygon.length;i++){
      const a=polygon[i-1],b=polygon[i];
      if(a!==undefined && b!==undefined && first!==a && a!==b && b!==first) indices.push(first,a,b);
    }
  };
  const left=Math.round(rect.x*units),right=Math.round((rect.x+rect.w)*units);
  const near=Math.round(rect.y*units),far=Math.round((rect.y+rect.h)*units);
  const planes:readonly [Axis,number,number][]=[[0,left,1],[0,right,-1],[1,near,1],[1,far,-1]];
  for(let i=0;i<mesh.indices.length;i+=3) {
    const a=mesh.indices[i],b=mesh.indices[i+1],c=mesh.indices[i+2];
    if(a===undefined || b===undefined || c===undefined) throw Error('Incomplete floor triangle');
    const ax=component(a,0),bx=component(b,0),cx=component(c,0);
    const ay=component(a,1),by=component(b,1),cy=component(c,1);
    if(Math.max(ax,bx,cx)<=left || Math.min(ax,bx,cx)>=right || Math.max(ay,by,cy)<=near || Math.min(ay,by,cy)>=far) {
      indices.push(a,b,c);continue;
    }
    let polygon=[a,b,c];
    for(const [axis,bound,sign] of planes) {
      if(!polygon.length) break;
      let prev=polygon[polygon.length-1]??a;
      let prevDistance=sign*(component(prev,axis)-bound);
      const inside:number[]=[],outside:number[]=[];
      for(const curr of polygon) {
        const distance=sign*(component(curr,axis)-bound);
        if((prevDistance<0 && distance>0) || (prevDistance>0 && distance<0)) {
          const edge=makeVertex(prev,curr,prevDistance/(prevDistance-distance));
          inside.push(edge);outside.push(edge);
        }
        if(distance>=0) inside.push(curr);
        if(distance<=0) outside.push(curr);
        prev=curr;prevDistance=distance;
      }
      // Only the remaining interior needs the next plane; the removed interior never draws.
      fan(outside);polygon=inside;
    }
  }
  const vertices=new Uint8Array(mesh.vertices.length+extra.length*stride);
  vertices.set(mesh.vertices);
  const writer=new DataView(vertices.buffer);
  extra.forEach((v,i)=>{
    const at=(i+original)*stride;
    for(let c=0;c<3;c++){
      writer.setInt16(at+c*2,Math.round(v[c]??0),true);
      writer.setInt8(at+c+6,Math.round(v[c+3]??0));
      writer.setUint8(at+c+9,Math.round(v[c+6]??0));
    }
  });
  return {vertices,indices:new Uint32Array(indices)};
}
