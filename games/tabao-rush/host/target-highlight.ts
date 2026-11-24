/* eslint-disable @typescript-eslint/prefer-for-of -- Fixed storage on publication and animation paths (PERF-001). */
import { floorTagPiece } from './floor-tags';
import { PLAQUE_Y, twistHasPlaque } from './plaque-layout';
import { Sprite, Texture, type Container } from 'pixi.js';
import { ON_COLOUR, PLAYER_COLOURS } from '../../../packages/ui/src/colour';
import { THEMES } from '../../../packages/ui/src/themes';
import { space } from '../../../packages/ui/src/scale';
import { bezier, bezierAt, duration, exitDuration, PRESS_SCALE } from '../../../packages/ui/src/motion-tokens';
import { kitchenFit } from './content-bounds';
import { TILE, projectX, projectY, type View } from './model';
import { plaqueDepth } from './plaque-depth';
import { counterDepth } from './cook-drawing';
import { stationLabel } from '../src/rules/route';
import { stationPlaqueText, plaqueNameLayout, displayName } from './text';
import { PANTRY_STOCK } from '../src/rules/versus';
import type { Level } from '../src/rules/state';
import { COUNTER_FRONT_HEIGHT as FRONT_HEIGHT } from './cook-drawing';
import { versusProjectY } from './versus-model';

export const TARGET_CAPACITY = 8;
export const TARGET_PAD = space[8];
export const TARGET_FRAME = space[8];
export const TARGET_RESTORE_BAND = TARGET_FRAME + Math.ceil((1-PRESS_SCALE)*TILE/2);
export const TARGET_PLAQUE_TOP = PLAQUE_Y;
export const TARGET_PLAQUE_HEIGHT = space[34];
export const TARGET_TEXT_DEPTH = 0.002;
const enterCurve=Array.from({length:duration.fast+1},(_,i)=>bezierAt(bezier.out,i/duration.fast));
const leaveDuration=exitDuration('fast');
const leaveCurve=Array.from({length:leaveDuration+1},(_,i)=>bezierAt(bezier.in,i/leaveDuration));
export interface TargetRect { x:number; y:number; width:number; height:number; radius:number }
export interface TargetPixel { x:number; y:number; edge:number }
export interface TargetPlaque {top:number; height:number}
/** The actual panels.ts fill rectangle; twists use their taller panel. */
export function targetPlaque(level:Level,tile:number,versusPrepared=!!level.kitchenIds?.length):TargetPlaque|undefined {
  const name=tile===level.extinguisherTile?'Extinguisher':stationLabel(level,tile);
  const twist=level.twists?.find(t=>t.tiles?.includes(tile)&&twistHasPlaque(level,t.kind,versusPrepared));
  if(name||twist){
    const word=name||(twist?.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist?.kind==='gold-order'?'Gold order':twist?.kind==='trade-across'?'Throw across':'Sabo hatch');
    // Floor names do not move the station-owned interaction frame.
    if(floorTagPiece(level,tile))return undefined;
    const layout=plaqueNameLayout(level,tile,word,kitchenFit(level.width,level.height,versusPrepared).scale);
    return {top:PLAQUE_Y+layout.top,height:layout.height};
  }
  return undefined;
}
/** V1-phi perimeter coordinate, clockwise from top left; equal arc-length seat ranges. */
export function targetSegment(x:number,y:number,height:number,count:number):number {
  const inset=TARGET_FRAME/2,w=TILE-2*inset,h=height-2*inset;
  const distances=[y,TILE-x,height-y,x],edge=distances.indexOf(Math.min(...distances));
  const cx=Math.max(0,Math.min(w,x-inset)),cy=Math.max(0,Math.min(h,y-inset));
  const along=edge===0?cx:edge===1?w+cy:edge===2?2*w+h-cx:2*w+2*h-cy;
  return Math.min(count-1,Math.floor(along/(2*w+2*h)*count));
}
/** Prepared pixel coverage is shared by the renderer and constraint sweep. */
export function targetPixels(lane:number,count:number,plaque?:TargetPlaque):TargetPixel[] {
  const points:TargetPixel[]=[];
  if(plaque){
    for(let y=0;y<plaque.height;y++)for(let x=0;x<TILE;x++)
      if((x<TARGET_FRAME||x>=TILE-TARGET_FRAME||y<TARGET_FRAME||y>=plaque.height-TARGET_FRAME)&&targetSegment(x+.5,y+.5,plaque.height,count)===lane)
        points.push({x:x+.5,y:plaque.top+y+.5,edge:4});
    return points;
  }
  // Board4 P: rounded top-surface rim, 5 px stroke at inset 8.
  const x=space[8],y=-FRONT_HEIGHT+space[8],w=TILE-2*space[8],h=TILE*0.866-2*space[8],r=space[8];
  for(let py=Math.floor(y-3);py<=Math.ceil(y+h+3);py++)for(let px=Math.floor(x-3);px<=Math.ceil(x+w+3);px++){
    const cx=Math.max(x+r,Math.min(x+w-r,px+.5)),cy=Math.max(y+r,Math.min(y+h-r,py+.5));
    if(Math.abs(Math.hypot(px+.5-cx,py+.5-cy)-r)<=space[5]/2)points.push({x:px+.5,y:py+.5,edge:py<y+r?0:py>y+h-r?2:px<x+w/2?3:1});
  }
  points.sort((a,b)=>Math.atan2(a.y-10,a.x-60)-Math.atan2(b.y-10,b.x-60));
  return points.slice(Math.floor(points.length*lane/count),Math.floor(points.length*(lane+1)/count));
}
export function targetDepth(row:number,height:number,shift:number,plaque:boolean):number {
  return plaque?plaqueDepth(row,height,shift)+0.001:counterDepth(row,height)+shift*10+0.01;
}
/** Observed sprite bounds, including the rim's transparent preparation margin. */
export function targetRect(tile:number,width:number,height:number,_lane:number,versus=false,out:TargetRect={x:0,y:0,width:0,height:0,radius:0},plaque:TargetPlaque|null={top:TARGET_PLAQUE_TOP,height:TARGET_PLAQUE_HEIGHT}):TargetRect {
  out.x=projectX(tile%width,width);out.y=(versus?versusProjectY:projectY)(Math.floor(tile/width),height)+(plaque?.top??Math.floor(-FRONT_HEIGHT));
  out.width=TILE;out.height=plaque?.height??Math.ceil(TILE*0.866);out.radius=plaque?0:space[8];return out;
}
export interface TargetObservation { tile:number|null; visible:boolean; lane:number; colour:string; count:number; plaque:boolean }
/** Eight frame/rim sprites plus eight prepared glyph restoration sprites. */
export function createTargetHighlights(stage:Container,levels:readonly Level[]=[],versusPrepared?:boolean) {
  const geometry:TargetRect={x:0,y:0,width:0,height:0,radius:0};
  const textures:Texture[]=[];let textureBytes=0;
  function raster(width:number,height:number,paint:(ctx:CanvasRenderingContext2D)=>void){
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');paint(ctx);
    const texture=Texture.from(canvas);texture.source.update();textures.push(texture);textureBytes+=canvas.width*canvas.height*4;return texture;
  }
  const heights=[space[34],space[55],0,...new Set(levels.flatMap(level=>level.tiles.flatMap((_,tile)=>{const plaque=targetPlaque(level,tile,versusPrepared??!!level.kitchenIds?.length);return plaque?[plaque.height]:[];})))];
  const variants:Texture[][][]=Array.from({length:heights.length},()=>Array.from({length:TARGET_CAPACITY},()=>[]));
  for(const height of heights)for(let count=1;count<=TARGET_CAPACITY;count++)for(let lane=0;lane<count;lane++){
    const plaque=height?{top:0,height}:undefined;
    const rows=variants[heights.indexOf(height)]?.[count-1];
    if(!rows)throw Error('Missing prepared target row');
    rows.push(raster(TILE,height||Math.ceil(TILE*0.866),ctx=>{
      ctx.fillStyle=THEMES.console.panel.from;
      for(const p of targetPixels(lane,count,plaque))ctx.fillRect(p.x-.5,p.y-.5+(height?0:-Math.floor(-FRONT_HEIGHT)),1,1);
    }));
  }
  interface Prepared {plaque:TargetPlaque; glyphs:Texture[]; pantry:number}
  const prepared=new Map<string,(Prepared|undefined)[]>();
  for(const level of levels){
    const entries:(Prepared|undefined)[]=[];prepared.set(level.id,entries);
    for(let tile=0;tile<level.tiles.length;tile++){
      const plaque=targetPlaque(level,tile,versusPrepared??!!level.kitchenIds?.length);if(!plaque)continue;
      const name=tile===level.extinguisherTile?'Extinguisher':stationLabel(level,tile);
      const twist=level.twists?.find(t=>t.tiles?.includes(tile)&&twistHasPlaque(level,t.kind,versusPrepared??!!level.kitchenIds?.length));
      const entry:Prepared={plaque,glyphs:[],pantry:twist?.kind==='shared-pantry'?(twist.tiles?.indexOf(tile)===0?1:2):0};entries[tile]=entry;
      for(let stock=0;stock<(!name&&twist?.kind==='shared-pantry'?PANTRY_STOCK+1:1);stock++){
        entry.glyphs.push(raster(TILE,plaque.height,ctx=>{
          // Restore only ink which the frame can cover; other antialiased glyph edges
          // remain in their original plaque texture and are never drawn twice.
          const band=TARGET_RESTORE_BAND;
          ctx.beginPath();ctx.rect(0,0,TILE,band);ctx.rect(0,plaque.height-band,TILE,band);
          ctx.rect(0,band,band,plaque.height-2*band);ctx.rect(TILE-band,band,band,plaque.height-2*band);ctx.clip();
          ctx.fillStyle=ON_COLOUR;
          // Bake an opaque 5 px plaque-colour outline before the white glyph.
          // The outline is clipped with the ink and adds no texture or frame work.
          const fillText=ctx.fillText.bind(ctx);
          ctx.strokeStyle=THEMES.console.chip.fill;ctx.lineWidth=space[5];ctx.lineJoin='round';
          ctx.fillText=(word,x,y,maxWidth)=>{ctx.strokeText(word,x,y,maxWidth);fillText(word,x,y,maxWidth);};
          const fit=kitchenFit(level.width,level.height,versusPrepared??!!level.kitchenIds?.length).scale;
          // Restore every neighbouring name intersecting this frame's stencil.
          for(let neighbour=Math.max(0,tile-2);neighbour<=Math.min(level.tiles.length-1,tile+2);neighbour++){
            if(Math.floor(neighbour/level.width)!==Math.floor(tile/level.width))continue;
            const neighbourName=neighbour===level.extinguisherTile?'Extinguisher':stationLabel(level,neighbour);
            if(!neighbourName)continue;
            ctx.save();ctx.translate((neighbour-tile)*TILE,PLAQUE_Y-plaque.top);
            stationPlaqueText(ctx,level,neighbour,neighbourName,0,fit);ctx.restore();
          }
          if(!name&&twist){
            const word=twist.kind==='shared-pantry'?displayName(twist.tiles?.indexOf(tile)===0?twist.ingredient??'':'plates'):twist.kind==='gold-order'?'Gold order':twist.kind==='trade-across'?'Throw across':'Sabo hatch';
            stationPlaqueText(ctx,level,tile,word,PLAQUE_Y-plaque.top,fit);
          }
        }));
      }
  }
  }
  function pool(){return Array.from({length:TARGET_CAPACITY},()=>{const sprite=new Sprite(textures[0]);sprite.visible=false;stage.addChild(sprite);return sprite;});}
  const sprites=pool(),textSprites=pool();
  const observations:TargetObservation[]=Array.from({length:TARGET_CAPACITY},()=>({tile:null,visible:false,lane:0,colour:'',count:0,plaque:false}));
  const tiles=new Int32Array(TARGET_CAPACITY).fill(-1),seats=new Int32Array(TARGET_CAPACITY).fill(-1);
  const starts=new Float64Array(TARGET_CAPACITY),fromAlpha=new Float64Array(TARGET_CAPACITY),fromScale=new Float64Array(TARGET_CAPACITY),transitions=new Int8Array(TARGET_CAPACITY);
  let pantryIngredient:number|undefined,pantryPlates:number|undefined;
  let level:View['level']|undefined,versus:boolean|undefined,active=false,writes=0,lastTick=-Infinity;
  function render(nowTick:number,reduced:boolean){
    lastTick=nowTick;
    if(!active)return;active=false;
    for(let i=0;i<TARGET_CAPACITY;i++){
      const direction=transitions[i],sprite=sprites[i];if(!direction||!sprite)continue;
      const progress=reduced?1:Math.min(1,Math.max(0,(nowTick-(starts[i]??0))*1000/60/(direction===1?duration.fast:leaveDuration)));
      const curve=direction===1?enterCurve:leaveCurve;
      const ease=curve[Math.round(progress*(curve.length-1))]??1;
      sprite.alpha=direction===1?(fromAlpha[i]??0)+(1-(fromAlpha[i]??0))*ease:(fromAlpha[i]??1)*(1-ease);
      sprite.scale.set((fromScale[i]??PRESS_SCALE)+((direction===1?1:PRESS_SCALE)-(fromScale[i]??PRESS_SCALE))*ease);
      if(progress===1){transitions[i]=0;if(direction===-1){sprite.visible=false;const textSprite=textSprites[i];if(textSprite)textSprite.visible=false;}}else active=true;
    }
  }
  return {sprites,textSprites,textures,variants,heights,observations,get textureBytes(){return textureBytes;},get spriteCount(){return sprites.length+textSprites.length;},get geometryWrites(){return writes;},
    update(view:View,reduced:boolean){
      const reset=level!==view.level||versus!==!!view.versus||view.tick<lastTick;let changed=reset||pantryIngredient!==view.pantry?.ingredient||pantryPlates!==view.pantry?.plates;pantryIngredient=view.pantry?.ingredient;pantryPlates=view.pantry?.plates;
      lastTick=view.tick;
      for(let i=0;i<TARGET_CAPACITY;i++){
        const cook=view.cooks[i];let seat=-1;
        for(let p=0;p<view.players.length;p++){const player=view.players[p];if(player?.id===cook?.id&&player){seat=player.seat;break;}}
        const tile=cook?.targetTile??-1;
        if(tiles[i]!==tile||seats[i]!==seat){changed=true;tiles[i]=tile;seats[i]=seat;}
      }
      if(!changed){if(reduced)render(view.tick,true);return;}
      level=view.level;versus=!!view.versus;
      for(let i=0;i<TARGET_CAPACITY;i++){
        const sprite=sprites[i],observation=observations[i],tile=tiles[i]??-1,seat=seats[i]??-1;
        if(!sprite||!observation)continue;
        const entry=prepared.get(view.level.id)?.[tile],plaque=entry?.plaque;
        const visible=seat>0&&(view.level.tiles[tile]?.kind==='station'||view.level.tiles[tile]?.kind==='counter');let lane=0,count=0;
        if(visible)for(let j=0;j<TARGET_CAPACITY;j++)if(tiles[j]===tile&&(seats[j]??-1)>0){count++;if((seats[j]??-1)<seat)lane++;}
        let colour='';for(let p=0;p<PLAYER_COLOURS.length;p++){const player=PLAYER_COLOURS[p];if(player?.seat===seat){colour=player.colour;break;}}
        if(visible&&(observation.tile!==tile||observation.lane!==lane||observation.count!==count||observation.colour!==colour||!observation.visible||reset)){
          targetRect(tile,view.level.width,view.level.height,lane,versus,geometry,plaque??null);
          const texture=variants[heights.indexOf(plaque?.height??0)]?.[count-1]?.[lane];if(texture)sprite.texture=texture;sprite.tint=colour;
          sprite.pivot.set(geometry.width/2,geometry.height/2);
          sprite.position.set(geometry.x+geometry.width/2,geometry.y+geometry.height/2);
          const shift=versus?versusProjectY(0,view.level.height)-projectY(0,view.level.height):0;
          sprite.zIndex=targetDepth(Math.floor(tile/view.level.width),view.level.height,shift,!!plaque);writes++;

        }
        if(visible!==observation.visible){starts[i]=view.tick;fromAlpha[i]=sprite.visible?sprite.alpha:0;fromScale[i]=sprite.visible?sprite.scale.x:PRESS_SCALE;transitions[i]=visible?1:-1;active=true;if(visible)sprite.visible=true;}
        const textSprite=textSprites[i];
        if(textSprite&&visible){
          const stock=entry?.pantry===1?view.pantry?.ingredient??0:entry?.pantry===2?view.pantry?.plates??0:0;
          const glyph=entry?.glyphs[stock];
          textSprite.visible=lane===0&&!!plaque&&!!glyph;
          if(glyph){textSprite.texture=glyph;textSprite.pivot.set(TILE/2,(plaque?.height??0)/2);textSprite.position.set(sprite.position.x,sprite.position.y);textSprite.scale.set(1);textSprite.zIndex=sprite.zIndex+TARGET_TEXT_DEPTH;}
        }
        if(reset&&!visible&&textSprite)textSprite.visible=false;
        observation.count=count;observation.plaque=!!plaque;
        observation.tile=tile<0?null:tile;observation.visible=visible;observation.lane=lane;observation.colour=colour;
      }
      render(view.tick,reduced||reset);
    },render,
    destroy(){for(const texture of textures)texture.destroy(true);},
  };
}
