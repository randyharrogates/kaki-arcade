// Pure shared geometry: DOM fixtures must not load the Pixi renderer.
import { space } from '../../../packages/ui/src/scale';
import { floorTagPiece } from './floor-tags';
import { PLAQUE_Y, twistHasPlaque } from './plaque-layout';
import { kitchenFit } from './content-bounds';
import { TILE, projectX, projectY } from './model';
import { COUNTER_FRONT_HEIGHT as FRONT_HEIGHT } from './counter-geometry';
import { stationLabel } from '../src/rules/route';
import { plaqueNameLayout, displayName } from './text';
import { versusProjectY } from './versus-model';
import type { Level } from '../src/rules/state';
export const TARGET_PLAQUE_TOP = PLAQUE_Y;
export const TARGET_PLAQUE_HEIGHT = space[34];
export interface TargetRect { x:number; y:number; width:number; height:number; radius:number }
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
/** Observed sprite bounds, including the rim's transparent preparation margin. */
export function targetRect(tile:number,width:number,height:number,_lane:number,versus=false,out:TargetRect={x:0,y:0,width:0,height:0,radius:0},plaque:TargetPlaque|null={top:TARGET_PLAQUE_TOP,height:TARGET_PLAQUE_HEIGHT}):TargetRect {
  out.x=projectX(tile%width,width);out.y=(versus?versusProjectY:projectY)(Math.floor(tile/width),height)+(plaque?.top??Math.floor(-FRONT_HEIGHT));
  out.width=TILE;out.height=plaque?.height??Math.ceil(TILE*0.866);out.radius=plaque?0:space[8];return out;
}
