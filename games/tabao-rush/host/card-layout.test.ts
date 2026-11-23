import { expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cardLayout, selectCardOption } from './card-layout';
import { routeChipLayout, routeIngredientLine, routeChips } from './text';
import { DISH_ROUTES } from '../src/rules/route';
import { glyphWidths } from './text-widths.fixture';
import { kitchenFit } from './content-bounds';
import { panelContentReservations } from './panels';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
const measure=(value:string)=>Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c] ?? 34),0);
it('TR-032/TR-034 compares every board option, route, level and viewport without DOM',()=>{
 const rows:unknown[]=[];
 try {for(const option of ['a','b','c'] as const){selectCardOption(option);
 for(const versus of [false,true])for(const viewport of [1920,1280])for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN]){
 const level=compileLevel(definition),card=cardLayout(option,versus),fit=kitchenFit(level.width,level.height,versus);
 for(const box of panelContentReservations(versus)) {expect(box.x).toBeGreaterThanOrEqual(55);expect(box.x+box.width).toBeLessThanOrEqual(1865);expect(box.y+box.height).toBeLessThanOrEqual(1025);}
 for(const [dish] of DISH_ROUTES){let fits=true,routeHeight=0,icons=true;
 if(option==='c'){fits=measure(routeIngredientLine(dish))<=card.width-16 && routeChips(dish).length*76<=card.width-16;routeHeight=89;}
 else try {const layout=routeChipLayout({measureText:(value:string)=>({width:measure(value)})} as CanvasRenderingContext2D,dish,card.width,option==='b'?2:3,card.height-89);routeHeight=Math.max(...layout.map(stop=>stop.y-34+stop.height));icons=layout.every(stop=>stop.icons);expect(layout.map(stop=>stop.lines.join(' '))).toEqual(routeChips(dish).map(stop=>stop.word));} catch {fits=false;}
 if(option!=='c')expect(fits,`${option} ${dish}`).toBe(true);
 if(option!=='a')expect(fit.scale).toBeGreaterThanOrEqual(0.88);
 rows.push({option,versus,viewport,level:level.id,dish,fits,routeHeight,icons,ingredientWidth:measure(routeIngredientLine(dish)),kitchenScale:fit.scale,cardWidth:card.width*viewport/1920,cardHeight:card.height*viewport/1920,decodedBytes:4*card.width*(12*card.height+7*(card.height-89))});
 }
 }} } finally {selectCardOption(null);}
 const folder=new URL('../../../uat/evidence/T-26-recipe-guidance/round9/',import.meta.url);mkdirSync(folder,{recursive:true});writeFileSync(new URL('comparison.json',folder),JSON.stringify(rows,null,2)+'\n');
 expect(rows.length).toBeGreaterThan(100);
});
