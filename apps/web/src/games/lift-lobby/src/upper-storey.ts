import type {Point, Rect, Stage} from './stages';

interface Approach extends Point {
  dx:number;
  dy:number;
  run:number;
  width:number;
}
interface Storey {
  room:Rect;
  rise:number;
  stairs:readonly Approach[];
}
// The dispatch gallery sits above parcel sorting. Two separate prompt-side
// stairs reach the fly gallery from the crossover and scenery workshop.
const floors:Partial<Record<number,Storey>>={
  3:{room:{x:-22,y:3.0,w:9.2,h:7,tag:'dispatch-gallery'},rise:3.0,
    stairs:[{x:-8.7,y:6.9,dx:-1,dy:0,run:4.1,width:3.0}]},
  8:{room:{x:-15.65,y:-7.45,w:5.15,h:5.95,tag:'fly-gallery'},rise:3.05,
    stairs:[{x:-8.45,y:-2.85,dx:-1,dy:0,run:2.05,width:2.5},
      {x:-12.04,y:1.45,dx:0,dy:-1,run:2.95,width:.88}]},
};
export function upperStorey(stage:Stage) {return floors[stage.id];}

export function onGallery(point:Point,room:Rect) {
  const epsilon=.00001;
  return point.x>=room.x-epsilon && point.x<=room.x+room.w+epsilon
    && point.y>=room.y-epsilon && point.y<=room.y+room.h+epsilon;
}

/** The room has two walkable floors at identical plan coordinates. Remember
    the body's approach height when testing the destination of a move. */
export function galleryFloor(point:Point, stage:Stage, fromZ:number) {
  const floor=upperStorey(stage);
  if(!floor) return 0;
  if(fromZ>=floor.rise-.16 && onGallery(point,floor.room)) return floor.rise;
  for(const stair of floor.stairs) {
    const run=distanceUpFlight(point,stair);
    if(run!==undefined) return floor.rise*run/stair.run;
  }
  return 0;
}

function distanceUpFlight(point:Point,stair:Approach) {
  const x=point.x-stair.x,y=point.y-stair.y;
  const run=x*stair.dx+y*stair.dy,across=x*stair.dy-y*stair.dx;
  return run>=0 && run<=stair.run && Math.abs(across)<=stair.width/2 ? run : undefined;
}

export function onGalleryStair(point:Point,stage:Stage) {
  return upperStorey(stage)?.stairs.some(stair=>distanceUpFlight(point,stair)!==undefined)??false;
}
