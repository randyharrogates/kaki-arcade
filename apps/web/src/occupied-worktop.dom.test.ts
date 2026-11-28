import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { createServer } from 'vite';
import type { View } from '../../../games/tabao-rush/host/model';
import type { observeSprite } from '../../../games/tabao-rush/host/uat-observer';

type Sprite = ReturnType<typeof observeSprite>;
type Box = Pick<Sprite,'x'|'y'|'width'|'height'>;
interface ReviewRoot extends HTMLElement {
  __trView: View;
  __trObserve(): {
    glows: (Sprite & {tile:number;cook:string})[];
    brackets: (Sprite & {tile:number})[];
    sprites: (Sprite & {item:number|null})[];
    stationHints:(Sprite & {tile:number;text:string})[];
    rings: (Sprite & {tile:number;text:Sprite})[];
  };
}
function overlaps(a:Box,b:Box) {
  return a.x < b.x+b.width && b.x < a.x+a.width && a.y < b.y+b.height && b.y < a.y+a.height;
}

it('TR-033/036/042 keeps all accepting seats, food and target hints separate on occupied worktops', async () => {
  const root=fileURLToPath(new URL('../',import.meta.url));
  const fixture='/@fs'+fileURLToPath(new URL('../../../games/tabao-rush/dev/renderer.fixture.ts',import.meta.url));
  const server=await createServer({root,configFile:root+'vite.config.ts',server:{host:'127.0.0.1',port:0}});
  await server.listen();
  try {
    const address=server.httpServer?.address();
    if(!address || typeof address==='string')throw Error('Missing renderer address');
    const browser=await chromium.launch({headless:true});
    try {
      for(const width of [1920,1280])for(const detail of ['full','half']){
        const page=await browser.newPage({viewport:{width,height:width*9/16},reducedMotion:'reduce'});
        await page.goto('http://127.0.0.1:'+String(address.port)+'/host/tabao-renderer?players=8&stationHints&detail='+detail+'&fixture='+encodeURIComponent(fixture));
        await page.waitForFunction(()=>document.documentElement.dataset.trProductionReady==='1' && document.documentElement.dataset.trReady==='1');
        for(const scenario of [0,1,2,3]){
          const state=await page.evaluate(async index=>{
            (Reflect.get(window,'__trState') as (name:string,at:number)=>void)('occupied-worktop',index);
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            const root=document.querySelector<ReviewRoot>('[data-tr-texture-bytes]');
            if(!root)throw Error('Missing Wok the Fudge screen');
            const tile=Number(document.documentElement.dataset.occupiedTile);
            const view=root.__trView, observation=root.__trObserve();
            const stations=view.stations.filter(s=>s.contents).map(s=>({
              tile:s.tile,kind:s.contents?.kind,ingredient:s.contents?.ingredient,parts:s.contents?.contents?.map(c=>c.ingredient),
              bracket:observation.brackets.find(b=>b.tile===s.tile && b.visible),
              seats:observation.glows.filter(g=>g.tile===s.tile && g.visible),
              layers:observation.sprites.filter(p=>p.visible && p.item===s.contents?.id),
            }));
            return {tile,tick:view.tick,stations,hints:observation.stationHints,ring:observation.rings.find(r=>r.visible && r.tile===tile),
              overflow:root.dataset.trPoolOverflow};
          },scenario);
          expect(state.tick).toBe(600+scenario);
          expect(state.overflow).toBe('0');
          expect(state.ring?.visible).toBe(true);
          expect(state.ring?.text.visible).toBe(false);
          expect(state.hints).toHaveLength(1);
          const hint=state.hints[0];
          if(!hint)throw Error('Missing contextual hint');
          expect(hint).toMatchObject({tile:state.tile,text:scenario===2?'Soup':'Plate',visible:true});
          expect(hint.width).toBeGreaterThan(0);
          expect(hint.height).toBeGreaterThan(0);
          expect(state.stations).toHaveLength(scenario===3?2:1);
          for(const station of state.stations){
            const pot=station.ingredient==='laksa-broth';
            expect(station.kind).toBe(pot?'cooked':'dish');
            if(!pot)expect(station.parts).toEqual(['rice']);
            expect(station.layers).toHaveLength(pot?1:2);
            const seats=scenario===3?(pot?[0]:[1,2,3,4,5,6,7]):[0,1,2,3,4,5,6,7];
            expect(station.seats.map(s=>s.cook)).toEqual(seats.map(i=>'cook-'+String(i)));
            expect(new Set(station.seats.map(s=>s.texture)).size).toBe(seats.length);
            if(!station.bracket)throw Error('Missing station bracket');
            for(const layer of station.layers)expect(overlaps(layer,hint)).toBe(false);
            const scale=station.bracket.width/162;
            for(const [i,seat] of station.seats.entries()){
              expect(seat.width).toBeCloseTo(14*scale,4);
              expect(seat.height).toBeCloseTo(17*scale,4);
              for(const obstacle of [...station.seats.slice(i+1),...state.stations.flatMap(s=>s.layers),hint])
                expect(overlaps(seat,obstacle)).toBe(false);
              // On the horizontal bank, every seat centre stays within its own tile.
              if(scenario!==0){
                const left=station.bracket.x+21*scale;
                expect(seat.x+seat.width/2).toBeGreaterThan(left);
                expect(seat.x+seat.width/2).toBeLessThan(left+120*scale);
              }
            }
            expect(Math.max(...station.layers.map(layer=>layer.height))).toBeCloseTo(55*scale,3);
          }
        }
        await page.close();
      }
    } finally { await browser.close(); }
  } finally { await server.close(); }
},120000);
