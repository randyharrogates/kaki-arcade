import { districtFor } from './districts';
import { secretDoor } from './secret-rooms';
import jobs from './stages.json' with { type: 'json' };
import furniture from './furniture.json' with { type: 'json' };

export interface Point { x: number; y: number }
export interface Rect extends Point { w: number; h: number; tag: string }
export type Kind = keyof typeof furniture;
export interface Stage {
  id: number;
  name: string;
  'location': string;
  brief: string;
  seconds: number;
  challenge: string;
  field: Rect;
  rooms: (Rect & {name:string})[];
  landmark: Point & {angle:number};
  wingCargo: { signature?:boolean; kind: Kind; x: number; y: number; angle: number }[];
  walls: (Rect & {height?:number})[];
  truck: Rect;
  items: { kind: Kind; x: number; y: number; angle: number }[];
  spawns: Point[];
  breakawayPane?: Point & { w: number; h: number; angle: number; height: number };
  fold?: Rect;
  wet?: Rect;
  lift?: { entry: Rect; exit: Rect };
}
export const STAGES = (jobs as Stage[]).map(stage=>{
  const passage=secretDoor(stage);
  const district=districtFor(stage);
  const rooms=[...stage.rooms.slice(0,-1),...district.rooms,...(passage?[passage.room]:[]),...stage.rooms.slice(-1)];
  const x=Math.min(stage.field.x,...district.rooms.map(r=>r.x));
  const y=Math.min(stage.field.y,...district.rooms.map(r=>r.y));
  const right=Math.max(stage.field.x+stage.field.w,...district.rooms.map(r=>r.x+r.w));
  const bottom=Math.max(stage.field.y+stage.field.h,...district.rooms.map(r=>r.y+r.h));
  return {...stage,rooms,field:{...stage.field,x,y,w:right-x,h:bottom-y},walls:[...stage.walls,...district.fixtures]};
});
export const FURNITURE = furniture;
export function getStage(id: number): Stage {
  const stage = STAGES.find(job => job.id === id) ?? STAGES[0];
  if (!stage) throw Error('Shift House needs at least one job');
  return stage;
}
