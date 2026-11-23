import { expect, it } from 'vitest';
import { paintOrderRoute, ROUTE_CARD, stationGlyph } from './text';
import { DISH_ROUTES, stationLabel } from '../src/rules/route';
import { glyphWidths } from './text-widths.fixture';
it('TR-032 routes fit the real card in at most two rows at the 34 px floor',()=>{
  for(const [dish,route] of DISH_ROUTES){
    const drawn:{value:string;x:number;y:number;size:number}[]=[];
    const stub={font:'',fillStyle:'',strokeStyle:'',globalAlpha:1,measureText(value:string){return {width:Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0)};},fillText(value:string,x:number,y:number){drawn.push({value,x,y,size:parseFloat(stub.font)});},beginPath(){/* No pixels in the layout probe. */},roundRect(){/* Bounds checked below. */},stroke(){/* No pixels. */},arc(){/* Dots. */}};
    const width=ROUTE_CARD.width;
    paintOrderRoute(stub as unknown as CanvasRenderingContext2D,dish,width);
    expect(drawn.filter(entry=>entry.value!=='→').length).toBe(route.length*2);
    for(const entry of drawn){
      expect(entry.x).toBeGreaterThanOrEqual(0);expect(entry.y).toBeLessThanOrEqual(89);
      if(entry.value==='→')continue;
      expect(entry.size).toBeGreaterThanOrEqual(34);
      const textWidth=entry.size===55?55:stub.measureText(entry.value).width;
      expect(entry.x+textWidth,`${dish}: ${entry.value}`).toBeLessThanOrEqual(width);
    }
    for(const stop of route){
      expect(stationGlyph(stop.operation)).not.toBe('');
      expect(drawn.some(entry=>entry.value===stationLabel(stop.operation))).toBe(true);
    }
  }
});
it('TR-032 four full cards fit the stage with the separate overflow badge',()=>{
  expect(55+4*ROUTE_CARD.width+3*ROUTE_CARD.gap).toBeLessThanOrEqual(1920-55);
  expect(ROUTE_CARD.height).toBeLessThanOrEqual(199);
  expect(55+110+13).toBeLessThanOrEqual(ROUTE_CARD.height-21);
});
