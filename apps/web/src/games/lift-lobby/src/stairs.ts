import { laundryStairs } from './balcony';
import { galleryFloor } from './upper-storey';
import type { Point, Stage } from './stages';

export interface Staircase extends Point {
  dx: number;
  dy: number;
  width: number;
  run: number;
  landing: number;
  rise: number;
  steps: number;
}

// Foot of the flight and its uphill axis. Each upper landing contains an
// existing manifest load; the flight and clear space at its foot fit a dolly.
const flights: Partial<Record<number, Staircase>> = {
  2: { x: 3.70, y: -3.25, dx: -1, dy: 0, width: 4.35, run: 4.2, landing: 2.1, rise: 2.4, steps: 15 },
  6: { x: -8.45, y: 4.76, dx: -1, dy: 0, width: 2.5, run: 3.8, landing: 2.1, rise: 2.4, steps: 15 },
  10: { x: -17.12, y: 12.08, dx: -1, dy: 0, width: 3.1, run: 2.63, landing: 2.1, rise: 2.4, steps: 15 },
};

interface RoofFlight extends Staircase {
  base: number;
  task: string;
  stamp: string;
}
// Each return flight begins at an open side of its second-storey landing.
const roofs: Partial<Record<number, RoofFlight>> = {
  2: {x:-1.55,y:-5.425,dx:0,dy:-1,width:1.8,run:2.95,landing:1.28,base:2.4,rise:2.4,steps:15,
    task:'check the roast exhaust',stamp:'Roastery roof inspection'},
  10:{x:-20.65,y:13.63,dx:0,dy:1,width:1.84,run:2.10,landing:1.12,base:2.4,rise:2.4,steps:15,
    task:'restore the rooftop water pump',stamp:'Roof water restored'},
};
export function roofFlight(stage:Stage) {return roofs[stage.id];}

function flightHeight(point:Point, flight:Staircase):number|undefined {
  const x=point.x-flight.x,y=point.y-flight.y;
  const along=x*flight.dx+y*flight.dy,across=y*flight.dx-x*flight.dy;
  if(along < -1e-6 || along>flight.run+flight.landing || Math.abs(across)>flight.width/2) return;
  return flight.rise*Math.min(1,Math.max(0,along)/flight.run);
}

export function roofLanding(flight:RoofFlight) {
  const along=flight.run+flight.landing/2;
  return {x:flight.x+flight.dx*along,y:flight.y+flight.dy*along,w:flight.width,h:flight.landing,
    angle:0,z:flight.base+flight.rise-.14,height:.14};
}
export function onRoofFlight(point:Point & {z?:number},stage:Stage) {
  const flight=roofFlight(stage);
  return flight && (point.z??0)>=flight.base-.16 && flightHeight(point,flight)!==undefined;
}

export function roofControl(flight:RoofFlight) {
  const distance=flight.run+flight.landing*.73;
  return {x:flight.x+flight.dx*distance,y:flight.y+flight.dy*distance,z:flight.base+flight.rise};
}

export function staircase(stage: Stage): Staircase | undefined {
  return flights[stage.id];
}

// Follow the pitch line through the tread noses for stable foot and dolly
// contacts. The high sides and rear of the landing have no floor-level entry.
export function stairHeight(point: Point & {z?:number}, stage: Stage, fromZ=point.z??0): number {
  if(stage.id===10) {
    const height=flightHeight(point,laundryStairs);
    if(height!==undefined) return height;
  }
  const flight = staircase(stage);
  const roof = roofFlight(stage);
  if (roof && fromZ >= roof.base-.16) {
    const height=flightHeight(point,roof);
    if(height!==undefined) return roof.base+height;
  }
  return flight ? flightHeight(point,flight)??0 : galleryFloor(point,stage,fromZ);
}

/** The largest legal ground-to-ground step in a single movement sample. */
export function crossesStairEdge(from: Point & {z?:number}, to: Point, stage: Stage) {
  return Math.abs(stairHeight(to,stage,from.z??0) - stairHeight(from,stage)) > .16;
}
