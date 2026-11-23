import { expect, it } from 'vitest';
import { paintOrderRoute, routeChipLayout, ROUTE_CARD, routeChips } from './text';
import { DISH_ROUTES } from '../src/rules/route';
import { glyphWidths } from './text-widths.fixture';
it('TR-032 every operation draws in full at 34px, with one arrow per gap across two-row pages',()=>{
  for(const [dish] of DISH_ROUTES){
    const drawn:{value:string;x:number;y:number;size:number}[]=[];
    const stub={font:'',measureText:(value:string)=>{return {width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0)};},fillText:(value:string,x:number,y:number)=>{drawn.push({value,x,y,size:parseFloat(stub.font)});}};
    const ctx=new Proxy(stub,{get(target,key){return key in target?target[key as keyof typeof target]:()=>{/* Canvas geometry is checked through the measured layout. */};}}) as unknown as CanvasRenderingContext2D;
    const layout=routeChipLayout(ctx,dish,ROUTE_CARD.width),pages=(layout.at(-1)?.page ?? 0)+1;
    for(let page=0;page<pages;page++)paintOrderRoute(ctx,dish,ROUTE_CARD.width,page);
    expect(drawn.filter(entry=>entry.value==='→')).toHaveLength(routeChips(dish).length-1);
    expect(drawn.filter(entry=>entry.value!=='→').map(entry=>entry.value)).toEqual(routeChips(dish).map(stop=>stop.word+(stop.count>1?' ×'+String(stop.count):'')));
    for(const entry of drawn){expect(entry.x).toBeGreaterThanOrEqual(0);expect(entry.y).toBeLessThanOrEqual(89);expect(entry.size).toBe(34);expect(entry.x+stub.measureText(entry.value).width,dish+entry.value).toBeLessThanOrEqual(ROUTE_CARD.width);}
  }
});
it('TR-032 does not merge different ingredients or plating operations',()=>{
  expect(routeChips('laksa').map(s=>s.word)).toEqual(['Soup broth','Soup noodles','Plate · bowl','Serve']);
  expect(routeChips('chicken-rice').map(s=>s.word)).toEqual(['Rice','Chop chicken','Chop cucumber','Plate','Serve']);
  expect(routeChips('rojak').map(s=>s.word)).toEqual(['Chop pineapple','Chop turnip','Chop cucumber','Plate','Plate: mix','Serve']);
  expect(routeChips('kaya-toast').map(s=>s.word)).toContain('Plate: spread');
});
