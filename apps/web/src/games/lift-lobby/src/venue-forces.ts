import type { Point, Stage } from './stages';

type ForceKind='gust'|'sweep'|'rollers'|'lightning'|'surge';
export interface ForceSite extends Point {
  name:string; kind:ForceKind;
  dx:number; dy:number; length:number; width:number;
  period:number; warning:number; active:number; speed:number; offset:number;
}
function site(name:string,kind:ForceKind,x:number,y:number,dx:number,dy:number,length:number,width:number,
  period:number,warning:number,active:number,speed:number,offset:number):ForceSite {
  return {name,kind,x,y,dx,dy,length,width,period,warning,active,speed,offset};
}
// The first point is the face of the source. Each lane leaves a freight-width detour.
const sites:readonly ForceSite[]=[
  site('Laundry crosswind','gust',10.91,1.84,0,1,1.76,1.10,330,72,100,.055,28),
  site('Roaster pressure vent','surge',1.95,-5.55,0,-1,1.50,1.0,286,64,39,.082,10),
  site('Parcel sorter','rollers',-1.5,-.5,0,1,2.7,1.18,260,56,92,.054,19),
  site('Produce sweeper','sweep',1.5,21.0,1,0,2.7,1.18,308,76,54,.075,31),
  site('Studio tracking rig','sweep',15.0,-8.50,1,0,2.45,1.02,322,76,49,.082,17),
  site('Floral arch blower','gust',-12.5,11.0,1,0,2.7,1.18,348,86,86,.065,44),
  site('Lightning discharge','lightning',11.5,15.0,0,1,1.65,1.18,360,100,21,.108,20),
  site('Scenery sweep','sweep',-1.85,9.5,-1,0,1.95,1.18,330,88,43,.075,45),
  site('Dish return belt','rollers',1.5,-4.0,1,0,2.15,1.18,241,60,82,.064,18),
  site('Service yard wash','surge',-26.75,4.0,1,0,2.7,1.18,315,72,62,.079,34),
];

export function venueForce(stage:Pick<Stage,'id'>):ForceSite {
  const selected=sites[stage.id-1];
  if (!selected) throw Error('Unknown Shift House job');
  return selected;
}
export function forcePhase(site:ForceSite,tick:number) {
  const time=(tick+site.offset)%site.period;
  if(time<site.warning) return {state:'warning' as const,progress:time/site.warning};
  if(time<site.warning+site.active) return {state:'active' as const,progress:(time-site.warning)/site.active};
  return {state:'idle' as const,progress:(time-site.warning-site.active)/(site.period-site.warning-site.active)};
}
export function exposedToForce(site:ForceSite,p:Point & {z?:number}):boolean {
  const x=p.x-site.x,y=p.y-site.y,along=x*site.dx+y*site.dy;
  return (p.z??0)>=-.04 && (p.z??0)<.95 && along>=0 && along<=site.length && Math.abs(y*site.dx-x*site.dy)<=site.width/2;
}
/** Displacement per fixed step. The moving head only touches bodies at its current position. */
export function forceSpeed(site:ForceSite,tick:number,p:Point & {z?:number}) {
  const phase=forcePhase(site,tick);
  if(phase.state!=='active'||!exposedToForce(site,p)) return 0;
  if(site.kind==='sweep') {
    const ahead=(p.x-site.x)*site.dx+(p.y-site.y)*site.dy-phase.progress*site.length;
    return ahead>=-.16 && ahead<=.42 ? site.speed : 0;
  }
  return site.kind==='gust' ? site.speed*(.45+.55*Math.sin(Math.PI*phase.progress)) : site.speed;
}

/** Roof servicing pauses this crew’s equipment for its recorded relief interval. */
export function venueForceMuted(arena:{forceReliefUntil?:number},tick:number) {
  return tick<(arena.forceReliefUntil??0);
}
