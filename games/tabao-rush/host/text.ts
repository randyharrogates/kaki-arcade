import { cardLayout } from './card-layout';
import { stationLabel, DISH_ROUTES, STATION_WORDS } from '../src/rules/route';
import { HUD_GOLD } from './content-bounds';
import { ingredientName } from '../src/rules/ingredient-names';
import { THEMES } from '../../../packages/ui/src/themes';
import { space } from '../../../packages/ui/src/scale';
import { fontStack, tvType } from '../../../packages/ui/src/type';
import { TILE, DEPTH } from './model';
import { TUTORIAL_TARGETS } from '../src/rules/tutorial';
import type { Level } from '../src/rules/state';
import type { Rejection } from '../src/rules/recipes';
export const processing=new Set(['chop','wok','pot','grill','rice','drinks','plating','sink']);
export function displayName(value:string):string{return STATION_WORDS[value] ?? ingredientName(value);}
const reasons:Readonly<Record<Rejection['code'],string>>={'not-ordered':'Not on the order board','wrong-container':'Needs a different dish','missing-ingredient':'Missing an ingredient','missing-step':'A step is missing','extra-step':'Cooked one step too many','extra-ingredient':'Something extra is in it',burnt:'It is burnt','unknown-combination':'That is not a dish','nothing-to-serve':'Nothing to serve','missing-return-counter':'No return counter here',dirty:'Plate is dirty'};
export function rejectionText(reason:Rejection):string{return reason.code==='missing-ingredient'?'Missing '+(reason.ingredient==='rice'?'rice':displayName(reason.ingredient).toLowerCase()):reasons[reason.code];}
/** D-257: station and crate names wrap at body size before using the label token.
 * Keep this entry point separate from cards, state words, rejection notes and HUD. */
export function nameText(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,width:number,maxLines=2){
  fittedText(ctx,value,x,y,tvType.body,width,false,tvType.label,maxLines);
}
/** Whole-word wrapping; only names and recipe placeholders may shrink to the TV label floor.
 * An impossible word uses the canvas width constraint so it is never omitted. */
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
    if(candidate===minimum){ctx.fillText(value,x,y,width);return;}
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

/** TR-055: only other target rings constrain a crate's ordinary label band.
 * Include the full Chop group, descender extension and required ink gap.
 * Ingredient rings reserve their maximum outset, including isolated crates. */
export function isolatedTutorialCrate(level:Level,tile:number):boolean {
  const entry=level.tiles[tile];
  if(entry?.kind!=='station'||!entry.ingredient||!entry.isolatedCrateLabel)return false;
  const x=(tile%level.width)*TILE,y=Math.floor(tile/level.width)*TILE*DEPTH;
  return !TUTORIAL_TARGETS.some((target,step)=>{
    if(target===tile)return false;
    const chop=step===1||step===4;
    return level.tiles.some((other,index)=>{
      if(chop ? other.kind!=='station'||other.stationType!=='chop' : index!==target)return false;
      const outset=other.kind==='station'&&other.ingredient?space[21]:space[8];
      const margin=outset+space[13],bottom=other.kind==='station'&&!other.ingredient?space[13]:0;
      const left=(index%level.width)*TILE,top=Math.floor(index/level.width)*TILE*DEPTH;
      return left-margin<=x+TILE&&left+TILE+margin>=x&&top-margin<=y+TILE*DEPTH&&top+TILE*DEPTH+bottom+margin>=y;
    });
  });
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
  return {x:left+ringInset,y:ringAdjacent?(tutorialCrate?space[55]:space[89]):kind==='station'?100:space[34],width:TILE-left-right-2*ringInset,maxLines:kind==='station'?1:2};
}

export const CARD_INSET=space[8];
/** One line leaves both the label and points bands clear. */
export function goldDishTitle(ctx:CanvasRenderingContext2D,value:string,width=HUD_GOLD.width){
  fittedText(ctx,value,CARD_INSET,76,34,width-2*CARD_INSET,true,34,1);
}

/** Drawn station pictograms: no font glyph or platform emoji dependency. */
export function drawStationIcon(ctx:CanvasRenderingContext2D,operation:string,x:number,y:number) {
  ctx.beginPath();
  if(operation==='serving'){ctx.moveTo(x+5,y+26);ctx.lineTo(x+17,y+5);ctx.lineTo(x+29,y+26);}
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
// Two rows reserve up to two lines per chip; the card band is fixed before play.
export const ROUTE_CARD = cardLayout();
export function routeChips(dish:string) {
  const chips:{word:string;operation:string}[]=[];
  for(const stop of DISH_ROUTES.get(dish) ?? []){
    const last=chips.at(-1);
    if(last?.operation===stop.operation)last.word+=', '+stop.word.slice(stationLabel(stop.operation).length+1);
    else chips.push({word:stop.word,operation:stop.operation});
  }
  return chips;
}
/** Preparation only: maximise retained icons, then minimise height. Chips wrap independently. */
export function routeChipLayout(ctx:CanvasRenderingContext2D,dish:string,width:number,maxRows=2,maxHeight=178) {
  ctx.font=`34px ${fontStack.body}`;
  const chips=routeChips(dish),available=width-2*space[8],arrowWidth=ctx.measureText('→').width+2*space[5];
  const measure=(value:string)=>ctx.measureText(value).width;
  const masks=Array.from({length:1<<chips.length},(_,mask)=>mask).sort((a,b)=>bitCount(b)-bitCount(a));
  function bitCount(mask:number){let n=0;for(;mask;mask>>=1)n+=mask&1;return n;}
  for(const iconMask of masks){
    let best: {start:number;end:number;parts:{lines:string[];width:number;icons:boolean}[];height:number}[]|undefined,bestHeight=Infinity;
    const options=chips.map((stop,index)=>{
      const icons=!!(iconMask&(1<<index)),inset=2*space[5]+(icons?34+space[8]:0),words=stop.word.split(' ');
      const choices=[{lines:[stop.word],width:measure(stop.word)+inset,icons}];
      for(let split=1;split<words.length;split++){
        const lines=[words.slice(0,split).join(' '),words.slice(split).join(' ')];
        choices.push({lines,width:Math.max(...lines.map(measure))+inset,icons});
      }
      return choices;
    });
    type Row=NonNullable<typeof best>[number];
    const visit=(start:number,rows:Row[],height:number)=>{
      if(height>maxHeight||height>=bestHeight)return;
      if(start===chips.length){best=rows;bestHeight=height;return;}
      if(rows.length===maxRows)return;
      const extend=(end:number,parts:Row['parts'],used:number)=>{
        if(end===chips.length)return;
        for(const part of options[end] ?? []){
          const nextWidth=used+(parts.length?arrowWidth:0)+part.width;
          // The last chip of a continuing row owns its trailing arrow.
          if(nextWidth+(end+1<chips.length?arrowWidth-space[5]:0)>available)continue;
          const next=[...parts,part],rowHeight=next.some(p=>p.lines.length===2)?89:55;
          visit(end+1,[...rows,{start,end:end+1,parts:next,height:rowHeight}],height+rowHeight);
          extend(end+1,next,nextWidth);
        }
      };
      extend(start,[],0);
    };
    visit(0,[],0);
    if(!best)continue;
    let y=0;
    return best.flatMap((row,rowIndex)=>{
      let x:number=space[8];
      const result=row.parts.map((part,index)=>{
        const stop=chips[row.start+index];if(!stop)throw new Error('Missing route chip');
        const arrowX=row.start+index<chips.length-1?x+part.width+space[5]:undefined;
        const placed={...stop,...part,x,y:34+y,row:rowIndex,height:row.height,arrowX};
        x+=part.width+arrowWidth;return placed;
      });
      y+=row.height;return result;
    });
  }
  throw new Error('TR-032 route exceeds two rows: '+dish);
}
export function paintOrderRoute(ctx:CanvasRenderingContext2D,dish:string,width:number,height=cardLayout().height) {
  const layout=routeChipLayout(ctx,dish,width,2,height-89);
  ctx.fillStyle=THEMES['tabao-rush'].panel.ink;ctx.strokeStyle=THEMES['tabao-rush'].panel.edge.colour;
  for(const stop of layout){
    if(stop.arrowX!==undefined)ctx.fillText('→',stop.arrowX,stop.y);
    ctx.beginPath();ctx.roundRect(stop.x,stop.y-34,stop.width,stop.height,space[5]);ctx.stroke();
    if(stop.icons)drawStationIcon(ctx,stop.operation,stop.x+space[5],stop.y-34);
    stop.lines.forEach((line,index)=>{ctx.fillText(line,stop.x+space[5]+(stop.icons?34+space[8]:0),stop.y+index*34);});
  }
}

