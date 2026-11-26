import { space, tv } from '../../../packages/ui/src/scale';
/** TR-032: shared card, room and feedback geometry at the 1080p board. */
const clockHeight=space[89];
const starsHeight=space[55];
const rowHeight=clockHeight+starsHeight+space[89]+2*space[5];
const compactHeight=2*space[55]+space[55]+space[34];
const centreWidth=space[233]+space[55]+space[13];
const versusWidth=Math.floor((tv.width-2*space[55]-centreWidth-2*space[21]-2*(space[55]+space[8]))/2);
const layouts = [
 {width:440,height:rowHeight,count:3,x:space[55],y:tv.height-space[55]-rowHeight,gap:space[13]},
 {width:versusWidth,height:compactHeight,count:1,x:space[55],y:tv.height-space[55]-compactHeight,gap:space[13]},
] as const;
export const TIMBER_TICKET_HEIGHT=2*space[89];
const lowFooter={...layouts[0], y:tv.height-tv.safeMargin-TIMBER_TICKET_HEIGHT, height:TIMBER_TICKET_HEIGHT};
export function cardLayout(versus=false,sideHud=false) { return sideHud && !versus ? lowFooter : layouts[versus?1:0]; }
export function cardPosition(versus:boolean,team:number,index:number) {
 const card=cardLayout(versus);
 return card.x+(versus?team*(tv.width-2*space[55]-card.width-space[55]-space[8]):0)+index*(card.width+card.gap);
}
export const ROOM_SLOT={x:tv.width-space[55]-301,y:tv.height-space[55]-space[89],width:301,height:space[89]};
export function roomSlot(versus=false) {return versus?{...ROOM_SLOT,x:space[55]+versusWidth+space[21]}:ROOM_SLOT;}
// The overflow count only occupies the first row. The stars can use its column below.
const coopStarsX = cardPosition(false, 0, cardLayout().count);
const coopStarsWidth = 2 * space[13] + 3 * space[55];
const noticeX = coopStarsX + coopStarsWidth + space[21];
export const coopNoticeSlot = {
  x: noticeX, y: cardLayout().y + clockHeight + space[5],
  width: tv.width - space[55] - noticeX, height: starsHeight,
};
// A single right-aligned column keeps the narrow kitchen’s time, score and stars together.
const sideHudY=[tv.safeMargin,tv.safeMargin+clockHeight+space[13],tv.safeMargin+2*(clockHeight+space[13])] as const;
export const sideNoticeSlot = {...coopNoticeSlot, y:sideHudY[2]+starsHeight+space[13]};
export function scorePopPlacement(versus:boolean,team:number) {
 const teamBox=teamHudPlacement(0),clock=tvHudPlacement(true,0,{x:0,y:0,width:0,height:0,visible:true});
 return versus?{x:team===0?teamBox.x+teamBox.width+space[21]:Math.round(clock.x+clock.width+space[21]),y:space[55],width:301,height:space[55]}:
 {x:coopStarsX,y:ROOM_SLOT.y,width:ROOM_SLOT.x-space[13]-coopStarsX,height:space[89]};
}

const teamBoxes=[{x:space[55],y:space[55],width:377,height:space[55]},{x:tv.width-space[55]-377,y:space[55],width:377,height:space[55]}] as const;
export function teamHudPlacement(index:number) {return teamBoxes[index===0?0:1];}

export const HUD_COLUMN={x:tv.width-space[55]-383,y:cardLayout().y,width:383,height:cardLayout().height};
const clockWidth = (HUD_COLUMN.width - space[13]) / 2;
const scoreX = HUD_COLUMN.x + clockWidth + space[21];
const coopHud = [
  { x: HUD_COLUMN.x, width: clockWidth },
  { x: scoreX, width: HUD_COLUMN.x + HUD_COLUMN.width - scoreX },
  { x: coopStarsX, width: coopStarsWidth },
] as const;
export function tvHudPlacement(versus: boolean, index: number, out: {x:number;y:number;width:number;height:number;visible:boolean},sideHud=false) {
  const chip = coopHud[index] ?? coopHud[0];
  out.visible = !versus || index === 0;
  out.x = versus ? Math.round((tv.width - clockWidth) / 2) : chip.x;
  out.y = versus ? space[55] : HUD_COLUMN.y + (index === 2 ? clockHeight + space[5] : 0);
  out.width = versus ? clockWidth : chip.width;
  out.height = versus ? space[55] : index === 2 ? starsHeight : clockHeight;
  if(sideHud && !versus) {
    out.y=sideHudY[index] ?? tv.safeMargin;
    out.x=tv.width-tv.safeMargin-out.width;
  }
  return out;
}
