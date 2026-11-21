import { VERSUS_CARD_WIDTH, GOLD_BOX } from './versus-model';
import { space } from '../../../packages/ui/src/scale';
import { fontStack, tvType } from '../../../packages/ui/src/type';
import { TILE } from './model';
import type { Level } from '../src/rules/state';
import type { Rejection } from '../src/rules/recipes';
const names:Readonly<Record<string,string>>={'return-counter':'Return',extinguisher:'Extinguisher',serving:'Serve',plating:'Plate','dish-rack':'Rack',rice:'Rice pot','laksa-broth':'Broth','kway-teow':'Kway teow',noodles:'Noodles'};
export const processing=new Set(['chop','wok','pot','grill','rice','drinks','plating','sink']);
export function displayName(value:string):string{return names[value] ?? value.charAt(0).toUpperCase()+value.slice(1);}
const reasons:Readonly<Record<Rejection['code'],string>>={'not-ordered':'Not on the order board','wrong-container':'Needs a different dish','missing-ingredient':'Missing an ingredient','missing-step':'A step is missing','extra-step':'Cooked one step too many','extra-ingredient':'Something extra is in it',burnt:'It is burnt','unknown-combination':'That is not a dish','nothing-to-serve':'Nothing to serve','missing-return-counter':'No return counter here',dirty:'Plate is dirty'};
export function rejectionText(reason:Rejection):string{return reason.code==='missing-ingredient'?'Missing '+(reason.ingredient==='rice'?'rice':displayName(reason.ingredient).toLowerCase()):reasons[reason.code];}
/** D-257: station and crate names wrap at body size before using the label token.
 * Keep this entry point separate from cards, state words, rejection notes and HUD. */
export function nameText(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,width:number,maxLines=2){
  fittedText(ctx,value,x,y,tvType.body,width,false,tvType.label,maxLines);
}
/** Whole-word wrapping; only names and recipe placeholders may shrink to the TV label floor.
 * An impossible word is omitted rather than painted beyond the region. */
export function fittedText(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,size:number,width:number,display=false,minimum=size,maxLines=2,weight='normal'){
  let candidate=size;
  while(candidate>=minimum){
    ctx.font=`${weight==='normal'?'':weight+' '}${String(candidate)}px ${display?fontStack.display:fontStack.body}`;
    let start=0,lines=1,valid=true;
    while(start<value.length){let end=value.indexOf(' ',start);if(end<0)end=value.length;let best=start;
      while(end<=value.length&&ctx.measureText(value.slice(start,end)).width<=width){best=end;if(end===value.length)break;end=value.indexOf(' ',end+1);if(end<0)end=value.length;}
      if(best===start){valid=false;break;}start=best+1;if(start<value.length)lines++;
    }
    if(valid&&lines<=maxLines)break;
    if(candidate===minimum)return;
    candidate=candidate>tvType.label?Math.max(minimum,tvType.label):minimum;
  }
  let start=0,line=0;
  while(start<value.length&&line<maxLines){let end=value.indexOf(' ',start);if(end<0)end=value.length;let best=start;
    while(end<=value.length&&ctx.measureText(value.slice(start,end)).width<=width){best=end;if(end===value.length)break;end=value.indexOf(' ',end+1);if(end<0)end=value.length;}
    if(best===start)return;ctx.fillText(value.slice(start,best),x,y+line*candidate);start=best+1;line++;
  }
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
  const left=kind==='counter'?space[21]:nameInset(level,tile,-1);
  const right=kind==='counter'?space[13]:nameInset(level,tile,1);
  return {x:left,y:kind==='station'?100:space[34],width:TILE-left-right,maxLines:kind==='station'?1:2};
}

export const CARD_INSET=space[8];
/** Whole-word lines measured in the active canvas font. */
function cardLines(ctx:CanvasRenderingContext2D,value:string,width:number):string[]{
  const lines:string[]=[];let line='';
  for(const word of value.split(' ').filter(Boolean)){
    const next=line?line+' '+word:word;
    if(line&&ctx.measureText(next).width>width){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);return lines;
}
/** TR-058: select title and steps together, including real glyph ink bounds. */
export function versusCardLayout(ctx:CanvasRenderingContext2D,value:string,steps:string){
  ctx.font=`21px ${fontStack.body}`;
  const stepLines=cardLines(ctx,steps,VERSUS_CARD_WIDTH-space[55]);
  const stepMetrics=stepLines.map(line=>ctx.measureText(line));
  const ascent=Math.max(0,...stepMetrics.map(m=>Number.isFinite(m.actualBoundingBoxAscent)?m.actualBoundingBoxAscent:21));
  const descent=Math.max(0,...stepMetrics.map(m=>Number.isFinite(m.actualBoundingBoxDescent)?m.actualBoundingBoxDescent:0));
  function candidate(size:number,maxLines:number){
    ctx.font=`${String(size)}px ${fontStack.display}`;
    const titleLines=cardLines(ctx,value,VERSUS_CARD_WIDTH-2*CARD_INSET);
    const titleBottom=Math.max(34,...titleLines.map((line,i)=>34+i*size+(Number.isFinite(ctx.measureText(line).actualBoundingBoxDescent)?ctx.measureText(line).actualBoundingBoxDescent:0)));
    const stepY=Math.ceil(titleBottom+space[5]+ascent);
    const stepBottom=stepY+Math.max(0,stepLines.length-1)*21+descent;
    const fits=titleLines.length<=maxLines&&titleLines.every(line=>ctx.measureText(line).width<=VERSUS_CARD_WIDTH-2*CARD_INSET)
      &&stepMetrics.every(m=>m.width<=VERSUS_CARD_WIDTH-space[55])
      &&stepLines.length<=(size===21&&titleLines.length===1?3:2)&&stepBottom<=123-space[5];
    return {size,titleLines,titleBottom,stepLines,stepY,stepBottom,fits};
  }
  for(const [size,lines] of [[34,1],[34,2],[21,2]] as const){const layout=candidate(size,lines);if(layout.fits)return layout;}
  // Unsupported recipes remain measurable; arena coverage must reject them before use.
  const fallback=candidate(21,2);
  const safeLines=fallback.stepLines.slice(0,Math.max(0,Math.min(fallback.titleLines.length===1?3:2,Math.floor((123-space[5]-fallback.stepY-descent)/21)+1)));
  return {...fallback,stepLines:safeLines,stepBottom:fallback.stepY+Math.max(0,safeLines.length-1)*21+descent};
}
export function versusCardTitle(ctx:CanvasRenderingContext2D,value:string,steps=''){
  const layout=versusCardLayout(ctx,value,steps);
  ctx.font=`${String(layout.size)}px ${fontStack.display}`;
  layout.titleLines.forEach((line,i)=>{ctx.fillText(line,CARD_INSET,34+i*layout.size);});
  return layout;
}
/** One line leaves both the label and points bands clear. */
export function goldDishTitle(ctx:CanvasRenderingContext2D,value:string){
  fittedText(ctx,value,CARD_INSET,55,34,GOLD_BOX.width-2*CARD_INSET,true,21,1);
}
/** Step baselines follow the measured title ink, with a 5 px clear gap. */
export function versusSteps(ctx:CanvasRenderingContext2D,value:string,layout?:ReturnType<typeof versusCardLayout>){
  const placement=layout ?? versusCardLayout(ctx,'',value);
  ctx.font=`21px ${fontStack.body}`;
  placement.stepLines.forEach((line,i)=>{ctx.fillText(line,CARD_INSET,placement.stepY+i*21);});
}
