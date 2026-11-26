// TR-021 / D-480 / D-486 / D-510. Integrator only: do not run on issue branches.
import {expect,it} from 'vitest';
import {chromium} from 'playwright';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';

const fixture=`
import {Application,Container,Sprite,Texture,Rectangle} from 'pixi.js';
import {createTargetHighlights,RESTORE_OUTLINE_WIDTH,TARGET_RESTORE_BAND,TARGET_FRAME,targetRect,targetPlaque} from '../../games/tabao-rush/host/target-highlight';
import {kitchenFit} from '../../games/tabao-rush/host/content-bounds';
import {drawPlaque} from '../../games/tabao-rush/host/panels';
import {PLAQUE_Y} from '../../games/tabao-rush/host/plaque-layout';
import {stationPlaqueText} from '../../games/tabao-rush/host/text';
import {stationLabel} from '../../games/tabao-rush/src/rules/route';
import {TILE} from '../../games/tabao-rush/host/model';
import {FULL_KITCHEN} from '../../games/tabao-rush/src/levels/catalogue';
import {loadLevel} from '../../games/tabao-rush/src/levels/loader';
import {tabaoRush} from '../../games/tabao-rush/src/rules/game';
import {labelledStationReference} from './labelled-station';
import {compareRestoredInk} from './restored-ink';
import {ON_COLOUR,PLAYER_COLOURS} from '../../packages/ui/src/colour';
import {THEMES} from '../../packages/ui/src/themes';
window.check=async({count,name})=>{
  const players=PLAYER_COLOURS.slice(0,count).map(p=>({id:String(p.seat),seat:p.seat,name:String(p.seat),colour:p.token}));
  const {state}=loadLevel(FULL_KITCHEN,707,players);if(!state)throw Error('No level');
  const level=state.level,tile=name==='Cucumber'?3:level.tiles.findIndex((_,i)=>stationLabel(level,i)==='Rice'),plaque=targetPlaque(level,tile,false);if(!plaque)throw Error('No plaque');
  const reference=labelledStationReference(level,tile);if(reference.name!==name)throw Error('Wrong station');
  const fit=kitchenFit(level.width,level.height),rect=targetRect(tile,level.width,level.height,0,false,undefined,plaque);
  const app=new Application();await app.init({width:1920,height:1080,resolution:1,autoStart:false,background:THEMES.console.chip.fill,preference:'webgl'});
  const stage=new Container();stage.sortableChildren=true;stage.position.set(fit.x,fit.y);stage.scale.set(fit.scale);app.stage.addChild(stage);
  const base=document.createElement('canvas');base.width=TILE;base.height=plaque.height;
  const bc=base.getContext('2d');if(!bc)throw Error('No plaque canvas');
  drawPlaque(bc,level,tile,reference.name,PLAQUE_Y-plaque.top,false);
  const baseTexture=Texture.from(base),panel=new Sprite(baseTexture);panel.position.set(rect.x,rect.y);stage.addChild(panel);
  // This fixture deliberately draws the word shown when the raw ingredient frame is missing.
  const highlights=createTargetHighlights(stage,[level],false,(_,index)=>index===tile);
  const view=tabaoRush.publicView(state);
  highlights.update({...view,versus:false,cooks:view.cooks.slice(0,count).map(c=>({...c,targetTile:tile}))},true);
  app.render();
  const native=app.renderer.extract.canvas({target:app.stage,resolution:1,frame:new Rectangle(0,0,1920,1080)});
  const output=document.createElement('canvas');output.width=1920;output.height=1080;
  const oc=output.getContext('2d');if(!oc)throw Error('No reader');oc.drawImage(native,0,0);
  const actual=oc.getImageData(0,0,1920,1080).data;
  let unexpectedTopHalo=0;
  {
    // Independent support mask: only in-band fill may account for a round halo.
    const mask=document.createElement('canvas');mask.width=TILE;mask.height=plaque.height;
    const mc=mask.getContext('2d');if(!mc)throw Error('No support mask');
    mc.fillStyle=ON_COLOUR;stationPlaqueText(mc,level,tile,name,PLAQUE_Y-plaque.top,fit.scale);
    const ink=mc.getImageData(0,0,TILE,plaque.height).data;
    mc.clearRect(0,0,TILE,plaque.height);
    const radius=RESTORE_OUTLINE_WIDTH/2;
    for(let sy=0;sy<plaque.height;sy++)for(let sx=0;sx<TILE;sx++){
      if(sx>=TARGET_RESTORE_BAND&&sx<TILE-TARGET_RESTORE_BAND&&sy>=TARGET_RESTORE_BAND&&sy<plaque.height-TARGET_RESTORE_BAND)continue;
      if(!ink[(sy*TILE+sx)*4+3])continue;
      for(let dy=-Math.ceil(radius);dy<=Math.ceil(radius);dy++)for(let dx=-Math.ceil(radius);dx<=Math.ceil(radius);dx++)if(dx*dx+dy*dy<=radius*radius)mc.fillRect(sx+dx,sy+dy,1,1);
    }
    const support=document.createElement('canvas');support.width=1920;support.height=1080;
    const sc=support.getContext('2d');if(!sc)throw Error('No native support');
    sc.setTransform(fit.scale,0,0,fit.scale,fit.x+rect.x*fit.scale,fit.y+rect.y*fit.scale);sc.drawImage(mask,0,0);
    const allowed=sc.getImageData(0,0,1920,1080).data;
    // Cucumber is the positive control for this same differencing with no allowed support.
    if(name==='Cucumber')allowed.fill(0);
    highlights.textSprites.forEach(s=>s.visible=false);app.render();
    const bare=app.renderer.extract.canvas({target:app.stage,resolution:1,frame:new Rectangle(0,0,1920,1080)});
    oc.clearRect(0,0,1920,1080);oc.drawImage(bare,0,0);
    const baseline=oc.getImageData(0,0,1920,1080).data;
    for(let py=Math.ceil(fit.y+rect.y*fit.scale);py<Math.floor(fit.y+(rect.y+TARGET_FRAME)*fit.scale);py++)for(let px=Math.ceil(fit.x+rect.x*fit.scale);px<Math.floor(fit.x+(rect.x+TILE)*fit.scale);px++){
      const at=(py*1920+px)*4;
      if(!allowed[at+3]&&[0,1,2].some(c=>Math.abs(actual[at+c]-baseline[at+c])>1))unexpectedTopHalo++;
    }
    // Preserve the restored composite for the board crop.
    oc.clearRect(0,0,1920,1080);oc.drawImage(native,0,0);
  }
  const pixels=(set,shift=0)=>set.map(at=>Array.from(actual.slice(at*4+shift*4,at*4+shift*4+3)));
  const rgb=colour=>[1,3,5].map(i=>parseInt(colour.slice(i,i+2),16));
  const score=compareRestoredInk({ink:pixels(reference.ink),outline:pixels(reference.outline)},rgb(ON_COLOUR),rgb(THEMES.console.chip.fill),players.map(p=>rgb(PLAYER_COLOURS.find(s=>s.seat===p.seat).colour)));
  const shifted=compareRestoredInk({ink:pixels(reference.ink,3),outline:pixels(reference.outline,3)},rgb(ON_COLOUR),rgb(THEMES.console.chip.fill),[]);
  const x=Math.floor(fit.x+rect.x*fit.scale),y=Math.floor(fit.y+rect.y*fit.scale);
  const width=Math.ceil(fit.x+(rect.x+rect.width)*fit.scale)-x,height=Math.ceil(fit.y+(rect.y+rect.height)*fit.scale)-y;
  const crop=document.createElement('canvas');crop.width=width*3;crop.height=height*3;
  const cc=crop.getContext('2d');if(!cc)throw Error('No crop');cc.imageSmoothingEnabled=false;cc.drawImage(output,x,y,width,height,0,0,crop.width,crop.height);
  const png=crop.toDataURL('image/png').split(',')[1];
  highlights.destroy();baseTexture.destroy(true);app.destroy(true);
  return {score,shifted:shifted.pass,png,width:RESTORE_OUTLINE_WIDTH,unexpectedTopHalo};
};`;

interface Result {score:{inkSize:number;outlineSize:number;inkFraction:number;outlineFraction:number;seatPixels:number;inkAgainstFillFraction:number;outlineAgainstInkFraction:number;pass:boolean};shifted:boolean;png:string;width:number;unexpectedTopHalo:number};
it('TR-021 measures real prepared Cucumber and Rice restoration at both token widths and seat counts',async()=>{
  const requireWeb=createRequire(new URL('../../apps/web/package.json',import.meta.url));
  const {build}=await import(pathToFileURL(requireWeb.resolve('vite')).href) as {build:(config:unknown)=>Promise<{output:{type:string;code:string}[]}>};
  const requireGame=createRequire(new URL('../../games/tabao-rush/package.json',import.meta.url));
  const entry=fileURLToPath(new URL('./restoration-outline.fixture.ts',import.meta.url));
  const destination=process.env.KAKI_EVIDENCE_DIR??fileURLToPath(new URL('../../uat/evidence/T-48/round4/board/',import.meta.url));
  const out=destination.endsWith('/')?destination:destination+'/';const writeEvidence=process.env.KAKI_WRITE_EVIDENCE==='1';if(writeEvidence)await mkdir(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  try{
    for(const width of [5,8]){
      const bundle=await build({configFile:false,resolve:{alias:{'pixi.js':requireGame.resolve('pixi.js')}},build:{rolldownOptions:{output:{codeSplitting:false}},write:false,target:'esnext',minify:false,lib:{entry,formats:['es']}},plugins:[{
        name:'restoration-fixture',resolveId:(id:string)=>id===entry?id:undefined,load:(id:string)=>id===entry?fixture:undefined,
        // Old-width comparison changes only this token in the in-memory app bundle.
        transform:(code:string,id:string)=>id.endsWith('/host/target-highlight.ts')?code.replace('RESTORE_OUTLINE_WIDTH = space[8]','RESTORE_OUTLINE_WIDTH = space['+String(width)+']'):undefined,
      }]});
      const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
      try{
        await page.addScriptTag({type:'module',content:((Array.isArray(bundle)?bundle[0]:bundle) as {output:{type:string;code:string}[]}).output.filter(o=>o.type==='chunk').map(o=>o.code).join('\n')});
        await page.waitForFunction(()=>typeof Reflect.get(window,'check')==='function');
        for(const name of ['Cucumber','Rice'])for(const count of [1,2,8]){
          const result=await page.evaluate(async args=>(Reflect.get(window,'check') as (args:{count:number;name:string})=>Promise<Result>)(args),{count,name});
          if(writeEvidence)await writeFile(out+name.toLowerCase()+'-'+String(width)+'px-'+(count===1?'red':count===2?'redblue':'eight-seats')+'.png',Buffer.from(result.png,'base64'));
          console.log('D-480 restoration',JSON.stringify({name,width,count,score:result.score,shifted:result.shifted,unexpectedTopHalo:result.unexpectedTopHalo}));
          if(writeEvidence)await writeFile(out+name.toLowerCase()+'-'+String(width)+'px-'+String(count)+'.json',JSON.stringify({name,width,count,score:result.score,shifted:result.shifted,unexpectedTopHalo:result.unexpectedTopHalo},null,2));
          expect(result.width).toBe(width);
          if(name==='Cucumber')expect.soft(result.unexpectedTopHalo).toBeGreaterThan(0);
          if(width===8&&name==='Rice')expect.soft(result.unexpectedTopHalo).toBe(0);
          if(width===8&&name==='Cucumber'){
            expect.soft(result.score.inkSize).toBeGreaterThanOrEqual(13);expect.soft(result.score.outlineSize).toBeGreaterThanOrEqual(13);
            expect.soft(result.score.inkFraction).toBeGreaterThanOrEqual(.95);expect.soft(result.score.outlineFraction).toBeGreaterThanOrEqual(.95);
            expect.soft(result.score.seatPixels).toBe(0);expect.soft(result.score.pass).toBe(true);
            expect.soft(result.score.inkAgainstFillFraction).toBeLessThanOrEqual(.5);expect.soft(result.score.outlineAgainstInkFraction).toBeLessThanOrEqual(.5);expect.soft(result.shifted).toBe(false);
          }
        }
      }finally{await page.close();}
    }
  }finally{await browser.close();}
},120000);
