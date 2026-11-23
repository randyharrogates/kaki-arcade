import { expect, it } from 'vitest';
import { tvType } from '../../../packages/ui/src/type';
import { cardStepIcon, fittedText, versusCardTitle, versusIconRow, VERSUS_CARD_HEIGHT, VERSUS_URGENCY_Y,  nameText, processing, rejectionText } from './text';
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
    const ctx=stub as unknown as CanvasRenderingContext2D;
    const origin=labelOrigin(level,station.tile,'station');
    const name=stationLabel(level,station.tile);
    nameText(ctx,name,origin.x,origin.y,origin.width,origin.maxLines);
    expect(drawn.map(d=>d.value).join(' '),name).toBe(name);expect(drawn.every(d=>d.width<=origin.width)).toBe(true);
  }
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
    const stub={font:'',measureText(value:string){return {width:value.length*parseFloat(stub.font)*0.6};},fillText(value:string,_x:number,y:number,maxWidth=Infinity){drawn.push({value,width:Math.min(stub.measureText(value).width,maxWidth),y,size:parseFloat(stub.font)});}};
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
it.each(['Chicken rice','Char kway teow','Kaya toast set'])('fits %s at the largest fitting token above versus icons (TR-001)',name=>{
  const drawn:{value:string;y:number;width:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:measuredWidth(value,String(parseFloat(stub.font))),actualBoundingBoxDescent:8};},fillText(value:string,_x:number,y:number,maxWidth=Infinity){drawn.push({value,y,width:Math.min(stub.measureText(value).width,maxWidth)});}};
  const layout=versusCardTitle(stub as unknown as CanvasRenderingContext2D,name);
  expect(drawn.map(line=>line.value).join(' ')).toBe(name);
  expect(drawn.every(line=>line.width<=128)).toBe(true);
  expect(layout.size).toBe(tvType.label);
  expect(layout.titleBottom).toBeGreaterThanOrEqual(Math.max(...drawn.map(line=>line.y+8)));
  const row=versusIconRow(4);
  expect(VERSUS_CARD_HEIGHT).toBe(144);
  expect(row.size).toBeGreaterThanOrEqual(17);
  expect(layout.titleBottom+5+row.size).toBeLessThanOrEqual(VERSUS_URGENCY_Y-5);
  const icons=Array.from({length:4},(_,i)=>({x:row.x+i*(row.size+row.gap),y:layout.titleBottom+5}));
  expect(new Set(icons.map(icon=>icon.y)).size).toBe(1);
  for(const icon of icons)expect(icon.x+row.size).toBeLessThanOrEqual(144-8);
  expect(VERSUS_URGENCY_Y+34+5/2).toBeLessThan(VERSUS_CARD_HEIGHT-21);
});

it('keeps the body title token when one line and the icon row fit (TR-001)',()=>{
  const {ctx}=canvasText();expect(versusCardTitle(ctx,'Tea').size).toBe(tvType.body);
});

// Widths deliberately exceed the device-font fixture: fallback must not depend
// on a particular machine's installed display face.
it.each([1920,1280])('squeezes every wide dish at the label floor on a %i TV stage (TR-001, TR-058)',stageWidth=>{
  const scale=stageWidth/1920,contentWidth=128;
  for(const recipe of [...RECIPE_LABELS.values(),{name:'Unbreakablylongdishname'}]){
    const drawn:{value:string;width:number;y:number;size:number;maxWidth:number|undefined}[]=[];
    const stub={font:'',measureText(value:string){return {width:value.length*parseFloat(stub.font),actualBoundingBoxDescent:13};},fillText(value:string,_x:number,y:number,maxWidth?:number){drawn.push({value,width:Math.min(stub.measureText(value).width,maxWidth??Infinity),y,size:parseFloat(stub.font),maxWidth});}};
    const layout=versusCardTitle(stub as unknown as CanvasRenderingContext2D,recipe.name);
    expect(drawn.map(line=>line.value).join(' ')).toBe(recipe.name);
    expect(drawn.length).toBeLessThanOrEqual(2);
    for(const line of drawn){
      expect(line.size).toBeGreaterThanOrEqual(tvType.label);
      expect(line.width*scale).toBeLessThanOrEqual(contentWidth*scale);
    }
    expect(layout.titleBottom+5+versusIconRow(4).size).toBeLessThanOrEqual(VERSUS_URGENCY_Y-5);
    if(recipe.name==='Char kway teow')expect(drawn).toEqual([expect.objectContaining({size:21,maxWidth:contentWidth})]);
  }
});


it.each([2,3,4])('D-386 centres %i full-detail icons in the measured title band (TR-058)',count=>{
  for(const name of ['Tea','Chicken rice','Char kway teow','Kaya toast set']){
    const stub={font:'',measureText(value:string){return {width:measuredWidth(value,String(parseFloat(stub.font))),actualBoundingBoxDescent:8};},fillText(){/* Measure title layout only. */}};
    const title=versusCardTitle(stub as unknown as CanvasRenderingContext2D,name,count);
    const row=versusIconRow(count,title.titleBottom);
    expect(VERSUS_CARD_HEIGHT).toBe(144);
    expect(row.size).toBe(count===4?28:34);
    expect(row.gap).toBe(count===4?5:13);
    expect(row.size/34).toBeLessThanOrEqual(1);
    expect(row.x).toBeGreaterThanOrEqual(8);
    expect(row.x+count*row.size+(count-1)*row.gap).toBeLessThanOrEqual(144-8);
    const top=title.titleBottom+5,bottom=VERSUS_URGENCY_Y-5;
    expect(row.y).toBeGreaterThanOrEqual(top);
    expect(row.y+row.size).toBeLessThanOrEqual(bottom);
    expect(Math.abs((row.y-top)-(bottom-row.y-row.size))).toBeLessThanOrEqual(1);
    const icons=Array.from({length:count},(_,i)=>({id:cardStepIcon(['step-chop',...Array<string>(count-2).fill('step-cook'),'step-plate'],i),x:row.x+i*(row.size+row.gap),y:row.y}));
    expect(new Set(icons.map(icon=>icon.y)).size).toBe(1);
    expect(icons.at(-1)?.id).toBe('step-plate');
  }
});

it.each([1,2,3,4])('places %i icons on whole pixels (TR-001, TR-058)',count=>{
  for(const titleBottom of [0,21,29,34,42,29.5]){
    const row=versusIconRow(count,titleBottom);
    for(let i=0;i<count;i++){
      expect(Number.isInteger(row.x+i*(row.size+row.gap))).toBe(true);
      expect(Number.isInteger(row.y)).toBe(true);
    }
  }
});
it('clamps oversized runtime rows without replacing parts (TR-001, TR-058)',()=>{
  expect(versusIconRow(6,29)).toEqual(versusIconRow(4,29));
  const icons=['step-chop','step-boil','step-fry','step-spread','step-toast','step-plate'];
  expect(Array.from({length:4},(_,i)=>cardStepIcon(icons,i))).toEqual(icons.slice(0,4));
  expect(cardStepIcon(icons,4)).toBeUndefined();
});

import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
it('TR-055 every tutorial station and crate label draws completely, including Cucumber between neighbours',()=>{
  for(let tile=0;tile<TUTORIAL_LEVEL.tiles.length;tile++){
    const target=TUTORIAL_LEVEL.tiles[tile];if(target?.kind!=='station')continue;
    const name=stationLabel(TUTORIAL_LEVEL,tile),origin=labelOrigin(TUTORIAL_LEVEL,tile,target.ingredient?'ingredient':'station');
    const drawn:string[]=[];const ctx={font:'',measureText(value:string){return {width:measuredWidth(value,String(parseFloat(this.font)))};},fillText(value:string){drawn.push(value);}};
    nameText(ctx as unknown as CanvasRenderingContext2D,name,origin.x,origin.y,origin.width,origin.maxLines);
    expect(drawn.join(' '),name).toBe(name);
  }
});
