import { tvType } from '../../../packages/ui/src/type';
export { teamHudPlacement } from './card-layout';
import { teamHudPlacement, cardLayout, tvHudPlacement, sideNoticeSlot } from './card-layout';
import { TILE, DEPTH, projectX, projectY } from './model';
import { versusProjectY, WALL_Z } from './versus-model';
import { space, tv, TV_PRIMARY_WIDTH } from '../../../packages/ui/src/scale';
import { clientRectToBoard } from '../../../packages/ui/src/board';
import type { ContentBox } from '../../../packages/platform/src/game/presentation';
/** PLAT-034: this game's visible DOM content, excluding outgoing surfaces. */
export const contentSelectors = '.tr-level-select:not([hidden]) header, .tr-level-select:not([hidden]) .tr-level-card, .tr-level-select:not([hidden]) footer, .tr-tutorial:not([hidden]) .tr-tutorial-rail, .tr-tutorial:not([hidden]) .tr-tutorial-ring, .tr-cook-picker:not([hidden]) header, .tr-cook-picker:not([hidden]) .tr-cook-grid, .tr-cook-picker:not([hidden]) h1, .tr-cook-picker:not([hidden]) .tr-cook-hint, .tr-cook-picker:not([hidden]) .tr-cook-card, .tr-cook-picker:not([hidden]) .tr-cook-rail, .tr-cook-picker:not([hidden]) .tr-cook-team';
export function measureContentBounds(root: ParentNode, width: number, height: number, phase?: string): ContentBox[] {
  return [...root.querySelectorAll(contentSelectors)].flatMap(element => {
    if (element.closest('[inert], [hidden]')) return [];
    if (phase !== undefined && phase !== 'pick' && element.closest('.tr-cook-picker')) return [];
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? [clientRectToBoard(rect, width, height)] : [];
  });
}

/** Picker content replaces raster bounds; tutorial content accompanies the kitchen. */
export function wokContentBounds(root: ParentNode, width: number, height: number, raster: () => ContentBox[], phase?: string): ContentBox[] {
  const dom = measureContentBounds(root, width, height, phase);
  return (phase === undefined ? root.querySelector('.tr-cook-picker:not([hidden]), .tr-level-select:not([hidden])') : phase === 'pick' || phase === 'level-select' || phase === 'level-back') ? dom : [...dom, ...raster()];
}

/** Raster bounds remain in board coordinates, including the full drawn kitchen and diagnostic line. */
export function rasterContentBounds<T extends { visible: boolean; alpha: number; getBounds(): ContentBox; children?: readonly T[] }>(children: readonly T[], background: T, kitchen: ContentBox, plaques: readonly T[] = []): ContentBox[] {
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
  boxes.push(kitchen);
  boxes.push({ x: tv.safeMargin, y: space[34], width: tv.width / 2, height: space[21] });
  return boxes;
}

/** TR-032/TR-034/TR-042: fit the complete wall, brackets and south trim into
 * the remaining safe area, starting at the 55px margin with 5px clearance;
 * cards start at ROUTE_CARD.y, with 5px clearance above them. */
export function kitchenDrawnBounds(width: number, height: number, versus = false) {
  const project = versus ? versusProjectY : projectY;
  const northClearance=versus?space[5]:space[13];
  const source = {x:projectX(0,width)-space[21], y:project(0,height,WALL_Z)-northClearance,
    width:width*TILE+2*space[21], height:height*TILE*DEPTH+WALL_Z*TILE/2+northClearance+space[13]};
  return source;
}
export function kitchenFit(width: number, height: number, versus = false) {
  const source = kitchenDrawnBounds(width, height, versus);
  const top=space[55]+space[5]+(versus?space[55]:0), bottom=cardLayout(versus).y-space[5];
  const fullWidth=tv.width-2*tv.safeMargin;
  const footerScale=Math.min(fullWidth/source.width,(bottom-top)/source.height);
  const railWidth=sideNoticeSlot.x-space[13]-tv.safeMargin;
  const lowBottom=cardLayout(false,true).y-space[5];
  const railScale=Math.min(railWidth/source.width,(lowBottom-top)/source.height);
  const sideHud=!versus && railScale>footerScale;
  const scale=sideHud ? railScale : footerScale;
  const left=tv.safeMargin+((sideHud ? railWidth : fullWidth)-source.width*scale)/2;
  const x=left-source.x*scale, y=(sideHud ? lowBottom : bottom)-(source.y+source.height)*scale;
  return {sideHud,scale,x,y,bounds:{x:source.x*scale+x,y:source.y*scale+y,width:source.width*scale,height:source.height*scale}};
}

/** D-462: inset values, separated HUD bands, and the authored versus arrangement. */
export { HUD_COLUMN, tvHudPlacement } from './card-layout';
export const HUD_VALUE_SIZE=tvType.title, HUD_LABEL_SIZE=tvType.body;
export const HUD_GOLD={x:cardLayout(true).x+cardLayout(true).width+space[8]+space[55]+space[21],y:cardLayout(true).y,width:301,height:space[89]};
export function tvTopReservations(versus: boolean,sideHud=false) {
  return [...Array.from({length:versus?1:3},(_,index)=>tvHudPlacement(versus,index,{x:0,y:0,width:0,height:0,visible:true},sideHud)),...(versus?[HUD_GOLD,teamHudPlacement(0),teamHudPlacement(1)]:[])];
}

/** The tutorial checklist begins 21 px beyond its golden-ratio primary column.
 * Reserve the bottom-left code chip and clearance at the top and bottom of the practice board. */
export function tutorialKitchenFit(source: ContentBox) {
  const left=tv.safeMargin, top=tv.safeMargin+space[5];
  const availableWidth=TV_PRIMARY_WIDTH-left;
  const availableHeight=tv.height-tv.safeMargin-space[144]-space[5]-top;
  const scale=Math.min(availableWidth/source.width,availableHeight/source.height);
  const width=source.width*scale,height=source.height*scale;
  const bounds={x:left+(availableWidth-width)/2,y:top+(availableHeight-height)/2,width,height};
  return {scale,x:bounds.x-source.x*scale,y:bounds.y-source.y*scale,bounds};
}
