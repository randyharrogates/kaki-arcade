import { eventsOf,gripPoint } from '../src/feedback';
import type { Arena,Load } from '../src/types';

export function cargoCorners(item:Load,locked:boolean) {
  return !locked && !item.delivered && !item.lowering && !item.holders.length && item.vz===0;
}

export function dollyOffset(arena:Arena,item:Load,tick:number,reduced:boolean) {
  if(reduced)return 0;
  const arrival=eventsOf(arena).findLast(e=>e.kind==='lift' && e.item===item.id);
  if(!arrival)return 0;
  const t=Math.min(1,Math.max(0,(tick-arrival.tick)/12));
  return (item.h+.36)*(1-t*t*(3-2*t));
}
export function openEnd(arena:Arena,item:Load) {
  const holder=arena.movers.find(m=>m.id===item.holders[0]);
  return holder ? -gripPoint(item,holder).end : 0;
}
export function returningSeatScale(joined:number|undefined,connected:boolean,tick:number,reduced:boolean) {
  if(joined===undefined || !connected)return 1;
  const age=tick-joined;
  if(age<0 || age>=90)return 1;
  return 1+(reduced ? .18 : .35*(1-age/90)*Math.sin(Math.PI*age/30)**2);
}
