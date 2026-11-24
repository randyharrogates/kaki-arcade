import { TILE, DEPTH } from './model';
import type { Level } from '../src/rules/state';

export const VERSUS_PLAQUE_Y=48;
export const PLAQUE_Y=Math.floor((TILE*DEPTH-34)/34)*34;
/** Exactly the authored pieces drawn by the versus panels. */
export function twistHasPlaque(level:Level,kind:string,versusPrepared:boolean):boolean {
  return versusPrepared&&!!level.kitchenIds?.length&&(kind==='shared-pantry'||kind==='gold-order'||kind==='trade-across'||kind==='sabo');
}
