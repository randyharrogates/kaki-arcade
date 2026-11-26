import { TV_TEXT_MIN_WIDTH } from '../../../packages/ui/src/tv-text';
import { plaqueTypeLayout, condensedText, horizontalTextScale, nameLines, NAME_BREAKS } from './type-layout';
import { cardLayout } from './card-layout';
import { stationLabel, DISH_ROUTES, STATION_WORDS } from '../src/rules/route';
import { HUD_GOLD } from './content-bounds';
import { ingredientName } from '../src/rules/ingredient-names';
import { THEMES } from '../../../packages/ui/src/themes';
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
// Two rows reserve up to two lines per chip; the card band is fixed before play.
export const ROUTE_CARD = cardLayout();
const ROUTE_ICON_SIZE=space[21];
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
function mainRouteChipLayout(ctx:CanvasRenderingContext2D,dish:string,width:number,maxRows=2,maxHeight=178) {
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
  return undefined;
}
/** D-511: leave already complete main layouts intact; repair only dropped icons. */
export function routeChipLayout(ctx:CanvasRenderingContext2D,dish:string,width:number,maxRows=2,maxHeight=178) {
  const original=mainRouteChipLayout(ctx,dish,width,maxRows,maxHeight);
  if(original?.every(chip=>chip.icons))return original.map(chip=>({...chip,iconSize:space[34],textInset:space[5]+space[34]+space[8],arrowY:chip.y,legacy:true}));
  const chips=routeChips(dish),available=width-2*space[8];
  const measure=(value:string)=>ctx.measureText(value).width;
  // Preserve the established routes first. A wide arrow glyph can use the same
  // horizontal fit as the words, with its 34 px height and both gaps intact.
  for(const arrowScale of [1,TV_TEXT_MIN_WIDTH])for(const iconSize of [space[34],ROUTE_ICON_SIZE]){
    const arrowWidth=measure('→')*arrowScale+2*space[5];
    interface Part {lines:string[];width:number;icons:boolean}
    interface Row {parts:Part[];height:number;cost:number}
    let best:Row[]|undefined,bestScore=[Infinity,Infinity,Infinity];
    const options=chips.map(stop=>{
      const words=stop.word.split(' '),lines=[[stop.word]];
      for(let split=1;split<words.length;split++)lines.push([words.slice(0,split).join(' '),words.slice(split).join(' ')]);
      return lines.flatMap(lines=>[1,TV_TEXT_MIN_WIDTH].map(scale=>({lines,width:Math.max(...lines.map((line,index)=>measure(line)*scale+(index===0?2*space[5]+iconSize+space[8]:2*space[5]))),icons:true})));
    });
    const inset=2*space[5]+iconSize+space[8];
    const visit=(start:number,rows:Row[])=>{
      if(start===chips.length){
        const score=[rows.reduce((n,r)=>n+r.cost,0),rows.reduce((n,r)=>n+r.parts.filter(p=>p.lines.length>1).length,0),rows.reduce((n,r)=>n+r.height,0)];
        const better=score.some((v,i)=>v<(bestScore[i]??Infinity)-1e-9&&score.slice(0,i).every((p,j)=>Math.abs(p-(bestScore[j]??Infinity))<1e-9));
        if(better){best=rows;bestScore=score;}return;
      }
      if(rows.length===maxRows)return;
      const extend=(end:number,parts:Part[],used:number)=>{
        for(const part of options[end]??[]){
          const nextWidth=used+(parts.length?arrowWidth:0)+part.width;
          const reserve=end+1<chips.length?arrowWidth-space[5]:0;
          if(nextWidth+reserve>available)continue;
          const next=[...parts,part],height=next.some(p=>p.lines.length>1)?space[89]:space[55];
          if(rows.reduce((n,r)=>n+r.height,0)+height>maxHeight)continue;
          // Spend remaining row width where it removes most total line condensation.
          const fitted=next.map(p=>({...p}));let spare=Math.max(0,available-nextWidth-reserve-Number.EPSILON*available*space[5]);
          while(spare>1e-9){
            const ranked=fitted.map(p=>{
              const pending=p.lines.map((line,index)=>({width:measure(line),inset:index===0?inset:2*space[5]})).filter(line=>line.width+line.inset>p.width+1e-9);
              return {p,benefit:pending.reduce((n,line)=>n+1/line.width,0),limit:Math.min(...pending.map(line=>line.width+line.inset-p.width))};
            }).filter(p=>p.benefit>0).sort((a,b)=>b.benefit-a.benefit);
            const next=ranked[0];if(!next)break;
            const extra=Math.min(spare,next.limit);next.p.width+=extra;spare-=extra;
          }
          const cost=fitted.reduce((n,p)=>n+p.lines.reduce((n,line)=>n+1-Math.min(1,(p.width-(p.lines.indexOf(line)===0?inset:2*space[5]))/measure(line)),0),0);
          visit(end+1,[...rows,{parts:fitted,height,cost}]);
          if(end+1<chips.length)extend(end+1,next,nextWidth);
        }
      };extend(start,[],0);
    };visit(0,[]);
    if(!best)continue;
    let y=0,index=0;
    return best.flatMap((row,rowIndex)=>{
      // Alignment spends only spare width after layout and condensation are settled.
      const reserve=index+row.parts.length<chips.length?arrowWidth-space[5]:0;
      let spare=available-row.parts.reduce((n,p)=>n+p.width,0)-(row.parts.length-1)*arrowWidth-reserve;
      for(const part of row.parts){
        const second=part.lines[1];if(second===undefined)continue;
        const extra=Math.max(0,measure(second)+inset-part.width);
        if(extra<=spare){part.width+=extra;spare-=extra;}
      }
      let x:number=space[8];const result=row.parts.map(part=>{
        const stop=chips[index++];if(!stop)throw Error('Missing route chip');
        const height=part.lines.length>1?space[89]:space[55];
        // Vertical centring is derived alignment, rather than a spacing token.
        const placed={...stop,...part,x,y:space[34]+y+(row.height-height)/2,row:rowIndex,height,arrowX:index<chips.length?x+part.width+space[5]:undefined,arrowY:space[34]+y,iconSize,textInset:space[5]+iconSize+space[8],...(arrowScale<1?{arrowScale}:{}),legacy:false};
        x+=part.width+arrowWidth;return placed;
      });y+=row.height;return result;
    });
  }
  if (!original) throw new Error('TR-032 route exceeds two rows: '+dish);
  // D-459 (4): retain main's icon-drop layout only when all-icon layouts fail.
  return original.map(chip=>({...chip,iconSize:space[34],textInset:space[5]+(chip.icons?space[34]+space[8]:0),arrowY:chip.y,legacy:true}));
}
export function paintOrderRoute(ctx:CanvasRenderingContext2D,dish:string,width:number,height=cardLayout().height) {
  const layout=routeChipLayout(ctx,dish,width,2,height-89);
  ctx.fillStyle=THEMES['tabao-rush'].panel.ink;ctx.strokeStyle=THEMES['tabao-rush'].panel.edge.colour;
  for(const stop of layout){
    if(stop.arrowX!==undefined){
      const scale='arrowScale' in stop ? stop.arrowScale : undefined;
      if(scale){ctx.save();ctx.translate(stop.arrowX*(1-scale),0);ctx.scale(scale,1);}
      ctx.fillText('→',stop.arrowX,stop.arrowY);
      if(scale)ctx.restore();
    }
    ctx.beginPath();ctx.roundRect(stop.x,stop.y-34,stop.width,stop.height,space[5]);ctx.stroke();
    if(stop.icons){ctx.save();ctx.translate(stop.x+space[5],stop.y-space[34]);const scale=stop.iconSize/space[34];ctx.scale(scale,scale);ctx.lineWidth/=scale;drawStationIcon(ctx,stop.operation,0,0);ctx.restore();}
    stop.lines.forEach((line,index)=>{// Keep line two aligned when its full width fits; otherwise reclaim the icon column.
      const inset=index===0||stop.legacy||ctx.measureText(line).width<=stop.width-stop.textInset-space[5]?stop.textInset:space[5];const x=stop.x+inset,y=stop.y+index*space[34];
      const scale=stop.legacy?1:horizontalTextScale(ctx.measureText(line).width,stop.width-inset-space[5]);
      // Keep card-space fillText coordinates, including under condensation:
      // the browser band guard checks the supplied x/y as well as painted width.
      ctx.save();ctx.translate(x*(1-scale),0);ctx.scale(scale,1);ctx.fillText(line,x,y);ctx.restore();});
  }
}

