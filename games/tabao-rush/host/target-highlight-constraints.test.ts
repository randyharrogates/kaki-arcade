/** TR-021/TR-036 constraint sweep of the built renderer geometry and depth. */
import { spawnSync } from 'node:child_process';
import { twistHasPlaque, PLAQUE_Y, VERSUS_PLAQUE_Y } from './plaque-layout';
import { worldTypeSize, NAME_BREAKS } from './type-layout';
import { kitchenFit, kitchenDrawnBounds, tutorialKitchenFit } from './content-bounds';
import { labelOrigin, displayName, plaqueNameLayout } from './text';
import { stationLabel } from '../src/rules/route';
import { it, expect } from 'vitest';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LEVELS, ARENAS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { COOK_RADIUS, type Level } from '../src/rules/state';
import { targetPixels, targetDepth, targetPlaque, RESTORE_OUTLINE_WIDTH } from './target-highlight';
import { projectX, projectY } from './model';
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

interface Plaque {top:number; height:number; text:Point[]}
function shape(_option:Option,lane:number,count:number,plaque?:Plaque):Point[]{
  return targetPixels(lane,count,plaque);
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
const cameras=[false,true];
const descriptors=cameras.flatMap(versus=>levels.flatMap(level=>level.tiles.map((t,tile)=>{
 const name=t.kind==='station'?stationLabel(level,tile):t.kind==='counter'&&t.label?t.label:tile===level.extinguisherTile?'Extinguisher':'';
 const twist=level.twists?.find(t=>t.tiles?.includes(tile)&&twistHasPlaque(level,t.kind,true));
 const word=twist?.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist?.kind==='gold-order'?'Gold order':twist?.kind==='trade-across'?'Throw across':'Sabo hatch';
 return {mode:'hyphen',breaks:NAME_BREAKS[name||(twist?word:'')],prepared:plaqueNameLayout(level,tile,name||(twist?word:''),kitchenFit(level.width,level.height,versus).scale),sourceTop:PLAQUE_Y,word,twist:!name&&!!twist,label:labelOrigin(level,tile,'station'),name:name||(twist?word:''),size:worldTypeSize(kitchenFit(level.width,level.height,versus).scale),top:name?PLAQUE_Y:VERSUS_PLAQUE_Y};
})));
const raster=spawnSync('python3',['-I','tools/t36/masks.py'],{input:JSON.stringify(descriptors),encoding:'utf8',maxBuffer:64*1024*1024});
if(raster.status!==0)throw new Error(raster.stderr);
const masks=JSON.parse(raster.stdout) as {text:Point[][];cook:string[]};
for(const [index,descriptor] of descriptors.entries())if(descriptor.name&&!(masks.text[index]?.length))throw Error('Missing prepared name mask: '+descriptor.name);
const cookAlpha=new Set(masks.cook);
let descriptorIndex=0;
const plaqueMapsByCamera=cameras.map(versus=>levels.map(level=>level.tiles.map((_,tile)=>{
 const text=masks.text[descriptorIndex++]??[],plaque=targetPlaque(level,tile,versus);
 return plaque?{...plaque,text}:undefined;
})));
const plaqueMaps=plaqueMapsByCamera[0]??[];
/** Accepts arbitrary pixel geometry and per-pixel depth, including split edges. Counts
 * are failing target/camera/lane/count cases, not glyphs or individual stroke pixels. */
export function checkConstraints(geometry:typeof shape,depth:(option:Option,row:number,height:number,shift:number,p:Point)=>number,option:Option,translationInvariant=false,stopOnOcclusion=false,practiceOnly=false):Counts{
 const result:Counts={iterations:0,C1:0,C2:0,C3:0,C4:0,C5:0};
 const cache=new Map<string,Point[]>();
 const equivalents=new Map<string,number[]>();
 const pixelCache=new Map<string,{c1:boolean;c2:boolean;covered:boolean;exposed:boolean[]}>();
 const continuity=new Map<string,boolean>();
 function continuous(plaque:Plaque|undefined,count:number){
   const key=String(plaque?.top)+'/'+String(plaque?.height)+'/'+String(count);
   let value=continuity.get(key);if(value===undefined){value=closed(Array.from({length:count},(_,lane)=>geometry(option,lane,count,plaque)).flat());continuity.set(key,value);}return value;
 }

 for(const [levelIndex,level] of levels.entries())for(const versus of [false,true]){
  if(practiceOnly && (level.id!==TUTORIAL_LEVEL.id || versus))continue;
  const plaqueMaps=plaqueMapsByCamera[Number(versus)]??plaqueMapsByCamera[0]??[];
  const project=versus?versusProjectY:projectY,shift=project(0,level.height)-projectY(0,level.height);
  const fit=practiceOnly ? tutorialKitchenFit(kitchenDrawnBounds(level.width,level.height)) : kitchenFit(level.width,level.height,versus);
  const areaScale=fit.scale**2;
  const solids=level.tiles.flatMap((t,i)=>t.kind==='station'||t.kind==='counter'?[i]:[]);
  for(const tile of solids){
   const ownPlaque=plaqueMaps[levelIndex]?.[tile];
   const row=Math.floor(tile/level.width),col=tile%level.width,ox=projectX(col,level.width),oy=project(row,level.height);
   // Sweep contact boundaries, centres and near-corners on all eight neighbours.
   const standing:{x:number;y:number}[]=[];
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy)for(const a of [COOK_RADIUS+.001,.5,1-COOK_RADIUS-.001])for(const b of [COOK_RADIUS+.001,.5,1-COOK_RADIUS-.001]){
    const x=col+dx+a,y=row+dy+b;if(legal(level,x,y))standing.push({x:projectX(x,level.width)-ox,y:project(y,level.height)-oy});
   }
   const plaques=solids.filter(t=>Math.abs(t%level.width-col)<=1&&Math.abs(Math.floor(t/level.width)-row)<=1).flatMap(t=>{const plaque=plaqueMaps[levelIndex]?.[t];return plaque?[{top:plaque.top,height:plaque.height,x:(t%level.width-col)*120,y:(Math.floor(t/level.width)-row)*103.92,z:plaqueDepth(Math.floor(t/level.width),level.height,shift)}]:[];});
   const pattern=Array.from({length:9},(_,i)=>{const dx=i%3-1,dy=Math.floor(i/3)-1,c=col+dx,r=row+dy;return c<0||r<0||c>=level.width||r>=level.height?'outside':String(level.tiles[r*level.width+c]?.kind)+(plaqueMaps[levelIndex]?.[r*level.width+c]?'label':'');}).join('/');
   const foreground=standing.length?standing:[{x:-10000,y:-10000}];
   const ink=ownPlaque?.text??[];const inkKeys=new Set<string>();
   // Round joins: dilate reference glyph pixels by the baked stroke radius.
   const radius=RESTORE_OUTLINE_WIDTH/2;
   for(const p of ink)for(let dy=-Math.ceil(radius);dy<=Math.ceil(radius);dy++)for(let dx=-Math.ceil(radius);dx<=Math.ceil(radius);dx++)if(Math.hypot(dx,dy)<=radius)inkKeys.add(String(Math.floor(p.x)+dx)+','+String(Math.floor(p.y)+dy));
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
     if(cached){c1 ||= cached.c1;c2 ||= cached.c2;if(!cached.covered&&!isInk)visible++;for(let i=0;i<cached.exposed.length;i++)if(cached.exposed[i]&&!isInk&&(southVisible[i]??0)<30/areaScale)southVisible[i]=(southVisible[i]??0)+1;continue;}
     let pixelC1=false,pixelC2=false;
     const insideOwn=!!ownPlaque&&p.x>=0&&p.x<=120&&p.y>=ownPlaque.top&&p.y<=ownPlaque.top+ownPlaque.height;
     if(!insideOwn&&plaques.some(b=>p.x>=b.x&&p.x<=b.x+120&&p.y>=b.y+b.top&&p.y<=b.y+b.top+b.height&&z>=b.z))pixelC1=true;
     for(const cook of standing){
      const cz=cookDepth(oy+cook.y,0);
      // A plaque highlight cannot newly cover cook pixels already hidden by its opaque fill.
      if(insideOwn&&plaqueDepth(row,level.height,shift)>cz)continue;
      if(z<cz||p.x<cook.x+cookBox.x||p.x>cook.x+cookBox.right||p.y<cook.y+cookBox.y||p.y>cook.y+cookBox.bottom)continue;
      if(counterDepth(row,level.height)+shift*10>cz&&p.x>=0&&p.x<=120&&p.y>=-F&&p.y<=103.92)continue;
      // Opaque counter crop already hides northern cook pixels; never count those twice.
      const hidden=solids.some(t=>{const r=Math.floor(t/level.width),x=(t%level.width-col)*120,y=(r-row)*103.92;return counterDepth(r,level.height)+shift*10>cz&&p.x>=x&&p.x<=x+120&&p.y>=y-F&&p.y<=y+103.92;});
      if(!hidden){pixelC2=true;break;}
     }
     const covered=plaques.some(b=>p.x>=b.x&&p.x<=b.x+120&&p.y>=b.y+b.top&&p.y<=b.y+b.top+b.height&&z<b.z&&!(p.edge===4&&b.x===0&&b.y===0))||solids.some(t=>{const r=Math.floor(t/level.width),x=(t%level.width-col)*120,y=(r-row)*103.92;return counterDepth(r,level.height)+shift*10>z&&p.x>=x&&p.x<=x+120&&p.y>=y-F&&p.y<=y+103.92;});
     if(!covered&&!isInk)visible++;
     const exposed=foreground.map(c=>!covered&&(cookDepth(oy+c.y,0)<=z||!alphaCovered(p,c)));
     pixelCache.set(pixelKey,{c1:pixelC1,c2:pixelC2,covered,exposed});c1 ||= pixelC1;c2 ||= pixelC2;
     for(let i=0;i<exposed.length;i++)if(exposed[i]&&!isInk&&(southVisible[i]??0)<30/areaScale)southVisible[i]=(southVisible[i]??0)+1;
    }
    equivalents.set(equivalent,[Number(c1),Number(c2),Number(!continuous(ownPlaque,count)),Number(visible<13),Number(southVisible.some((n,i)=>n<(required[i]??0)))]);
    result.C1+=Number(c1);result.C2+=Number(c2);
    if(stopOnOcclusion&&(c1||c2))return result;
    // Shared segment union must be connected and enclose its centre.
    result.C3+=Number(!continuous(ownPlaque,count));
    result.C4+=Number(visible<13); // geometric colour capacity; TV reading remains manual.
    result.C5+=Number(southVisible.some((n,i)=>n<(required[i]??0)));
   }
  }
 }
 return result;
}
const depth=(_option:Option,row:number,height:number,shift:number,p:Point)=>targetDepth(row,height,shift,p.edge===4);
const options=['V1-phi-fallback'] as const;
const results:Partial<Record<Option,Counts>>={};
it.each(options)('sweeps all levels, tutorial, arenas, cameras and seats: %s (TR-021, TR-036)',option=>{
 const counts=checkConstraints(shape,depth,option,true);results[option]=counts;
 process.stdout.write('default'+' '+option+': '+JSON.stringify(counts)+'\n');
 expect(counts.iterations).toBe(28008);
},120000);
it('enforces D-480 maximum failure counts on built geometry and depth (TR-021, TR-036)',()=>{
 expect(Object.keys(results)).toHaveLength(options.length);
 expect(closed([{x:0,y:0,edge:0},{x:8,y:8,edge:1}])).toBe(false);
 expect(bounds.length).toBeGreaterThan(100);
 const built=results['V1-phi-fallback'];expect(built).toBeDefined();
 if(process.env.KAKI_WRITE_EVIDENCE==='1'){mkdirSync('uat/evidence/X-25/round12',{recursive:true});writeFileSync(new URL('../../../uat/evidence/X-25/round12/constraints-hyphen.json',import.meta.url),JSON.stringify({targets:levels.reduce((n,l)=>n+l.tiles.filter(t=>t.kind==='station'||t.kind==='counter').length,0),plaqueTargets:plaqueMaps.flat().filter(Boolean).length,unlabelledTargets:levels.reduce((n,l,i)=>n+l.tiles.filter((t,j)=>(t.kind==='station'||t.kind==='counter')&&!plaqueMaps[i]?.[j]).length,0),cookBox,standingSamples:'3 x 3 per neighbour; contact boundaries and centres, not a continuous-space proof',visibility:'C1/C2/C4 retain round4 conservative boxes; C4 and C5 exclude ink dilated by the RESTORE_OUTLINE_WIDTH/2 outline radius. C5 uses union atlas alpha at >=128, system regular reference ink (DM Sans bold fallback when SFNS is unavailable); not GPU font proof or continuous position proof',C5:'Per sampled foreground cook/item alpha union: visible highlight >= min(visible own word ink, 30 px squared); zero when no word is visible. Areas scaled by the actual kitchenFit at 1920; same sampled occluders for highlight and word.',C4:'At least 13 unoccluded pixel centres per seat outside outlined ink; TV reading remains unmeasured',results},null,2)+'\n');}
 expect(built?.C1).toBe(0);expect(built?.C2).toBe(0);expect(built?.C3).toBe(0);
 // T-70: T-66 kitchen framing changes the reference ink and the scaled area test.
 // The A-19 pose pack retains the same union of foreground alpha pixels.
 expect(built?.C4).toBe(84);
 expect(built?.C5).toBe(8576); // T-73 low footer and side reservations.
 expect(built?.C5).toBeLessThanOrEqual(8578); // T-66 framing audited in T-70.
 expect(built?.C5).toBeLessThanOrEqual(8629); // A-18 snapshot with the earlier framing.
 expect(built?.C4).toBeLessThanOrEqual(84);expect(built?.C5).toBeLessThanOrEqual(9261);
 expect(built?.C5).toBeLessThanOrEqual(10689);

 // Round 8: masking by the 5 px ink outline, and excluding restored-ink pixels from C4 (C5 already did), raise C4 84→92 and C5 9,456→9,780 with unchanged frame code (D-486).
 // C5 rises from 9456 to 9780, still within its unchanged 10689 ceiling.
 expect(built?.C4).toBeLessThanOrEqual(92);
 for(const result of Object.values(results))expect(result.iterations).toBeGreaterThan(20000);

},120000);

it('C5 tracks visible word ink and caps the required area at 30 reference pixels (TR-021)',()=>{
 expect(requiredVisible(0)).toBe(0);expect(requiredVisible(12)).toBe(12);
 expect(requiredVisible(30)).toBe(30);expect(requiredVisible(500)).toBe(30);expect(requiredVisible(100,.25)).toBe(100);expect(requiredVisible(500,.25)).toBe(120);
});

/** Round 3's actual rounded centreline: outward lanes, inset top, full word envelope. */
function round3(_option:Option,lane:number):Point[]{
 const x=-8-lane*5,y=-F+2.5+lane*5,w=120-2*x,h=F+108+8-2.5,r=8+lane*5,points:Point[]=[];
 for(let py=Math.floor(y-3);py<=Math.ceil(y+h+3);py++)for(let px=Math.floor(x-3);px<=Math.ceil(x+w+3);px++){
  const cx=Math.max(x+r,Math.min(x+w-r,px+.5)),cy=Math.max(y+r,Math.min(y+h-r,py+.5));
  if(Math.abs(Math.hypot(px+.5-cx,py+.5-cy)-r)<=2.5)points.push({x:px+.5,y:py+.5,edge:py<y+r?0:py>y+h-r?2:px<x+w/2?3:1});
 }return points;
}
it('rejects round 3 and an edge-4 frame outside its own plaque (TR-021, TR-036)',()=>{
 const old=checkConstraints(round3,(_o,row,height,shift)=>plaqueDepth(row,height,shift)-.01,'round3',true,true);
 expect(old.C1+old.C2).toBeGreaterThan(0);
 const bad:typeof shape=(o,lane,count,plaque)=>shape(o,lane,count,plaque).map(p=>({...p,x:p.x+120,edge:4}));
 const outside=checkConstraints(bad,depth,'V1-phi-fallback',true,true);
 expect(outside.C1+outside.C2).toBeGreaterThan(0);
 process.stdout.write('Negative controls: '+JSON.stringify({round3:old,badFrame:outside})+'\n');
},120000);

// The historical two-camera matrix includes a hypothetical play HUD for practice.
// Also sweep its actual single-camera checklist framing without altering that reference population.
it('TR-021 checks the actual guided tutorial camera at its mounted scale',()=>{
 const practice=tutorialKitchenFit(kitchenDrawnBounds(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height));
 const reference=kitchenFit(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height);
 expect(worldTypeSize(practice.scale)).toBe(worldTypeSize(reference.scale));
 const counts=checkConstraints(shape,depth,'V1-phi-fallback',true,false,true);
 process.stdout.write('Guided tutorial: '+JSON.stringify(counts)+'\n');
 expect(counts.iterations).toBe(TUTORIAL_LEVEL.tiles.filter(tile=>tile.kind==='station'||tile.kind==='counter').length*36);
 expect([counts.C1,counts.C2,counts.C3,counts.C4,counts.C5]).toEqual([0,0,0,0,160]);
},120000);
