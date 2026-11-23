import { expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cardLayout } from './card-layout';
import { routeChipLayout, routeChips } from './text';
import { DISH_ROUTES } from '../src/rules/route';
import { glyphWidths } from './text-widths.fixture';
import { kitchenFit } from './content-bounds';
import { panelContentReservations } from './panels';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
const measure=(value:string)=>Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0);
it('TR-032/TR-034 measures chosen layout across every, route, level and viewport without DOM',()=>{
 const rows:unknown[]=[];

 for(const versus of [false,true])for(const viewport of [1920,1280])for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN]){
 const level=compileLevel(definition),card=cardLayout(versus),fit=kitchenFit(level.width,level.height,versus);
 for(const box of panelContentReservations(versus)) {expect(box.x).toBeGreaterThanOrEqual(55);expect(box.x+box.width).toBeLessThanOrEqual(1865);expect(box.y+box.height).toBeLessThanOrEqual(1025);}
 for(const [dish] of DISH_ROUTES){
 const layout=routeChipLayout({measureText:(value:string)=>({width:measure(value)})} as CanvasRenderingContext2D,dish,card.width,2,card.height-89);
 const routeHeight=Math.max(...layout.map(stop=>stop.y-34+stop.height));
 expect(new Set(layout.map(stop=>stop.row)).size).toBeLessThanOrEqual(2);
 expect(layout.map(stop=>stop.lines.join(' '))).toEqual(routeChips(dish).map(stop=>stop.word));
 expect(fit.scale).toBeGreaterThanOrEqual(versus?0.96:0.94);
 rows.push({versus,viewport,level:level.id,dish,routeHeight,kitchenScale:fit.scale,cardWidth:card.width*viewport/1920,cardHeight:card.height*viewport/1920,decodedBytes:4*card.width*(12*card.height+7*(card.height-89))});
 }
 }
 const folder=new URL('../../../uat/evidence/T-26-recipe-guidance/round11/',import.meta.url);mkdirSync(folder,{recursive:true});writeFileSync(new URL('comparison.json',folder),JSON.stringify(rows,null,2)+'\n');
 expect(rows.length).toBeGreaterThan(100);
});
