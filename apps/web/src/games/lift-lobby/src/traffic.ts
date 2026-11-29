import {wingBody} from './wedding-wing';
import { crossingBody, crossingFor } from './timed-crossings';
import type { Arena } from './rules';
import type { Point, Stage } from './stages';
import { intersects, type Solid } from './volume';

export interface TrafficRoute {
  theme: 'laundry'|'coffee'|'parcel'|'produce'|'files'|'flowers'|'freight'|'scenery'|'dishes'|'linen';
  start: Point;
  end: Point;
  w: number;
  h: number;
  height: number;
  period: number;
}
function route(theme:TrafficRoute['theme'], x:number, y:number, endX:number, endY:number,
  period:number, w:number, h:number, height:number):TrafficRoute {
  return {theme,start:{x,y},end:{x:endX,y:endY},period,w,h,height};
}

const routes:readonly (readonly TrafficRoute[])[]=[
  [route('laundry', 13.6,5.4,13.6,9.0,480,1.03,.66,.90)],
  [route('coffee', 12.8,5.25,12.8,10.8,440,1.14,.72,.94)],
  [route('parcel', 15.35,3.5,15.35,9.1,436,1.12,.70,1.10)],
  [route('produce', 12.8,5.35,12.8,9.0,378,1.25,.76,1.08)],
  [route('files', 14.7,5.35,14.7,11.6,402,1.20,.70,1.18)],
  [route('flowers', 14.65,5.9,14.65,10.4,354,1.24,.80,1.20)],
  [route('freight', 12.7,4.1,12.7,10.9,396,1.32,.78,1.08)],
  [route('scenery', 15.35,5.1,15.35,10.8,354,1.22,.74,1.27)],
  [route('dishes', 12.1,5.4,12.1,10.2,312,1.15,.76,1.09),
   route('produce', 9.1,-3.0,15.5,-3.0,420,1.25,.76,1.08)],
  [route('linen', 14.0,5.6,14.0,10.9,320,1.18,.74,1.17),
   route('laundry', -6.4,7.2,-2.0,7.2,358,1.07,.70,.94)],
];
export function trafficRoutes(stage: Stage) { return routes[stage.id-1] ?? []; }

/** Each travel leg has a dwell at its loading bay and eases to a stop at the far end. */
export function trafficBody(track:TrafficRoute,clock:number):Solid {
  const progress=(clock % track.period)/track.period;
  const leg=1-Math.abs(2*progress-1);
  const travel=Math.max(0,Math.min(1,(leg-.12)/.76));
  const amount=travel*travel*(3-2*travel);
  const dx=track.end.x-track.start.x,dy=track.end.y-track.start.y;
  return {x:track.start.x+amount*dx,y:track.start.y+amount*dy,z:0,w:track.w,h:track.h,height:track.height,angle:Math.atan2(dy,dx)};
}

export interface TrafficTiming { delay:number; stoppedAt?:number }
export function trafficClock(arena:Arena,index:number,tick:number) {
  const timing=arena.traffic?.[index];
  return (timing?.stoppedAt ?? tick)-(timing?.delay ?? 0);
}
/** Yield before contact, retaining the same pose until the load or mover clears the lane. */
export function nextTraffic(arena:Arena,stage:Stage,tick:number) {
  let result: Arena['traffic'];
  const tracks=trafficRoutes(stage);
  const crossing=crossingFor(stage);
  const count=tracks.length+(crossing ? 1 : 0);
  for(let i=0;i<count;i++) {
    const track=tracks[i];
    const timing=arena.traffic?.[i];
    const clock=trafficClock(arena,i,tick-1)+1;
    const next=track ? trafficBody(track,clock) : crossing && crossingBody(crossing,clock);
    if(!next) continue;
    const occupied=arena.movers.some(m=>!m.fall && intersects(next,{...m,w:.54,h:.54,angle:0}))
      || arena.items.some(load=>!load.delivered && !load.fall && intersects(next,load));
    if(occupied===(timing?.stoppedAt!==undefined)) continue;
    result ??= arena.traffic ? [...arena.traffic] : Array.from({length:count},()=>null);
    result[i]=occupied ? {delay:timing?.delay??0,stoppedAt:tick-1}
      : {delay:tick-1-trafficClock(arena,i,tick-1)};
  }
  return result ?? arena.traffic;
}

const bodiesByArena=new WeakMap<Arena,readonly Solid[]>();
export function trafficSolids(stage:Stage,arena:Arena):readonly Solid[] {
  const cached=bodiesByArena.get(arena);
  if(cached)return cached;
  const bodies=trafficRoutes(stage).map((track,i)=>trafficBody(track,trafficClock(arena,i,arena.trafficTick??0)));
  const crossing=crossingFor(stage);
  if(crossing) bodies.push(crossingBody(crossing,trafficClock(arena,bodies.length,arena.trafficTick??0)));
  if(stage.id===6) bodies.push(wingBody(arena.wingOpenedAt,arena.trafficTick??0));
  bodiesByArena.set(arena,bodies);
  return bodies;
}
