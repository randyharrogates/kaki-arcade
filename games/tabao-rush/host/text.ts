import { TV_TEXT_MIN_WIDTH } from '../../../packages/ui/src/tv-text';
import { plaqueTypeLayout, condensedText, horizontalTextScale, nameLines, NAME_BREAKS } from './type-layout';
import { cardLayout } from './card-layout';
import { stationLabel, DISH_ROUTES, STATION_WORDS } from '../src/rules/route';
import { HUD_GOLD } from './content-bounds';
import { ingredientName } from '../src/rules/ingredient-names';
import { space } from '../../../packages/ui/src/scale';
import { fontStack } from '../../../packages/ui/src/type';
import { TILE } from './model';
import { floorTagPiece, floorTagLayout, floorTagStock } from './floor-tags';
import { PLAQUE_Y } from './plaque-layout';
import { isolatedTutorialCrate } from './crate-label';
import type { Level } from '../src/rules/state';
import type { Rejection } from '../src/rules/recipes';
export const processing=new Set(['chop','wok','pot','grill','rice','drinks','plating','sink']);
export function displayName(value:string):string{return STATION_WORDS[value] ?? ingredientName(value);}
const reasons:Readonly<Record<Rejection['code'],string>>={'not-ordered':'Not on the order board','wrong-container':'Needs a different dish','missing-ingredient':'Missing an ingredient','missing-step':'A step is missing','extra-step':'Cooked one step too many','extra-ingredient':'Something extra is in it',burnt:'It is burnt','unknown-combination':'That is not a dish','nothing-to-serve':'Nothing to serve','missing-return-counter':'No return counter here',dirty:'Plate is dirty'};
export function rejectionText(reason:Rejection):string{return reason.code==='missing-ingredient'?'Missing '+(reason.ingredient==='rice'?'rice':displayName(reason.ingredient).toLowerCase()):reasons[reason.code];}
export const STATION_NAME_BREAKS:Readonly<Record<string,readonly [string,string]>>={...NAME_BREAKS};
/** D-489: station names retain full content and full-height compensated lettering. */
export function nameText(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,width:number,_maxLines?:number,fit=1,align:'left'|'centre'|'right'='centre'){
  const layout=plaqueTypeLayout(fit);
  ctx.font=`${String(layout.size)}px ${fontStack.body}`;
  const lines=STATION_NAME_BREAKS[value]??nameLines(value,width,word=>ctx.measureText(word).width);
  const pitch=layout.size+space[13];
  lines.forEach((line,index)=>{
    const baseline=y-(lines.length-1-index)*pitch;
    const drawnWidth=ctx.measureText(line).width*horizontalTextScale(ctx.measureText(line).width,width);
    // The plaque starts space[5] before the usual text inset. Use its
    // free outer edge for the left member of an identical pair.
    const lineX=align==='left'?x-space[5]:align==='right'?x+Math.max(0,width-drawnWidth):x+(width-drawnWidth)/2;
    condensedText(ctx,line,lineX,baseline,width);
  });
}
/** NFR-A11Y / TR-030: local geometry shared by plaque painting and frame restoration.
 * Two-line plaques and their target frames grow upward together.
 * Restoration paints only ink covered by each prepared frame stencil.
 */
export function plaqueNameLayout(level:Level,tile:number,name:string,fit:number) {
  if(floorTagPiece(level,tile)){const l=floorTagLayout(level,tile,plaqueTypeLayout(fit).size);return {...l,baseline:l.baseline-PLAQUE_Y,top:l.top-PLAQUE_Y};}
  const layout=plaqueTypeLayout(fit),twoLines=!!NAME_BREAKS[name]||name.includes(' ');
  let width=layout.width-(name==='Cucumber'?space[8]:2*layout.inset);
  let x:number=layout.inset;
  let baseline=space[34]-space[13];
  const entry=level.tiles[tile];
  if(level.insetCrateLabels||(entry?.kind==='station'&&entry.isolatedCrateLabel)){
    const origin=labelOrigin(level,tile,entry?.kind==='counter'?'counter':entry?.kind==='station'&&entry.ingredient?'ingredient':'station');
    x=origin.x;width=origin.width;baseline=origin.y-PLAQUE_Y;
  }
  const height=(!twoLines?1:2)*(layout.size+space[13]);
  const top=baseline-layout.size-(!twoLines?0:layout.size+space[13]);
  return {x,width,baseline,top,height,rightInset:name==='Cucumber'?0:layout.inset,singleLine:false};
}
/** TR-052: stock uses the free row, or a side badge beside a two-line name. */
export function pantryStockLayout(level:Level,tile:number,name:string,fit:number){
  const label=plaqueNameLayout(level,tile,name,fit),size=plaqueTypeLayout(fit).size;
  if(floorTagPiece(level,tile))return {x:label.x+label.width-space[55],y:PLAQUE_Y+label.baseline,width:space[55],height:size+space[13],size};
  const twoLines=label.height>size+space[13],upper=PLAQUE_Y+label.baseline<=size;
  return {x:twoLines?TILE+space[5]:space[5],y:twoLines||!upper?size:space[89],width:space[55],height:size+space[13],size};
}
/** Identical prepared ink for the plaque and its frame restoration. */
export function stationPlaqueText(ctx:CanvasRenderingContext2D,level:Level,tile:number,name:string,top:number,fit:number) {
  const layout=plaqueNameLayout(level,tile,name,fit);
  if(layout.singleLine){ctx.font=`${String(plaqueTypeLayout(fit).size)}px ${fontStack.body}`;condensedText(ctx,name,layout.x,top+layout.baseline,layout.width-(floorTagStock(level,tile)?space[55]:0));}
  else {
    // TR-030: identical hyphenated neighbours share the widest lines. Move
    // toward each plaque's outer edge; row boundaries must never wrap.
    const same=(side:number)=>Math.floor((tile+side)/level.width)===Math.floor(tile/level.width)&&stationLabel(level,tile+side)===name;
    const left=!!STATION_NAME_BREAKS[name]&&same(-1),right=!!STATION_NAME_BREAKS[name]&&same(1);
    const align=right&&!left?'left':left&&!right?'right':'centre';
    nameText(ctx,name,layout.x,top+layout.baseline,layout.width,2,fit,align);
  }
}
/** Whole-word wrapping with no smaller font fallback or vertical condensation. */
export function fittedText(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,size:number,width:number,display=false,_minimum?:number,maxLines=Infinity,weight='normal'){
  ctx.font=`${weight==='normal'?'':weight+' '}${String(size)}px ${display?fontStack.display:fontStack.body}`;
  const wrapped=nameLines(value,width,word=>ctx.measureText(word).width);
  const lines=wrapped.length<=maxLines?wrapped:[...wrapped.slice(0,maxLines-1),wrapped.slice(maxLines-1).join(' ')];
  lines.forEach((line,index)=>{
    condensedText(ctx,line,x,y+index*size,width);
  });
}

export function validateNameFit(ctx:CanvasRenderingContext2D,lines:readonly string[],width:number){
  for(const line of lines)if(ctx.measureText(line).width*TV_TEXT_MIN_WIDTH>width)throw Error('Unresolved name fit: '+line);
}

/** Insets only where another labelled tile shares the row. */
export function nameInset(level:{labelInset?:number;width:number;extinguisherTile?:number;tiles:readonly {kind:string}[]},tile:number,side:number):number {
  // TR-055 / D-311: leave room for the adjacent tile's tutorial perimeter.
  const neighbour=tile+side;
  if(level.labelInset!==undefined)return Math.floor(neighbour/level.width)===Math.floor(tile/level.width)&&['station','counter'].includes(level.tiles[neighbour]?.kind ?? '')?level.labelInset:space[0];
  return Math.floor(neighbour/level.width)===Math.floor(tile/level.width)&&(level.tiles[neighbour]?.kind==='station'||neighbour===level.extinguisherTile)?space[5]:space[0];
}

/** Label origins shared by the floor canvas, station panels and geometry tests. */
export function labelOrigin(level:Level,tile:number,kind:'counter'|'ingredient'|'station') {
  const target=level.tiles[tile],tutorialCrate=level.insetCrateLabels&&target?.kind==='station'&&!!target.ingredient;
  // Isolated crates use the same label placement as every other level.
  const ringAdjacent=level.insetCrateLabels&&(!tutorialCrate||!isolatedTutorialCrate(level,tile));
  const left=kind==='counter'?space[21]:ringAdjacent?space[13]:nameInset(level,tile,-1);
  const right=kind==='counter'?space[13]:ringAdjacent?space[13]:nameInset(level,tile,1);
  // Adjacent tutorial rings extend 8 px beyond their tile: reserve that stroke too.
  const ringInset=ringAdjacent?space[8]:0;
  const leftRing=ringInset&&nameInset(level,tile,-1)?ringInset:0,rightRing=ringInset&&nameInset(level,tile,1)?ringInset:0;
  const name=stationLabel(level,tile),long=!!NAME_BREAKS[name];
  const isolated=target?.kind==='station'&&!!target.isolatedCrateLabel;
  if(level.insetCrateLabels&&target?.kind==='station'&&target.stationType==='dish-rack')return {x:space[5],y:-space[34],width:TILE-2*space[5],maxLines:1};
  return {x:left+leftRing,y:long||isolated?space[89]:ringAdjacent?(tutorialCrate?space[55]:space[89]):kind==='station'?100:space[34],width:TILE-left-right-leftRing-rightRing,maxLines:long?2:kind==='station'?1:2};
}

export const CARD_INSET=space[8];
/** One line leaves both the label and points bands clear. */
export function goldDishTitle(ctx:CanvasRenderingContext2D,value:string,width=HUD_GOLD.width){
  fittedText(ctx,value,CARD_INSET,76,34,width-2*CARD_INSET,true,34,1);
}

/** Drawn station pictograms: no font glyph or platform emoji dependency. */
export function drawStationIcon(ctx:CanvasRenderingContext2D,operation:string,x:number,y:number) {
  ctx.beginPath();
  if(operation==='serving'){ctx.arc(x+17,y+22,12,Math.PI,Math.PI*2);ctx.lineTo(x+5,y+22);ctx.moveTo(x+2,y+27);ctx.lineTo(x+32,y+27);ctx.moveTo(x+17,y+10);ctx.lineTo(x+17,y+6);}
  else if(operation==='trolley'){ctx.moveTo(x+3,y+5);ctx.lineTo(x+8,y+5);ctx.lineTo(x+12,y+22);ctx.lineTo(x+27,y+22);ctx.lineTo(x+31,y+10);ctx.lineTo(x+10,y+10);for(const wheel of [13,26]){ctx.moveTo(x+wheel+2,y+28);ctx.arc(x+wheel,y+28,2,0,Math.PI*2);}}
  else if(operation==='extinguisher'){ctx.roundRect(x+11,y+12,13,19,3);ctx.moveTo(x+17,y+12);ctx.lineTo(x+17,y+6);ctx.lineTo(x+25,y+4);ctx.moveTo(x+17,y+7);ctx.lineTo(x+10,y+7);ctx.lineTo(x+6,y+18);}
  else if(operation==='trade-across'){ctx.moveTo(x+3,y+10);ctx.lineTo(x+29,y+10);ctx.lineTo(x+22,y+4);ctx.moveTo(x+31,y+24);ctx.lineTo(x+5,y+24);ctx.lineTo(x+12,y+30);}
  else if(operation==='sabo'){ctx.rect(x+5,y+18,24,12);ctx.moveTo(x+17,y+2);ctx.lineTo(x+17,y+22);ctx.lineTo(x+11,y+15);ctx.moveTo(x+17,y+22);ctx.lineTo(x+23,y+15);}
  else if(operation==='gold-order'){for(let i=0;i<10;i++){const angle=i*Math.PI/5-Math.PI/2,r=i%2?7:15,px=x+17+Math.cos(angle)*r,py=y+17+Math.sin(angle)*r;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();}
  else if(operation==='pantry'){ctx.rect(x+4,y+12,26,17);ctx.moveTo(x+4,y+12);ctx.lineTo(x+10,y+5);ctx.lineTo(x+26,y+5);ctx.lineTo(x+30,y+12);ctx.moveTo(x+13,y+18);ctx.lineTo(x+21,y+18);}
  else if(operation==='sink'){ctx.moveTo(x+3,y+20);ctx.lineTo(x+31,y+20);ctx.lineTo(x+27,y+29);ctx.lineTo(x+7,y+29);ctx.closePath();ctx.moveTo(x+8,y+20);ctx.lineTo(x+8,y+10);ctx.arc(x+13,y+10,5,Math.PI,0);}
  else if(operation==='bin'){ctx.rect(x+8,y+10,18,20);ctx.moveTo(x+4,y+8);ctx.lineTo(x+30,y+8);ctx.moveTo(x+12,y+4);ctx.lineTo(x+22,y+4);}
  else if(operation==='chop'){ctx.rect(x+5,y+21,26,8);ctx.moveTo(x+8,y+18);ctx.lineTo(x+26,y+5);}
  else if(operation==='grill'){ctx.rect(x+5,y+8,26,21);for(let i=0;i<3;i++){ctx.moveTo(x+10+i*8,y+8);ctx.lineTo(x+10+i*8,y+29);}}
  else if(operation==='rice'){ctx.rect(x+5,y+13,26,16);ctx.moveTo(x+5,y+13);ctx.lineTo(x+17,y+5);ctx.lineTo(x+31,y+13);ctx.moveTo(x+13,y+21);ctx.lineTo(x+23,y+21);}
  else if(operation==='pot'){ctx.rect(x+5,y+13,26,16);ctx.moveTo(x+2,y+13);ctx.lineTo(x+34,y+13);ctx.moveTo(x+13,y+8);ctx.lineTo(x+13,y+2);ctx.moveTo(x+23,y+8);ctx.lineTo(x+23,y+2);}
  else if(operation==='wok'){ctx.arc(x+17,y+13,13,0,Math.PI);ctx.moveTo(x+4,y+13);ctx.lineTo(x+30,y+13);ctx.lineTo(x+34,y+5);}
  else if(operation==='drinks'){ctx.rect(x+5,y+5,21,26);ctx.rect(x+26,y+10,8,13);}
  else {ctx.ellipse(x+17,y+17,16,10,0,0,Math.PI*2);ctx.ellipse(x+17,y+17,10,5,0,0,Math.PI*2);
    if(operation==='mix'){ctx.moveTo(x+13,y+26);ctx.lineTo(x+26,y+5);}
    if(operation==='spread'){ctx.moveTo(x+5,y+29);ctx.lineTo(x+29,y+5);ctx.lineTo(x+29,y+13);}}

  ctx.stroke();
}
// Base co-op HUD row used by the screen geometry checks.
export const ROUTE_CARD = cardLayout();
export function routeChips(dish:string) {
  const chips:{word:string;operation:string}[]=[];
  for(const stop of DISH_ROUTES.get(dish) ?? []){
    const last=chips.at(-1);
    if(last?.operation===stop.operation && stop.word.startsWith(stationLabel(stop.operation)+' '))last.word+=', '+stop.word.slice(stationLabel(stop.operation).length+1);
    else chips.push({word:stop.word,operation:stop.operation});
  }
  return chips;
}
