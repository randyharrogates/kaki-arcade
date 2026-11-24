/** TR-021/TR-036 board-only constraint experiment; does not change the renderer. */
import { spawnSync } from 'node:child_process';
import { kitchenFit } from './content-bounds';
import { labelOrigin, displayName } from './text';
import { stationLabel } from '../src/rules/route';
import { it, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { LEVELS, ARENAS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { COOK_RADIUS, type Level } from '../src/rules/state';
import { targetRect } from './target-highlight';
import { projectX, projectY, TILE } from './model';
import { versusProjectY } from './versus-model';
import { counterDepth, cookDepth, plaqueDepth, COUNTER_FRONT_HEIGHT as F } from './cook-drawing';
import type { AssetManifest, Frame } from '../../../tools/assets/manifest';

interface Point {x:number;y:number;edge:number}
type Option = 'round3'|'P'|'Q'|'R'|'S'|'P-phi'|'V1'|'V1-phi'|'V2'|'V3'|'V1-fallback'|'V1-phi-fallback'|'V2-fallback'|'V3-fallback';
const requiredVisible=(wordPixels:number,areaScale=1)=>Math.min(30,wordPixels*areaScale)/areaScale;
interface Counts {iterations:number; C1:number;C2:number;C3:number;C4:number;C5:number}
const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
const frames:Record<string,Frame>=manifest.atlases.reduce<Record<string,Frame>>((all,a)=>({...all,...a.frames}),{});
const levels=[...LEVELS.map(compileLevel),TUTORIAL_LEVEL,...ARENAS.map(compileLevel)];

/** One-pixel grid including half-pixel stroke coverage, rounded corners included. */
function outline(x:number,y:number,w:number,h:number,r:number):Point[]{
  const points:Point[]=[];
  for(let py=Math.floor(y-3);py<=Math.ceil(y+h+3);py++)for(let px=Math.floor(x-3);px<=Math.ceil(x+w+3);px++){
    const cx=Math.max(x+r,Math.min(x+w-r,px+.5)),cy=Math.max(y+r,Math.min(y+h-r,py+.5));
    const distance=Math.hypot(px+.5-cx,py+.5-cy)-r;
    if(Math.abs(distance)<=2.5)points.push({x:px+.5,y:py+.5,edge:py<y+r?0:py>y+h-r?2:px<x+w/2?3:1});
  }
  return points;
}
interface Plaque {top:number; height:number; text:Point[]}
function shape(option:Option,lane:number,count:number,plaque?:Plaque):Point[]{
  if(option.startsWith('V')){
    if(!plaque)return option.startsWith('V3')||option.endsWith('fallback')?shape('P',lane,count):[];
    const stroke=option.startsWith('V1-phi')?8:5;
    let points:Point[]=[];
    for(let y=plaque.top;y<plaque.top+plaque.height;y++)for(let x=0;x<120;x++){
      if(option.startsWith('V2')||x<stroke||x>=120-stroke||y<plaque.top+stroke||y>=plaque.top+plaque.height-stroke)points.push({x:x+.5,y:y+.5,edge:4});
    }
    if(option.startsWith('V2'))points=points.filter(p=>p.x>=120*lane/count&&p.x<120*(lane+1)/count);
    else points=points.filter(p=>{const y=p.y-plaque.top,distances=[y,120-p.x,plaque.height-y,p.x],edge=distances.indexOf(Math.min(...distances));const along=edge===0?p.x:edge===1?120+y:edge===2?240+plaque.height-p.x:240+2*plaque.height-y;return Math.min(count-1,Math.floor(along/(240+2*plaque.height)*count))===lane;});
    return option.startsWith('V3')?[...points,...shape('P',lane,count)]:points;
  }
  if(option==='round3'||option==='S'){
    const r=targetRect(0,1,1,lane),x=projectX(0,1),y=projectY(0,1);
    return outline(r.x-x,r.y-y,r.width,r.height,r.radius);
  }
  const inset=option==='P-phi'?13:8;
  const nested=option==='Q'&&count<=3?lane*8:0;
  const points=outline(inset+nested,option==='R'?74:F*-1+inset+nested,
    TILE-2*(inset+nested),option==='R'?21:103.92-2*(inset+nested),8);
  if(option==='Q'&&count<=3)return points;
  // Arc order yields equal perimeter segments, seat order clockwise from top.
  points.sort((a,b)=>Math.atan2(a.y-10,a.x-60)-Math.atan2(b.y-10,b.x-60));
  return points.slice(Math.floor(points.length*lane/count),Math.floor(points.length*(lane+1)/count));
}
/** An enclosed centre and one connected stroke component distinguish an outline
 * from TR-033's four separated corner marks. Test the combined shared rim. */
function closed(points:Point[]):boolean{
 if(!points.length)return false;
 const keys=new Set(points.map(p=>String(Math.floor(p.x))+','+String(Math.floor(p.y))));
 const first=points[0];if(!first)return false;
 const todo=[[Math.floor(first.x),Math.floor(first.y)]],seen=new Set<string>();
 while(todo.length){const p=todo.pop();if(!p)continue;const x=p[0]??0,y=p[1]??0,key=String(x)+','+String(y);if(seen.has(key)||!keys.has(key))continue;seen.add(key);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)todo.push([x+dx,y+dy]);}
 if(seen.size!==keys.size)return false;
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),left=Math.floor(Math.min(...xs))-1,right=Math.ceil(Math.max(...xs))+1,top=Math.floor(Math.min(...ys))-1,bottom=Math.ceil(Math.max(...ys))+1;
 const open=[[Math.floor((left+right)/2),Math.floor((top+bottom)/2)]];seen.clear();
 while(open.length){const p=open.pop();if(!p)continue;const x=p[0]??0,y=p[1]??0,key=String(x)+','+String(y);if(keys.has(key)||seen.has(key))continue;if(x<=left||x>=right||y<=top||y>=bottom)return false;seen.add(key);open.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);}
 return true;
}
function legal(level:Level,x:number,y:number){
  for(let r=Math.floor(y-COOK_RADIUS);r<=Math.floor(y+COOK_RADIUS);r++)for(let c=Math.floor(x-COOK_RADIUS);c<=Math.floor(x+COOK_RADIUS);c++){
    if(c<0||r<0||c>=level.width||r>=level.height||level.tiles[r*level.width+c]?.kind!=='floor')return false;
  }return true;
}
/** Real atlas bounds for every pose/direction and head; conservative transparent corners.
 * Carry bounds use the actual hands anchor and renderer 89x89 fit envelope. */
const bodies=Object.entries(manifest.atlases.filter(a=>a.set==='tabao-rush-cook-body').reduce<Record<string,Frame>>((all,a)=>({...all,...a.frames}),{})).filter(([,f])=>!!f.anchors.root);
const heads=Object.entries(frames).filter(([id])=>id.startsWith('head-'));
const bounds=bodies.flatMap(([,body])=>{
  const root=body.anchors.root;if(!root)return [];
  const boxes=[{x:body.trim[0]-root[0],y:body.trim[1]-root[1],w:body.rect[2],h:body.rect[3]}];
  const head=body.anchors.head;
  if(head)for(const [,f] of heads){const a=f.anchors.head??f.anchor;boxes.push({x:head[0]-root[0]+f.trim[0]-a[0],y:head[1]-root[1]+f.trim[1]-a[1],w:f.rect[2],h:f.rect[3]});}
  const hands=body.anchors.hands;
  if(hands)boxes.push({x:hands[0]-root[0]-44.5,y:hands[1]-root[1]-44.5,w:89,h:89});
  return boxes;
});
const cookBox=bounds.reduce((a,b)=>({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),right:Math.max(a.right,b.x+b.w),bottom:Math.max(a.bottom,b.y+b.h)}),{x:Infinity,y:Infinity,right:-Infinity,bottom:-Infinity});

/** Offline reference glyph/atlas alpha masks; no browser or product dependency. */
const descriptors=levels.flatMap(level=>level.tiles.map((t,tile)=>{
 const name=t.kind==='station'?stationLabel(level,tile):t.kind==='counter'&&t.label?t.label:tile===level.extinguisherTile?'Extinguisher':'';
 const twist=level.twists?.find(t=>t.tiles?.includes(tile));
 const word=twist?.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist?.kind==='gold-order'?'Gold order':twist?.kind==='trade-across'?'Throw across':'Sabo hatch';
 return {name,word,twist:!name&&!!twist,label:labelOrigin(level,tile,'station')};
}));
const raster=spawnSync('python3',['-I','uat/evidence/T-36/round5/masks.py'],{input:JSON.stringify(descriptors),encoding:'utf8',maxBuffer:32*1024*1024});
if(raster.status!==0)throw new Error(raster.stderr);
const masks=JSON.parse(raster.stdout) as {text:Point[][];cook:string[]};
const cookAlpha=new Set(masks.cook);
let descriptorIndex=0;
const plaqueMaps=levels.map(level=>level.tiles.map(()=>{
 const descriptor=descriptors[descriptorIndex],text=masks.text[descriptorIndex++]??[];
 return descriptor?.name?{top:68,height:34,text}:descriptor?.twist?{top:48,height:55,text}:undefined;
}));
/** Accepts arbitrary pixel geometry and per-pixel depth, including split edges. Counts
 * are failing target/camera/lane/count cases, not glyphs or individual stroke pixels. */
export function checkConstraints(geometry:typeof shape,depth:(option:Option,row:number,height:number,shift:number,p:Point)=>number,option:Option,translationInvariant=false):Counts{
 const result:Counts={iterations:0,C1:0,C2:0,C3:0,C4:0,C5:0};
 const cache=new Map<string,Point[]>();
 const equivalents=new Map<string,number[]>();
 const pixelCache=new Map<string,{c1:boolean;c2:boolean;covered:boolean;exposed:boolean[]}>();
 const continuous=Array.from({length:8},(_,i)=>option==='Q'&&i<3?Array.from({length:i+1},(_,lane)=>closed(geometry(option,lane,i+1,{top:68,height:34,text:[]}))).every(Boolean):closed(Array.from({length:i+1},(_,lane)=>geometry(option,lane,i+1,{top:68,height:34,text:[]})).flat()));
 for(const [levelIndex,level] of levels.entries())for(const versus of [false,true]){
  const project=versus?versusProjectY:projectY,shift=project(0,level.height)-projectY(0,level.height);
  const areaScale=kitchenFit(level.width,level.height,versus).scale**2;
  const solids=level.tiles.flatMap((t,i)=>t.kind==='station'||t.kind==='counter'?[i]:[]);
  for(const tile of solids){
   const ownPlaque=plaqueMaps[levelIndex]?.[tile];
   const row=Math.floor(tile/level.width),col=tile%level.width,ox=projectX(col,level.width),oy=project(row,level.height);
   // Sweep contact boundaries, centres and near-corners on all eight neighbours.
   const standing:{x:number;y:number}[]=[];
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)for(const a of [COOK_RADIUS+.001,.5,1-COOK_RADIUS-.001])for(const b of [COOK_RADIUS+.001,.5,1-COOK_RADIUS-.001]){
    const x=col+dx+a,y=row+dy+b;if(legal(level,x,y))standing.push({x:projectX(x,level.width)-ox,y:project(y,level.height)-oy});
   }
   const plaques=solids.filter(t=>Math.abs(t%level.width-col)<=1&&Math.abs(Math.floor(t/level.width)-row)<=1).filter(t=>level.tiles[t]?.kind==='station'||level.twists?.some(twist=>twist.tiles?.includes(t))).map(t=>({top:level.tiles[t]?.kind==='station'?66:48,x:(t%level.width-col)*120,y:(Math.floor(t/level.width)-row)*103.92,z:plaqueDepth(Math.floor(t/level.width),level.height,shift)}));
   const pattern=Array.from({length:9},(_,i)=>{const dx=i%3-1,dy=Math.floor(i/3)-1,c=col+dx,r=row+dy;return c<0||r<0||c>=level.width||r>=level.height?'outside':String(level.tiles[r*level.width+c]?.kind)+(plaqueMaps[levelIndex]?.[r*level.width+c]?'label':'');}).join('/');
   const foreground=standing.length?standing:[{x:-10000,y:-10000}];
   const ink=ownPlaque?.text??[];const inkKeys=new Set(ink.map(p=>String(Math.floor(p.x))+','+String(Math.floor(p.y))));
   const alphaCovered=(p:Point,c:{x:number;y:number})=>cookAlpha.has(String(Math.floor(p.x-c.x))+','+String(Math.floor(p.y-c.y)));
   const required=foreground.map(c=>requiredVisible(ink.filter(p=>cookDepth(oy+c.y,0)<=plaqueDepth(row,level.height,shift)||!alphaCovered(p,c)).length,areaScale));
   for(let count=1;count<=8;count++)for(let lane=0;lane<count;lane++){
    const key=String(lane)+'/'+String(count)+'/'+String(ownPlaque?.top)+'/'+String(ownPlaque?.height);const equivalent=pattern+'/'+key+'/'+String(areaScale)+'/'+JSON.stringify(ink);const previous=translationInvariant?equivalents.get(equivalent):undefined;if(previous){result.iterations++;result.C1+=previous[0]??0;result.C2+=previous[1]??0;result.C3+=previous[2]??0;result.C4+=previous[3]??0;result.C5+=previous[4]??0;continue;}let pixels=cache.get(key);if(!pixels){pixels=geometry(option,lane,count,ownPlaque);cache.set(key,pixels);}
    result.iterations++;let c1=false,c2=false,visible=0;const southVisible=foreground.map(()=>0);
    for(const p of pixels){
     const z=depth(option,row,level.height,shift,p);
     const pixelKey=pattern+'/'+String(p.x)+'/'+String(p.y)+'/'+String(p.edge);
     const cached=translationInvariant?pixelCache.get(pixelKey):undefined;
     const isInk=inkKeys.has(String(Math.floor(p.x))+','+String(Math.floor(p.y)));
     if(cached){c1 ||= cached.c1;c2 ||= cached.c2;if(!cached.covered)visible++;for(let i=0;i<cached.exposed.length;i++)if(cached.exposed[i]&&!isInk&&(southVisible[i]??0)<30/areaScale)southVisible[i]=(southVisible[i]??0)+1;continue;}
     let pixelC1=false,pixelC2=false;
     if(p.edge!==4&&plaques.some(b=>p.x>=b.x&&p.x<=b.x+120&&p.y>=b.y+b.top&&p.y<=b.y+108&&z>=b.z))pixelC1=true;
     for(const cook of standing){
      const cz=cookDepth(oy+cook.y,0);
      // A plaque highlight cannot newly cover cook pixels already hidden by its opaque fill.
      if(p.edge===4&&ownPlaque&&plaqueDepth(row,level.height,shift)>cz)continue;
      if(z<cz||p.x<cook.x+cookBox.x||p.x>cook.x+cookBox.right||p.y<cook.y+cookBox.y||p.y>cook.y+cookBox.bottom)continue;
      if(counterDepth(row,level.height)+shift*10>cz&&p.x>=0&&p.x<=120&&p.y>=-F&&p.y<=103.92)continue;
      // Opaque counter crop already hides northern cook pixels; never count those twice.
      const hidden=solids.some(t=>{const r=Math.floor(t/level.width),x=(t%level.width-col)*120,y=(r-row)*103.92;return counterDepth(r,level.height)+shift*10>cz&&p.x>=x&&p.x<=x+120&&p.y>=y-F&&p.y<=y+103.92;});
      if(!hidden){pixelC2=true;break;}
     }
     const covered=plaques.some(b=>p.x>=b.x&&p.x<=b.x+120&&p.y>=b.y+b.top&&p.y<=b.y+108&&z<b.z&&!(p.edge===4&&b.x===0&&b.y===0))||solids.some(t=>{const r=Math.floor(t/level.width),x=(t%level.width-col)*120,y=(r-row)*103.92;return counterDepth(r,level.height)+shift*10>z&&p.x>=x&&p.x<=x+120&&p.y>=y-F&&p.y<=y+103.92;});
     if(!covered)visible++;
     const exposed=foreground.map(c=>!covered&&(cookDepth(oy+c.y,0)<=z||!alphaCovered(p,c)));
     pixelCache.set(pixelKey,{c1:pixelC1,c2:pixelC2,covered,exposed});c1 ||= pixelC1;c2 ||= pixelC2;
     for(let i=0;i<exposed.length;i++)if(exposed[i]&&!isInk&&(southVisible[i]??0)<30/areaScale)southVisible[i]=(southVisible[i]??0)+1;
    }
    equivalents.set(equivalent,[Number(c1),Number(c2),Number(option.startsWith('V2')?(!ownPlaque&&!option.endsWith('fallback')):option.startsWith('V')&&!ownPlaque?!(option.startsWith('V3')||option.endsWith('fallback')):!continuous[count-1]),Number(visible<13),Number(southVisible.some((n,i)=>n<(required[i]??0)))]);
    result.C1+=Number(c1);result.C2+=Number(c2);
    // Shared segment union must be connected and enclose its centre.
    result.C3+=Number(option.startsWith('V2')?(!ownPlaque&&!option.endsWith('fallback')):option.startsWith('V')&&!ownPlaque?!(option.startsWith('V3')||option.endsWith('fallback')):!continuous[count-1]);
    result.C4+=Number(visible<13); // geometric colour capacity; TV reading remains manual.
    result.C5+=Number(southVisible.some((n,i)=>n<(required[i]??0)));
   }
  }
 }
 return result;
}
const depth=(option:Option,row:number,height:number,shift:number,p:Point)=>p.edge===4?plaqueDepth(row,height,shift)+.001:option==='round3'?plaqueDepth(row,height,shift)-.01:option==='S'?(p.edge===2?plaqueDepth(row,height,shift)-.01:counterDepth(row,height)+shift*10+.01):counterDepth(row,height)+shift*10+.01;
const options=['round3','P','Q','R','S','P-phi','V1','V1-phi','V2','V3','V1-fallback','V1-phi-fallback','V2-fallback','V3-fallback'] as const;
const results:Partial<Record<Option,Counts>>={};
it.each(options)('sweeps all levels, tutorial, arenas, cameras and seats: %s (TR-021, TR-036)',option=>{
 const counts=checkConstraints(shape,depth,option,true);results[option]=counts;
 process.stdout.write(option+': '+JSON.stringify(counts)+'\n');
 expect(counts.iterations).toBe(28008);
},120000);
it('records the full comparison and preserves round4 C1-C4 (TR-021, TR-036)',()=>{
 expect(Object.keys(results)).toHaveLength(options.length);
 expect(closed([{x:0,y:0,edge:0},{x:8,y:8,edge:1}])).toBe(false);
 expect(bounds.length).toBeGreaterThan(100);
 const previous=JSON.parse(readFileSync(new URL('../../../uat/evidence/T-36/round4/constraints.json',import.meta.url),'utf8')) as {results:Record<string,Counts>};
 for(const option of ['round3','P','Q','R','S','P-phi'] as const)for(const criterion of ['C1','C2','C3','C4'] as const)expect(results[option]?.[criterion]).toBe(previous.results[option]?.[criterion]);
 writeFileSync(new URL('../../../uat/evidence/T-36/round5/constraints.json',import.meta.url),JSON.stringify({targets:levels.reduce((n,l)=>n+l.tiles.filter(t=>t.kind==='station'||t.kind==='counter').length,0),plaqueTargets:plaqueMaps.flat().filter(Boolean).length,unlabelledTargets:levels.reduce((n,l,i)=>n+l.tiles.filter((t,j)=>(t.kind==='station'||t.kind==='counter')&&!plaqueMaps[i]?.[j]).length,0),cookBox,standingSamples:'3 x 3 per neighbour; contact boundaries and centres, not a continuous-space proof',visibility:'C1/C2/C4 retain round4 conservative boxes. C5 uses union atlas alpha at >=128, system regular reference ink (DM Sans bold fallback when SFNS is unavailable); not GPU font proof or continuous position proof',C5:'Per sampled foreground cook/item alpha union: visible highlight >= min(visible own word ink, 30 px squared); zero when no word is visible. Areas scaled by the actual kitchenFit at 1920; same sampled occluders for highlight and word.',C4:'At least 13 unoccluded pixel centres per seat; TV reading remains unmeasured',results},null,2)+'\n');
 expect(new Set(Object.values(results).map(r=>r.C5)).size).toBeGreaterThan(1);
 for(const result of Object.values(results))expect(result.iterations).toBeGreaterThan(20000);
 expect(results.round3?.C1).toBeGreaterThan(0);expect(results.round3?.C2).toBeGreaterThan(0);
},120000);

it('C5 tracks visible word ink and caps the required area at 30 reference pixels (TR-021)',()=>{
 expect(requiredVisible(0)).toBe(0);expect(requiredVisible(12)).toBe(12);
 expect(requiredVisible(30)).toBe(30);expect(requiredVisible(500)).toBe(30);expect(requiredVisible(100,.25)).toBe(100);expect(requiredVisible(500,.25)).toBe(120);
});
