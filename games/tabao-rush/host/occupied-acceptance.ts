import { space } from '../../../packages/ui/src/scale';
import { acceptanceLane } from './acceptance-geometry';
import { TILE } from './model';

/** A source-pixel window onto the original disc. Chromium's 21px DM Sans
 * numerals use x=-6..6 and y=-10..6 relative to the original canvas centre. */
export const occupiedTab={width:14,height:17};
export function occupiedCrop(seat:number) {
  const {badge}=acceptanceLane(seat);
  return {x:badge.x-occupiedTab.width/2,y:badge.y-10,...occupiedTab};
}
// The soup bowl's widest authored state needs five more pixels on its right.
export const potFoodInset=space[5];
export const fireSlot={x:1,y:space[21]};

/** Keep seven tabs beside the food. The eighth touches the same bank at the
 * rear-left corner on rows, or on the outer edge clear of a side wall's words. */
export const occupiedSlots = [
  {x:16,y:-1}, {x:1,y:17}, {x:16,y:17}, {x:TILE-occupiedTab.width,y:17},
  {x:1,y:35}, {x:16,y:35}, {x:TILE-occupiedTab.width,y:35}, {x:16,y:-19},
];
export const leftRimSlot = {x:-occupiedTab.width-1,y:17};
export const rightRimSlot = {x:TILE+1,y:17};
// While the progress track is present, dock the last seat immediately above its left end.
export const progressSlot = {x:16,y:-44};
