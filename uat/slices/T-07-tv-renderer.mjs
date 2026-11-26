import { duration } from '../../packages/ui/src/motion-tokens';
import { resizeViewport } from '../../tools/uat/viewport';
import assert from 'node:assert/strict';
import { join } from 'node:path';
const colourModule=/** @type {unknown} */ (await import(new URL('../../packages/ui/src/colour.ts',import.meta.url).href));
const {PLAYER_COLOURS}=/** @type {typeof import('../../packages/ui/src/colour')} */ (colourModule);
const recipeModule=/** @type {unknown} */ (await import(new URL('../../games/tabao-rush/host/view-model.ts',import.meta.url).href));
const {RECIPE_LABELS}=/** @type {typeof import('../../games/tabao-rush/host/view-model')} */ (recipeModule);
const demo=`/@fs${new URL('../../games/tabao-rush/dev/index.html',import.meta.url).pathname}`;
/** @param {import('playwright').Page} page @param {string} name @param {number} at */
async function fixture(page,name,at=0){
  await page.evaluate(({name,at})=>{(/** @type {{__trState(name:string,at?:number):void}} */(/** @type {unknown} */(window))).__trState(name,at);},{name,at});
  await page.waitForTimeout(34);
}
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function tabaoScreen(h){
  h.coverage='North-facing north-counter stills and approach strip: the held item is hidden behind the body by design (depth −0.1). At the north counter a held item shows only when the cook faces s, se or sw; otherwise it is behind the body by design. South/east/west stills at y=1.2 cover this ordering. The disc lower edge is at worst feet −90.5, hands −31.4 (e/w) and −18.5 (s): at least 59 px clearance. Seat-5 recolours seat 1, so its disc reads 1. Lossless edge/cap checks: north-seat-1-1280-lossless.png and north-seat-5-1280-lossless.png. Visual acceptance is pending.';
  for(const players of [1,8])for(const [width,height] of /** @type {const} */ ([[1920,1080],[1280,720]]))await h.step(`${String(players)} cooks at ${String(width)}`,async()=>{
    await resizeViewport(h.host, {width,height});await h.host.goto(`${h.origin}${demo}?players=${String(players)}`);
    await h.host.waitForFunction(()=>document.documentElement.dataset.trReady==='1');
    assert.equal(await h.host.locator('canvas').count(),1);
    assert.equal(await h.host.locator('[data-tr-cards]').getAttribute('data-tr-cards'),'3');
    const hud=await h.host.locator('[data-tr-hud]').getAttribute('data-tr-hud');assert.ok(hud);
    assert.deepEqual(JSON.parse(hud),[208,120,20,2]);
    await h.shot(`${String(players)}-cooks-${String(width)}-showcase`);
  });
  await h.step('HUD drawn width and Rack column',async()=>{
    await resizeViewport(h.host, {width:1920,height:1080});await fixture(h.host,'showcase');
    // Decode the actual lossless screenshot; texture bounds cannot detect a stale quad.
    const pixels=(await h.host.screenshot({type:'png'})).toString('base64');
    const columns=await h.host.evaluate(async encoded=>{
      const bitmap=await createImageBitmap(await (await fetch(`data:image/png;base64,${encoded}`)).blob());
      const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Pixel canvas unavailable');ctx.drawImage(bitmap,0,0);
      const data=ctx.getImageData(0,0,canvas.width,canvas.height).data,columns=[];
      for(let x=1482;x<1667;x++){
        let count=0;for(let y=779;y<813;y++){const i=(y*canvas.width+x)*4;if(Math.abs((data[i]??0)-181)<25&&Math.abs((data[i+1]??0)-55)<25&&Math.abs((data[i+2]??0)-31)<25)count++;}
        if(count>=8)columns.push(x);
      }
      bitmap.close();return columns;
    },pixels);
    const edges=/** @type {number[][]} */([]);
    for(const x of columns){const last=edges.at(-1);if(last&&x-(last.at(-1)??x)<=3)last.push(x);else edges.push([x]);}
    assert.equal(edges.length,2,'two drawn vertical Time borders');
    const centres=edges.map(xs=>Math.round(((xs[0]??0)+(xs.at(-1)??0))/2));
    assert.equal((centres[1]??0)-(centres[0]??0),184);
    await h.shot('hud-score-width',h.host,{x:1482,y:758,width:383,height:267});
    await h.shot('rack-column',h.host,{x:0,y:200,width:233,height:650});
  });
  await h.step('Burning station label' ,async()=>{await fixture(h.host,'burning');await h.shot('burning-label');});
  await h.step('Reduced-motion burning smoke',async()=>{
    await h.host.emulateMedia({reducedMotion:'reduce'});await fixture(h.host,'burning');await h.shot('reduced-burning-smoke');
    await h.host.emulateMedia({reducedMotion:'no-preference'});
  });
  await h.step('Mid-clip actions at their stations',async()=>{
    await resizeViewport(h.host, {width:1920,height:1080});
    for(const name of ['idle','walk','carry-walk','chop','stir','wash','serve','throw','extinguish','rejection']){
      await fixture(h.host,name);await fixture(h.host,name,8);await h.shot(`action-${name}`);
    }
  });
  for(const reduced of [false,true])for(const name of ['entrance','serve','done','exit'])await h.step(`${reduced?'Reduced':'Normal'} ${name} at pinned render times`,async()=>{
    await h.host.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
    await h.host.evaluate(()=>{(/** @type {{__trClock(ms:number):void}} */(/** @type {unknown} */(window))).__trClock(0);});
    if(name==='exit'||name==='serve')await fixture(h.host,'showcase');
    if(name==='done')await fixture(h.host,'chop');
    await fixture(h.host,name);
    const plaqueSizes=/** @type {{width:number;height:number;restWidth:number;restHeight:number;stageScaleX:number;stageScaleY:number}[]} */([]);
    await h.frameStrip(`${reduced?'reduced-':''}${name}`,h.host,{frames:name==='serve'?6:5,everyMs:0,clip:{x:0,y:0,width:1920,height:1080},checkFrame:async index=>{
      await h.host.evaluate(ms=>{(/** @type {{__trClock(ms:number):void}} */(/** @type {unknown} */(window))).__trClock(ms);},(name==='serve'?[0,60,117,175,233,1470]:[0,58,116,175,233])[index] ?? 233);
      // A timeout does not guarantee Pixi has rendered the newly pinned clock.
      await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { resolve(null); }))));
      if(name==='done'){
        const plaque=await h.host.evaluate(()=>{
          const root=document.querySelector('canvas')?.parentElement;
          return (/** @type {HTMLElement&{__trDonePlaque():{x:number;y:number;width:number;height:number;restWidth:number;restHeight:number;stageScaleX:number;stageScaleY:number}|null}} */(root)).__trDonePlaque();
        });
        assert.ok(plaque,'done station has a visible packed ✓ plaque');
        assert.ok(plaque.x>=0&&plaque.y>=0&&plaque.x+plaque.width<=1920&&plaque.y+plaque.height<=1080,'plaque stays inside stage');
        plaqueSizes.push(plaque);
      }
    }});
    if(name==='done'){
      // getBounds includes the stage transform as well as the 233 ms cue pulse.
      // Sample rest after BOTH motions finish, and after the pinned render ran.
      await h.host.evaluate(ms=>{(/** @type {{__trClock(ms:number):void}} */(/** @type {unknown} */(window))).__trClock(ms);},duration.slow+duration.base);
      await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { resolve(null); }))));
      const rest=await h.host.evaluate(()=>{
        const root=document.querySelector('canvas')?.parentElement;
        return (/** @type {HTMLElement&{__trDonePlaque():{width:number;height:number;restWidth:number;restHeight:number;stageScaleX:number;stageScaleY:number}|null}} */(root)).__trDonePlaque();
      });assert.ok(rest);
      h.note(`${reduced?'reduced':'normal'} done rest width`,rest.width);
      h.note(`${reduced?'reduced':'normal'} done packed width`,rest.restWidth);
      h.note(`${reduced?'reduced':'normal'} done stage scale x`,rest.stageScaleX);
      h.note(`${reduced?'reduced':'normal'} done stage scale y`,rest.stageScaleY);
      assert.ok(rest.restWidth>0&&rest.restHeight>0,'packed plaque has nonzero geometry');
      for(const axis of /** @type {const} */ (['width','height'])){
        // Compare world bounds with packed art transformed by the rendered stage.
        const expected=axis==='width'?rest.restWidth*rest.stageScaleX:rest.restHeight*rest.stageScaleY;
        assert.ok(Math.abs(rest[axis]-expected)<0.01,`rest plaque ${axis} ${String(rest[axis])} matches stage-scaled packed art ${String(expected)} (delta ${String(Math.abs(rest[axis]-expected))}, tolerance < 0.01)`);
        const ratios=plaqueSizes.map(p=>p[axis]/expected),peak=Math.max(...ratios);
        assert.ok(Math.abs((ratios.at(-1)??0)-1)<0.001,'pulse returns to rest');
        if(reduced)assert.ok(ratios.every(r=>Math.abs(r-1)<0.001),'reduced motion has no done pulse');
        else assert.ok(peak>=1.04&&peak<=1.06,'plaque shows the original 1 → 1.05 → 1 done pulse');
      }
    }
  });
  await h.step('Throw landing and cook walk',async()=>{
    await h.host.emulateMedia({reducedMotion:'no-preference'});
    await h.host.evaluate(()=>{(/** @type {{__trClock(ms:undefined):void}} */(/** @type {unknown} */(window))).__trClock(undefined);});
    for(const name of ['throw','walk'])await h.frameStrip(name,h.host,{frames:8,everyMs:0,checkFrame:async index=>{await fixture(h.host,name,index*4);if(name==='throw'&&index===7)await h.host.evaluate(()=>{(/** @type {{__trAdvance():void}} */(/** @type {unknown} */(window))).__trAdvance();});}});
  });
  await h.step('North counter holding an item at y 1.2',async()=>{
    for(const [width,height] of /** @type {const} */ ([[1920,1080],[1280,720]])){
      await resizeViewport(h.host, {width,height});await fixture(h.host,'north',48);await h.shot(`north-held-${String(width)}`);
    }
    await resizeViewport(h.host, {width:1920,height:1080});
    await h.frameStrip('north-approach-2-to-1-2',h.host,{frames:9,everyMs:0,checkFrame:async index=>{await fixture(h.host,'north',index*6);}});
  });
  await h.step('North held item depth ordering south, east and west',async()=>{
    for(const facing of ['east','west','south'])for(const [width,height] of /** @type {const} */ ([[1920,1080],[1280,720]])){
      await resizeViewport(h.host, {width,height});await fixture(h.host,`north-${facing}`,48);
      await h.shot(`north-held-${facing}-${String(width)}`);
    }
  });
  await h.step('Lossless 1280 marker edge contrast against seat 1 and seat 5 caps',async()=>{
    await resizeViewport(h.host, {width:1280,height:720});
    for(const seat of [1,5]){
      await fixture(h.host,seat===1?'north':'north-seat5',48);
      const png=(await h.host.screenshot({type:'png',path:join(h.evidence,`north-seat-${String(seat)}-1280-lossless.png`)})).toString('base64');
      const measured=await h.host.evaluate(async encoded=>{
        const bitmap=await createImageBitmap(await (await fetch(`data:image/png;base64,${encoded}`)).blob());
        const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
        const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Pixel canvas');ctx.drawImage(bitmap,0,0);
        const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        const luminance=(/** @type {number[]} */ rgb)=>{
          const c=rgb.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
          return (c[0]??0)*0.2126+(c[1]??0)*0.7152+(c[2]??0)*0.0722;
        };
        // Fixed 1280-px windows for the FULL_KITCHEN north fixture after T-31.
        // Cook x=1560: (1560 × 0.9466127 + 51.2518) × 2/3 = 1018.645.
        // kitchenFit y=-75.5928; marker/cap rows come from the live render at this fit,
        // verified offline on north-seat-1-1280-lossless.png in rounds 3/5.
        // Fixed windows fail loudly if the fixture fit changes again.
        let edge=Infinity,cap=Infinity;
        let capRgb=[0,0,0];
        for(let y=81;y<=144;y++)for(let x=(y<=83?1017:1012);x<=(y<=83?1021:1016);x++){
          if(y>83&&y<140)continue;
          const i=(y*canvas.width+x)*4,l=luminance([data[i]??0,data[i+1]??0,data[i+2]??0]);
          if(y<=83)edge=Math.min(edge,l);else if(y>=140&&l<cap){cap=l;capRgb=[data[i]??0,data[i+1]??0,data[i+2]??0];}
        }
        bitmap.close();return {ratio:(cap+0.05)/(edge+0.05),capRgb};
      },png);
      const expected=PLAYER_COLOURS.find(c=>c.seat===seat)?.colour;assert.ok(expected);
      assert.deepEqual(measured.capRgb,[1,3,5].map(i=>Number.parseInt(expected.slice(i,i+2),16)),`seat ${String(seat)} cap sample matches seat colour`);
      const {ratio}=measured;
      assert.ok(ratio>=3,`seat ${String(seat)} lossless edge/cap contrast ${String(ratio)} >= 3`);
      h.coverage+=` Seat ${String(seat)} measured PNG edge/cap contrast: ${ratio.toFixed(3)}:1.`;
    }
  });
  await h.step('Registry to production MountedScreen readiness without a phone',async()=>{
    await h.host.goto(`${h.origin}/host/tabao-renderer?players=8&fixture=${encodeURIComponent(demo.replace('index.html','renderer.fixture.ts'))}`);
    await h.host.waitForFunction(()=>document.documentElement.dataset.trProductionReady==='1'&&document.documentElement.dataset.trReady==='1');
    assert.equal(await h.host.locator('canvas').count(),1);
    assert.equal(await h.host.locator('[data-tr-cards]').getAttribute('data-tr-cards'),'3');
    assert.equal(await h.host.locator('[data-tr-pool-overflow]').getAttribute('data-tr-pool-overflow'),'0');
  });
  await h.step('Versus visible card titles and complete routes at both TV sizes',async()=>{
    await h.host.goto(`${h.origin}${demo}?players=8&versus=1`);
    await h.host.waitForFunction(()=>document.documentElement.dataset.trReady==='1');
    const dishes=await h.host.locator('html').getAttribute('data-tr-versus-dishes');
    assert.equal(dishes,JSON.stringify(['char-kway-teow','kopi-teh','kaya-toast']),'pinned drinks, T-21 widest-title case and toast dishes');
    h.coverage+=` Versus fixture queues Kopi / teh, Char kway teow and Kaya toast set; only Char kway teow is visible, with +2 per team: ${dishes}.`;
    for(const [width,height] of /** @type {const} */ ([[1920,1080],[1280,720]])){
      await resizeViewport(h.host, {width,height});
      for(const state of ['showcase','exit']){
      await fixture(h.host,state);
      const titleChecks=await h.host.evaluate(async base=>{
        const textModule=/** @type {unknown} */(await import(`${base}text.ts`));
        const text=/** @type {typeof import('../../games/tabao-rush/host/text')} */(textModule);
        const ticketModule=/** @type {unknown} */(await import(`${base}timber-ticket.ts`));
        const ticket=/** @type {typeof import('../../games/tabao-rush/host/timber-ticket')} */(ticketModule);
        const modelModule=/** @type {unknown} */(await import(`${base}view-model.ts`));
        const model=/** @type {typeof import('../../games/tabao-rush/host/view-model')} */(modelModule);
        const layoutModule=/** @type {unknown} */(await import(`${base}card-layout.ts`));
        const layout=/** @type {typeof import('../../games/tabao-rush/host/card-layout')} */(layoutModule);
        const card=layout.cardLayout(true);
        const root=document.querySelector('canvas')?.parentElement;
        const view=/** @type {HTMLElement&{__trView:import('../../games/tabao-rush/host/model').View}} */(root).__trView;
        const ctx=document.createElement('canvas').getContext('2d');if(!ctx)throw new Error('Title measurement canvas unavailable');
        let inkFits=true;
        ctx.fillText=(value,x,_y,maxWidth)=>{inkFits &&= maxWidth===undefined&&x>=0&&x+ctx.measureText(value).width<=card.width-text.CARD_INSET;};
        return view.kitchens.map(kitchen=>kitchen.orders.slice(0,card.count).map(order=>{
          const recipe=model.RECIPE_LABELS.get(order.dish);if(!recipe)throw new Error(`Unknown recipe ${order.dish}`);
          inkFits=true;
          const words=/** @type {string[]} */([]);ctx.fillText=(value,x,_y,maxWidth)=>{words.push(value);inkFits &&= maxWidth===undefined&&x>=8&&x+ctx.measureText(value).width<=card.width-8;};
          text.fittedText(ctx,recipe.name,55,34,34,card.width-55-8-42,true,34,1);
          const route=ticket.ticketLayout(ctx,order.dish,card.width);
          return {dish:order.dish,name:recipe.name,icons:recipe.icons,title:words.join(' '),
            fits:inkFits,
            rowFits:route.every(stop=>stop.lines.length<=2 && stop.centre-stop.width/2>=8 && stop.centre+stop.width/2<=card.width-8)};
        }));
      },`${h.origin}/@fs${new URL('../../games/tabao-rush/host/',import.meta.url).pathname}`);
      assert.equal(titleChecks.length,2,'both versus kitchens are visible');
      for(const kitchen of titleChecks){
        const dish=state==='showcase'?'char-kway-teow':'kopi-teh';
        assert.deepEqual(kitchen.map(card=>card.dish),[dish],'only the oldest card is visible; overflow counts the hidden cards');
        assert.deepEqual(kitchen.map(card=>card.name),[RECIPE_LABELS.get(dish)?.name]);
        for(const card of kitchen)assert.deepEqual(card.icons,state==='showcase'?RECIPE_LABELS.get('char-kway-teow')?.icons:['portion-kopi-cooked'],'D-391 visible recipe portions include the drink cup');
        for(const card of kitchen){assert.equal(card.title,card.name,'complete title is retained');assert.ok(card.fits&&card.rowFits,`${card.name} title and complete route fit`);}
      }
      await h.shot(`versus-cards-${state}-${String(width)}`);
      }
    }
  });
  await h.step('Letterbox portrait window',async()=>{
    await resizeViewport(h.host, {width:1080,height:1080});
    const size=await h.host.locator('canvas').boundingBox();assert.ok(size);assert.equal(size.width/size.height,16/9);await h.shot('letterboxed');
  });
}
