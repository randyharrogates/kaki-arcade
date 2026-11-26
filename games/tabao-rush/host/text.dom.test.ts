// Integrator runs these real-canvas checks; Codex changes expectations only.
import { coopNoticeSlot, scorePopPlacement, tvHudPlacement } from './card-layout';
import { loadFixtureFonts } from '../../../tools/uat/fixture-fonts';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { NAME_BREAKS } from './type-layout';
import { FIRST_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { routeChips, plaqueNameLayout } from './text';
import { fontStack } from '../../../packages/ui/src/type';
import { RECIPE_LABELS } from './view-model';
it('TR-032 TR-058 complete titles and routes fit the real co-op and versus cards',async()=>{
  const requireWeb=createRequire(new URL('../../../apps/web/package.json',import.meta.url));
  interface BuildOutput { output: { type: string; code: string }[] }
  const {build}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    build:(config:unknown)=>Promise<BuildOutput|BuildOutput[]|{close:()=>void}>;
  };
  const entry=fileURLToPath(new URL('./text-cards.fixture.ts',import.meta.url));
  const bundle=await build({configFile:false,build:{write:false,target:'esnext',minify:false,rolldownOptions:{output:{codeSplitting:false}},lib:{entry,formats:['es']}},plugins:[{
    name:'text-cards-fixture',resolveId:(id:string)=>id===entry?id:undefined,
    load:(id:string)=>id===entry?`
      import {plaqueNameLayout,nameText,fittedText} from './text';
      import {ticketLayout, paintTimberRoute, TIMBER_TICKET_HEIGHT, TIMBER_ROUTE_Y} from './timber-ticket';
      import {cardLayout} from './card-layout';
      import {fontStack} from '../../../packages/ui/src/type';
      import {TV_TEXT_MIN_WIDTH} from '../../../packages/ui/src/tv-text';
      import {RECIPE_LABELS} from './view-model';
      const layouts=[cardLayout(false),cardLayout(true)];
      window.checkCards=async()=>{
        await document.fonts.load('34px '+fontStack.body);await document.fonts.ready;
        const ctx=document.createElement('canvas').getContext('2d'),results=[];
        for(const label of ['Throw across','Sabo hatch','Gold order','Chicken','Cucumber','Plates']){
          const layout=plaqueNameLayout({width:15,tiles:[]},0,label,1);
          const words=[];ctx.fillText=(value,x,y,maxWidth)=>{
            if(maxWidth!==undefined||ctx.measureText(value).width*Math.hypot(ctx.getTransform().a,ctx.getTransform().b)>layout.width||y>89||parseFloat(ctx.font)!==34||ctx.getTransform().a<TV_TEXT_MIN_WIDTH)throw Error('Piece label outside band: '+label+' / '+value+' / '+ctx.measureText(value).width*Math.hypot(ctx.getTransform().a,ctx.getTransform().b)+' in '+layout.width);words.push(value);
          };
          nameText(ctx,label,0,89,layout.width,2);
          if(words.join(' ').replace(/- /g,'')!==label||words.length>2)throw Error('Incomplete piece label');
        }
        for(const card of layouts){
        for(const [dish,recipe] of RECIPE_LABELS){
          const title=[];ctx.fillText=(value,x,y,maxWidth)=>{
            if(!value||x<8||maxWidth!==undefined||ctx.getTransform().e+(x+ctx.measureText(value).width)*ctx.getTransform().a>card.width-8)throw Error('Title outside card');
            if(ctx.getTransform().f+y*ctx.getTransform().d!==34||parseFloat(ctx.font)!==34||ctx.getTransform().a<TV_TEXT_MIN_WIDTH)throw Error('Title band changed');title.push(value);
          };
          fittedText(ctx,recipe.name,55,34,34,card.width-55-8-42,true,34,1);
          const route=ticketLayout(ctx,dish,card.width);
          let arrows=0;
          ctx.fillText=(value,x,y)=>{
            if(value==='→')arrows++;
            const m=ctx.measureText(value);
            if(!ctx.font.includes('21px')||ctx.getTransform().a!==1||ctx.getTransform().d!==1)throw Error('Route type changed: '+dish);
            if(!value||x-m.actualBoundingBoxLeft<8||x+m.actualBoundingBoxRight>card.width-8||
               y-m.actualBoundingBoxAscent<0||y+m.actualBoundingBoxDescent>TIMBER_TICKET_HEIGHT-TIMBER_ROUTE_Y)throw Error('Route outside band');
          };
          paintTimberRoute(ctx,{frames:new Map()},dish,card.width);
          if(arrows!==route.length-1)throw Error('Incomplete route arrows: '+dish);
          results.push({name:recipe.name,title:title.join(' '),route:route.map(s=>s.word),dish});
        }}return results;
      };`:undefined,
  }]});
  const output=Array.isArray(bundle)?bundle[0]:bundle;
  if(!output||!('output' in output))throw Error('Missing fixture output');
  const chunk=output.output.find(item=>item.type==='chunk');
  if(!chunk)throw Error('Missing fixture chunk');
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({type:'module',content:chunk.code});
    const metrics=await page.evaluate(async ({fontStack,breaks,widths})=>{
      await document.fonts.load('bold 34px '+fontStack.body);await document.fonts.load('34px '+fontStack.body);await document.fonts.ready;
      const ctx=document.createElement('canvas').getContext('2d');if(!ctx)throw Error('Canvas');
      ctx.font='bold 34px '+fontStack.body;
      const digits=Array.from('12345678',value=>{const m=ctx.measureText(value);return m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;});
      ctx.font='34px '+fontStack.body;
      const labels=Object.entries(widths).map(([value,width])=>{
        let lines=1,line='';for(const word of (breaks[value]??value.split(' '))){if(ctx.measureText(word).width*0.8>width)throw Error('Word outside piece');const next=line?line+' '+word:word;if(ctx.measureText(next).width*0.8>width){lines++;line=word;}else line=next;}return lines;
      });return {digits,labels};
    },{fontStack,breaks:NAME_BREAKS,widths:Object.fromEntries(['Throw across','Sabo hatch','Gold order','Chicken','Cucumber','Plates'].map(name=>[name,plaqueNameLayout(compileLevel(FIRST_KITCHEN),0,name,1).width]))});
    for(const height of metrics.digits)expect(height).toBeLessThanOrEqual(25);
    for(const lines of metrics.labels)expect(lines).toBeLessThanOrEqual(2);
    await page.waitForFunction(()=>Reflect.has(window,'checkCards'));
    for (const bundled of [false,true]) {
      if (bundled) await loadFixtureFonts(page);
      const results=await page.evaluate(async()=>await (Reflect.get(window,'checkCards') as ()=>Promise<{name:string;title:string;route:string[];dish:string}[]>)());
      expect(results).toHaveLength(RECIPE_LABELS.size*2);
      for(const result of results){expect(result.title).toBe(result.name);expect(result.route).toEqual(routeChips(result.dish).map(stop=>stop.word));}
    }
  }finally{await browser.close();}
},30000);

it('TR-032 co-op HUD glyphs fit their cells with the production font faces', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await loadFixtureFonts(page);
    const score = tvHudPlacement(false, 1, { x: 0, y: 0, width: 0, height: 0, visible: true });
    const feedback = scorePopPlacement(false, 0);
    const widths = await page.evaluate(stacks => {
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) throw Error('Missing text measurement context');
      ctx.font = '34px ' + stacks.body;
      const warning = ctx.measureText('Trolley coming').width;
      const tip = ctx.measureText('Tip +20').width;
      const labelBottom = 29 + ctx.measureText('Score').actualBoundingBoxDescent;
      ctx.font = '55px ' + stacks.display;
      const value = ctx.measureText('9999');
      return { warning, tip, score: value.width, gap: 76 - value.actualBoundingBoxAscent - labelBottom };
    }, fontStack);
    expect(widths.warning).toBeLessThanOrEqual(coopNoticeSlot.width);
    expect(widths.tip).toBeLessThanOrEqual(feedback.width);
    expect(widths.score).toBeLessThanOrEqual(score.width - 2 * 13);
    expect(widths.gap).toBeGreaterThanOrEqual(5);
  } finally { await browser.close(); }
}, 30000);
