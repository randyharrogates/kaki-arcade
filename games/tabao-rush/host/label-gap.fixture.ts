import { ON_COLOUR } from '../../../packages/ui/src/colour';
import { drawPlaque } from './panels';
import { floorTagPiece, floorTags, floorTagRun } from './floor-tags';
import { createRound } from '../src/rules/game';
import type { View } from './model';
import { stationPlaqueText, plaqueNameLayout, displayName } from './text';
import { worldTypeSize } from './type-layout';
import { kitchenFit } from './content-bounds';
import { PLAQUE_Y, twistHasPlaque } from './plaque-layout';
import { LEVELS, ARENAS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { stationLabel } from '../src/rules/route';
import { space } from '../../../packages/ui/src/scale';
import { TILE, DEPTH } from './model';
const roundLevels=[1,2,3].map(arena=>{const game=createRound({versus:true,levelId:'arena-'+String(arena)});return (game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true})) as View).level;});
interface Ink {name:string;tile:number;value:string;x:number;y:number;width:number;height:number}
/** Match panel visibility: stations/extinguisher always, versus pieces only in
 * that camera, and only the first tile of a merged floor-tag run paints. */
export function paintedLabel(level:View['level'],tile:number,versus:boolean){
 const station=stationLabel(level,tile);
 if(station)return station;
 if(tile===level.extinguisherTile)return 'Extinguisher';
 const twist=level.twists?.find(t=>t.tiles?.includes(tile)&&twistHasPlaque(level,t.kind,versus));
 if(!twist||floorTagRun(level,tile)?.first!==tile)return '';
 return twist.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist.kind==='gold-order'?'Gold order':twist.kind==='trade-across'?'Throw across':'Sabo hatch';
}
export function auditLabelGaps(metrics:(value:string,size:number)=>{width:number;left:number;right:number;top:number;bottom:number}){
 const results:unknown[]=[],failures:unknown[]=[];
 for(const level of [...LEVELS,...ARENAS].map(compileLevel).concat(TUTORIAL_LEVEL,...roundLevels))for(const versus of [false,true]){
  const fit=kitchenFit(level.width,level.height,versus).scale,size=worldTypeSize(fit),ink:Ink[]=[];
  for(let tile=0;tile<level.tiles.length;tile++){
   const name=paintedLabel(level,tile,versus);
   if(!name)continue;
   const layout=plaqueNameLayout(level,tile,name,fit);
   for(const tag of floorTagPiece(level,tile)?floorTags(level,tile,size):[layout]){
    const stub={font:'',measureText(value:string){return {width:metrics(value,parseFloat(this.font)).width};},fillText(value:string,x:number,y:number){
     const m=metrics(value,size),sx=horizontal;
     ink.push({name,tile,value,x:(tile%level.width*TILE+x+m.left*sx)*fit,y:(Math.floor(tile/level.width)*TILE*DEPTH+y+m.top)*fit,width:(m.right-m.left)*sx*fit,height:(m.bottom-m.top)*fit});
    }};
    let horizontal=1,dx=tag.x-layout.x,dy=0;
    const stack:{horizontal:number;dx:number;dy:number}[]=[];
    const paint=stub.fillText.bind(stub);
    const ctx=Object.assign(stub,{
     save(){stack.push({horizontal,dx,dy});},
     restore(){const state=stack.pop();if(!state)throw Error('Unbalanced transform');({horizontal,dx,dy}=state);},
     translate(x:number,y:number){dx+=x*horizontal;dy+=y;},
     scale(x:number,y:number){if(y!==1)throw Error('Vertical text scaling');horizontal*=x;},
     fillText(value:string,x:number,y:number){paint(value,x*horizontal+dx,y+dy);},
    }) as unknown as CanvasRenderingContext2D;
    stationPlaqueText(ctx,level,tile,name,PLAQUE_Y,fit);
   }
  }
  const pairs=[];
  for(let i=0;i<ink.length;i++)for(const b of ink.slice(i+1)){
   const a=ink[i];if(!a||a.tile===b.tile)continue;
   const gap=Math.max(b.x-a.x-a.width,a.x-b.x-b.width,b.y-a.y-a.height,a.y-b.y-b.height);
   const pair={a:a.name,aTile:a.tile,aLine:a.value,b:b.name,bTile:b.tile,bLine:b.value,gap};
   pairs.push(pair);if(gap<space[5])failures.push({level:level.id,versus,...pair});
  }
  results.push({level:level.id,versus,fit,size,ink,pairs});
 }
 return {failures,results};
}

/** Browser only: scan each painted line separately so mirrored floor tags and
 * the empty space between lines cannot become a fictitious ink rectangle.
 * The D-484 full outline envelope is conservative (restoration clips it). */
export function auditDrawnLabelGaps(){
 const results: {level:string;versus:boolean;a:string;b:string;aTile:number;bTile:number;gap:number}[]= [];
 const missing:{level:string;versus:boolean;tile:number;name:string}[]=[];
 for(const level of [...LEVELS,...ARENAS].map(compileLevel).concat(TUTORIAL_LEVEL,...roundLevels))for(const versus of [false,true]){
  const fit=kitchenFit(level.width,level.height,versus).scale;
  const labels:{name:string;tile:number;left:number;right:number;top:number;bottom:number}[]=[];
  for(let tile=0;tile<level.tiles.length;tile++){
   const name=paintedLabel(level,tile,versus);
   if(!name)continue;
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas unavailable');
   const offset=256;ctx.translate(offset,offset);
   ctx.fillRect=()=>{ /* Backgrounds and leaders are not glyph ink. */ };
   const fill=ctx.fillText.bind(ctx);
   let calls=0;
   ctx.fillText=(word,x,y,maxWidth)=>{
    calls++;
    ctx.save();ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore();
    ctx.strokeStyle=ON_COLOUR;ctx.lineWidth=space[5];ctx.strokeText(word,x,y,maxWidth);fill(word,x,y,maxWidth);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)if(pixels[(y*canvas.width+x)*4+3]){
     left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);
    }
    if(!Number.isFinite(left)){missing.push({level:level.id,versus,tile,name:word});return;}
    labels.push({name,tile,left:(tile%level.width*TILE+left-offset)*fit,right:(tile%level.width*TILE+right-offset)*fit,top:(Math.floor(tile/level.width)*TILE*DEPTH+top-offset)*fit,bottom:(Math.floor(tile/level.width)*TILE*DEPTH+bottom-offset)*fit});
   };
   drawPlaque(ctx,level,tile,name,PLAQUE_Y,versus);
   if(!calls)missing.push({level:level.id,versus,tile,name});
  }
  const pairs=new Map<string,(typeof results)[number]>();
  for(let i=0;i<labels.length;i++)for(const b of labels.slice(i+1)){
   const a=labels[i];if(!a||a.tile===b.tile)continue;
   const gap=Math.max(b.left-a.right,a.left-b.right,b.top-a.bottom,a.top-b.bottom);
   const key=String(a.tile)+':'+String(b.tile),previous=pairs.get(key);
   if(!previous||gap<previous.gap)pairs.set(key,{level:level.id,versus,a:a.name,b:b.name,aTile:a.tile,bTile:b.tile,gap});
  }
  results.push(...pairs.values());
 }
 return {results,missing,failures:results.filter(pair=>pair.gap<space[5])};
}
