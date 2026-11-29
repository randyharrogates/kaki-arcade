import { primitive } from './live-mesh';
import type { Mesh } from './live-mesh';
import type { Vector } from './transforms';

type Vertex=readonly [Vector,Vector];
/** Faceted lathed metal and pleated fabric share the renderer's indexed vertex format. */
function shell(sections:readonly (readonly [number,number])[],pleated:boolean) {
  const sides=pleated?32:24;
  const vertices:Vertex[]=[],triangles:number[]=[];
  const point=(section:number,side:number):Vector=>{
    const [z,r]=sections[section]??[0,0],angle=side*Math.PI*2/sides;
    const size=r*(pleated && side%2 ? .80 : 1);
    return [Math.cos(angle)*size,Math.sin(angle)*size,z];
  };
  for(let row=1;row<sections.length;row++) for(let side=0;side<sides;side++) {
    const a=point(row-1,side),b=point(row-1,side+1),c=point(row,side+1),d=point(row,side);
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]] as const,v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]] as const;
    const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],n=Math.hypot(x,y,z);
    const normal:Vector=[x/n,y/n,z/n],i=vertices.length;
    vertices.push([a,normal],[b,normal],[c,normal],[d,normal]);
    triangles.push(i,i+1,i+2,i,i+2,i+3);
  }
  for(const [row,sign] of [[0,-1],[sections.length-1,1]] as const) {
    const i=vertices.length,normal:Vector=[0,0,sign];
    vertices.push([[0,0,sections[row]?.[0]??0],normal]);
    for(let side=0;side<sides;side++) vertices.push([point(row,side),normal]);
    for(let side=0;side<sides;side++) {
      const a=i+1+side,b=i+1+(side+1)%sides;
      triangles.push(i,sign>0?a:b,sign>0?b:a);
    }
  }
  return primitive(vertices,triangles);
}
/** The hanging panel's origin is its rail. The bottom edge can swing without detaching the pegs. */
function linen() {
  const vertices:Vertex[]=[],triangles:number[]=[];
  for(const face of [-1,1]) {

    for(let y=0;y<=3;y++) for(let x=0;x<=16;x++) {
      const u=x/16,v=y/3,t=u*Math.PI*6+.25*v;
      const depth=.13*Math.cos(t)*(.6+.4*v);
      const slope=-.13*3*Math.PI*Math.sin(t)*(.6+.4*v),n=Math.hypot(1,slope);
      vertices.push([[2*u-1,depth+face*.013,-2*v+.08*v*Math.cos(t)],[-face*slope/n,face/n,0]]);
      if(x && y) {
        const d=vertices.length-1,a=d-18,b=d-17,c=d-1;
        triangles.push(a,b,d,a,d,c);
      }
    }
  }
  return primitive(vertices,triangles);
}
export function prepareVenueMeshes(id:number,meshes:Map<string,Mesh>) {
  if(id===1 || id===8) meshes.set('hanging-linen',linen());
  const drum=shell([[-1,.90],[-.9,1],[.9,1],[1,.90]],false);
  meshes.set('district-wheel',drum);
  if(id!==1) meshes.set('machined-drum',drum);
  if(id===6) meshes.set('pleated-skirt',shell([[-1,1],[-.77,.97],[.12,.66],[.72,.37],[1,.34]],true));
}
