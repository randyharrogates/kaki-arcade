import stages from './games/lift-lobby/src/stages.json';
import { expect, it } from 'vitest';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import preact from '@preact/preset-vite';
import { build } from 'vite';

it('LL-004 shows every named job and follows the selected setting at both TV sizes', async () => {
  const path = (file:string) => fileURLToPath(new URL(file,import.meta.url));
  const fixture = path('./lift-job-board.fixture.tsx');
  const result = await build({ configFile:false, plugins:[preact(), {
    name:'job-board-layout',
    resolveId:id=>id===fixture ? fixture : undefined,
    load(id) {
      if(id===path('./game-registry.ts')) return `export {meta} from './games/lift-lobby/src/meta'; import {meta} from './games/lift-lobby/src/meta'; export const gameMetas=[meta];`;
      if(id===path('./shell-images.ts')) return `export const shellPictures={}, shellPicturesReady=()=>true, preloadShellPictures=async()=>{}, selectedJobPhoto=()=>({src:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='});`;
      if(id===fixture) return `import {render} from 'preact';
        import {createRoom,initialPicker} from '@kaki/platform';
        import {GamePicker} from './picker-route';
        import {gameMetas} from './game-registry';
        import {STAGES} from './games/lift-lobby/src/stages';
        const room=createRoom();
        window.selectJob = value => render(<GamePicker state={{...initialPicker(gameMetas),focus:'lift-lobby',screen:'start'}} room={room} setup={{screen:'choice',teamsOffered:true,settings:{fields:[{id:'stage',label:'Job',kind:'choice',options:STAGES.map(s=>({value:s.id,label:s.id+'. '+s.name,chosen:s.id===value}))}]}}}/>,document.body);
        window.selectJob(1);`;
      return undefined;
    },
  }], build:{write:false,lib:{entry:fixture,formats:['es']},rolldownOptions:{output:{codeSplitting:false}}} });
  const bundle=Array.isArray(result)?result[0]:result;
  if(!bundle || !('output' in bundle)) throw Error('Missing job board fixture');
  const script=bundle.output.find(file=>file.type==='chunk');
  if(!script) throw Error('Missing fixture script');
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const file of ['../../../packages/ui/tokens.css','./style.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
    for(const asset of bundle.output) if(asset.type==='asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({content:String(asset.source)});
    await page.addScriptTag({type:'module',content:script.code});
    for(const [width,height] of [[1920,1080],[1280,720]] as const) {
      await page.setViewportSize({width,height});
      await page.evaluate(width=>{document.documentElement.style.setProperty('--screen-scale',String(width/1920));},width);
      const cards=page.locator('.ll-job-card');
      await expect.poll(()=>cards.count()).toBe(stages.length);
      for(const stage of stages) {
        await page.evaluate(n=>{(Reflect.get(window,'selectJob') as (v:number)=>void)(n);},stage.id);
        expect(await page.locator('.ll-job-card[aria-current=true]').innerText()).toBe(String(stage.id)+'. '+stage.name);
      }
      const visible=await cards.evaluateAll(nodes=>nodes.every(node=>{
        const box=node.getBoundingClientRect(),photo=node.querySelector('img')?.getBoundingClientRect();
        const caption=node.querySelector('span');
        if(!caption || caption.scrollWidth>caption.clientWidth+1 || caption.getBoundingClientRect().bottom>box.bottom+1) return false;
        return box.left>=0 && box.right<=innerWidth+1 && box.bottom<=innerHeight+1 && box.top>=0 && photo && photo.height>20;
      }));
      expect(visible).toBe(true);
    }
  } finally {await browser.close();}
},60000);
