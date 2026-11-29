import { eventsOf, OPENING_CUE_TICKS } from '../src/feedback';
import { cargoName } from '../src/venue-cargo';
import type { Arena } from '../src/types';

const stampTicks=48;

/** Preserve manifest order unless that load would break a delivery sequence or is locked. */
export function nextRaceCargo(arena:Arena,stage:number) {
  const pending=arena.items.filter(item=>!item.delivered);
  const first=pending[0];
  if(!first) return undefined;
  if(stage===4 && first.kind==='chiller')
    return pending.find(item=>item.kind==='crate' && !item.signature)?.id ?? first.id;
  if(stage===6 && first.kind==='piano')
    return pending.find(item=>item.kind==='table')?.id ?? first.id;
  if(stage===9 && first.signature)
    return pending.find(item=>item.kind==='chiller')?.id ?? first.id;
  if((stage===8 && first.kind==='sofa') || (stage===10 && first.signature))
    return pending.find(item=>item.id!==first.id)?.id ?? first.id;
  return first.id;
}
export function cargoState(arena:Arena,tick:number) {
  const opening=tick<OPENING_CUE_TICKS?arena.items.find(item=>!item.delivered)?.id:undefined;
  const stamped=new Set<number>();
  let nextChange=tick<OPENING_CUE_TICKS?OPENING_CUE_TICKS:Infinity;
  for(const e of eventsOf(arena)) if(e.kind==='delivery' && e.item!==null && e.tick<=tick && tick-e.tick<stampTicks) {
    stamped.add(e.item);nextChange=Math.min(nextChange,e.tick+stampTicks);
  }
  const relayStamped = arena.relayStampTick !== undefined && tick >= arena.relayStampTick && tick - arena.relayStampTick < stampTicks;
  return {opening,stamped,nextChange,relayStamped};
}
export function receiptCargo(arena:Arena,stage:number) {
  const cleared=arena.finishTick!==null;
  const counts=new Map<string,number>();
  for(const item of arena.items) if(item.delivered===cleared) {
    const name=cargoName(item,stage);
    counts.set(name,(counts.get(name)??0)+1);
  }
  return {
    record:cleared && (arena.bestTicks===null || (arena.finishTick??Infinity)<arena.bestTicks),
    list:[...counts].map(([name,count])=>name+(count>1?' ×'+String(count):'')).join(' · '),
    label:cleared?'Loaded':'Still to load',
  };
}
