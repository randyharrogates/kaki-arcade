import { displayedCamera, followCrew } from './follow-camera';
import { PLAYER_COLOURS } from '@kaki/ui';
import { equipmentActive } from '../src/service-equipment';
import { getStage, FURNITURE } from '../src/stages';
import { floorHeight, transformPoint } from '../src/volume';
import { eventsOf } from '../src/feedback';
import type { Arena } from '../src/types';
import type { RoomArt } from './artwork';
import { cargoCorners,dollyOffset,openEnd,returningSeatScale } from './carry-cues';
import { foldPhase, makePropMotion } from './prop-motion';
import { makeFootwork } from './footwork';
import { crewIndex } from './crew-motion';
import { makeMotion, loadPose } from './motion';
import type { Joint } from './motion';
import { add, clearQueue, device, white } from './gpu';
import type { Queue } from './gpu';
import { venueForceMuted } from '../src/venue-forces';
import { makeVenueForce } from './venue-forces';
import { makeDistrictMachinery } from './district-machinery';
import { makeStageFixtures } from './stage-fixtures';
import { makeLandmark } from './venue-motion';
import { gameCamera, makeTransforms, origin, stageSun } from './transforms';
import type { Vector } from './transforms';

const colour=(hex:string):Vector=>[0,2,4].map(i=>parseInt(hex.slice(i+1,i+3),16)/255) as [number,number,number];
const seat=PLAYER_COLOURS.map(p=>colour(p.colour));
const fur=['855134','282d32','946b46','ca7e43','86684e','795747','403c35','67784b'].map(s=>colour('#'+s));
const jacket=['408d8d','d77741','9f6350','4c78a4','738355','527b72','bb9755','806d92'].map(s=>colour('#'+s));
const blue:Vector=[.13,.29,.36], dark:Vector=[.10,.12,.14], gold:Vector=[.94,.70,.21], paper:Vector=[.98,.94,.83];
const scaled=(v:Vector,s:number):Vector=>[v[0]*s,v[1]*s,v[2]*s];
const {basis,pose,rod}=makeTransforms();
const digits=['','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg'];
const bars=[
  [0,.50,.27,.065],[.27,.25,.065,.22],[.27,-.25,.065,.22],[0,-.50,.27,.065],
  [-.27,-.25,.065,.22],[-.27,.25,.065,.22],[0,0,.27,.065],
] as const;
function marker(q:Queue,p:Joint,id:number,r:number,connected:boolean,camera:typeof gameCamera) {
  const {right:cameraRight,up:cameraUp,eye:cameraEye}=camera;
  const face=(x:number,y:number,offset:number,w:number,h:number,depth:number)=>basis(
    scaled(cameraRight,w),scaled(cameraUp,h),scaled(cameraEye,depth),{
      x:p.x+cameraRight[0]*x+cameraUp[0]*y+cameraEye[0]*offset,
      y:p.y+cameraRight[1]*x+cameraUp[1]*y+cameraEye[1]*offset,
      z:p.z+cameraUp[2]*y+cameraEye[2]*offset});
  // Concentric discs and high-contrast seven-segment numerals are GPU instances.
  add(q,'round',face(0,0,0,r,r,.012),dark,true);
  add(q,'round',face(0,0,.028,r*.86,r*.86,.012),connected ? seat[id-1]??white : paper,true);
  bars.forEach(([x,y,w,h],i)=>{
    if(digits[id]?.includes('abcdefg'.charAt(i))) add(q,'block',face(x*r,y*r,.05,w*r,h*r,.008),dark,true);
  });
}

/** Fit a native-pixel 16:9 room inside object-fit:contain, bounded independently of the baked artwork dimensions. */
export function roomRasterWidth(width:number,height:number,dpr:number) {
  if(width<=0 || height<=0) return 1920;
  const displayed=Math.min(width,height*16/9)*dpr;
  const target=Math.min(displayed,3840);
  return Math.max(16,Math.ceil(target/16)*16);
}

export function makeScene(canvas:HTMLCanvasElement,assets:RoomArt,stage:number,lower:boolean,split:boolean|'quadrant',inspectionCamera?:typeof gameCamera,initialRasterWidth=1920) {
  const camera=inspectionCamera??gameCamera;
  canvas.width=initialRasterWidth; canvas.height=canvas.width*9/16;
  function resize() {
    const bounds=canvas.getBoundingClientRect();
    if(bounds.width<=0 || bounds.height<=0) return false;
    const width=roomRasterWidth(bounds.width,bounds.height,window.devicePixelRatio||1);
    if(width===canvas.width) return false;
    canvas.width=width;canvas.height=width*9/16;
    return true;
  }
  resize();
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});
  if(!gl) throw new Error('Shift House requires a WebGL 2 graphics context.');
  const job=getStage(stage);
  const field=job.field,sunView=stageSun(field),stageMesh='stage-'+String(job.id);
  const scenery:Queue=new Map();add(scenery,stageMesh,pose(origin));
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=preference.matches,motion=makeMotion(reduced),follow=followCrew(reduced,field,split==='quadrant');
  const props=makePropMotion(job);
  const footwork=makeFootwork(()=>preference.matches,lower);
  let gpu=device(gl,assets.meshes,lower,sunView,stage);
  let previous:Arena|undefined,lastTick=-1,dead=false;
  let latest:Arena|undefined,latestTick=0;
  function lost(event:Event) { event.preventDefault();canvas.dataset.liftRenderer='restoring'; }
  function restored() {
    if(dead || !gl) return;
    gpu=device(gl,assets.meshes,lower,sunView,stage);
    previous=undefined;
    if(latest) draw(latest,latestTick);
  }
  function changedMotion() {
    reduced=preference.matches;motion=makeMotion(reduced);follow=followCrew(reduced,field,split==='quadrant');
    previous=undefined;
    if(latest) draw(latest,latestTick);
  }
  preference.addEventListener('change',changedMotion);
  function changedSize() {
    if(dead || !resize()) return;
    previous=undefined;
    if(latest) draw(latest,latestTick);
  }
  const observer=new ResizeObserver(changedSize);
  // Device-pixel observation also catches a window moved between displays with different density.
  try {observer.observe(canvas,{box:'device-pixel-content-box'});}
  catch {observer.observe(canvas);}
  window.addEventListener('resize',changedSize);
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',restored);
  const solid:Queue=new Map(),labels:Queue=new Map(),effects:Queue=new Map();
  if(job.id===9) {
    const truck=job.truck;
    const line={x:truck.x+truck.w*.56,y:truck.y+truck.h/2,z:floorHeight({x:truck.x+truck.w*.56,y:truck.y+truck.h/2},job)+.025};
    add(scenery,'route-block',pose(line,0,0,0,.045,truck.h*.47,.016),gold);
  }
  const venueHazard=makeVenueForce(scenery,solid,job);
  const fixtures=makeStageFixtures(scenery,solid,job);
  const district=makeDistrictMachinery(scenery,solid,job);
  const landmark=makeLandmark(solid,job.id,job.landmark);
  function draw(arena:Arena,tick:number) {
    if(dead || !gl) return;
    latest=arena;latestTick=tick;
    if(gl.isContextLost() || (previous===arena && tick===lastTick)) return;
    clearQueue(solid);clearQueue(labels);clearQueue(effects);
    const line=(a:Joint,b:Joint,r:number,c:Vector)=>{add(solid,'round',rod(a,b,r),c);};
    const highlight=(a:Joint,b:Joint,r:number)=>{
      add(labels,'round',rod(a,b,r*1.7),dark,true);
      add(labels,'round',rod(a,b,r),gold,true);
    };
    const pane=job.breakawayPane;
    if(pane) {
      const {x,y,h,height}=pane;
      const age=arena.glassBrokenAt===undefined ? -1 : tick-arena.glassBrokenAt;
      if(age<0) {
        add(solid,'block',pose({x,y,z:height/2},0,0,0,.045,h/2,height/2),[.40,.78,.80]);
        for(const side of [-1,1]) {
          const face=x+side*.055;
          line({x:face,y:y-h*.5,z:height},{x:face,y:y+h*.5,z:height},.034,blue);
          for(let i=-1;i<=1;i++) {
            line({x:face,y:y+i*.56-.15,z:.60},{x:face,y:y+i*.56+.15,z:1.02},.055,gold);
            line({x:face,y:y+i*.56-.15,z:1.17},{x:face,y:y+i*.56+.07,z:1.47},.023,paper);
          }
        }
      } else {
        // Frosted fragments tumble out, then settle outside the walkable opening.
        const time=reduced ? 1 : Math.max(0,Math.min(1,age/28));
        for(let i=0;i<10;i++) {
          const side=i%2 ? 1 : -1;
          const fraction=(i+.5)/10;
          const z=.035+(1-time)*(.35+fraction)+Math.sin(time*Math.PI)*(.25+fraction*.32);
          add(effects,'block',pose({x:x+side*time*(.30+.6*fraction),y:y+(fraction-.5)*h,z},
            i*.9+time,0,1.3*(1-time),.038,.08,.023),[.44,.77,.76]);
        }
      }
    }
    const events=eventsOf(arena);
    if(job.fold) {
      const phase=foldPhase(arena,tick,reduced);
      add(solid,'fold-'+String(phase),pose({x:job.fold.x+job.fold.w/2,y:job.fold.y+job.fold.h/2,z:0}));
    }
    for (const item of arena.items) {
      const {z,mode,opacity}=loadPose(arena,item,tick);
      if(opacity<=0) continue;
      const transform={...item,z};
      const model=item.signature ? 'venue-cargo-'+String(job.id) : 'furniture-'+item.kind;
      add(solid,model,pose(transform,item.angle,item.pitch,item.roll),white,false,opacity);
      const at=(x:number,y:number,h:number)=>transformPoint(transform,x,y,h);
      const locked=job.id===6 && item.kind==='piano' && arena.items.some(i=>i.kind==='table'&&!i.delivered);
      const inHoist=arena.stockHoist?.item===item.id && !arena.stockHoist.returning;
      if(!item.fall && cargoCorners(item,locked || inHoist)) {
        // Keep the floor marks below the furniture. The dark backing holds their shape
        // on pale venue floors and all four corners read from either side of the room.
        for(const sx of [-1,1]) for(const sy of [-1,1]) {
          const x=sx*(item.w/2+.12),y=sy*(item.h/2+.12);
          const length=Math.min(item.w,item.h)*.34;
          for(const backing of [true,false]) {
            const z=backing ? .032 : .065,edge=backing ? .080 : .048;
            const ink=backing ? dark : gold;
            add(effects,'block',pose(at(x-sx*length/2,y,z),item.angle,0,0,length/2+edge,edge,.012),ink,true);
            add(effects,'block',pose(at(x,y-sy*length/2,z),item.angle,0,0,edge,length/2+edge,.012),ink,true);
          }
        }
      }
      if(!item.signature) props.cargo(solid,arena,item,transform,tick,reduced,opacity,!item.fall && (mode==='floor'||mode==='waiting'));
      if(mode==='dolly') {
        const offset=dollyOffset(arena,item,tick,reduced);
        const floor=floorHeight(item,job);
        const dolly=(x:number,y:number,z:number)=>transformPoint({...item,z:floor,pitch:0,roll:0},x,y+offset,z);
        add(solid,'block',pose(dolly(0,0,.17),item.angle,0,0,item.w*.37,item.h*.53,.055),dark);
        add(solid,'block',pose(dolly(0,0,.224),item.angle,0,0,item.w*.36,item.h*.52,.014),gold);
        for(const x of [-1,1]) add(solid,'block',pose(dolly(x*item.w*.21,0,.241),item.angle,0,0,.08,item.h*.46,.01),blue);
        for(const x of [-1,1]) for(const y of [-1,1])
          add(solid,'round',pose(dolly(x*item.w*.29,y*item.h*.54,.085),item.angle,0,0,.085,.055,.085),dark);
      }
      if(!item.fall && !item.delivered && FURNITURE[item.kind].heavy && !locked) for(const end of [-1,1]) {
        const x=end*item.w/2;
        line(at(x,-.16,.52),at(x,.16,.52),.040,dark);
        line(at(x+end*.025,-.115,.532),at(x+end*.025,.115,.532),.022,paper);
        if(mode==='waiting' && openEnd(arena,item)===end) {
            const breath=reduced ? .5 : (1+Math.cos(tick*Math.PI/24))*.5;
            const plane=x+end*.095;
            for(const side of [-1,1]) highlight(at(plane,side*.16,.94+breath*.10),at(plane,0,.77+breath*.10),.032);
            for(const side of [-1,1]) {
              const y=side*(.24+.055*breath);
              line(at(plane,y,.42),at(plane,y,.65),.033,gold);
              line(at(plane,y,.65),at(plane,y-side*.09,.65),.033,gold);
            }
        }
      }
      if(job.wet && !equipmentActive(arena,tick) && !reduced && FURNITURE[item.kind].rolls && item.z<.06 && mode!=='carried') {
        const speed=Math.hypot(item.vx,item.vy),wet=job.wet;
        if(speed>.012 && item.x>wet.x && item.x<wet.x+wet.w && item.y>wet.y && item.y<wet.y+wet.h) {
          const dx=item.vx/speed,dy=item.vy/speed;
          for(const sign of [-1,1]) {
            const a={x:item.x-sign*dy*item.h*.34,y:item.y+sign*dx*item.h*.34,z:.045};
            line(a,{x:a.x-dx*Math.min(1,speed*12),y:a.y-dy*Math.min(1,speed*12),z:a.z},.025,paper);
          }
        }
      }
    }
    const view=inspectionCamera?.matrix??follow(arena,tick);
    // Keep seat numbers readable at the wider scale of a separated crew.
    const markerZoom=inspectionCamera?1:Math.max(1,(gameCamera.matrix[0]??1)/(view[0]??1));
    for(const mover of arena.movers) {
      const rig=motion(arena,mover,tick,job.id),index=crewIndex(mover),yaw=rig.angle-Math.PI/2;
      const lean=mover.fall ? {pitch:0,roll:0} : footwork.update(arena,mover,rig,tick,yaw);
      add(solid,'trunk-'+String(index),pose(rig.center,yaw+(rig.torsoTurn??0),lean.pitch,lean.roll));
      for (const side of [0,1] as const) {
        const leg=rig.legs[side],arm=rig.arms[side];
        line(leg.root,leg.bend,.093,blue);line(leg.bend,{...leg.tip,z:leg.tip.z+.14},.069,dark);
        add(solid,'boot',pose(leg.tip,yaw));
        line(arm.root,arm.bend,.105,jacket[index]??paper);line(arm.bend,arm.tip,.070,fur[index]??paper);
        add(solid,'glove-'+(side===0?'left':'right')+'-'+(arm.open?'open':'closed'),pose(arm.tip,yaw));
      }
      const rejoined='rejoinedAt' in mover && typeof mover.rejoinedAt==='number' ? mover.rejoinedAt : undefined;
      const markerRadius=(split ? .25 : .19)*markerZoom;
      const scale=returningSeatScale(rejoined,mover.connected,tick,reduced);
      marker(labels,{...rig.center,z:mover.fall?Math.max(.42,rig.center.z+2.05):rig.center.z+2.05},mover.seat,markerRadius*scale,mover.connected,camera);
    }
    footwork.draw(tick,p=>{add(effects,'round',pose(p,0,0,0,p.radius,p.radius*.78,p.radius*.63),paper,false,p.opacity);});
    props.fixtures(solid,arena,tick,reduced);
    const hit=events.findLast(e=>e.kind==='impact');
    for(const item of arena.items) if(item.snag) {
      const contact=item.snag;
      const age=tick-contact.tick;
      const flash=reduced ? 0 : Math.max(0,1-age/14);
      for(const s of [-1,1]) highlight({x:contact.x,y:contact.y,z:contact.z+.045},
        {x:contact.x+s*(.145+flash*.12),y:contact.y,z:contact.z+.22+flash*.14},.035);
    }
    if(hit && hit.snag===undefined && tick-hit.tick<20) for(const s of [-1,0,1])
      line({x:hit.x+s*.07,y:hit.y,z:.52},{x:hit.x+s*.23,y:hit.y,z:.75},.029,gold);
    fixtures(arena,tick,reduced);
    venueHazard(tick,reduced,venueForceMuted(arena,tick));
    landmark(arena,tick,reduced);
    district(arena,tick,reduced);
    const count=gpu.render(scenery,solid,labels,view,effects);
    displayedCamera.set(canvas,view);
    if(canvas.dataset.liftRenderer!=='webgl2') canvas.dataset.liftRenderer='webgl2';
    if(canvas.dataset.liftStage!==String(stage)) canvas.dataset.liftStage=String(stage);
    canvas.dataset.liftTick=String(tick);
    if(canvas.dataset.liftTriangles!==String(count)) canvas.dataset.liftTriangles=String(count);
    previous=arena;lastTick=tick;
  }
  return Object.assign(draw,{dispose() {
    dead=true;preference.removeEventListener('change',changedMotion);displayedCamera.delete(canvas);observer.disconnect();window.removeEventListener('resize',changedSize);
    canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('webglcontextrestored',restored);
    gpu.dispose();gl.getExtension('WEBGL_lose_context')?.loseContext();
  }});
}
