import { transformedCanvas } from './text-canvas.fixture';
import { expect, it } from 'vitest';
import { TUTORIAL_LEVEL, TUTORIAL_TARGETS } from '../src/rules/tutorial';
import { stationLabel } from '../src/rules/route';
import { tutorialOutline, TUTORIAL_OFFSET } from './tutorial';
import { labelOrigin, nameText } from './text';
import { glyphWidths } from './text-widths.fixture';
import { projectX, projectY } from './model';
import { space } from '../../../packages/ui/src/scale';
import { PULSE_SCALE } from '../../../packages/ui/src/motion-tokens';

interface Rect { x:number; y:number; width:number; height:number }
function collision(r:Rect,l:Rect,stroke:number) {
  const overlaps=r.x<=l.x+l.width&&r.x+r.width>=l.x&&r.y<=l.y+l.height&&r.y+r.height>=l.y;
  const inside=l.x>r.x+stroke&&l.x+l.width<r.x+r.width-stroke&&l.y>r.y+stroke&&l.y+l.height<r.y+r.height-stroke;
  return overlaps&&!inside;
}

it.each([[1920,1080,1],[1280,720,1],[1920,1080,0.9466127065084822],[1280,720,0.9466127065084822],[1920,1080,0.9826275787187839],[1280,720,0.9826275787187839]])('TR-055 production labels clear rest and peak rings at %s × %s, fit %s', (width,height,fit)=>{
  const scale=Math.min(width/1920,height/1080);
  const labels:{tile:number;name:string;rect:Rect}[]=[];
  for(const [tile,cell] of TUTORIAL_LEVEL.tiles.entries()){
    if(cell.kind!=='station')continue;
    const name=stationLabel(TUTORIAL_LEVEL,tile),origin=labelOrigin(TUTORIAL_LEVEL,tile,cell.ingredient?'ingredient':'station');
    const ctx={font:'',measureText(value:string){return {width:Array.from(value).reduce((sum,c)=>{
      const advance=(glyphWidths['34']?.[c]??NaN)*parseFloat(this.font)/34;
      if(!Number.isFinite(advance))throw Error('Unmapped glyph '+c);
      return sum+advance;
    },0)};},fillText(value:string,x:number,y:number,maxWidth?:number){
      const advance=this.measureText(value).width,size=parseFloat(this.font);
      // Conservative ink envelope: full font ascent plus the production descender band.
      const rect={x:(projectX(tile%TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.width)-TUTORIAL_OFFSET+x)*scale,y:(projectY(Math.floor(tile/TUTORIAL_LEVEL.width),TUTORIAL_LEVEL.height)+y-size)*scale,width:Math.min(advance,maxWidth??advance)*scale,height:(size+space[13])*scale};
      labels.push({tile,name,rect});
    }};
    nameText(transformedCanvas(ctx,fit),name,origin.x,origin.y,origin.width,origin.maxLines,fit);
  }
  expect([...new Set(labels.map(l=>l.tile))]).toEqual([9,11,12,13,30,41,42,43,44,45]);
  for(let step=0;step<TUTORIAL_TARGETS.length;step++)for(const peak of [false,true]){
    const box=tutorialOutline(step,TUTORIAL_LEVEL),pulse=peak?Math.min(PULSE_SCALE,1+space[8]/Math.max(box.width,box.height)):1;
    const ring={x:(box.x-box.width*(pulse-1)/2)*scale,y:(box.y-box.height*(pulse-1)/2)*scale,width:box.width*pulse*scale,height:box.height*pulse*scale};
    const stroke=space[8]*pulse*scale;
    expect(labels.filter(l=>collision(ring,l.rect,stroke)).map(l=>l.name),`step ${String(step+1)}, tile ${String(TUTORIAL_TARGETS[step])} (${stationLabel(TUTORIAL_LEVEL,TUTORIAL_TARGETS[step]??9)}), peak ${String(peak)}`).toEqual([]);
    // Every label must be observable by this predicate if a perimeter crosses it.
    for(const label of labels)expect(collision({...label.rect},label.rect,stroke),label.name).toBe(true);
  }
});
