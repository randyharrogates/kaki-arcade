import { space, tv } from '../../../packages/ui/src/scale';
/** TR-032: shared card, room and feedback geometry at the 1080p board. */
const rowHeight=3*space[89]+2*space[5];
const compactHeight=2*space[55]+space[55]+space[34];
const centreWidth=space[233]+space[55]+space[13];
const versusWidth=Math.floor((tv.width-2*space[55]-centreWidth-2*space[21]-2*(space[55]+space[8]))/2);
const layouts = [
 {width:440,height:rowHeight,count:3,x:space[55],y:tv.height-space[55]-rowHeight,gap:space[13]},
 {width:versusWidth,height:compactHeight,count:1,x:space[55],y:tv.height-space[55]-compactHeight,gap:space[13]},
] as const;
export function cardLayout(versus=false) { return layouts[versus?1:0]; }
export function cardPosition(versus:boolean,team:number,index:number) {
 const card=cardLayout(versus);
 return card.x+(versus?team*(tv.width-2*space[55]-card.width-space[55]-space[8]):0)+index*(card.width+card.gap);
}
export const ROOM_SLOT={x:tv.width-space[55]-301,y:tv.height-space[55]-space[89],width:301,height:space[89]};
export function roomSlot(versus=false) {return versus?{...ROOM_SLOT,x:space[55]+versusWidth+space[21]}:ROOM_SLOT;}
export function scorePopPlacement(versus:boolean,team:number) {
 const card=cardLayout(versus),teamBox=teamHudPlacement(0),clock=tvHudPlacement(true,0,{x:0,y:0,width:0,height:0,visible:true});
 return versus?{x:team===0?teamBox.x+teamBox.width+space[21]:Math.round(clock.x+clock.width+space[21]),y:space[55],width:301,height:space[55]}:
 {x:tv.width-space[55]-137,y:card.y+space[89]+space[5],width:137,height:space[89]};
}

const teamBoxes=[{x:space[55],y:space[55],width:377,height:space[55]},{x:tv.width-space[55]-377,y:space[55],width:377,height:space[55]}] as const;
export function teamHudPlacement(index:number) {return teamBoxes[index===0?0:1];}

export const HUD_COLUMN={x:tv.width-space[55]-383,y:cardLayout().y,width:383,height:cardLayout().height};
export function tvHudPlacement(versus: boolean, index: number, out: {x:number;y:number;width:number;height:number;visible:boolean}) {
  const width=(HUD_COLUMN.width-space[13])/2;
  out.x=versus?Math.round((tv.width-width)/2):HUD_COLUMN.x+(index===1?width+space[13]:0);
  out.y=versus?space[55]:HUD_COLUMN.y+(index===2?space[89]+space[5]:0);
  out.width=index===2?233:width;out.height=versus?space[55]:space[89];out.visible=!versus||index===0;return out;
}
