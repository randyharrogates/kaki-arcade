/** Run from the checkout after exporting the Blender models.
 * node tools/lift-lobby/stage-photos.ts <scratch-output-directory>
 * Pass --routes for two traffic positions per job plus the staircase/landing.
 * Pass --districts for a view of each playable expansion and a close-up of its dispatch control.
 * Pass --falls for close-ups and a gameplay-sized race pane from recorded controller inputs.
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

type Shot='district-plan'|'district-control'|'rooftop'|'weather-warning'|'weather-active'|'stage'|'workshop'|'traffic-start'|'traffic-crossing'|'stairs'|'hidden-door'|'secret-room'|'equipment'|'fall-edge'|'fall-drop'|'fall-bottom'|'fall-return'|'fall-split';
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
import {districtFor} from '${src}/src/districts';
import {makeScene} from '${src}/host/scene';
import {prepareArt} from '${src}/host/artwork';
import {FALL_TICKS,fallHazard} from '${src}/src/falls';
import fallRoutes from '${src}/src/fall-routes.fixture.json';
import {recordedFrames} from '${join(root,'tools/lift-lobby/replay')}';
import {followCrew} from '${src}/host/follow-camera';
import {getStage} from '${src}/src/stages';
import {initLift,advanceLift} from '${src}/src/rules';
import {venueForce,forcePhase} from '${src}/src/venue-forces';
import {trafficRoutes} from '${src}/src/traffic';
import crewRoutes from '${src}/src/crew-routes.fixture.json';
import {staircase,roofFlight} from '${src}/src/stairs';
import {secretDoor} from '${src}/src/secret-rooms';
import {printBelt,drainControl,runEquipment,printControl} from '${src}/src/service-equipment';
import {createTick} from '${join(root,'packages/platform/src/game/drive')}';
import {roomCamera,clipMatrix} from '${src}/host/transforms';

window.photograph=async(id,shot,lower=false)=>{
  const portrait=shot!=='stage';
  const stage=getStage(id),field=stage.field;
  const replay=shot.startsWith('fall-');
  const members=replay||shot==='rooftop' ? [{id:'p1',name:'Mover',seat:1,colour:'seat-1'}] : Array.from({length:4},(_,i)=>({id:'crew'+i,name:'Mover',seat:i+1,team:0,colour:'seat-'+(i+1)}));
  let state=initLift(members,{stage:id},false,{},0);
  const camera=roomCamera();
  const detail={x:stage.landmark.x-2.1,y:stage.landmark.y-2.0,w:6.7,h:5.5};
  let regions=portrait ? [detail] : stage.rooms;
  const routes=trafficRoutes(stage),stairs=staircase(stage);
  const weather=shot.startsWith('weather-');
  if(shot.startsWith('district-')) {
    const district=districtFor(stage);
    const mover=state.arenas[0].movers[0];
    Object.assign(mover,{x:district.control.x,y:district.control.y,z:0});
    regions=district.rooms;
    if(shot==='district-control') {
      const frames=new Map([[mover.id,{seq:1,axes:[0,0,0,0],pressed:1<<5,held:0,released:0,age:0}]]);
      state=advanceLift(state,createTick({frames}));
      for(let t=0;t<20;t++) state=advanceLift(state,createTick());
      const stations=[district.control,district.work,district.exit];
      regions=stations.map(p=>({x:p.x-2,y:p.y-2,w:4,h:4}));
    }
  }
  if(weather) {
    const site=venueForce(stage);
    if(!site) return false;
    // Stand beside the marked strip, underneath a gallery when the force is at floor level.
    // The live renderer then applies the same cutaway as it does for an approaching crew.
    const observer=state.arenas[0].movers[0];
    Object.assign(observer,{x:site.x+site.dx*.75-site.dy*(site.width/2+.28),
      y:site.y+site.dy*.75+site.dx*(site.width/2+.28),z:0});
    const phase=shot==='weather-warning'?'warning':'active';
    const sample=Array.from({length:site.period},(_,i)=>i).find(i=>{
      const moment=forcePhase(site,i);
      return moment.state===phase && moment.progress>=.38;
    });
    if(sample===undefined) throw Error('Missing '+phase+' in job '+id);
    for(let tick=0;tick<sample;tick++) state=advanceLift(state,createTick());
    const span=Math.max(site.length,site.width)+3.5;
    regions=[{x:site.x+site.dx*site.length/2-span/2,y:site.y+site.dy*site.length/2-span/2,w:span,h:span}];
  }
  if(shot==='rooftop') {
    const roof=roofFlight(stage);
    if(!roof) return false;
    const route=crewRoutes.find(r=>r.stage===id && r.crew===1);
    for(const frames of recordedFrames(route)){
      state=advanceLift(state,createTick({frames}));
      if(state.tick===(id===2?1888:6656)) break;
    }
    for(let step=0;step<(id===2?66:54);step++) {
      state=advanceLift(state,createTick({frames:new Map([['p1',{seq:0,axes:[0,roof.dy,0,0],pressed:0,held:0,released:0,age:0}]])}));
    }
    if(state.arenas[0].movers[0].z!==roof.base+roof.rise) throw Error('Rooftop route did not summit');
    const span=roof.run+roof.landing;
    regions=[{x:Math.min(roof.x,roof.x+span*roof.dx)-3,y:Math.min(roof.y,roof.y+span*roof.dy)-2,w:Math.abs(span*roof.dx)+6,h:Math.abs(span*roof.dy)+4}];
  }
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
  let follow;
  if(replay) {
    const hazard=fallHazard(stage),route=fallRoutes.find(r=>r.stage===id);
    if(!hazard || !route) return false;
    const r=hazard.rect, margin=1.45;
    regions=[{x:r.x-margin,y:r.y-margin,w:r.w+2*margin,h:r.h+2*margin}];
    const track=followCrew(false,field,true);
    let since,found=false;
    for(const frames of recordedFrames(route)) {
      const previous=state;
      state=advanceLift(state,createTick({frames}));
      const arena=state.arenas[0];
      follow=track(arena,state.tick);
      const actor=hazard.kind==='pit'?arena.items.find(i=>i.fall):arena.movers[0];
      if(actor?.fall && since===undefined) since=state.tick;
      if(since===undefined) continue;
      const age=state.tick-since;
      if(shot==='fall-edge') {state=previous;found=true;break;}
      if((shot==='fall-drop'||shot==='fall-split') && age===14 || shot==='fall-bottom' && age===40 ||
          shot==='fall-return' && age===FALL_TICKS) {found=true;break;}
    }
    if(!found) throw Error('Recorded fall missing for '+id+' '+shot);
  }
  const points=regions.flatMap(r=>[r.x,r.x+r.w].flatMap(x=>[r.y,r.y+r.h].flatMap(y=>[0,shot==='rooftop'?5.8:2.45].map(z=>({x,y,z})))));
  const dot=(axis,p)=>axis[0]*p.x+axis[1]*p.y+axis[2]*p.z;
  const extent=axis=>{const p=points.map(v=>dot(axis,v));return [Math.min(...p),Math.max(...p)]};
  const [l,r]=extent(camera.right),[b,t]=extent(camera.up);
  const center={x:field.x+field.w/2,y:field.y+field.h/2,z:.8};
  const dx=(r+l)/2-dot(camera.right,center),dy=(t+b)/2-dot(camera.up,center);
  for(const [i,k] of ['x','y','z'].entries())center[k]+=camera.right[i]*dx+camera.up[i]*dy;
  const half=Math.max((r-l)/2,(t-b)*8/9)*(portrait?1.07:1.055);
  camera.matrix=clipMatrix(camera.right,camera.up,camera.eye,center,half,half*9/16,100);
  if(shot==='fall-split') camera.matrix=follow;
  const draw=makeScene(document.querySelector('canvas'),await prepareArt(id),id,lower,shot==='fall-split'?'quadrant':false,camera);
  draw(state.arenas[0],shot.startsWith('traffic')||replay||weather||shot.startsWith('district-')||shot==='rooftop'?state.tick:42);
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
  const falls=process.argv.includes('--falls');
  const selected=process.argv.find(arg=>arg.startsWith('--job='))?.slice(6);
  const jobsToDraw=jobs.filter(job=>(!falls || job.id===7 || job.id===8) && (!selected || String(job.id)===selected));
  const shots:Shot[]=process.argv.includes('--districts') ? ['district-plan','district-control'] : process.argv.includes('--weather') ? ['weather-warning','weather-active','rooftop'] : falls ? ['fall-edge','fall-drop','fall-bottom','fall-return','fall-split'] : process.argv.includes('--routes') ? ['traffic-start','traffic-crossing','stairs','hidden-door','secret-room','equipment'] : ['stage','workshop'];
  for(const {id} of jobsToDraw) for(const shot of shots) {
    const viewport=shot==='fall-split'?{width:640,height:360}:{width:1600,height:900};
    const page=await browser.newPage({viewport});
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
        assert.deepEqual(actual,[3840,2160]);
        dimensions.push({css:[width,height],dpr,detail:lower?'lower':'normal',drawingBuffer:actual});
        if(!lower && dpr===1) await page.screenshot({path:join(out,'stairs-native-4k.png')});
      } finally {await page.close();}
    }
    await writeFile(join(out,'render-buffers.json'),JSON.stringify(dimensions,null,2)+'\n');
  }
} finally {await browser.close();}
