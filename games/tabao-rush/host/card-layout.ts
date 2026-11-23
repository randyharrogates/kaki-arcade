import { space, tv } from '../../../packages/ui/src/scale';
/** TR-032: shared card, room and feedback geometry at the 1080p board. */
const rowHeight=3*space[89]+2*space[5];
const layouts = [
 {width:440,height:rowHeight,count:3,x:space[55],y:tv.height-space[55]-rowHeight,gap:space[13]},
 {width:440,height:rowHeight,count:1,x:space[55],y:tv.height-space[55]-rowHeight,gap:space[13]},
] as const;
export function cardLayout(versus=false) { return layouts[versus?1:0]; }
export function cardPosition(versus:boolean,team:number,index:number) {
 const card=cardLayout(versus);
 return card.x+(versus?team*(tv.width/2+space[55]-card.x):0)+index*(card.width+card.gap);
}
export const ROOM_SLOT={x:tv.width-space[55]-301,y:tv.height-space[55]-space[89],width:301,height:space[89]};
export function scorePopPlacement(versus:boolean,team:number) {
 const card=cardLayout(versus);
 return versus?{x:ROOM_SLOT.x,y:card.y+team*(space[89]+space[5]),width:ROOM_SLOT.width,height:space[89]}:
 {x:tv.width-space[55]-137,y:card.y+space[89]+space[5],width:137,height:space[89]};
}

const teamBoxes=[{x:space[55],y:space[55],width:377,height:space[89]},{x:tv.width-space[55]-377,y:space[55],width:377,height:space[89]}] as const;
export function teamHudPlacement(index:number) {return teamBoxes[index===0?0:1];}
