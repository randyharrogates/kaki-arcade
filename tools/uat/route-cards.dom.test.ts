// Exercise the same raster painter as live tickets, independently of WebGL.
import {expect,it} from 'vitest';
import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
it('TR-032 paints every recipe inside the co-op and versus ticket bands',async()=>{
  const requireWeb=createRequire(new URL('../../apps/web/package.json',import.meta.url));
  const {build}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {build:(config:unknown)=>Promise<{output:{type:string;code:string}[]}>};
  const entry=fileURLToPath(new URL('./route-cards.fixture.ts',import.meta.url));
  const bundle=await build({configFile:false,build:{write:false,target:'esnext',minify:false,rolldownOptions:{output:{codeSplitting:false}},lib:{entry,formats:['es']}},plugins:[{name:'route-cards',resolveId:(id:string)=>id===entry?id:undefined,load:(id:string)=>id===entry?`
    import {paintTimberRoute, TIMBER_TICKET_HEIGHT, TIMBER_ROUTE_Y} from '../../games/tabao-rush/host/timber-ticket';
    import {DISH_ROUTES} from '../../games/tabao-rush/src/rules/route';
    import {cardLayout} from '../../games/tabao-rush/host/card-layout';
    import {fontStack} from '../../packages/ui/src/type';
    window.paintCards=async()=>{
      await document.fonts.load('34px '+fontStack.body);await document.fonts.ready;
      const results=[];
      for(const versus of [false,true])for(const dish of DISH_ROUTES.keys()){
        const card=cardLayout(versus),canvas=document.createElement('canvas');canvas.width=card.width;canvas.height=card.height;
        const ctx=canvas.getContext('2d'),fill=ctx.fillText.bind(ctx),roundRect=ctx.roundRect.bind(ctx);let count=0;
        ctx.roundRect=(x,y,width,height,radius)=>{if(x<8||x+width>card.width-8+1e-7||y<0||y+height>TIMBER_TICKET_HEIGHT-TIMBER_ROUTE_Y)throw Error(dish+' chip outside band');roundRect(x,y,width,height,radius);};
        ctx.fillText=(value,x,y)=>{
          const glyph=ctx.measureText(value),left=x-glyph.actualBoundingBoxLeft,right=x+glyph.actualBoundingBoxRight;
          if(!value||x<8||left<8||right>card.width-8+1e-7||y+8>TIMBER_TICKET_HEIGHT-TIMBER_ROUTE_Y)throw Error(dish+' route text outside band');
          count++;fill(value,x,y);
        };
        paintTimberRoute(ctx,{frames:new Map()},dish,card.width);
        results.push({mode:versus?'versus':'coop',dish,count,png:canvas.toDataURL('image/png')});
      }return results;
    };`:undefined}]});
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage();
    // Vite returns an array of outputs for a lib build.
    const output=(Array.isArray(bundle)?bundle[0]:bundle) as {output:{type:string;code:string}[]};
    await page.addScriptTag({type:'module',content:output.output.filter((o:{type:string})=>o.type==='chunk').map((o:{code:string})=>o.code).join('\n')});
    await page.waitForFunction(()=>typeof Reflect.get(window,'paintCards')==='function');
    const results=await page.evaluate(()=> (Reflect.get(window,'paintCards') as ()=>Promise<{mode:string;dish:string;count:number;png:string}[]>)());
    expect(results).toHaveLength(14);
    for(const result of results){
      expect(result.count).toBeGreaterThan(0);
      if(process.env.KAKI_WRITE_EVIDENCE==='1'){
        const folder='uat/evidence/T-64-recipe-layout/route-board';mkdirSync(folder,{recursive:true});
        writeFileSync(`${folder}/${result.mode}-${result.dish}.png`,Buffer.from(result.png.split(',')[1]??'','base64'));
      }
    }
  }finally{await browser.close();}
},30000);
