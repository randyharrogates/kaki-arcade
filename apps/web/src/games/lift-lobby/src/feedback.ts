import type { Body } from './geometry';
import { transformPoint } from './volume';
import type { Arena, Load } from './rules';
import { FURNITURE } from './stages';
import type { Point, Rect } from './stages';

export type LiftEventKind = 'reach' | 'grip' | 'miss' | 'lift' | 'release' | 'land' |
  'impact' | 'transfer' | 'blocked' | 'fold' | 'unlock' | 'delivery' | 'throw' | 'catch' | 'shatter';
export type GripEnd = -1 | 0 | 1;
export interface LiftEvent extends Point {
  seq: number;
  tick: number;
  kind: LiftEventKind;
  mover: string | null;
  item: number | null;
  end: GripEnd;
  toX: number | null;
  toY: number | null;
  z?: number;
  fallSpeed?: number;
  localContact?: Point;
  snag?: boolean;
  incoming?:Point;
}
export const OPENING_CUE_TICKS=120;
export const REJOIN_CUE_TICKS=90;
export function seatReturning(mover:{connected:boolean;rejoinedAt?:number},tick:number) {
  return mover.connected && mover.rejoinedAt!==undefined && tick>=mover.rejoinedAt && tick-mover.rejoinedAt<REJOIN_CUE_TICKS;
}
const HISTORY = 48;
/** A replay snapshot recorded before LL-06 has no event history. */
export function eventsOf(arena: {events?: LiftEvent[]}) {
  return arena.events ?? [];
}
export function signal(arena: Arena, tick: number, kind: LiftEventKind, point: Point,
  mover: string | null = null, item: number | null = null, end: GripEnd = 0, destination?: Point, z?: number,
  details: Pick<LiftEvent, 'snag' | 'incoming' | 'fallSpeed'> = {}) {
  const prior = eventsOf(arena);
  const seq = (prior.at(-1)?.seq ?? 0) + 1;
  const struck=kind==='impact' ? arena.items.find(i=>i.id===item) : undefined;
  arena.events = [...prior.slice(1 - HISTORY), {
    ...(struck ? {localContact:localPoint(struck,point)} : {}),
    seq, tick, kind, mover, item, x:point.x, y:point.y, end,
    toX:destination?.x ?? null, toY:destination?.y ?? null, ...(z===undefined ? {} : {z}), ...details,
  }];
}

function localPoint(body: Body, p: Point) {
  const c = Math.cos(body.angle), s = Math.sin(body.angle);
  const dx = p.x - body.x, dy = p.y - body.y;
  return {x:dx*c+dy*s,y:dy*c-dx*s};
}
function worldPoint(body: Body, x: number, y: number) {
  const c = Math.cos(body.angle), s = Math.sin(body.angle);
  return {x:body.x+x*c-y*s,y:body.y+x*s+y*c};
}
export function gripPoint(item: Load, mover: Point): Point & {end: GripEnd} {
  const local = localPoint(item,mover);
  const end = local.x < 0 ? -1 : 1;
  if (FURNITURE[item.kind].heavy) return {...worldPoint(item,end*item.w/2,0),end};
  const x = Math.max(-item.w/2,Math.min(item.w/2,local.x));
  const y = Math.max(-item.h/2,Math.min(item.h/2,local.y));
  return {...worldPoint(item,x,y),end: Math.abs(x)>=item.w/2 ? end : 0};
}
export function gripPoint3D(item:Load,mover:Point) {
  const handle=gripPoint(item,mover),offset=localPoint(item,handle);
  return {...transformPoint(item,offset.x,offset.y,FURNITURE[item.kind].heavy ? .52 : .31),end:handle.end};
}
export function carryMode(arena: Arena, item: Load): 'floor'|'waiting'|'dolly'|'carried' {
  if (!item.holders.length) return 'floor';
  if (!FURNITURE[item.kind].heavy || item.holders.length===2) return 'carried';
  return arena.movers.filter(m=>m.connected).length===1 ? 'dolly' : 'waiting';
}
function corners(body: Body) {
  const x=body.w/2, y=body.h/2;
  return [worldPoint(body,-x,-y),worldPoint(body,x,-y),worldPoint(body,x,y),worldPoint(body,-x,y)];
}
// Clip the attempted furniture footprint against each inward-facing edge of the obstacle.
// This also catches crossing rectangle edges when neither rectangle contains a corner.
function contactPolygon(item: Body, obstacle: Body) {
  let polygon=corners(item).map(p=>localPoint(obstacle,p));
  const halfW=obstacle.w/2, halfH=obstacle.h/2;
  const boundaries=[(p:Point)=>halfW+p.x,(p:Point)=>halfW-p.x,(p:Point)=>halfH+p.y,(p:Point)=>halfH-p.y];
  for (const distance of boundaries) {
    const clipped: Point[]=[];
    let previous=polygon.at(-1);
    if (!previous) break;
    for (const current of polygon) {
      const from=distance(previous),to=distance(current);
      if ((from>=0)!==(to>=0)) {
        const t=from/(from-to);
        clipped.push({x:previous.x+t*(current.x-previous.x),y:previous.y+t*(current.y-previous.y)});
      }
      if (to>=0) clipped.push(current);
      previous=current;
    }
    polygon=clipped;
  }
  return polygon.map(p=>worldPoint(obstacle,p.x,p.y));
}
export function impactPoint(item: Body, obstacle: Body | undefined, mover?: Point, field?:Rect): Point & {end: GripEnd} {
  const contacts=obstacle ? contactPolygon(item,obstacle) : field ? corners(item)
    .filter(p=>p.x<field.x || p.y<field.y || p.x>field.x+field.w || p.y>field.y+field.h)
    .map(p=>({x:Math.max(field.x,Math.min(field.x+field.w,p.x)),y:Math.max(field.y,Math.min(field.y+field.h,p.y))})) : [];
  const point=mover ?? (contacts.length ? {
    x:contacts.reduce((sum,p)=>sum+p.x,0)/contacts.length,
    y:contacts.reduce((sum,p)=>sum+p.y,0)/contacts.length,
  } : item);
  const local=localPoint(item,point);
  return {x:point.x,y:point.y,end:Math.abs(local.x)<item.w*.18 ? 0 : local.x<0 ? -1 : 1};
}
