import type { Point, Rect, Stage } from './stages';

export interface FallHazard {
  kind:'pit'|'cliff';
  rect:Rect;
  recovery:Point;
  depth:number;
  /** For this cliff the open scenery is west of X and south (in positive Y) of Y. */
  openCorner?:Point;
}
const hazards:Partial<Record<number,FallHazard>>={
  2:{kind:'pit',rect:{x:1,y:-7.5,w:1.45,h:1.5,tag:'roastery-hatch'},recovery:{x:2,y:-5.2},depth:2.1},
  5:{kind:'pit',rect:{x:17,y:-10,w:1.7,h:1.6,tag:'studio-cable-vault'},recovery:{x:15.9,y:-9.15},depth:2.6},
  9:{kind:'pit',rect:{x:3,y:-5,w:1.7,h:1.6,tag:'tray-return-chute'},recovery:{x:5.8,y:-4.2},depth:2.9},
  7:{kind:'pit',rect:{x:10.85,y:16.10,w:2.40,h:2.60,tag:'maintenance-pit'},recovery:{x:9.48,y:17.4},depth:2.8},
  8:{kind:'cliff',rect:{x:-7.60,y:8.40,w:4.43,h:4.72,tag:'backstage-drop'},recovery:{x:-2.02,y:8.35},depth:3.4,openCorner:{x:-6,y:11}},
};
export function fallHazard(stage:Stage) { return hazards[stage.id]; }

/** Subtract the exposed cliff from a fixture or the old exterior boundary. */
export function solidFloorPieces(area:Rect,stage:Stage):Rect[] {
  const cliff=fallHazard(stage);
  if (!cliff?.openCorner) return [area];
  const r=cliff.rect, right=area.x+area.w, bottom=area.y+area.h;
  const left=Math.max(area.x,r.x), top=Math.max(area.y,r.y);
  const cutRight=Math.min(right,r.x+r.w), cutBottom=Math.min(bottom,r.y+r.h);
  if(left>=cutRight || top>=cutBottom) return [area];
  const pieces:Rect[]=[];
  if(area.y<top) pieces.push({...area,h:top-area.y});
  if(cutBottom<bottom) pieces.push({...area,y:cutBottom,h:bottom-cutBottom});
  if(area.x<left) pieces.push({...area,y:top,w:left-area.x,h:cutBottom-top});
  if(cutRight<right) pieces.push({...area,x:cutRight,y:top,w:right-cutRight,h:cutBottom-top});
  return pieces;
}
