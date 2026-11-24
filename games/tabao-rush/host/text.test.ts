import { expectTextGuardFailure, deviceFontSize, transformedCanvas } from './text-canvas.fixture';
import { expect, it, vi } from 'vitest';
import { kitchenFit } from './content-bounds';
import { tvType } from '../../../packages/ui/src/type';
import { fittedText, goldDishTitle, validateNameFit, nameText, processing, rejectionText } from './text';
it('wraps names at 34 and never paints a word beyond its region (TR-001, TR-030)',()=>{
  const drawn:{value:string;font:string;deviceSize:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:value.length*17};},fillText(value:string,_x:number,_y:number,width?:number){drawn.push({value,font:stub.font,deviceSize:deviceFontSize(stub),...(width===undefined?{}:{width})});}};
  const ctx=transformedCanvas(stub);
  fittedText(ctx,'Chicken rice',0,34,34,150);
  expect(drawn.map(d=>d.value)).toEqual(['Chicken','rice']);expect(drawn.every(d=>d.deviceSize===34)).toBe(true);
  drawn.length=0;fittedText(ctx,'Chop Rice Plate',0,34,34,100,false,34);expect(drawn.map(d=>d.value).join(' ').replace(/- /g,'')).toBe('Chop Rice Plate');
});
it('includes rice processing and gives each rejection a distinct plain reason (TR-004, TR-030)',()=>{
  expect(processing.has('rice')).toBe(true);
  const codes=['not-ordered','wrong-container','missing-ingredient','missing-step','extra-step','extra-ingredient','burnt','unknown-combination','nothing-to-serve','missing-return-counter','dirty'] as const;
  const reasons=codes.map(code=>rejectionText({code,ingredient:'cucumber',step:'chop'}));
  expect(new Set(reasons).size).toBe(codes.length);expect(reasons).toContain('Missing cucumber');expect(reasons).toContain('Plate is dirty');
});

function canvasText(){
  const drawn:{value:string;deviceSize:number;width:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:measuredWidth(value,String(parseFloat(stub.font)))};},fillText(value:string){drawn.push({value,deviceSize:deviceFontSize(stub),width:stub.measureText(value).width});}};
  return {ctx:transformedCanvas(stub),drawn};
}
it.each(['Extinguisher','Cucumber','Pineapple'])('fits the whole name %s inside its tile using the largest fitting token (TR-001, TR-030)',value=>{
  const {ctx,drawn}=canvasText();
  nameText(ctx,value,0,89,120);
  expect(drawn).toHaveLength(2);
  expect(drawn.map(d=>d.value).join('').replace('-','')).toBe(value);
  expect(drawn.every(d=>d.deviceSize===tvType.body)).toBe(true);
  expect(drawn.every(d=>d.width<=(120))).toBe(true);
  expect(value.length*tvType.body*0.47).toBeGreaterThan(120);
});
it('wraps a two-word tile name before considering a smaller token (TR-001, TR-030)',()=>{
  const {ctx,drawn}=canvasText();
  nameText(ctx,'Rice pot',0,89,120);
  expect(drawn.map(d=>d.value)).toEqual(['Rice','pot']);
  expect(drawn.every(d=>d.deviceSize===tvType.body&&d.width<=(120))).toBe(true);
});
it('keeps dish names and rejection notes out of the name shrink path (TR-001, TR-030)',()=>{
  const {ctx,drawn}=canvasText();
  for(const value of ['Chicken rice','Empty','Work','Done','Burnt','Fire','Not on the order board']){
    drawn.length=0;
    fittedText(ctx,value,0,34,tvType.body,351);
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.every(d=>d.deviceSize===tvType.body)).toBe(true);
  }
  drawn.length=0;
  fittedText(ctx,'Extinguisher',0,34,tvType.body,120);
  expect(drawn.map(d=>d.value).join('').replace('-','')).toBe('Extinguisher');
  expect(drawn.every(d=>d.deviceSize===34&&d.width<=120)).toBe(true);
});

import { LEVELS } from '../src/levels/catalogue';
import { labelOrigin } from './text';
import { stationLabel } from '../src/rules/route';
import { compileLevel } from '../src/levels/loader';
import { RECIPE_LABELS } from './view-model';
it('fits every level station and crate with neighbour insets and one-line station bands (TR-001, TR-030)',()=>{
 for(const source of LEVELS){
  const level=compileLevel(source);
  for(const station of source.stations){
    const drawn:{value:string;width:number}[]=[];
    const stub={font:'',measureText(value:string){return {width:measuredWidth(value,String(parseFloat(stub.font)))};},fillText(value:string){drawn.push({value,width:stub.measureText(value).width});}};
    const fit=kitchenFit(level.width,level.height,false).scale;
    const ctx=transformedCanvas(stub,fit);
    const origin=labelOrigin(level,station.tile,'station');
    const name=stationLabel(level,station.tile);
    nameText(ctx,name,origin.x,origin.y,origin.width,origin.maxLines,fit);
    expect(drawn.map(d=>d.value).join(' ').replace(/- /g,''),name).toBe(name);expect(drawn.every(d=>d.width<=origin.width),JSON.stringify({name,origin,drawn})).toBe(true);
  }
 }
});
it('fits every recipe name, step and rejection without omission (TR-001, TR-004)',()=>{
 for(const recipe of RECIPE_LABELS.values())for(const [value,size,width] of [[recipe.name,34,162],[recipe.steps,34,123]] as const){
 const {ctx,drawn}=canvasText();fittedText(ctx,value,0,size,size,width);expect(drawn.map(d=>d.value).join(' ').replace(/- /g,''),value).toBe(value);
 }
 for(const code of ['not-ordered','wrong-container','missing-ingredient','missing-step','extra-step','extra-ingredient','burnt','unknown-combination','nothing-to-serve','missing-return-counter','dirty'] as const){
 const value=rejectionText({code,ingredient:'cucumber',step:'chop'}),{ctx,drawn}=canvasText();fittedText(ctx,value,0,34,34,351);expect(drawn.map(d=>d.value).join(' ').replace(/- /g,'')).toBe(value);
 }
 expect(processing.has('serving')).toBe(false);
});

it('uses bold chip text and retains full height for narrow versus card titles (TR-052, TR-058)',()=>{
  const drawn:{value:string;font:string;width:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:value.length*Number(/(\d+)px/.exec(stub.font)?.[1])*0.6};},fillText(value:string){drawn.push({value,font:stub.font,width:stub.measureText(value).width});}};
  const ctx=transformedCanvas(stub);
  fittedText(ctx,'Red team',0,55,34,144,false,34,1,'bold');expect(drawn[0]?.font).toMatch(/^bold 34px/);
  drawn.length=0;fittedText(ctx,'Chicken',0,34,34,128,true,21,1);expect(drawn[0]).toMatchObject({value:'Chicken'});expect(drawn[0]?.width).toBeLessThanOrEqual(128);
  for(const label of ['Throw across','Sabo hatch','Gold order','Chicken','Plates']){
    drawn.length=0;nameText(ctx,label,5,89,120,2);expect(drawn.map(d=>d.value).join(' ').replace(/- /g,'')).toBe(label);expect(drawn.every(d=>d.width<=(120))).toBe(true);
  }
});

import { glyphWidths } from './text-widths.fixture';
function measuredWidth(value:string,size:string){
  return Array.from(value).reduce((sum,c)=>{const reference=glyphWidths[size]?.[c]??glyphWidths['34']?.[c];const width=reference===undefined?undefined:glyphWidths[size]?reference:reference*Number(size)/34;if(width===undefined)throw new Error(`Unmapped glyph ${c} at ${size}px`);return sum+width;},0);
}
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
it('TR-055 every tutorial station and crate label draws completely, including Cucumber between neighbours',()=>{
  for(let tile=0;tile<TUTORIAL_LEVEL.tiles.length;tile++){
    const target=TUTORIAL_LEVEL.tiles[tile];if(target?.kind!=='station')continue;
    const name=stationLabel(TUTORIAL_LEVEL,tile),origin=labelOrigin(TUTORIAL_LEVEL,tile,target.ingredient?'ingredient':'station');
    const drawn:string[]=[];const ctx={font:'',measureText(value:string){return {width:measuredWidth(value,String(parseFloat(this.font)))};},fillText(value:string){drawn.push(value);}};
    nameText(transformedCanvas(ctx),name,origin.x,origin.y,origin.width,origin.maxLines);
    expect(drawn.join(' ').replace(/- /g,''),name).toBe(name);
  }
});

it('NFR-A11Y rejects local 34px text scaled to 17 device pixels',()=>{
  const {ctx,drawn}=canvasText();
  ctx.scale(0.5,0.5);
  fittedText(ctx,'Chicken rice',0,34,34,351);
  expect(drawn.length).toBeGreaterThan(0);
  expect(drawn.every(d=>d.deviceSize===17)).toBe(true);
  expectTextGuardFailure();
});

it('NFR-A11Y rejects horizontal scale 0.7 at full 34px height',()=>{
  const stub={font:'34px sans-serif',measureText(){return {width:34};},fillText:vi.fn()};
  const ctx=transformedCanvas(stub);
  ctx.scale(0.7,1);
  expect(deviceFontSize(ctx)).toBe(34);
  expectTextGuardFailure();
  ctx.fillText('Chicken',0,34);
});

it('NFR-A11Y shared guard rejects Canvas maxWidth squeezing',()=>{
  const ctx=transformedCanvas({font:'34px sans-serif',measureText:()=>({width:306}),fillText:vi.fn()});
  expectTextGuardFailure();ctx.fillText('impossiblylongword',0,34,107);
});
it('fitted text is drawn without maxWidth and preserves its minimum width (NFR-A11Y)',()=>{
  const fillText=vi.fn(),ctx=transformedCanvas({font:'',measureText:()=>({width:306}),fillText});
  fittedText(ctx,'impossiblylongword',0,34,34,107);
  expect(fillText.mock.calls.every(call=>call[3]===undefined)).toBe(true);
});

it('gold title stays on one line within its 89px canvas (TR-062)',()=>{
 const {ctx,drawn}=canvasText();goldDishTitle(ctx,'Chicken rice');expect(drawn).toHaveLength(1);
});
it('preparation validation rejects an unresolved name while drawing remains safe (NFR-A11Y)',()=>{
 const {ctx}=canvasText();ctx.font='34px sans-serif';expect(()=>{validateNameFit(ctx,['impossiblylongword'],107);}).toThrow('Unresolved name fit');
 expect(()=>{nameText(ctx,'impossiblylongword',0,34,107);}).not.toThrow();
});

it.each([1,2])('fitted text respects maxLines=%i without omitting words (TR-030)',maxLines=>{
 const {ctx,drawn}=canvasText();fittedText(ctx,'Rice Chop Plate',0,34,34,107,false,34,maxLines);
 expect(drawn.length).toBeLessThanOrEqual(maxLines);expect(drawn.map(d=>d.value).join(' ')).toBe('Rice Chop Plate');
});
