import { tvType } from '../../../packages/ui/src/type';
import { cardLayout } from './card-layout';
import { TILE, DEPTH, projectX, projectY } from './model';
import { versusProjectY, WALL_Z } from './versus-model';
import { space, tv } from '../../../packages/ui/src/scale';
import { clientRectToBoard } from '../../../packages/ui/src/board';
import type { ContentBox } from '../../../packages/platform/src/game/presentation';
/** PLAT-034: this game's visible DOM content, excluding outgoing surfaces. */
export const contentSelectors = '.tr-level-select:not([hidden]) header, .tr-level-select:not([hidden]) .tr-level-card, .tr-level-select:not([hidden]) footer, .tr-tutorial:not([hidden]) .tr-tutorial-rail, .tr-tutorial:not([hidden]) .tr-tutorial-ring, .tr-cook-picker:not([hidden]) h1, .tr-cook-picker:not([hidden]) .tr-cook-hint, .tr-cook-picker:not([hidden]) .tr-cook-card, .tr-cook-picker:not([hidden]) .tr-cook-rail, .tr-cook-picker:not([hidden]) .tr-cook-team';
export function measureContentBounds(root: ParentNode, width: number, height: number): ContentBox[] {
  return [...root.querySelectorAll(contentSelectors)].flatMap(element => {
    if (element.closest('[inert], [hidden]')) return [];
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? [clientRectToBoard(rect, width, height)] : [];
  });
}

/** Picker content replaces raster bounds; tutorial content accompanies the kitchen. */
export function wokContentBounds(root: ParentNode, width: number, height: number, raster: () => ContentBox[]): ContentBox[] {
  const dom = measureContentBounds(root, width, height);
  return root.querySelector('.tr-cook-picker:not([hidden]), .tr-level-select:not([hidden])') ? dom : [...dom, ...raster()];
}

/** Raster bounds remain in board coordinates, including the full floor and diagnostic line. */
export function rasterContentBounds<T extends { visible: boolean; alpha: number; getBounds(): ContentBox; children?: readonly T[] }>(children: readonly T[], background: T, floor: ContentBox, plaques: readonly T[] = []): ContentBox[] {
  const boxes: ContentBox[] = [];
  const visit = (child: T) => {
    if (child === background || plaques.includes(child) || !child.visible || child.alpha <= 0) return;
    // A HUD container spans empty space between its chips, clock and order rows.
    // Publish the visible leaves so that space remains available to the room code.
    if (child.children?.length) { child.children.forEach(visit); return; }
    const b = child.getBounds();
    if (b.width > 0 && b.height > 0) boxes.push({ x: b.x, y: b.y, width: b.width, height: b.height });
  };
  children.forEach(visit);
  boxes.push(floor);
  boxes.push({ x: tv.safeMargin, y: space[34], width: tv.width / 2, height: space[21] });
  return boxes;
}

/** TR-032/TR-034/TR-042: fit the complete wall, brackets and south trim into
 * the remaining safe area, starting at the 55px margin with 5px clearance;
 * cards start at ROUTE_CARD.y, with 5px clearance above them. */
export function kitchenFit(width: number, height: number, versus = false) {
  const project = versus ? versusProjectY : projectY;
  const northClearance=versus?space[5]:space[21];
  const source = {x:projectX(0,width)-space[21], y:project(0,height,WALL_Z)-northClearance,
    width:width*TILE+2*space[21], height:height*TILE*DEPTH+WALL_Z*TILE/2+northClearance+space[13]};
  const top=space[55]+space[5], bottom=cardLayout(versus).y-space[5];
  const scale=Math.min(1,(1920-2*space[55])/source.width,(bottom-top)/source.height);
  // HUD uses the card row; it never changes the kitchen fit.
  const left=(1920-source.width*scale)/2;
  const x=left-source.x*scale, y=bottom-(source.y+source.height)*scale;
  return {scale,x,y,bounds:{x:source.x*scale+x,y:source.y*scale+y,width:source.width*scale,height:source.height*scale}};
}

/** D-461: three 89px bands use the complete card-row height. */
export const HUD_COLUMN={x:1482,y:758,width:383,height:267};
export const HUD_VALUE_SIZE=tvType.title, HUD_LABEL_SIZE=tvType.body;
export function tvHudPlacement(versus: boolean, index: number, out: {x:number;y:number;width:number;height:number;visible:boolean}) {
  const width=(HUD_COLUMN.width-13)/2;
  out.x=HUD_COLUMN.x+(index===1?width+13:0);out.y=758+(index===2?89:0);
  out.width=versus?119:index===2?233:width;out.height=89;out.visible=!versus||index===0;return out;
}
const teamHudBoxes=[{x:1614,y:758,width:119,height:89},{x:1746,y:758,width:119,height:89}] as const;
export function teamHudPlacement(index:number) {return teamHudBoxes[index===1?1:0];}
export const HUD_GOLD={x:1482,y:847,width:301,height:89};
export function tvTopReservations(versus: boolean) {
  return [...Array.from({length:versus?1:3},(_,index)=>tvHudPlacement(versus,index,{x:0,y:0,width:0,height:0,visible:true})),...(versus?[HUD_GOLD,teamHudPlacement(0),teamHudPlacement(1)]:[])];
}
