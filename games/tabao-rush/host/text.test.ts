import { expect, it } from 'vitest';
import { tvType } from '../../../packages/ui/src/type';
import { fittedText, versusCardLayout, versusCardTitle, goldDishTitle, versusSteps, nameText, processing, rejectionText } from './text';
it('wraps names at 34 and never paints a word beyond its region (TR-001, TR-030)',()=>{
  const drawn:{value:string;font:string}[]=[];
  const stub={font:'',measureText(value:string){return {width:value.length*17};},fillText(value:string){drawn.push({value,font:stub.font});}};
  const ctx=stub as unknown as CanvasRenderingContext2D;
  fittedText(ctx,'Chicken rice',0,34,34,150);
  expect(drawn.map(d=>d.value)).toEqual(['Chicken','rice']);expect(drawn.every(d=>d.font.startsWith('34px'))).toBe(true);
  drawn.length=0;fittedText(ctx,'impossiblylongword',0,34,34,107);expect(drawn).toEqual([]);
  fittedText(ctx,'Chop Rice Plate',0,21,21,100,false,21);expect(drawn).toEqual([]);
});
it('includes rice processing and gives each rejection a distinct plain reason (TR-004, TR-030)',()=>{
  expect(processing.has('rice')).toBe(true);
  const codes=['not-ordered','wrong-container','missing-ingredient','missing-step','extra-step','extra-ingredient','burnt','unknown-combination','nothing-to-serve','missing-return-counter','dirty'] as const;
  const reasons=codes.map(code=>rejectionText({code,ingredient:'cucumber',step:'chop'}));
  expect(new Set(reasons).size).toBe(codes.length);expect(reasons).toContain('Missing cucumber');expect(reasons).toContain('Plate is dirty');
});

function canvasText(){
  const drawn:{value:string;size:number;width:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:value.length*parseFloat(stub.font)*0.47};},fillText(value:string){drawn.push({value,size:parseFloat(stub.font),width:stub.measureText(value).width});}};
  return {ctx:stub as unknown as CanvasRenderingContext2D,drawn};
}
it.each(['Extinguisher','Cucumber','Pineapple'])('fits the whole name %s inside its tile using the largest fitting token (TR-001, TR-030)',value=>{
  const {ctx,drawn}=canvasText();
  nameText(ctx,value,0,34,120);
  expect(drawn).toHaveLength(1);
  expect(drawn[0]?.value).toBe(value);
  expect(drawn[0]?.size).toBe(tvType.label);
  expect(drawn[0]?.width).toBeLessThanOrEqual(120);
  expect(value.length*tvType.body*0.47).toBeGreaterThan(120);
});
it('wraps a two-word tile name before considering a smaller token (TR-001, TR-030)',()=>{
  const {ctx,drawn}=canvasText();
  nameText(ctx,'Rice pot',0,34,120);
  expect(drawn.map(d=>d.value)).toEqual(['Rice','pot']);
  expect(drawn.every(d=>d.size===tvType.body&&d.width<=120)).toBe(true);
});
it('keeps dish names and rejection notes out of the name shrink path (TR-001, TR-030)',()=>{
  const {ctx,drawn}=canvasText();
  for(const value of ['Chicken rice','Empty','Work','Done','Burnt','Fire','Not on the order board']){
    drawn.length=0;
    fittedText(ctx,value,0,34,tvType.body,351);
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.every(d=>d.size===tvType.body)).toBe(true);
  }
  drawn.length=0;
  fittedText(ctx,'Extinguisher',0,34,tvType.body,120);
  expect(drawn).toEqual([]); // The default path cannot opt into the names exception.
});

import { LEVELS } from '../src/levels/catalogue';
import { displayName, nameInset } from './text';
import { RECIPE_LABELS } from './view-model';
it('fits every level station and crate with neighbour insets and one-line station bands (TR-001, TR-030)',()=>{
 for(const level of LEVELS)for(const station of level.stations){
  const {ctx,drawn}=canvasText();
  const tiles=Array.from({length:level.width*level.height},(_,tile)=>({kind:level.stations.some(s=>s.tile===tile)?'station':'floor'}));
  const grid={width:level.width,tiles};const width=120-nameInset(grid,station.tile,-1)-nameInset(grid,station.tile,1);
  const name=displayName(station.ingredient??station.kind);
  nameText(ctx,name,0,34,width,station.kind==='crate'?2:1);
  expect(drawn.map(d=>d.value).join(' '),name).toBe(name);expect(drawn.every(d=>d.width<=width)).toBe(true);
 }
});
it('fits every recipe name, step and rejection without omission (TR-001, TR-004)',()=>{
 for(const recipe of RECIPE_LABELS.values())for(const [value,size,width] of [[recipe.name,34,162],[recipe.steps,21,123]] as const){
 const {ctx,drawn}=canvasText();fittedText(ctx,value,0,size,size,width);expect(drawn.map(d=>d.value).join(' '),value).toBe(value);
 }
 for(const code of ['not-ordered','wrong-container','missing-ingredient','missing-step','extra-step','extra-ingredient','burnt','unknown-combination','nothing-to-serve','missing-return-counter','dirty'] as const){
 const value=rejectionText({code,ingredient:'cucumber',step:'chop'}),{ctx,drawn}=canvasText();fittedText(ctx,value,0,34,34,351);expect(drawn.map(d=>d.value).join(' ')).toBe(value);
 }
 expect(processing.has('serving')).toBe(false);
});

it('uses bold chip text and falls back for narrow versus card titles (TR-052, TR-058)',()=>{
  const drawn:{value:string;font:string;width:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:value.length*Number(/(\d+)px/.exec(stub.font)?.[1])*0.6};},fillText(value:string){drawn.push({value,font:stub.font,width:stub.measureText(value).width});}};
  const ctx=stub as unknown as CanvasRenderingContext2D;
  fittedText(ctx,'Red team',0,55,21,144,false,21,1,'bold');expect(drawn[0]?.font).toMatch(/^bold 21px/);
  drawn.length=0;fittedText(ctx,'Chicken',0,34,34,128,true,21,1);expect(drawn[0]).toMatchObject({value:'Chicken'});expect(drawn[0]?.width).toBeLessThanOrEqual(128);
  for(const label of ['Throw across','Sabo hatch','Gold order','Chicken','Plates']){
    drawn.length=0;fittedText(ctx,label,5,21,21,110,false,21,2);expect(drawn.map(d=>d.value).join(' ')).toBe(label);expect(drawn.every(d=>d.width<=110)).toBe(true);
  }
});

// A single-line fallback still drops Char kway teow at 21 px on real canvases.
it('draws every versus dish title in the existing two-line title band (TR-058)',()=>{
  for(const recipe of RECIPE_LABELS.values()){
    const drawn:{value:string;width:number;y:number;size:number}[]=[];
    const stub={font:'',measureText(value:string){return {width:value.length*parseFloat(stub.font)*0.6};},fillText(value:string,_x:number,y:number){drawn.push({value,width:stub.measureText(value).width,y,size:parseFloat(stub.font)});}};
    versusCardTitle(stub as unknown as CanvasRenderingContext2D,recipe.name);
    expect(drawn.map(line=>line.value).join(' '),recipe.name).toBe(recipe.name);
    expect(drawn.length).toBeLessThanOrEqual(2);
    for(const line of drawn){
      expect(line.width).toBeLessThanOrEqual(128);
      expect([21,34]).toContain(line.size);
      // Second body baseline is 68; steps follow the measured title ink.
      expect(line.y).toBeLessThanOrEqual(68);
    }
  }
});

import { glyphWidths } from './text-widths.fixture';
function measuredWidth(value:string,size:string){
  return Array.from(value).reduce((sum,c)=>{const width=glyphWidths[size]?.[c];if(width===undefined)throw new Error(`Unmapped glyph ${c} at ${size}px`);return sum+width;},0);
}
it('rejects unmeasured glyphs in the arena width fixture (TR-058)',()=>{
  expect(()=>measuredCard('Rojak · special','Chop')).toThrow('Unmapped glyph');
});
it('fits all gold dishes and versus steps with measured glyph widths (TR-058)',()=>{
  for(const recipe of RECIPE_LABELS.values())for(const [draw,value,width] of [[goldDishTitle,recipe.name,218],[versusSteps,recipe.steps,89]] as const){
    const lines:string[]=[];
    const stub={font:'',measureText(value:string){const size=/([0-9]+)px/.exec(stub.font)?.[1] ?? '34';return {width:measuredWidth(value,size)};},fillText(value:string){expect(stub.measureText(value).width).toBeLessThanOrEqual(width);lines.push(value);}};
    const ctx=stub as unknown as CanvasRenderingContext2D;
    if(draw===versusSteps)versusSteps(ctx,value,versusCardLayout(ctx,'Toast',value));else goldDishTitle(ctx,value);
    expect(lines.join(' ')).toBe(value);
  }
});

it('wraps Chicken rice at body size before shrinking (TR-058)',()=>{
  const drawn:{value:string;font:string}[]=[];
  const stub={font:'',measureText(value:string){const size=/([0-9]+)px/.exec(stub.font)?.[1] ?? '34';return {width:measuredWidth(value,size)};},fillText(value:string){drawn.push({value,font:stub.font});}};
  versusCardTitle(stub as unknown as CanvasRenderingContext2D,'Chicken rice');
  expect(drawn.map(d=>d.value)).toEqual(['Chicken','rice']);
  expect(drawn.every(d=>d.font.startsWith('34px'))).toBe(true);
});

import { ARENAS } from '../src/levels/arenas';
/** Review-3 measured advances; ink envelopes include the round-6 Grill ascent
 * (15.29 px). Descenders use a conservative 5 px at 21 / 8 px at 34. */
function measuredCard(name:string,steps:string){
  const drawn:{value:string;y:number;size:number;top:number;bottom:number;width:number}[]=[];
  const stub={font:'',measureText(value:string){
    const size=parseFloat(stub.font);
    return {width:measuredWidth(value,String(size)),actualBoundingBoxAscent:size===21?15.29:25,
      actualBoundingBoxDescent:/[gjpqy]/.test(value)?(size===21?5:8):0.51};
  },fillText(value:string,_x:number,y:number){const m=stub.measureText(value);drawn.push({value,y,size:parseFloat(stub.font),top:y-m.actualBoundingBoxAscent,bottom:y+m.actualBoundingBoxDescent,width:m.width});}};
  const ctx=stub as unknown as CanvasRenderingContext2D;
  const layout=versusCardTitle(ctx,name,steps),titles=drawn.splice(0);
  versusSteps(ctx,steps,layout);
  return {layout,titles,steps:drawn};
}
it('measures every recipe and identifies the unsupported Kaya card (TR-052, TR-058)',()=>{
  const unsupported:string[]=[];
  for(const [id,recipe] of RECIPE_LABELS){
    const card=measuredCard(recipe.name,recipe.steps);
    expect(card.titles.map(l=>l.value).join(' ')).toBe(recipe.name);
    if(!card.layout.fits)unsupported.push(id);
    else {
      expect(card.steps.map(l=>l.value).join(' ')).toBe(recipe.steps);
      expect(card.steps.length).toBeLessThanOrEqual(card.layout.size===21&&card.titles.length===1?3:2);
      for(const line of card.steps){expect(line.width).toBeLessThanOrEqual(89);expect(line.top).toBeGreaterThanOrEqual(Math.max(...card.titles.map(l=>l.bottom))+5);expect(line.bottom).toBeLessThanOrEqual(118);}
    }
  }
  expect(unsupported).toEqual(['kaya-toast']);
  const kaya=RECIPE_LABELS.get('kaya-toast');if(!kaya)throw new Error('Missing Kaya recipe');
  const {layout}=measuredCard(kaya.name,kaya.steps);
  expect(layout.titleLines).toHaveLength(2);expect(layout.stepLines).toHaveLength(2);
  expect(layout.stepBottom).toBeLessThanOrEqual(118);
  expect(measuredWidth(kaya.name,'21')).toBe(129.78125);
});
it('requires every arena allowed dish to clear title and patience by 5 px (TR-052, TR-058)',()=>{
  const allowed=new Set(ARENAS.flatMap(arena=>arena.allowedDishes));
  expect(allowed.size).toBeGreaterThan(0);
  for(const id of allowed){
    const recipe=RECIPE_LABELS.get(id);expect(recipe,id).toBeDefined();if(!recipe)continue;
    const {layout,titles,steps}=measuredCard(recipe.name,recipe.steps);
    expect(layout.fits,id).toBe(true);
    expect(steps.length).toBeLessThanOrEqual(layout.size===21&&titles.length===1?3:2);
    const bottom=Math.max(...titles.map(l=>l.bottom));
    for(const line of steps){expect(line.width).toBeLessThanOrEqual(89);expect(line.top).toBeGreaterThanOrEqual(bottom+5);expect(line.bottom).toBeLessThanOrEqual(118);}
  }
});
it('permits three steps only below a single label-size title (TR-058)',()=>{
  const {layout}=measuredCard('Toast','Grill Spread Drinks');
  expect(layout.fits).toBe(true);expect(layout.size).toBe(21);expect(layout.titleLines).toHaveLength(1);expect(layout.stepLines).toHaveLength(3);
});
