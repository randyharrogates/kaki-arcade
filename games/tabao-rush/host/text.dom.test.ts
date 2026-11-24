// Integrator runs these real-canvas checks; Codex changes expectations only.
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { NAME_BREAKS } from './type-layout';
import { TV_TEXT_MIN_WIDTH } from '../../../packages/ui/src/tv-text';
import { FIRST_KITCHEN } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import { routeChips, plaqueNameLayout } from './text';
import { cardLayout } from './card-layout';
import { HUD_GOLD } from './content-bounds';
import { fontStack, tvType } from '../../../packages/ui/src/type';
import { DISH_ROUTES, STATION_WORDS } from '../src/rules/route';
import { THEMES } from '../../../packages/ui/src/themes';
import { RECIPE_LABELS } from './view-model';
it('TR-032 TR-058 complete titles and routes fit the real co-op and versus cards',async()=>{
  const source=readFileSync(new URL('./text.ts',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
  const helperSource=readFileSync(new URL('./type-layout.ts',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
  const helpers=ts.transpileModule(helperSource,{compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}}).outputText.replaceAll('import.meta.env.DEV','true');
  const production=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}}).outputText;
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage();
    await page.addScriptTag({type:'module',content:`
      const fontStack=${JSON.stringify(fontStack)},tvType=${JSON.stringify(tvType)},space={5:5,8:8,13:13,21:21,34:34,55:55},HUD_GOLD=${JSON.stringify(HUD_GOLD)},THEMES=${JSON.stringify(THEMES)};
      const layouts=${JSON.stringify([cardLayout(false),cardLayout(true)])},cardLayout=(v=false)=>layouts[v?1:0];
      const DISH_ROUTES=new Map(${JSON.stringify([...DISH_ROUTES])}),STATION_WORDS=${JSON.stringify(STATION_WORDS)};
      const stationLabel=key=>STATION_WORDS[key]??'Plate',ingredientName=value=>value;
      const TILE=120,TV_TEXT_MIN_WIDTH=${String(TV_TEXT_MIN_WIDTH)};
      ${helpers}
      ${production}
      window.checkCards=async()=>{
        await document.fonts.load('34px '+fontStack.body);await document.fonts.ready;
        const ctx=document.createElement('canvas').getContext('2d'),results=[];
        for(const label of ['Throw across','Sabo hatch','Gold order','Chicken','Cucumber','Plates']){
          const layout=plaqueNameLayout({width:15,tiles:[]},0,label,1);
          const words=[];ctx.fillText=(value,x,y,maxWidth)=>{
            if(maxWidth!==undefined||ctx.measureText(value).width*Math.hypot(ctx.getTransform().a,ctx.getTransform().b)>layout.width||y>89||parseFloat(ctx.font)!==34||ctx.getTransform().a<TV_TEXT_MIN_WIDTH)throw Error('Piece label outside band');words.push(value);
          };
          nameText(ctx,label,0,89,layout.width,2);
          if(words.join(' ').replace(/- /g,'')!==label||words.length>2)throw Error('Incomplete piece label');
        }
        for(const card of layouts){
        for(const [dish,recipe] of ${JSON.stringify([...RECIPE_LABELS])}){
          const title=[];ctx.fillText=(value,x,y,maxWidth)=>{
            if(!value||x<8||maxWidth!==undefined||ctx.getTransform().e+(x+ctx.measureText(value).width)*ctx.getTransform().a>card.width-8)throw Error('Title outside card');
            if(ctx.getTransform().f+y*ctx.getTransform().d!==34||parseFloat(ctx.font)!==34||ctx.getTransform().a<TV_TEXT_MIN_WIDTH)throw Error('Title band changed');title.push(value);
          };
          fittedText(ctx,recipe.name,8,34,34,card.width-16,false,34,1);
          const route=routeChipLayout(ctx,dish,card.width,2,card.height-89);
          ctx.fillText=(value,x,y)=>{
            if(!value||x<8||ctx.getTransform().e+(x+ctx.measureText(value).width)*ctx.getTransform().a>card.width-8||y+8>card.height-89)throw Error('Route outside band');
          };
          paintOrderRoute(ctx,dish,card.width,card.height);
          results.push({name:recipe.name,title:title.join(' '),route:route.map(s=>s.lines.join(' ')),dish});
        }}return results;
      };`});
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
    const results=await page.evaluate(async()=>await (Reflect.get(window,'checkCards') as ()=>Promise<{name:string;title:string;route:string[];dish:string}[]>)());
    expect(results).toHaveLength(RECIPE_LABELS.size*2);
    for(const result of results){expect(result.title).toBe(result.name);expect(result.route).toEqual(routeChips(result.dish).map(stop=>stop.word));}
  }finally{await browser.close();}
},30000);
