import { expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { cardLayout } from './card-layout';
import { kitchenFit } from './content-bounds';
import { panelContentReservations } from './panels';
import { LEVELS, ARENAS, FULL_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
it('TR-032/TR-034 keeps per-mode kitchen floors and safe reservations across levels and viewports without DOM',()=>{
 const rows:unknown[]=[],scales:number[]=[];

 for(const versus of [false,true])for(const viewport of [1920,1280])for(const definition of [...LEVELS,...ARENAS,FULL_KITCHEN]){
 const level=compileLevel(definition),fit=kitchenFit(level.width,level.height,versus),card=cardLayout(versus,fit.sideHud);
 expect(card.width).toBe(versus?670:440);
 expect(card.width*viewport/1920).toBeGreaterThanOrEqual(versus?446:293);
 for(const box of panelContentReservations(versus,false,card.height,fit.sideHud)) {expect(box.x).toBeGreaterThanOrEqual(55);expect(box.x+box.width).toBeLessThanOrEqual(1865);expect(box.y+box.height).toBeLessThanOrEqual(1025);}
 expect(fit.scale).toBeGreaterThanOrEqual(versus?0.96:0.94);
 scales.push(fit.scale);
 rows.push({versus,viewport,level:level.id,kitchenScale:fit.scale,cardWidth:card.width*viewport/1920,cardHeight:card.height*viewport/1920,decodedBytes:4*card.width*(12*card.height+7*(card.height-89))});
 }
 const folder=new URL('../../../uat/evidence/T-26-recipe-guidance/round14/',import.meta.url);if(process.env.T26_WRITE_EVIDENCE){mkdirSync(folder,{recursive:true});writeFileSync(new URL('comparison.json',folder),JSON.stringify(rows,null,2)+'\n');}
 expect(Math.min(...scales)).toBeGreaterThanOrEqual(0.94);
 expect(rows.length).toBe((LEVELS.length+ARENAS.length+1)*4);
});

it('gives the first shift and Pasar more screen area than the previous 277px ticket band',()=>{
 for(const id of ['kopitiam-first-shift','pasar-rojak-night']){
   const level=LEVELS.find(level=>level.id===id);
   if(!level)throw new Error('Missing kitchen '+id);
   const fit=kitchenFit(level.width,level.height);
   expect(fit.bounds.height).toBeGreaterThan(683);
   expect(fit.bounds.y+fit.bounds.height).toBeLessThanOrEqual(cardLayout(false,fit.sideHud).y-5);
 }
});

// The complete authored kitchen includes its wall, south trim and both side brackets.
it('TR-032 maximizes the narrow board above the actual ticket and fills the safe width for all wide boards',()=>{
 for(const def of [...LEVELS,...ARENAS,FULL_KITCHEN]) {
   const versus=ARENAS.includes(def), fit=kitchenFit(def.width,def.height,versus);
   for(const viewport of [1280,1920]) {
     const factor=viewport/1920;
     if(def.id==='kopitiam-first-shift') {
       expect(fit.sideHud).toBe(true);
       expect(fit.bounds.height*factor).toBeCloseTo(782*factor);
       expect(fit.bounds.height**2/717**2).toBeGreaterThan(1.18);
     } else {
       expect(fit.sideHud).toBe(false);
       expect(fit.bounds.width*factor,def.id).toBeCloseTo(1810*factor);
     }
   }
 }
});
