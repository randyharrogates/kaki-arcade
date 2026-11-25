import { transformedCanvas } from './text-canvas.fixture';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tutorialOutline, tutorialRingPoint, TUTORIAL_OFFSET } from './tutorial';
import { TUTORIAL_LEVEL, TUTORIAL_TARGETS } from '../src/rules/tutorial';
import { projectX, projectY, TILE, DEPTH } from './model';
import { labelOrigin } from './text';
import { isolatedTutorialCrate } from './crate-label';
import { space } from '../../../packages/ui/src/scale';

const css = readFileSync(new URL('./tutorial.css', import.meta.url), 'utf8');
it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('clears projected tiles and the Chop label band at step %s (TR-055)', step => {
  const box = tutorialOutline(step, TUTORIAL_LEVEL);
  const tile = TUTORIAL_TARGETS[step] ?? 9;
  const outset = step === 3 ? space[21] : space[8];
  expect(box.x).toBe(projectX(tile % 8, 8) - TUTORIAL_OFFSET - outset);
  expect(box.y).toBe(projectY(Math.floor(tile / 8), 6) - outset);
  expect(box.width).toBe(TILE * ((step === 1 || step === 4) ? 3 : 1) + 2 * outset);
  expect(box.height).toBeCloseTo(TILE * DEPTH + 2 * outset + (TUTORIAL_LEVEL.tiles[tile]?.kind==='station'&&!TUTORIAL_LEVEL.tiles[tile].ingredient ? space[13] : 0));
  expect(css).toContain('border-radius:var(--ka-radius-corner)');
});
it('reserves the same border and padding for every row and uses 34 px for the hint (TR-055)', () => {
  const row = /\.tr-tutorial-steps li \{([^}]+)\}/.exec(css)?.[1];
  const current = /\.tr-tutorial-steps \[data-state='current'\] \{([^}]+)\}/.exec(css)?.[1];
  expect(row).toContain('border-left:var(--ka-space-5) solid transparent');
  expect(row).toContain('padding-left:var(--ka-space-8)');
  expect(current).toBe(' color:var(--ka-panel-ink); border-left-color:var(--ka-highlight); ');
  expect(css).toContain('.tr-tutorial-hint { margin:var(--ka-space-21) 0 0; }');
  expect(css).toContain('left:calc(var(--tr-tutorial-kitchen-width, 61.8229166667%) + var(--ka-space-21))');
  expect(css).toContain('.tr-tutorial-count, .tr-tutorial-hint { font:var(--ka-type-34) var(--ka-font-body)');
});

it('keeps the Chop baseline and a 13 px descender band inside the stroke (TR-055 / D-311)', () => {
  const box = tutorialOutline(1, TUTORIAL_LEVEL);
  for (const tile of [11, 12, 13]) {
    const origin = labelOrigin(TUTORIAL_LEVEL, tile, 'station');
    const x = projectX(tile % 8, 8) - TUTORIAL_OFFSET;
    const y = projectY(Math.floor(tile / 8), 6);
    for (const scale of [1, 2 / 3]) {
      expect((x + origin.x) * scale).toBeGreaterThan((box.x + space[8]) * scale);
      expect((x + origin.x + origin.width) * scale).toBeLessThan((box.x + box.width - space[8]) * scale);
      expect((y + origin.y + space[13]) * scale).toBeLessThan((box.y + box.height - space[8]) * scale);
    }
  }
});

it('TR-055 overview uses the Grill plaque and D-459 names the header Skip',()=>{
  const source=readFileSync(new URL('./tutorial.ts',import.meta.url),'utf8');
  expect(source).toContain("['Pick up satay', 'Chop', 'Grill', 'Plate', 'Serve']");
  expect(source).toContain('Leader: Skip at the top of your phone');
});

import { nameText } from './text';
import { glyphWidths } from './text-widths.fixture';
import { stationLabel } from '../src/rules/route';
it('TR-055 every tutorial label clears every target ring stroke and keeps descenders in its band',()=>{
 for(let step=0;step<TUTORIAL_TARGETS.length;step++){
  const ring=tutorialOutline(step,TUTORIAL_LEVEL),stroke=space[8];
  const edges=[{x:ring.x,y:ring.y,width:ring.width,height:stroke},{x:ring.x,y:ring.y+ring.height-stroke,width:ring.width,height:stroke},{x:ring.x,y:ring.y,width:stroke,height:ring.height},{x:ring.x+ring.width-stroke,y:ring.y,width:stroke,height:ring.height}];
  for(let tile=0;tile<TUTORIAL_LEVEL.tiles.length;tile++){
   const entry=TUTORIAL_LEVEL.tiles[tile];if(entry?.kind!=='station')continue;
   const origin=labelOrigin(TUTORIAL_LEVEL,tile,entry.ingredient?'ingredient':'station'),name=stationLabel(TUTORIAL_LEVEL,tile);
   const ctx={font:'',measureText(value:string){return {width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths[String(parseFloat(this.font))]?.[c] ?? 34),0)};},fillText(value:string,x:number,y:number,maxWidth?:number){
    expect(maxWidth,name+" "+this.font+" "+String(this.measureText(value).width)).toBeUndefined();expect(this.measureText(value).width).toBeLessThanOrEqual(origin.width);
    const size=parseFloat(this.font),ink={x:projectX(tile%TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.width)-TUTORIAL_OFFSET+x,y:projectY(Math.floor(tile/TUTORIAL_LEVEL.width),TUTORIAL_LEVEL.height)+y-size,width:this.measureText(value).width,height:size+space[13]};
    for(const edge of edges){
     const gap=Math.max(edge.x-(ink.x+ink.width),ink.x-(edge.x+edge.width),edge.y-(ink.y+ink.height),ink.y-(edge.y+edge.height));
     expect(gap,`step ${String(step)} label ${name}`).toBeGreaterThanOrEqual(space[13]);
    }
    expect(y+space[13]).toBeLessThanOrEqual(entry.ingredient?TILE*DEPTH:100+space[13]);
   }};
   nameText(transformedCanvas(ctx),name,origin.x,origin.y,origin.width,origin.maxLines);
   if(entry.ingredient==='cucumber'){
    expect(name).toBe('Cucumber');
    const ordinaryLevel={...TUTORIAL_LEVEL};delete ordinaryLevel.labelInset;delete ordinaryLevel.insetCrateLabels;
    expect(origin).toEqual(labelOrigin(ordinaryLevel,tile,'ingredient'));
   }else if(entry.ingredient){
    expect(origin.x).toBeGreaterThanOrEqual(space[13]);
    expect(origin.x+origin.width).toBeLessThanOrEqual(TILE-space[13]);
   }
  }
 }
});

it('TR-055 crate isolation checks all four sides and follows position rather than ingredient',()=>{
  expect(isolatedTutorialCrate(TUTORIAL_LEVEL,30)).toBe(true);
  expect(isolatedTutorialCrate(TUTORIAL_LEVEL,9)).toBe(false);
  for(const tile of [8,10,1,17,18]){
   const level={...TUTORIAL_LEVEL,tiles:TUTORIAL_LEVEL.tiles.map((entry,index)=>index===tile?{kind:'station' as const,stationId:'test-crate',ingredient:'cucumber',isolatedCrateLabel:true}:entry)};
   expect(isolatedTutorialCrate(level,tile),`crate at ${String(tile)}`).toBe(false);
   const origin=labelOrigin(level,tile,'ingredient');
   expect(origin.x).toBeGreaterThanOrEqual(space[13]);
   expect(origin.x+origin.width).toBeLessThanOrEqual(TILE-space[13]);
  }
  const renamed={...TUTORIAL_LEVEL,tiles:TUTORIAL_LEVEL.tiles.map((entry,index)=>index===30?{kind:'station' as const,stationId:'test-crate',ingredient:'satay',isolatedCrateLabel:true}:entry)};
  expect(isolatedTutorialCrate(renamed,30)).toBe(true);
  expect(labelOrigin(renamed,30,'ingredient')).toEqual(labelOrigin(TUTORIAL_LEVEL,30,'ingredient'));
  expect(tutorialOutline(3,renamed)).toEqual(tutorialOutline(3,TUTORIAL_LEVEL));
 });

it('TR-055 interrupted arcs start at the displayed point rather than the old destination', () => {
  const destination = { x: 400, y: 300 };
  expect(tutorialRingPoint(destination, { m41: -150, m42: 25 })).toEqual({ x: 250, y: 325 });
  expect(tutorialRingPoint(destination, { m41: 0, m42: 0 })).toEqual(destination);
});
