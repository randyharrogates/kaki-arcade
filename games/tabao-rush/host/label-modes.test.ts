import { floorTagPiece, floorTags } from './floor-tags';
import { createRound } from '../src/rules/game';
import type { View } from './model';
import { expect, it } from 'vitest';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { bundledMeasure } from './font-metrics.fixture';
import { deviceCondense, deviceFontSize, transformedCanvas } from './text-canvas.fixture';
import { stationPlaqueText, plaqueNameLayout, pantryStockLayout, displayName } from './text';
import { NAME_BREAKS, worldTypeSize } from './type-layout';
import { kitchenFit } from './content-bounds';
import { PANTRY_STOCK } from '../src/rules/versus';
import { PLAQUE_Y, twistHasPlaque } from './plaque-layout';
import { LEVELS, ARENAS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { stationLabel } from '../src/rules/route';
import { space } from '../../../packages/ui/src/scale';
import { TILE, DEPTH } from './model';
const roundLevels=[1,2,3].map(arena=>{const game=createRound({versus:true,levelId:'arena-'+String(arena)});return (game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true})) as View).level;});
const measure=bundledMeasure(readFileSync('assets/src/fonts/dm-sans/DMSans-Bold.ttf'));
interface Ink {name:string;tile:number;value:string;x:number;y:number;width:number;height:number;size:number;condense:number}
it('NFR-A11Y TR-030 TR-055 prepared hyphen plaques retain all names, bounds and neighbours at both camera fits and viewport sizes',()=>{
 const results:unknown[]=[];
 for(const level of [...LEVELS,...ARENAS].map(compileLevel).concat(TUTORIAL_LEVEL,...roundLevels))for(const versus of [false,true])for(const viewport of [1080,720]){
  const fit=kitchenFit(level.width,level.height,versus).scale,size=worldTypeSize(fit),deviceScale=fit*viewport/1080;
  const ink:Ink[]=[];
  for(let tile=0;tile<level.tiles.length;tile++){
   const twist=level.twists?.find(t=>t.tiles?.includes(tile)&&twistHasPlaque(level,t.kind,true));
   const name=tile===level.extinguisherTile?'Extinguisher':stationLabel(level,tile)||(twist?.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist?.kind==='gold-order'?'Gold order':twist?.kind==='trade-across'?'Throw across':twist?.kind==='sabo'?'Sabo hatch':'');if(!name)continue;
   const layout=plaqueNameLayout(level,tile,name,fit);
   const tags=floorTagPiece(level,tile)?floorTags(level,tile,size):[layout];
   for(const tag of tags){
   const dx=tag.x-layout.x,drawn:Ink[]=[];
   const stub={font:'',measureText(value:string){return {width:measure(value,parseFloat(this.font))};},fillText(value:string,x:number,y:number,maxWidth?:number){
    expect(maxWidth).toBeUndefined();
    const width=this.measureText(value).width;
    expect(width,name).toBeLessThanOrEqual(layout.width);
    expect(deviceFontSize(this)*fit,name).toBeGreaterThanOrEqual(34);
    expect(width/measure(value,size),name).toBeGreaterThanOrEqual(.8);
    const rect={name,tile,value,x:(tile%level.width*TILE+x)*deviceScale,y:(Math.floor(tile/level.width)*TILE*DEPTH+y-size)*deviceScale,width:width*deviceScale,height:(size+13)*deviceScale,size:deviceFontSize(this)*deviceScale,condense:deviceCondense(this)};
    expect(rect.x,name).toBeGreaterThanOrEqual(0);
    expect(rect.x+rect.width,name).toBeLessThanOrEqual(level.width*TILE*deviceScale);
    expect(rect.y,name).toBeGreaterThanOrEqual(0);
    expect(rect.y+rect.height,name).toBeLessThanOrEqual((level.height*TILE*DEPTH+13)*deviceScale);
    drawn.push(rect);ink.push(rect);
   }};
   const ctx=transformedCanvas(stub,fit);ctx.translate(dx,0);
   stationPlaqueText(ctx,level,tile,name,PLAQUE_Y,fit);
   expect(drawn.map(d=>d.value).join(' ').replace(/- /g,''),name).toBe(name);
   expect(drawn.length,name).toBeLessThanOrEqual(2);
   if(NAME_BREAKS[name]&&!layout.singleLine)expect(drawn.length,name).toBe(2);
   if(twist?.kind==='shared-pantry'){
    const count=pantryStockLayout(level,tile,name,fit),width=Math.max(...Array.from({length:PANTRY_STOCK+1},(_,n)=>measure(String(n),size)));
    const stock={name:name+' stock',tile,value:'stock',x:(tile%level.width*TILE+count.x+dx)*deviceScale,y:(Math.floor(tile/level.width)*TILE*DEPTH+count.y-size)*deviceScale,width:width*deviceScale,height:(size+13)*deviceScale,size:size*deviceScale,condense:1};
    expect(width).toBeLessThanOrEqual(count.width-10);expect(size*fit).toBeGreaterThanOrEqual(34);
    for(const label of drawn){const gap=Math.max(stock.x-label.x-label.width,label.x-stock.x-stock.width,stock.y-label.y-label.height,label.y-stock.y-stock.height);expect(gap,name+' own stock').toBeGreaterThanOrEqual(0);}
    ink.push(stock);
   }
   if(NAME_BREAKS[name]||name==='Chicken'||name==='Throw across')results.push({level:level.id,tile,versus,viewport,name,size,fit,region:layout,lines:drawn.map(d=>({value:d.value,width:d.width/deviceScale,size:d.size*1080/viewport,condense:d.condense})),fits:true});
  }
  }
  for(let i=0;i<ink.length;i++)for(let j=i+1;j<ink.length;j++){
   const a=ink[i],b=ink[j];if(!a||!b||a.tile===b.tile)continue;
   const gap=Math.max(b.x-a.x-a.width,a.x-b.x-b.width,b.y-a.y-a.height,a.y-b.y-b.height);
   expect(gap,JSON.stringify({level:level.id,versus,viewport,a,b})).toBeGreaterThanOrEqual(0);
   // The existing padded boxes include the 13 px line pitch; measure ink separately.
   const inkGap=Math.max(b.x-a.x-a.width,a.x-b.x-b.width,b.y-a.y-a.size,a.y-b.y-b.size);
   expect(inkGap,JSON.stringify({level:level.id,versus,viewport,a,b})).toBeGreaterThanOrEqual(space[5]);
  }
 }
 if(process.env.KAKI_WRITE_EVIDENCE==='1'){mkdirSync('uat/evidence/X-25/round12',{recursive:true});writeFileSync('uat/evidence/X-25/round12/label-fits-hyphen.json',JSON.stringify(results,null,2)+'\n');}
});
it('NFR-A11Y audits every unresolved name at every authored camera fit before geometry changes',()=>{
 const rows=[];
 for(const level of [...LEVELS,...ARENAS].map(compileLevel).concat(TUTORIAL_LEVEL,...roundLevels))for(const versus of [false,true]){
  const fit=kitchenFit(level.width,level.height,versus).scale,size=worldTypeSize(fit);
  for(const [name,lines] of Object.entries(NAME_BREAKS)){
   const present=level.tiles.some((_,tile)=>(tile===level.extinguisherTile?'Extinguisher':stationLabel(level,tile))===name);
   if(!present)continue;
   const widths=lines.map(line=>measure(line,size)),hyphenAvailable=name==='Cucumber'?112:110;
   rows.push({level:level.id,columns:level.width,rows:level.height,versus,fit,size,name,lines,widths,hyphenAt80:widths.map(w=>w*.8),hyphenAvailable,hyphenFits:widths.every(w=>w*.8<=hyphenAvailable)});
  }
 }
 if(process.env.KAKI_WRITE_EVIDENCE==='1'){mkdirSync('uat/evidence/X-25/round12',{recursive:true});writeFileSync('uat/evidence/X-25/round12/all-name-widths.json',JSON.stringify(rows,null,2)+'\n');}
 expect(rows.filter(r=>!r.hyphenFits)).toEqual([]);
});

