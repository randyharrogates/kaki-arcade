import { stockHardware } from './stock-hoist-site';
import { solidFloorPieces } from './fall-sites';
import { crossingFor, crossingLintel } from './timed-crossings';
import { onGalleryStair, upperStorey } from './upper-storey';
import { onRoofFlight, roofFlight, roofLanding, stairHeight } from './stairs';
import { workshopSolids } from './workshop-solids';
import { bodyOf, inside, overlaps } from './geometry';
import type { Body } from './geometry';
import type { Kind, Point, Rect, Stage } from './stages';

export interface Solid extends Body {
  kind?: Kind;
  height?: number;
  z?: number;
  pitch?: number;
  roll?: number;
}
export interface Vec3 extends Point { z: number }
export const WORKER_HEIGHT = 1.66;
export const DECK_HEIGHT = .42;
// Main load-bearing dimensions of the authored meshes, in stage metres.
const heights: Record<Kind, number> = {
  box:.854,fan:1.592,sofa:1.211,cabinet:1.875,table:.97,bed:1.051,piano:1.564,
  trolley:1.021,chiller:1.697,chair:1.209,crate:.859,desk:1.404,washer:1.248,
};
export function heightOf(s: Solid) { return s.height ?? (s.kind ? heights[s.kind] : WORKER_HEIGHT); }
const fixtures: Record<string,number> = {
  counter:1.12,shelf:1.47,planter:.65,glass:1.35,pillar:1.91,tv:1.67,
  'bed-nook':.85,booth:1.11,banquet:1.41,'tea-table':1.41,workstation:1.53,
  mail:1.59,bench:.60,stock:1.63,pergola:.64,stall:1.22,lift:.94,'room-return':1.22,
};
const stageSolids = new WeakMap<Stage, Solid[]>();
export function obstacles(stage: Stage) {
  const cached=stageSolids.get(stage);
  if(cached) return cached;
  const solids:Solid[]=stage.walls.flatMap(r=>solidFloorPieces(r,stage).map(piece=>({...bodyOf(piece),height:r.height ?? (
    stage.id===7 && r.tag==='shelf' ? 1.63 : stage.id===4 && r.tag==='counter' ? 1.29 :
    fixtures[r.tag] ?? (r.w<r.h ? 1.40 : .96))})));
  const crossing=crossingFor(stage);
  if(crossing) solids.push(crossingLintel(crossing));
  if(stage.id===2)solids.push(...stockHardware);
  solids.push(...workshopSolids(stage));
  const gallery=upperStorey(stage);
  if(gallery) {
    const r=gallery.room;
    for(const x of [.12,r.w-.12]) for(const y of [.12,r.h-.12])
      solids.push({x:r.x+x,y:r.y+y,w:.138,h:.138,z:0,height:gallery.rise,angle:0});
    for(const height of [.32,.72]) {
      solids.push({x:r.x+r.w/2,y:r.y+.09,w:r.w-.18,h:.068,z:gallery.rise+height-.034,height:.068,angle:0},
        {x:r.x+.09,y:r.y+r.h/2,w:.068,h:r.h-.18,z:gallery.rise+height-.034,height:.068,angle:0});
    }
    const postal=stage.id===3;
    // Sorting pigeonholes or the suspended prompt-side lighting rack.
    solids.push({x:r.x+(postal?1.95:2.25),y:r.y+.18,w:postal?3.12:3.8,h:.38,
      z:gallery.rise+(postal?0:.3),height:postal?1.08:.46,angle:0});
  }
  stageSolids.set(stage,solids);
  return solids;
}
export function groundAt(p:Point,truck:Rect) {
  const outside=Math.max(truck.x-p.x,p.x-truck.x-truck.w,truck.y-p.y,p.y-truck.y-truck.h,0);
  return DECK_HEIGHT*Math.max(0,1-outside/.35);
}

export function floorHeight(p: Point & {z?:number}, stage: Stage, fromZ=p.z??0) {
  return Math.max(groundAt(p,stage.truck),stairHeight(p,stage,fromZ));
}

/** The open gallery is above ground movers. Catch rising throws on its
    underside. Carriers coming up the adjoining stair already follow its pitch. */
export function gallerySlab(stage:Stage):Solid|undefined {
  const storey=upperStorey(stage);
  if(storey) return {...bodyOf(storey.room),z:storey.rise-.18,height:.18};
  const roof=roofFlight(stage);
  return roof ? roofLanding(roof) : undefined;
}
export function galleryCeiling(body:Solid,stage:Stage) {
  const slab=gallerySlab(stage);
  if(!slab || onGalleryStair(body,stage) || onRoofFlight(body,stage)) return;
  return intersects(body,slab) ? slab : undefined;
}
function axes(s:Solid): [Vec3,Vec3,Vec3] {
  const c=Math.cos(s.angle), d=Math.sin(s.angle);
  const p=Math.cos(s.pitch??0), q=Math.sin(s.pitch??0), r=Math.cos(s.roll??0), t=Math.sin(s.roll??0);
  return [{x:c*p,y:d*p,z:-q},{x:c*q*t-d*r,y:d*q*t+c*r,z:p*t},{x:c*q*r+d*t,y:d*q*r-c*t,z:p*r}];
}
export function transformPoint(s:Solid,x:number,y:number,z:number):Vec3 {
  const [a,b,c]=axes(s);
  return {x:s.x+x*a.x+y*b.x+z*c.x,y:s.y+x*a.y+y*b.y+z*c.y,z:(s.z??0)+x*a.z+y*b.z+z*c.z};
}
export function verticalSpan(s:Solid) {
  const base=s.z??0, h=heightOf(s);
  if(!s.pitch && !s.roll) return {lo:base,hi:base+h};
  const [a,b,c]=axes(s);const dips=Math.abs(a.z)*s.w/2+Math.abs(b.z)*s.h/2;
  return {lo:base-dips+Math.min(0,h*c.z),hi:base+dips+Math.max(0,h*c.z)};
}
export function insideField(s:Solid,field:Rect) {
  if(!s.pitch&&!s.roll) return inside(s,field);
  const [a,b,c]=axes(s),h=heightOf(s),center=transformPoint(s,0,0,h/2);
  const dx=(Math.abs(a.x)*s.w+Math.abs(b.x)*s.h+Math.abs(c.x)*h)/2;
  const dy=(Math.abs(a.y)*s.w+Math.abs(b.y)*s.h+Math.abs(c.y)*h)/2;
  return center.x-dx>=field.x && center.x+dx<=field.x+field.w &&
    center.y-dy>=field.y && center.y+dy<=field.y+field.h;
}
// Remove the empty cells between wings from the playing field at every elevation.
// A cargo's projected box may cross adjacent rooms while passing through an open door.
const outsideRooms=new WeakMap<Stage,Body[]>();
function outsideFootprint(stage:Stage) {
  const previous=outsideRooms.get(stage);
  if(previous) return previous;
  const xs=[...new Set(stage.rooms.flatMap(r=>[r.x,r.x+r.w]))].sort((a,b)=>a-b);
  const ys=[...new Set(stage.rooms.flatMap(r=>[r.y,r.y+r.h]))].sort((a,b)=>a-b);
  const gaps:Body[]=[];
  for(const [column,x] of xs.entries()) for(const [row,y] of ys.entries()) {
    const right=xs[column+1],bottom=ys[row+1];
    if(right===undefined || bottom===undefined)continue;
    if(!stage.rooms.some(r=>r.x<=x && right<=r.x+r.w && r.y<=y && bottom<=r.y+r.h))
      gaps.push(...solidFloorPieces({x,y,w:right-x,h:bottom-y,tag:'outside'},stage).map(bodyOf));
  }
  outsideRooms.set(stage,gaps);
  return gaps;
}
export function offPlanContact(s:Solid,stage:Stage):Solid|undefined {
  const gaps=outsideFootprint(stage);
  if(!gaps.length)return;
  const core=stage.rooms.at(-1);
  if(core && insideField(s,core))return;
  for(const gap of gaps) {
    // An excluded floor cell remains solid at the altitude of a throw. Return
    // the actual touched cell for contact feedback at concave corners.
    if(!s.pitch && !s.roll && !overlaps(s,gap))continue;
    const span=verticalSpan(s),prism={...gap,z:span.lo-1,height:span.hi-span.lo+2};
    if((!s.pitch && !s.roll) || boxesIntersect(s,prism))return prism;
  }
  return undefined;
}
export function insideStage(s:Solid,stage:Stage) {
  return insideField(s,stage.field) && !offPlanContact(s,stage);
}
function dot(a:Vec3,b:Vec3) { return a.x*b.x+a.y*b.y+a.z*b.z; }
function cross(a:Vec3,b:Vec3):Vec3 { return {x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x}; }
function oriented(s:Solid) {
  const basis=axes(s), h=heightOf(s);
  return {basis,center:transformPoint(s,0,0,h/2),half:[s.w/2,s.h/2,h/2] as const};
}
/** Nearest point on an oriented collider, for contact marks on raised or tilted props. */
export function nearestSurface(s:Solid,p:Vec3):Vec3 {
  const box=oriented(s),delta={x:p.x-box.center.x,y:p.y-box.center.y,z:p.z-box.center.z};
  const result={...box.center};
  box.basis.forEach((axis,i)=>{
    const half=box.half[i]??0;
    const distance=Math.max(-half,Math.min(half,dot(delta,axis)));
    result.x+=distance*axis.x;result.y+=distance*axis.y;result.z+=distance*axis.z;
  });
  return result;
}
function projectedRadius(box:ReturnType<typeof oriented>,axis:Vec3) {
  return box.half[0]*Math.abs(dot(box.basis[0],axis))+box.half[1]*Math.abs(dot(box.basis[1],axis))+
    box.half[2]*Math.abs(dot(box.basis[2],axis));
}
const CONTACT=.00001;
/** Fifteen separating axes for tilted 3D boxes; most floor contacts are upright. */
function boxesIntersect(a:Solid,b:Solid) {
  const av=verticalSpan(a),bv=verticalSpan(b);
  if(av.hi<=bv.lo+CONTACT || bv.hi<=av.lo+CONTACT) return false;
  if(!a.pitch&&!a.roll&&!b.pitch&&!b.roll) return overlaps(a,b);
  const A=oriented(a),B=oriented(b);
  const delta={x:B.center.x-A.center.x,y:B.center.y-A.center.y,z:B.center.z-A.center.z};
  const separates=(n:Vec3)=>{
    if(dot(n,n)<1e-12) return false;
    return Math.abs(dot(delta,n))>=projectedRadius(A,n)+projectedRadius(B,n)-CONTACT;
  };
  for(const n of A.basis) if(separates(n)) return false;
  for(const n of B.basis) if(separates(n)) return false;
  for(const x of A.basis) for(const y of B.basis) if(separates(cross(x,y))) return false;
  return true;
}


// Furniture silhouettes with more than one support level. The local base-plane offsets
// follow the Blender meshes, with its Y inverted to match the simulation coordinate frame.
type Part = readonly [width:number,depth:number,x:number,y:number,base:number,top:number];
const parts:Partial<Record<Kind,readonly Part[]>>={
  trolley:[[1,1,0,0,0,.32],[.81,.09,0,-.37,.32,1.021]],
  sofa:[[1,1,0,0,0,.70],[.94,.28,0,-.36,.70,1.211],[.15,.92,-.43,.035,.70,.92],[.15,.92,.43,.035,.70,.92]],
  bed:[[1,1,0,0,0,.70],[1,.10,0,-.45,.70,1.051]],
  chair:[[1,1,0,0,0,.72],[.78,.19,0,-.33,.72,1.209]],
  desk:[[1,1,0,0,0,.97],[.15,.30,.28,-.18,.97,1.404]],
};
export function collisionParts(s:Solid):readonly Solid[] {
  const specs=s.kind && parts[s.kind];
  if(!specs) return [s];
  return specs.map(([w,h,x,y,lo,hi])=>({
    ...transformPoint(s,x*s.w,y*s.h,lo),w:w*s.w,h:h*s.h,height:hi-lo,angle:s.angle,
    pitch:s.pitch??0,roll:s.roll??0,
  }));
}
export function intersects(a:Solid,b:Solid) {
  if(!boxesIntersect(a,b)) return false;
  if(!(a.kind && parts[a.kind]) && !(b.kind && parts[b.kind])) return true;
  const right=collisionParts(b);
  return collisionParts(a).some(p=>right.some(q=>boxesIntersect(p,q)));
}

/** First contact as a box is translated straight down. Each separating axis gives
 * an interval of travel for which its projections overlap. Intersect the intervals
 * to find the first shared XYZ contact, including an edge of a tilted support. */
export function descentContact(moving:Solid,fixed:Solid,limit:number):number|undefined {
  if(!moving.pitch && !moving.roll && !fixed.pitch && !fixed.roll) {
    if(!overlaps(moving,fixed)) return;
    const gap=(moving.z??0)-(fixed.z??0)-heightOf(fixed);
    return gap>=-CONTACT && gap<=limit+CONTACT ? Math.max(0,gap) : undefined;
  }
  const A=oriented(moving),B=oriented(fixed);
  const delta={x:B.center.x-A.center.x,y:B.center.y-A.center.y,z:B.center.z-A.center.z};
  let enter=-Infinity,leave=Infinity;
  function restrict(n:Vec3) {
    if(dot(n,n)<1e-12) return true;
    const extent=projectedRadius(A,n)+projectedRadius(B,n),offset=dot(delta,n);
    if(Math.abs(n.z)<1e-9) return Math.abs(offset)<extent-CONTACT;
    const from=(-extent-offset)/n.z,to=(extent-offset)/n.z;
    enter=Math.max(enter,Math.min(from,to));
    leave=Math.min(leave,Math.max(from,to));
    return enter<=leave && enter<=limit+CONTACT && leave>=-CONTACT;
  }
  for(const n of A.basis) if(!restrict(n)) return;
  for(const n of B.basis) if(!restrict(n)) return;
  for(const x of A.basis) for(const y of B.basis) if(!restrict(cross(x,y))) return;
  if(enter>=-CONTACT && leave>CONTACT && enter<=limit+CONTACT) return Math.max(0,enter);
  return undefined;
}
