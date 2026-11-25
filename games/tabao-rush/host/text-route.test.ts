import { expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { paintOrderRoute, routeChipLayout, routeChips, drawStationIcon } from './text';
import { cardLayout } from './card-layout';
import { DISH_ROUTES, stationLabel } from '../src/rules/route';
import { TV_TEXT_MIN_WIDTH } from '../../../packages/ui/src/tv-text';
import { glyphWidths } from './text-widths.fixture';

it('TR-032 measures complete routes on every level, mode and TV size at the 34px floor without paging',()=>{
  const measurements:unknown[]=[];let minimumHeightRequired=false;
  for(const versus of [false,true])for(const [dish] of DISH_ROUTES){
    const card=cardLayout(versus);
    const drawn:{value:string;x:number;y:number;size:number;width:number}[]=[];
    let textIndex=0;
    const paintedLines: {chip:ReturnType<typeof routeChipLayout>[number];line:string}[]=[];
    let tx=0,ty=0,sx=1;const stack:[number,number,number][]=[];
    const stub={font:'',save:()=>{stack.push([tx,ty,sx]);},restore:()=>{[tx,ty,sx]=stack.pop() ?? [0,0,1];},translate:(x:number,y:number)=>{tx+=x*sx;ty+=y;},scale:(x:number)=>{sx*=x;},measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0)}),fillText:(value:string,x:number,y:number)=>{expect(value).not.toBe('');expect(sx).toBeGreaterThanOrEqual(TV_TEXT_MIN_WIDTH);if(value!=='→'){const match=paintedLines[textIndex++];expect(match,'Missing chip in paint order').toBeDefined();if(!match)throw Error('Missing painted chip');expect(value).toBe(match.line);const chip=match.chip;if(stub.measureText(value).width<=chip.width-(x-chip.x)-5)expect(sx).toBe(1);}expect(x,dish+' '+value+' DOM x').toBeGreaterThanOrEqual(8);expect(y+8,dish+' '+value+' DOM band').toBeLessThanOrEqual(card.height-89);drawn.push({value,x:tx+x*sx,y:ty+y,size:parseFloat(stub.font),width:stub.measureText(value).width*sx});}};
    const ctx=new Proxy(stub,{get(target,key){return key in target?target[key as keyof typeof target]:()=>{/* Geometry checked below. */};}}) as unknown as CanvasRenderingContext2D;
    if(versus){try{routeChipLayout(ctx,dish,card.width,2,card.height-90);}catch{minimumHeightRequired=true;}}
    const layout=routeChipLayout(ctx,dish,card.width,2,card.height-89);
    paintedLines.push(...layout.flatMap(chip=>chip.lines.map(line=>({chip,line}))));
    paintOrderRoute(ctx,dish,card.width,card.height);
    const rows=new Set(layout.map(s=>s.row)),height=Math.max(...layout.map(s=>s.y-34+s.height));
    expect(rows.size).toBeLessThanOrEqual(2);
    expect(height+55+34).toBeLessThanOrEqual(card.height);
    expect(layout.map(s=>s.lines.join(' '))).toEqual(routeChips(dish).map(s=>s.word));
    expect(drawn.filter(d=>d.value!=='→').map(d=>d.value)).toEqual(layout.flatMap(s=>s.lines));
    expect(drawn.filter(d=>d.value==='→')).toHaveLength(layout.length-1);
    for(const row of rows){const stops=layout.filter(s=>s.row===row);expect(stops[0]?.x).toBe(8);for(const stop of stops)expect(stop.arrowX!==undefined).toBe(stop!==layout.at(-1));}
    for(const stop of layout){expect(stop.lines.length).toBeLessThanOrEqual(2);expect(stop.x+stop.width).toBeLessThanOrEqual(card.width-8);}
    for(const entry of drawn){expect(entry.x).toBeGreaterThanOrEqual(8);expect(entry.size).toBe(34);expect(entry.x+entry.width,dish+entry.value).toBeLessThanOrEqual(card.width-8);expect(entry.y+8).toBeLessThanOrEqual(card.height-55-34);}
    let lineIndex=0;
    const text=drawn.filter(entry=>entry.value!=='→');
    for(const chip of layout)for(const [index,line] of chip.lines.entries()){
      const entry=text[lineIndex++];expect(entry?.value).toBe(line);
      if(!entry)throw Error('Missing route text');
      expect(entry.x).toBeGreaterThanOrEqual(chip.x+(index===0?chip.textInset:5));
      if(index===1&&ctx.measureText(line).width<=chip.width-chip.textInset-5)expect(entry.x).toBe(chip.x+chip.textInset);
      expect(entry.x+entry.width).toBeLessThanOrEqual(chip.x+chip.width);
      expect(entry.y).toBe(chip.y+index*34);
      expect(entry.y+8).toBeLessThanOrEqual(chip.y-34+chip.height);
    }
    measurements.push({dish,rows:rows.size,height,icons:layout.map(stop=>stop.icons),cardWidth:card.width,route:layout});
  }
  expect(minimumHeightRequired).toBe(true);
  const folder=new URL('../../../uat/evidence/T-26-recipe-guidance/round14/',import.meta.url);if(process.env.T26_WRITE_EVIDENCE){mkdirSync(folder,{recursive:true});writeFileSync(new URL('route-measurements.json',folder),JSON.stringify(measurements,null,2)+'\n');}
});
it('TR-032 groups consecutive same-station ingredients and retains every operation',()=>{
  expect(routeChips('laksa').map(s=>s.word)).toEqual(['Soup broth, noodles','Plate · bowl','Serve']);
  expect(routeChips('chicken-rice').map(s=>s.word)).toEqual(['Cook rice','Chop chicken, cucumber','Plate','Serve']);
  expect(routeChips('rojak').map(s=>s.word)).toEqual(['Chop pineapple, turnip, cucumber','Plate','Plate: mix','Serve']);
  expect(routeChips('satay').map(s=>s.word)).toEqual(['Chop satay','Grill satay','Chop cucumber','Plate','Serve']);
  expect(routeChips('kaya-toast').map(s=>s.word)).toContain('Plate: spread');
  expect(stationLabel('rice')).toBe('Cook');
});
it('TR-036 draws distinct station icons without font glyphs',()=>{
  const paths=['rice','pot','plating','chop','grill','wok','drinks','serving'].map(operation=>{
    const calls:unknown[]=[];const ctx=new Proxy({},{get:(_,key)=>(...args:unknown[])=>{calls.push([key,...args]);}}) as CanvasRenderingContext2D;
    drawStationIcon(ctx,operation,0,0);return JSON.stringify(calls);
  });expect(new Set(paths).size).toBe(paths.length);
});


it('TR-032 TR-041 retains every step icon and normal chip height for every dish and card mode',()=>{
  const ctx={measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0)})} as CanvasRenderingContext2D;
  for(const versus of [false,true])for(const [dish] of DISH_ROUTES){
    const card=cardLayout(versus),layout=routeChipLayout(ctx,dish,card.width,2,card.height-89);
    expect(layout).toHaveLength(routeChips(dish).length);
    for(const row of new Set(layout.map(chip=>chip.row))){
      const chips=layout.filter(chip=>chip.row===row);
      const top=Math.min(...chips.map(chip=>chip.y-34)),bottom=Math.max(...chips.map(chip=>chip.y-34+chip.height));
      for(const chip of chips)expect(chip.y-34+chip.height/2).toBe((top+bottom)/2);
    }
    for(const chip of layout){expect(chip.icons,dish+' '+chip.word).toBe(true);if(!chip.legacy)expect(chip.height).toBe(chip.lines.length===1?55:89);else expect(chip.height).toBe(Math.max(...chipsInRow(layout,chip.row).map(c=>c.lines.length===1?55:89)));}
  }
});

function chipsInRow(layout:ReturnType<typeof routeChipLayout>,row:number){return layout.filter(c=>c.row===row);}

it('TR-032 D-511 pins main layouts and preserves every already complete route exactly',async()=>{
  const {readFileSync}=await import('node:fs');
  const main=JSON.parse(readFileSync(new URL('./route-main.fixture.json',import.meta.url),'utf8')) as {versus:boolean;dish:string;layout:ReturnType<typeof routeChipLayout>}[];
  const ctx={measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c]??34),0)})} as CanvasRenderingContext2D;
  expect(main.filter(entry=>entry.layout.every(c=>c.icons))).toHaveLength(8);
  for(const entry of main){
    const card=cardLayout(entry.versus),actual=routeChipLayout(ctx,entry.dish,card.width,2,card.height-89);
    if(entry.layout.every(c=>c.icons))expect(actual,entry.dish).toEqual(entry.layout.map(chip=>({...chip,iconSize:34,legacy:true,arrowY:chip.y,textInset:47})));
    if(process.env.KAKI_WRITE_EVIDENCE==='1'){
      mkdirSync('uat/evidence/T-49/round4',{recursive:true});
      writeFileSync(`uat/evidence/T-49/round4/${entry.versus?'versus':'coop'}-${entry.dish}.json`,JSON.stringify(actual,null,2));
    }
  }
});

it('TR-032 aligns wrapped second lines using spare row width without extra condensation',()=>{
  const ctx={measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c]??34),0)})} as CanvasRenderingContext2D;
  for(const [dish,word] of [['satay','Grill satay'],['rojak','Chop pineapple, turnip, cucumber']] as const){
    const card=cardLayout(),chip=routeChipLayout(ctx,dish,card.width,2,card.height-89).find(c=>c.word===word);
    expect(chip).toBeDefined();if(!chip)throw Error('Missing wrapped chip');
    expect(chip.lines).toHaveLength(2);
    const second=chip.lines[1];if(second===undefined)throw Error('Missing second line');
    expect(ctx.measureText(second).width).toBeLessThanOrEqual(chip.width-chip.textInset-5);
  }
});

it('TR-032 retains the icon-drop last resort for a synthetic route too wide for all icons',()=>{
  const dish='synthetic-icon-fallback';
  DISH_ROUTES.set(dish,[{word:'Serve',operation:'serving'}]);
  const ctx={measureText:()=>({width:100})} as unknown as CanvasRenderingContext2D;
  try{
    const layout=routeChipLayout(ctx,dish,126);
    expect(layout).toHaveLength(1);
    expect(layout[0]).toMatchObject({icons:false,legacy:true,lines:['Serve'],iconSize:34});
  }finally{DISH_ROUTES.delete(dish);}
});

it('TR-032 places repaired and legacy icons at the same chip-relative height',()=>{
  for(const dish of ['chicken-rice','laksa','satay']){
    const icons:{x:number;y:number}[]=[];let pending:{x:number;y:number}|undefined;
    const stub={font:'',lineWidth:1,measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c]??34),0)}),translate:(x:number,y:number)=>{pending={x,y};},beginPath:()=>{if(pending)icons.push(pending);},restore:()=>{pending=undefined;}};
    const ctx=new Proxy(stub,{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{/* Drawing geometry is outside this position guard. */}}) as unknown as CanvasRenderingContext2D;
    const card=cardLayout(),layout=routeChipLayout(ctx,dish,card.width,2,card.height-89);
    paintOrderRoute(ctx,dish,card.width,card.height);
    // Only icon paths begin inside a translated save/restore block.
    expect(icons).toEqual(layout.filter(c=>c.icons).map(c=>({x:c.x+5,y:c.y-34})));
  }
});
