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
  return passage ? {...stage,rooms:[...stage.rooms.slice(0,-1),passage.room,...stage.rooms.slice(-1)]} : stage;
});
export const FURNITURE = furniture;
export function getStage(id: number): Stage {
  const stage = STAGES.find(job => job.id === id) ?? STAGES[0];
  if (!stage) throw Error('Shift House needs at least one job');
  return stage;
}
