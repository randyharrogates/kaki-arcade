import { DISH_ROUTES, STATION_WORDS } from '../src/rules/route';
import { VERSUS_CARD_WIDTH, GOLD_BOX } from './versus-model';
import { THEMES } from '../../../packages/ui/src/themes';
import { space } from '../../../packages/ui/src/scale';
import { fontStack, tvType } from '../../../packages/ui/src/type';
import { TILE } from './model';
import type { Level } from '../src/rules/state';
import type { Rejection } from '../src/rules/recipes';
const names:Readonly<Record<string,string>>={'return-counter':'Dirty plates',extinguisher:'Extinguisher',serving:'Serve',plating:'Plate','dish-rack':'Clean dishes',rice:'Rice pot','laksa-broth':'Broth','kway-teow':'Kway teow',noodles:'Noodles'};
export const processing=new Set(['chop','wok','pot','grill','rice','drinks','plating','sink']);
export function displayName(value:string):string{return STATION_WORDS[value] ?? names[value] ?? value.charAt(0).toUpperCase()+value.slice(1);}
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
  const target=level.tiles[tile],tutorialCrate=level.id==='tutorial'&&target?.kind==='station'&&!!target.ingredient;
  const left=kind==='counter'?space[21]:tutorialCrate?0:nameInset(level,tile,-1);
  const right=kind==='counter'?space[13]:tutorialCrate?0:nameInset(level,tile,1);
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
export const VERSUS_CARD_HEIGHT=144;
export const VERSUS_URGENCY_Y=VERSUS_CARD_HEIGHT-space[21]-space[5]-space[34];
/** D-386: 34 px for up to three icons, 28 px for four, from A-11's
 * 34 px frames (the packed 17 px half frames must never be enlarged). */
export function versusIconRow(count:number,titleBottom=0){
  count=Math.min(count,4);
  const size=count===4?28:space[34],gap=count===4?space[5]:space[13];
  const top=titleBottom+space[5],bottom=VERSUS_URGENCY_Y-space[5];
  return {size,gap,x:Math.round((VERSUS_CARD_WIDTH-count*size-Math.max(0,count-1)*gap)/2),y:Math.round(top+(bottom-top-size)/2)};
}
/** Rows are capped by the recipe model; never replace a finished part with a container. */
export function cardStepIcon(icons:readonly string[],index:number){
  return index<4?icons[index]:undefined;
}
/** Portions use their tight packed bounds; glyphs retain their 34 px canvas. */
export function cardIconScale(id:string,width:number,height:number,size:number){
  return size/(id.startsWith('portion-')?Math.max(width,height):space[34]);
}
/** Fit title ink and one icon row above the separate urgency and patience bands. */
export function versusCardTitle(ctx:CanvasRenderingContext2D,value:string,iconCount=4){
  const width=VERSUS_CARD_WIDTH-2*CARD_INSET;
  for(const [size,maxLines] of [[tvType.body,1],[tvType.body,2],[tvType.label,2]] as const){
    ctx.font=`${String(size)}px ${fontStack.display}`;
    const titleLines=cardLines(ctx,value,width);
    if(titleLines.length>maxLines||titleLines.some(line=>ctx.measureText(line).width>width))continue;
    let titleBottom:number=size;
    titleLines.forEach((line,i)=>{
      const descent=ctx.measureText(line).actualBoundingBoxDescent;
      titleBottom=Math.max(titleBottom,size+i*size+(Number.isFinite(descent)?descent:space[8]));
    });
    if(Math.ceil(titleBottom)+space[5]+versusIconRow(iconCount).size>VERSUS_URGENCY_Y-space[5])continue;
    titleLines.forEach((line,i)=>{
      const baseline=size+i*size,descent=ctx.measureText(line).actualBoundingBoxDescent;
      titleBottom=Math.max(titleBottom,baseline+(Number.isFinite(descent)?descent:space[8]));
      ctx.fillText(line,CARD_INSET,baseline);
    });
    return {size,titleLines,titleBottom:Math.ceil(titleBottom)};
  }
  // Keep the label token and the complete title even when font metrics defeat
  // wrapping. One baseline leaves room for the unchanged, single icon row.
  ctx.font=`${String(tvType.label)}px ${fontStack.display}`;
  const descent=ctx.measureText(value).actualBoundingBoxDescent;
  ctx.fillText(value,CARD_INSET,tvType.label,width);
  return {size:tvType.label,titleLines:[value],titleBottom:Math.ceil(tvType.label+(Number.isFinite(descent)?descent:space[8]))};
}
/** One line leaves both the label and points bands clear. */
export function goldDishTitle(ctx:CanvasRenderingContext2D,value:string){
  fittedText(ctx,value,CARD_INSET,55,34,GOLD_BOX.width-2*CARD_INSET,true,21,1);
}

/** Drawn station pictograms: no font glyph or platform emoji dependency. */
export function drawStationIcon(ctx:CanvasRenderingContext2D,operation:string,x:number,y:number) {
  ctx.beginPath();
  if(operation==='serving'){ctx.moveTo(x+5,y+26);ctx.lineTo(x+17,y+5);ctx.lineTo(x+29,y+26);}
  else if(operation==='chop'){ctx.rect(x+5,y+21,26,8);ctx.moveTo(x+8,y+18);ctx.lineTo(x+26,y+5);}
  else if(operation==='grill'){ctx.rect(x+5,y+8,26,21);for(let i=0;i<3;i++){ctx.moveTo(x+10+i*8,y+8);ctx.lineTo(x+10+i*8,y+29);}}
  else {ctx.arc(x+17,y+17,13,0,Math.PI*2);ctx.moveTo(x+5,y+17);ctx.lineTo(x+29,y+17);}
  ctx.stroke();
}
export const ROUTE_CARD = { width:411, height:199, gap:13, x:55, y:826 };
export function routeChips(dish:string) {
  const chips:{word:string;operation:string;count:number}[]=[];
  for(const stop of DISH_ROUTES.get(dish) ?? []){
    const word=stop.word,count=stop.count ?? 1,last=chips[chips.length-1];
    if(last?.word===word && last.operation===stop.operation)last.count+=count;
    else chips.push({word,operation:stop.operation,count});
  }
  return chips;
}
/** Preparation-only pages retain 34 px words and two rows when the complete route cannot fit. */
export function routeChipLayout(ctx:CanvasRenderingContext2D,dish:string,width:number) {
  ctx.font=`34px ${fontStack.body}`;
  let x:number=space[8],row=0,page=0;
  return routeChips(dish).map((stop,index)=>{
    const word=stop.word+(stop.count>1?' ×'+String(stop.count):'');
    const chipWidth=ctx.measureText(word).width+34+space[8]+2*space[5];
    const arrow=index>0?34+space[8]:0;
    if(x+arrow+chipWidth>width-space[8]){x=space[8];row++;}
    if(row===2){page++;row=0;}
    const arrowX=index>0?x:undefined;x+=arrow;
    const result={...stop,word,x,y:34+row*55,width:chipWidth,page,arrowX};x+=chipWidth+space[8];return result;
  });
}
export function paintOrderRoute(ctx:CanvasRenderingContext2D,dish:string,width:number,page=0) {
  const layout=routeChipLayout(ctx,dish,width);
  ctx.fillStyle=THEMES['tabao-rush'].panel.ink;ctx.strokeStyle=THEMES['tabao-rush'].panel.edge.colour;
  for(const stop of layout){
    if(stop.page!==page)continue;
    if(stop.arrowX!==undefined)ctx.fillText('→',stop.arrowX,stop.y);
    ctx.beginPath();ctx.roundRect(stop.x,stop.y-34,stop.width,55,space[5]);ctx.stroke();
    drawStationIcon(ctx,stop.operation,stop.x+space[5],stop.y-34);
    ctx.fillText(stop.word,stop.x+space[5]+34+space[8],stop.y);
  }
  return (layout.at(-1)?.page ?? 0)+1;
}
