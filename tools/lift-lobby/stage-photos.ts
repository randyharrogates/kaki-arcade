/** Run from the checkout after exporting the Blender models.
 * node tools/lift-lobby/stage-photos.ts <scratch-output-directory>
 * The board and gallery show the whole floor and lorry. Companion close-ups show
 * the location's own workshop, including its moving installation and cargo.
 */
import {createRequire} from 'node:module';
import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, extname, join, resolve} from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

import jobs from '../../apps/web/src/games/lift-lobby/src/stages.json' with {type:'json'};

interface Studio {photograph(id:number,portrait:boolean):Promise<void>}

const root=process.cwd(), destination=process.argv[2];
if (!destination) throw new Error('Specify the output directory for the stage photos');
const out=resolve(destination),web=createRequire(join(root,'apps/web/package.json'));
const vite=join(dirname(web.resolve('vite/package.json')),'bin/vite.js');
const src=join(root,'apps/web/src/games/lift-lobby');
const scratch=await mkdtemp(join(tmpdir(),'ll-room-photos-'));
await mkdir(out,{recursive:true});
await writeFile(join(scratch,'index.html'),`<!doctype html><meta charset="utf-8">
<style>*{margin:0}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>
<script type="module">
import {makeScene} from '${src}/host/scene';
import {prepareArt} from '${src}/host/artwork';
import {getStage} from '${src}/src/stages';
import {initLift} from '${src}/src/rules';
import {roomCamera,clipMatrix} from '${src}/host/transforms';

window.photograph=async(id,portrait)=>{
  const stage=getStage(id),field=stage.field;
  const members=Array.from({length:4},(_,i)=>({id:'crew'+i,name:'Mover',seat:i+1,team:0,colour:'seat-'+(i+1)}));
  const state=initLift(members,{stage:id},false,{},0);
  const camera=roomCamera();
  const detail={x:stage.landmark.x-2.1,y:stage.landmark.y-2.0,w:6.7,h:5.5};
  const regions=portrait ? [detail] : stage.rooms;
  const points=regions.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.y,r.y+r.h].flatMap(y=>[0,2.45].map(z=>({x,y,z})))));
  const dot=(axis,p)=>axis[0]*p.x+axis[1]*p.y+axis[2]*p.z;
  const extent=axis=>{const p=points.map(v=>dot(axis,v));return [Math.min(...p),Math.max(...p)]};
  const [l,r]=extent(camera.right),[b,t]=extent(camera.up);
  const center={x:field.x+field.w/2,y:field.y+field.h/2,z:.8};
  const dx=(r+l)/2-dot(camera.right,center),dy=(t+b)/2-dot(camera.up,center);
  for(const [i,k] of ['x','y','z'].entries())center[k]+=camera.right[i]*dx+camera.up[i]*dy;
  const half=Math.max((r-l)/2,(t-b)*8/9)*(portrait?1.07:1.055);
  camera.matrix=clipMatrix(camera.right,camera.up,camera.eye,center,half,half*9/16,100);
  const draw=makeScene(document.querySelector('canvas'),await prepareArt(id),id,false,false,camera);
  draw(state.arenas[0],42);
};
</script>`);
const child=spawn(process.execPath,[vite,'build',scratch,'--outDir',join(scratch,'dist'),'--logLevel','error'],{stdio:'inherit'});
if ((await once(child,'close'))[0]!==0) throw new Error('Stage photograph build failed');
const browser=await chromium.launch({channel:'chrome'});
try {
  for(const {id} of jobs) for(const portrait of [false,true]) {
    const page=await browser.newPage({viewport:{width:1600,height:900}});
    try {
      await page.route('http://photo.local/**',async route=>{
        const name=new URL(route.request().url()).pathname.slice(1)||'index.html';
        const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.webp':'image/webp'};
        const type=types[extname(name)]??'application/octet-stream';
        await route.fulfill({contentType:type,body:await readFile(join(scratch,'dist',name))});
      });
      await page.goto('http://photo.local');await page.waitForFunction(()=>typeof (globalThis as unknown as Studio).photograph==='function');
      await page.evaluate(({id,portrait})=>(globalThis as unknown as Studio).photograph(id,portrait),{id,portrait});
      await page.screenshot({path:join(out,(portrait?'workshop-':'stage-')+String(id)+'.png')});
    } finally {await page.close();}
  }
} finally {await browser.close();}
