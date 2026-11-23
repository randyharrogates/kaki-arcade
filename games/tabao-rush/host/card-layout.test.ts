import { expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cardLayout } from './card-layout';
import { kitchenFit } from './content-bounds';
import { panelContentReservations } from './panels';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
it('TR-032/TR-034 measures chosen layout across every, route, level and viewport without DOM',()=>{
 const rows:unknown[]=[],scales:number[]=[];

 for(const versus of [false,true])for(const viewport of [1920,1280])for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN]){
 const level=compileLevel(definition),card=cardLayout(versus),fit=kitchenFit(level.width,level.height,versus);
 expect(card.width*viewport/1920).toBeCloseTo((versus?670:440)*viewport/1920);
 expect(fit.bounds.y*viewport/1920).toBeGreaterThanOrEqual((versus?115:60)*viewport/1920-1e-9);
 for(const box of panelContentReservations(versus)) {expect(box.x).toBeGreaterThanOrEqual(55);expect(box.x+box.width).toBeLessThanOrEqual(1865);expect(box.y+box.height).toBeLessThanOrEqual(1025);}
 scales.push(fit.scale);
 rows.push({versus,viewport,level:level.id,kitchenScale:fit.scale,cardWidth:card.width*viewport/1920,cardHeight:card.height*viewport/1920,decodedBytes:4*card.width*(12*card.height+7*(card.height-89))});
 }
 const folder=new URL('../../../uat/evidence/T-26-recipe-guidance/round14/',import.meta.url);if(process.env.T26_WRITE_EVIDENCE){mkdirSync(folder,{recursive:true});writeFileSync(new URL('comparison.json',folder),JSON.stringify(rows,null,2)+'\n');}
 expect(Math.min(...scales)).toBeGreaterThanOrEqual(0.94);
 expect(rows.length).toBe((LEVELS.length+ARENAS.length+1)*4);
});
