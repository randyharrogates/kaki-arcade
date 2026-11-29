/** Run from the checkout after exporting the Blender models.
 * node tools/lift-lobby/stage-photos.ts <scratch-output-directory>
 * Pass --routes for two traffic positions per job plus the staircase/landing.
 * The board and gallery show the whole floor and lorry. Companion close-ups show
 * the location's own workshop, including its moving installation and cargo.
 */
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, mkdtemp, readFile, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, extname, join, resolve} from 'node:path';
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {chromium,type Page} from 'playwright';

import jobs from '../../apps/web/src/games/lift-lobby/src/stages.json' with {type:'json'};

type Shot='stage'|'workshop'|'traffic-start'|'traffic-crossing'|'stairs'|'hidden-door'|'secret-room'|'equipment';
interface Studio {photograph(id:number,shot:Shot,lower?:boolean):Promise<boolean>}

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
import {initLift,advanceLift} from '${src}/src/rules';
import {trafficRoutes} from '${src}/src/traffic';
import {staircase} from '${src}/src/stairs';
import {secretDoor} from '${src}/src/secret-rooms';
import {printBelt,drainControl,runEquipment,printControl} from '${src}/src/service-equipment';
import {createTick} from '${join(root,'packages/platform/src/game/drive')}';
import {roomCamera,clipMatrix} from '${src}/host/transforms';

window.photograph=async(id,shot,lower=false)=>{
  const portrait=shot!=='stage';
  const stage=getStage(id),field=stage.field;
  const members=Array.from({length:4},(_,i)=>({id:'crew'+i,name:'Mover',seat:i+1,team:0,colour:'seat-'+(i+1)}));
  let state=initLift(members,{stage:id},false,{},0);
  const camera=roomCamera();
  const detail={x:stage.landmark.x-2.1,y:stage.landmark.y-2.0,w:6.7,h:5.5};
  let regions=portrait ? [detail] : stage.rooms;
  const routes=trafficRoutes(stage),stairs=staircase(stage);
  if(shot.startsWith('traffic')) {
    regions=routes.map(r=>({x:Math.min(r.start.x,r.end.x)-1.8,y:Math.min(r.start.y,r.end.y)-1.8,w:Math.abs(r.start.x-r.end.x)+3.6,h:Math.abs(r.start.y-r.end.y)+3.6}));
    const target=shot==='traffic-start' ? 0 : Math.floor(routes[0].period*.43);
    for(let t=0;t<target;t++) state=advanceLift(state,createTick());
  }
  if(shot==='stairs' && !stairs) return false;
  if(shot==='stairs' && stairs) {
    const end=stairs.run+stairs.landing,padding=stairs.width/2+1.2;
    regions=[{x:Math.min(stairs.x,stairs.x+stairs.dx*end)-padding,y:Math.min(stairs.y,stairs.y+stairs.dy*end)-padding,
      w:Math.abs(stairs.dx*end)+2*padding,h:Math.abs(stairs.dy*end)+2*padding}];
  }
  if(shot==='hidden-door' || shot==='secret-room') {
    const secret=secretDoor(stage);
    if(!secret) return false;
    const r=shot==='hidden-door'?secret.gate:secret.room;
    regions=[{x:r.x-1.3,y:r.y-1.3,w:r.w+2.6,h:r.h+2.6}];
    if(shot==='secret-room') Object.assign(state.arenas[0],{secretOpenedAt:0});
  }
  if(shot==='equipment') {
    if(id!==5 && id!==7) return false;
    const area=id===5?printBelt:stage.wet;
    regions=[{x:area.x-1.7,y:area.y-1.7,w:area.w+3.4,h:area.h+3.4}];
    runEquipment(stage,id===5?printControl:drainControl,state.arenas[0],30);
  }
  const points=regions.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.y,r.y+r.h].flatMap(y=>[0,2.45].map(z=>({x,y,z})))));
  const dot=(axis,p)=>axis[0]*p.x+axis[1]*p.y+axis[2]*p.z;
  const extent=axis=>{const p=points.map(v=>dot(axis,v));return [Math.min(...p),Math.max(...p)]};
  const [l,r]=extent(camera.right),[b,t]=extent(camera.up);
  const center={x:field.x+field.w/2,y:field.y+field.h/2,z:.8};
  const dx=(r+l)/2-dot(camera.right,center),dy=(t+b)/2-dot(camera.up,center);
  for(const [i,k] of ['x','y','z'].entries())center[k]+=camera.right[i]*dx+camera.up[i]*dy;
  const half=Math.max((r-l)/2,(t-b)*8/9)*(portrait?1.07:1.055);
  camera.matrix=clipMatrix(camera.right,camera.up,camera.eye,center,half,half*9/16,100);
  const draw=makeScene(document.querySelector('canvas'),await prepareArt(id),id,lower,false,camera);
  draw(state.arenas[0],shot.startsWith('traffic')?state.tick:42);
  return true;
};
</script>`);
const child=spawn(process.execPath,[vite,'build',scratch,'--outDir',join(scratch,'dist'),'--logLevel','error'],{stdio:'inherit'});
if ((await once(child,'close'))[0]!==0) throw new Error('Stage photograph build failed');
const browser=await chromium.launch({channel:'chrome'});
async function openStudio(page:Page) {
  await page.route('http://photo.local/**',async route=>{
    const name=new URL(route.request().url()).pathname.slice(1)||'index.html';
    const types:Record<string,string>={'.html':'text/html','.js':'text/javascript','.webp':'image/webp'};
    const type=types[extname(name)]??'application/octet-stream';
    await route.fulfill({contentType:type,body:await readFile(join(scratch,'dist',name))});
  });
  await page.goto('http://photo.local');await page.waitForFunction(()=>typeof (globalThis as unknown as Studio).photograph==='function');
}
try {
  const shots:Shot[]=process.argv.includes('--routes') ? ['traffic-start','traffic-crossing','stairs','hidden-door','secret-room','equipment'] : ['stage','workshop'];
  for(const {id} of jobs) for(const shot of shots) {
    const page=await browser.newPage({viewport:{width:1600,height:900}});
    try {
      await openStudio(page);
      const available=await page.evaluate(({id,shot})=>(globalThis as unknown as Studio).photograph(id,shot),{id,shot});
      if(available) await page.screenshot({path:join(out,shot+'-'+String(id)+'.png')});
    } finally {await page.close();}
  }
  if(process.argv.includes('--routes')) {
    const dimensions=[];
    for(const [width,height,dpr,lower] of [[3840,2160,1,false],[3840,2160,1,true],[1920,1080,2,false]] as const) {
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr});
      try {
        await openStudio(page);
        await page.evaluate(low=>(globalThis as unknown as Studio).photograph(2,'stairs',low),lower);
        const actual=await page.evaluate(()=>{
          const gl=document.querySelector('canvas')?.getContext('webgl2');
          if(!gl || gl.isContextLost()) throw Error('Missing live drawing buffer');
          return [gl.drawingBufferWidth,gl.drawingBufferHeight];
        });
        assert.deepEqual(actual,lower?[1920,1080]:[3840,2160]);
        dimensions.push({css:[width,height],dpr,detail:lower?'lower':'normal',drawingBuffer:actual});
        if(!lower && dpr===1) await page.screenshot({path:join(out,'stairs-native-4k.png')});
      } finally {await page.close();}
    }
    await writeFile(join(out,'render-buffers.json'),JSON.stringify(dimensions,null,2)+'\n');
  }
} finally {await browser.close();}
