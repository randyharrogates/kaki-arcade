import { space } from '../../../packages/ui/src/scale';
import { PLAQUE_Y } from './plaque-layout';
import { targetPlaque, targetRect } from './target-geometry';
import { acceptanceBracket } from './acceptance-geometry';
import { COUNTER_FRONT_HEIGHT } from './counter-geometry';
import { TILE, DEPTH } from './model';
import type { Level } from '../src/rules/state';
/** TR-058 / D-497: prepared floor tags, mirrored for the shared middle counter. */
const pieces=new WeakMap<Level,Map<number,{first:number;last:number;middle:boolean;stock:boolean}>>();
function runs(level:Level){
  let result=pieces.get(level);if(result)return result;
  result=new Map();
  if(level.kitchenIds?.length)for(const twist of level.twists??[]){
    if(!['shared-pantry','gold-order','trade-across','sabo'].includes(twist.kind))continue;
    const tiles=[...(twist.tiles??[])].sort((a,b)=>a-b);
    for(const tile of tiles){
      const middle=tile%level.width===(level.width-1)/2;
      // Shared pantry's ingredient and plates have different display names.
      const previous=twist.kind!=='shared-pantry'&&middle&&tiles.includes(tile-level.width)?result.get(tile-level.width):undefined;
      const run=previous??{first:tile,last:tile,middle,stock:twist.kind==='shared-pantry'};
      run.last=tile;result.set(tile,run);
    }
  }
  pieces.set(level,result);return result;
}
export function floorTagPiece(level:Level,tile:number){return runs(level).has(tile);}
export function floorTagStock(level:Level,tile:number){return runs(level).get(tile)?.stock??false;}
export function floorTagRun(level:Level,tile:number){return runs(level).get(tile);}
const layouts=new WeakMap<Level,Map<string,ReturnType<typeof buildLayout>>>();
export function floorTagLayout(level:Level,tile:number,size:number){
  let cache=layouts.get(level);if(!cache){cache=new Map();layouts.set(level,cache);}
  const key=String(tile)+':'+String(size);let layout=cache.get(key);
  if(!layout){layout=buildLayout(level,tile,size);cache.set(key,layout);}return layout;
}
export interface TagBox {x:number;y:number;width:number;height:number}
export function floorTagObstacles(level:Level):TagBox[]{
  return level.tiles.flatMap((entry,tile)=>{
    if(entry.kind!=='station'&&entry.kind!=='counter')return [];
    const x=tile%level.width*TILE,y=Math.floor(tile/level.width)*TILE*DEPTH;
    const frame=targetRect(tile,level.width,level.height,0,true,undefined,targetPlaque(level,tile,true)??null);
    const origin=targetRect(tile,level.width,level.height,0,true,undefined,{top:0,height:0});
    return [{x,y:y-COUNTER_FRONT_HEIGHT,width:TILE,height:TILE*DEPTH+COUNTER_FRONT_HEIGHT},
      {x,y:y+frame.y-origin.y,width:frame.width,height:frame.height},
      {x:x+acceptanceBracket.x-space[21],y:y+acceptanceBracket.y-space[21],width:acceptanceBracket.width,height:acceptanceBracket.height}];
  });
}
export function floorTagIntersects(a:TagBox,b:TagBox,gap=space[5]){
 return a.x<b.x+b.width+gap&&a.x+a.width+gap>b.x&&a.y<b.y+b.height+gap&&a.y+a.height+gap>b.y;
}
/** Preparation only: search outwards on the floor, preserving run centre and reflection. */
function buildLayout(level:Level,tile:number,size:number){
  const run=runs(level).get(tile),width=2*TILE-2*space[5],height=size+space[13];
  const column=tile%level.width,row=Math.floor(tile/level.width);
  const right=run?.middle?true:column>(level.width-1)/2;
  const centreTop=((run?(run.first+run.last)/2:tile)-tile)/level.width*TILE*DEPTH+(TILE*DEPTH-height)/2;
  const obstacles=floorTagObstacles(level);
  for(const dy of run?.middle?[0]:[0,-TILE*DEPTH/2,-TILE*DEPTH]){
  const top=centreTop+dy;
  for(let gap=space[13];gap<level.width*TILE;gap+=TILE/2){
    const x=right?TILE+gap:-width-gap;
    const positions=run?.middle?[x,TILE-x-width]:[x];
    if(positions.every(left=>{
      const box={x:column*TILE+left,y:row*TILE*DEPTH+top,width,height};
      if(box.x<0||box.x+width>level.width*TILE||box.y<0||box.y+height>level.height*TILE*DEPTH)return false;
      for(let r=Math.floor(box.y/(TILE*DEPTH));r<=Math.floor((box.y+height)/(TILE*DEPTH));r++)
        for(let c=Math.floor(box.x/TILE);c<=Math.floor((box.x+width)/TILE);c++)
          if(level.tiles[r*level.width+c]?.kind!=='floor')return false;
      return !obstacles.some(b=>floorTagIntersects(box,b));
    }))return {x:x+space[5],width:width-2*space[5],baseline:top+size,top,height,rightInset:space[5],singleLine:true};
  }
  }
  throw Error('No clear floor tag: '+level.id+' tile '+String(tile));
}
/** Only the first tile paints a run; positions are local to that tile. */
export function floorTags(level:Level,tile:number,size:number){
  const run=runs(level).get(tile);if(run?.first!==tile)return [];
  const raw=floorTagLayout(level,tile,size);
  const layout={...raw,top:raw.top-PLAQUE_Y,baseline:raw.baseline-PLAQUE_Y};
  return run.middle?[layout,{...layout,x:TILE-layout.x-layout.width}]:[layout];
}
/** The same leader rectangle is painted and exported to the visibility sweep. */
export function floorTagLeader(level:Level,tile:number,x:number,top:number){
  if(!floorTagPiece(level,tile))return undefined;
  const edge=x-space[5];
  const right=edge>0,y=top+space[13],height=space[5],gap=space[5];
  let start=right?TILE+gap:edge+2*TILE-2*space[5],end=right?edge:-gap;
  const ox=tile%level.width*TILE,oy=Math.floor(tile/level.width)*TILE*DEPTH;
  // Stop at the first expanded interaction/body box on the way back from the tag.
  for(const box of floorTagObstacles(level)){
    if(oy+y>=box.y+box.height+gap||oy+y+height+gap<=box.y)continue;
    if(right&&box.x<ox+end&&box.x+box.width+gap>ox+start)start=box.x+box.width+gap-ox;
    if(!right&&box.x+box.width>ox+start&&box.x-gap<ox+end)end=box.x-gap-ox;
  }
  return {x:start,y,width:Math.max(0,end-start),height};
}

/** Above the baked floor (-1), below all world actors and counter plaques. */
export const FLOOR_TAG_DEPTH=-0.5;
/** Shared opaque fill geometry for painting and the production visibility sweep. */
export function plaqueFillRect(tag:{x:number;top:number;width:number;rightInset:number;height:number},y:number){
 return {x:tag.x-space[5],y:y+tag.top,width:tag.width+space[5]+tag.rightInset,height:tag.height};
}
