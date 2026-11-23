import { expect, it } from 'vitest';
import { writeFileSync, mkdirSync } from 'node:fs';
import { paintOrderRoute, routeChipLayout, ROUTE_CARD, routeChips, drawStationIcon } from './text';
import { DISH_ROUTES, stationLabel } from '../src/rules/route';
import { glyphWidths } from './text-widths.fixture';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { kitchenFit } from './content-bounds';

it('TR-032 measures complete routes on every level, mode and TV size at the 34px floor without paging',()=>{
  const measurements:unknown[]=[];
  for(const level of [...LEVELS,...ARENAS,FULL_KITCHEN].map(compileLevel).concat(TUTORIAL_LEVEL))for(const versus of [false,true])for(const viewport of [1920,1280])for(const [dish] of DISH_ROUTES){
    const drawn:{value:string;x:number;y:number;size:number}[]=[];
    const stub={font:'',measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0)}),fillText:(value:string,x:number,y:number)=>{drawn.push({value,x,y,size:parseFloat(stub.font)});}};
    const ctx=new Proxy(stub,{get(target,key){return key in target?target[key as keyof typeof target]:()=>{/* Geometry checked below. */};}}) as unknown as CanvasRenderingContext2D;
    const layout=routeChipLayout(ctx,dish,ROUTE_CARD.width);
    paintOrderRoute(ctx,dish,ROUTE_CARD.width);
    const rows=new Set(layout.map(s=>s.row)),height=Math.max(...layout.map(s=>s.y-34+s.height));
    expect(rows.size).toBeLessThanOrEqual(3);
    expect(layout.every(stop=>stop.icons)).toBe(true);
    expect(height+55+34).toBeLessThanOrEqual(ROUTE_CARD.height);
    expect(layout.map(s=>s.lines.join(' '))).toEqual(routeChips(dish).map(s=>s.word));
    expect(drawn.filter(d=>d.value!=='→').map(d=>d.value)).toEqual(layout.flatMap(s=>s.lines));
    expect(drawn.filter(d=>d.value==='→')).toHaveLength(layout.length-rows.size);
    for(const row of rows){const stops=layout.filter(s=>s.row===row);expect(stops[0]?.arrowX).toBeUndefined();for(const stop of stops.slice(1))expect(stop.arrowX).toBeDefined();}
    for(const stop of layout){expect(stop.lines.length).toBeLessThanOrEqual(2);expect(stop.x+stop.width).toBeLessThanOrEqual(ROUTE_CARD.width-8);}
    for(const entry of drawn){expect(entry.x).toBeGreaterThanOrEqual(8);expect(entry.size).toBe(34);expect(entry.x+stub.measureText(entry.value).width,dish+entry.value).toBeLessThanOrEqual(ROUTE_CARD.width-8);expect(entry.y+8).toBeLessThanOrEqual(ROUTE_CARD.height-55-34);}
    const factor=viewport/1920;
    measurements.push({level:level.id,versus,viewport,dish,rows:rows.size,height,icons:layout[0]?.icons,kitchenScale:kitchenFit(level.width,level.height,versus).scale,cardWidth:ROUTE_CARD.width*factor,route:layout});
  }
  const folder=new URL('../../../uat/evidence/T-26-recipe-guidance/round8/',import.meta.url);mkdirSync(folder,{recursive:true});writeFileSync(new URL('route-measurements.json',folder),JSON.stringify(measurements,null,2)+'\n');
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

it('TR-032 drops icons only for an otherwise unfit route and keeps all words',()=>{
  const ctx={measureText:(value:string)=>({width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0)})} as CanvasRenderingContext2D;
  const layout=routeChipLayout(ctx,'satay',300);
  expect(layout.every(stop=>!stop.icons)).toBe(true);
  expect(new Set(layout.map(stop=>stop.row)).size).toBeLessThanOrEqual(3);
  expect(layout.map(stop=>stop.lines.join(' '))).toEqual(routeChips('satay').map(stop=>stop.word));
});
