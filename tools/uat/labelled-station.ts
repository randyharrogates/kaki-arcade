import type { Level } from '../../games/tabao-rush/src/rules/state';
import { stationLabel } from '../../games/tabao-rush/src/rules/route';
import { stationPlaqueText } from '../../games/tabao-rush/host/text';
import { targetPlaque, targetRect } from '../../games/tabao-rush/host/target-geometry';
import { kitchenFit } from '../../games/tabao-rush/host/content-bounds';
import { TARGET_RESTORE_BAND } from '../../games/tabao-rush/host/target-highlight';
import { fixturePlaqueReference } from './plaque-reference';
import { restoredInkSet } from './restored-ink';

/** D-480: the same prepared text, native transform and perimeter as T-19. */
export function labelledStationReference(level:Level,tile:number) {
  const name=stationLabel(level,tile),geometry=fixturePlaqueReference(level,tile,name);
  const fit=kitchenFit(level.width,level.height),rect=targetRect(tile,level.width,level.height,0,false,undefined,geometry.plaque);
  const x=fit.x+rect.x*fit.scale,y=fit.y+rect.y*fit.scale;
  const glyph=document.createElement('canvas');glyph.width=geometry.width;glyph.height=geometry.height;
  const gc=glyph.getContext('2d');if(!gc)throw Error('No glyph preparation');gc.fillStyle='white';
  stationPlaqueText(gc,level,tile,name,geometry.textTop,geometry.fit);
  const native=document.createElement('canvas');native.width=1920;native.height=1080;
  const nc=native.getContext('2d');if(!nc)throw Error('No native reference');
  nc.setTransform(fit.scale,0,0,fit.scale,x,y);nc.drawImage(glyph,0,0);
  const mask=nc.getImageData(0,0,1920,1080).data,ink:number[]=[],outline:number[]=[],wordInk:number[]=[];
  for(let py=Math.max(0,Math.floor(y));py<Math.min(1080,Math.ceil(y+geometry.height*fit.scale));py++)for(let px=Math.max(0,Math.floor(x));px<Math.min(1920,Math.ceil(x+geometry.width*fit.scale));px++){
    const tx=(px+.5-x)/fit.scale,ty=(py+.5-y)/fit.scale;
    if(tx<0||tx>=geometry.width||ty<0||ty>=geometry.height)continue;
    const at=py*1920+px;if(mask[at*4+3]===255)wordInk.push(at);
    if(tx>=TARGET_RESTORE_BAND&&tx<geometry.width-TARGET_RESTORE_BAND&&ty>=TARGET_RESTORE_BAND&&ty<geometry.height-TARGET_RESTORE_BAND)continue;
    const set=restoredInkSet(mask,1920,1080,px,py);if(set==='ink')ink.push(at);else if(set==='outline')outline.push(at);
  }
  return {name,tile,ink,outline,wordInk};
}
export function chooseLabelledStation(level:Level) {
  // Fixture cooks are parked at y=3: only north-wall plaques qualify.
  const candidates=level.tiles.flatMap((t,tile)=>tile<level.width&&t.kind==='station'&&stationLabel(level,tile)&&targetPlaque(level,tile,false)?[labelledStationReference(level,tile)]:[]);
  candidates.sort((a,b)=>b.ink.length-a.ink.length||a.tile-b.tile);
  const chosen=candidates[0];if(!chosen||chosen.ink.length<13)throw Error(`D-480: no labelled station reaches 13 opaque restoration-band ink pixels at 1920 (maximum ${String(chosen?.ink.length??0)})`);
  return {name:chosen.name,tile:chosen.tile,row:Math.floor(chosen.tile/level.width),inkSize:chosen.ink.length,outlineSize:chosen.outline.length};
}
