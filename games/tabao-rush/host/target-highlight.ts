/* eslint-disable @typescript-eslint/prefer-for-of -- Fixed storage on publication and animation paths (PERF-001). */
import { Sprite, Texture, type Container } from 'pixi.js';
import { PLAYER_COLOURS } from '../../../packages/ui/src/colour';
import { THEMES } from '../../../packages/ui/src/themes';
import { space } from '../../../packages/ui/src/scale';
import { bezier, bezierAt, duration, exitDuration, PRESS_SCALE } from '../../../packages/ui/src/motion-tokens';
import { TILE, projectX, projectY, type View } from './model';
import { plaqueDepth } from './plaque-depth';
import { COUNTER_FRONT_HEIGHT as FRONT_HEIGHT } from './cook-drawing';
import { versusProjectY } from './versus-model';

export const TARGET_CAPACITY = 8;
export const TARGET_PAD = space[55];
const enterCurve=Array.from({length:duration.fast+1},(_,i)=>bezierAt(bezier.out,i/duration.fast));
const leaveDuration=exitDuration('fast');
const leaveCurve=Array.from({length:leaveDuration+1},(_,i)=>bezierAt(bezier.in,i/leaveDuration));
const WIDTH = TILE + 2 * TARGET_PAD;
// D-478 option A: include the full plaque text envelope (baseline 100 + space[8]).
const FOOTPRINT_HEIGHT = FRONT_HEIGHT + 100 + space[8];
const HEIGHT = Math.ceil(FOOTPRINT_HEIGHT + 2 * TARGET_PAD);
export interface TargetRect { x:number; y:number; width:number; height:number; radius:number }
/** Stroke centreline; lanes expand sideways and down, with tops stacked inside the face. */
export function targetRect(tile:number, width:number, height:number, lane:number, versus=false, out:TargetRect={x:0,y:0,width:0,height:0,radius:0}):TargetRect {
  const inset=-space[8]-lane*space[5];
  out.x=projectX(tile%width,width)+inset;
  out.y=(versus?versusProjectY:projectY)(Math.floor(tile/width),height)-FRONT_HEIGHT+space[5]/2+lane*space[5];
  out.width=TILE-2*inset;out.height=FOOTPRINT_HEIGHT+space[8]-space[5]/2;out.radius=space[8]+lane*space[5];
  return out;
}
export interface TargetObservation { tile:number|null; visible:boolean; lane:number; colour:string }
/** Exactly eight sprites and eight white lane rasters, prepared and uploaded before ready. */
export function createTargetHighlights(stage:Container) {
  const geometry:TargetRect={x:0,y:0,width:0,height:0,radius:0};
  const textures=Array.from({length:TARGET_CAPACITY},(_,lane)=>{
    const canvas=document.createElement('canvas');canvas.width=WIDTH;canvas.height=HEIGHT;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
    const inset=-space[8]-lane*space[5];
    ctx.strokeStyle=THEMES.console.panel.from;ctx.lineWidth=space[5];ctx.beginPath();
    ctx.roundRect(TARGET_PAD+inset,TARGET_PAD+space[5]/2+lane*space[5],TILE-2*inset,FOOTPRINT_HEIGHT+space[8]-space[5]/2,space[8]+lane*space[5]);ctx.stroke();
    const texture=Texture.from(canvas);texture.source.update();return texture;
  });
  const sprites=Array.from({length:TARGET_CAPACITY},()=>{const sprite=new Sprite(textures[0]);sprite.visible=false;sprite.pivot.set(WIDTH/2,HEIGHT/2);stage.addChild(sprite);return sprite;});
  const observations:TargetObservation[]=Array.from({length:TARGET_CAPACITY},()=>({tile:null,visible:false,lane:0,colour:''}));
  const tiles=new Int32Array(TARGET_CAPACITY).fill(-1),seats=new Int32Array(TARGET_CAPACITY).fill(-1);
  const starts=new Float64Array(TARGET_CAPACITY),fromAlpha=new Float64Array(TARGET_CAPACITY),fromScale=new Float64Array(TARGET_CAPACITY),transitions=new Int8Array(TARGET_CAPACITY);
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
      if(progress===1){transitions[i]=0;if(direction===-1)sprite.visible=false;}else active=true;
    }
  }
  return {sprites,textures,observations,get geometryWrites(){return writes;},
    update(view:View,reduced:boolean){
      const reset=level!==view.level||versus!==!!view.versus||view.tick<lastTick;let changed=reset;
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
        const visible=seat>0&&(view.level.tiles[tile]?.kind==='station'||view.level.tiles[tile]?.kind==='counter');let lane=0;
        if(visible)for(let j=0;j<TARGET_CAPACITY;j++)if(tiles[j]===tile&&(seats[j]??-1)>0&&(seats[j]??-1)<seat)lane++;
        let colour='';for(let p=0;p<PLAYER_COLOURS.length;p++){const player=PLAYER_COLOURS[p];if(player?.seat===seat){colour=player.colour;break;}}
        if(visible&&(observation.tile!==tile||observation.lane!==lane||observation.colour!==colour||!observation.visible||reset)){
          targetRect(tile,view.level.width,view.level.height,lane,versus,geometry);
          const texture=textures[lane];if(texture)sprite.texture=texture;sprite.tint=colour;
          sprite.position.set(projectX(tile%view.level.width,view.level.width)+WIDTH/2-TARGET_PAD,(versus?versusProjectY:projectY)(Math.floor(tile/view.level.width),view.level.height)-FRONT_HEIGHT+HEIGHT/2-TARGET_PAD);
          const shift=versus?versusProjectY(0,view.level.height)-projectY(0,view.level.height):0;
          sprite.zIndex=plaqueDepth(Math.floor(tile/view.level.width),view.level.height,shift)-0.01;writes++;
        }
        if(visible!==observation.visible){starts[i]=view.tick;fromAlpha[i]=sprite.visible?sprite.alpha:0;fromScale[i]=sprite.visible?sprite.scale.x:PRESS_SCALE;transitions[i]=visible?1:-1;active=true;if(visible)sprite.visible=true;}
        observation.tile=tile<0?null:tile;observation.visible=visible;observation.lane=lane;observation.colour=colour;
      }
      render(view.tick,reduced||reset);
    },render,
    destroy(){for(const texture of textures)texture.destroy(true);},
  };
}
