import {frontage} from './district-frontages';
import type {FreightDistrict} from '../src/districts';
import type {Rect,Stage} from '../src/stages';
import {brass,districtPalette,districtParts,iron,porcelain,steel,type DistrictParts} from './district-art';
import type {Queue} from './gpu';
import type {Vector} from './transforms';

type Edge='north'|'south'|'west'|'east';
function outline(room:Rect,rooms:Stage['rooms'],side:Edge) {
  const horizontal=side==='north'||side==='south';
  const key=horizontal?'x':'y',span=horizontal?'w':'h';
  const other=horizontal?'y':'x',width=horizontal?'h':'w';
  const start=room[key],end=start+room[span];
  const outer=side==='north'||side==='west' ? room[other]-.03 : room[other]+room[width]+.03;
  const overlaps=rooms.filter(r=>outer>r[other] && outer<r[other]+r[width] && r[key]<end && r[key]+r[span]>start);
  const cuts=[...new Set([start,end,...overlaps.flatMap(r=>[Math.max(start,r[key]),Math.min(end,r[key]+r[span])])])].sort((a,b)=>a-b);
  return cuts.slice(1).flatMap((b,i)=>{
    const a=cuts[i]??b,m=(a+b)/2;
    return b-a>.08 && !overlaps.some(r=>r[key]<m && r[key]+r[span]>m) ? [{a,b}] : [];
  });
}

function wallDetails(p:DistrictParts,id:number,length:number,paint:Vector) {
  const modules=Math.max(1,Math.floor(length/3));
  // Cutaway wall modules are set behind the floor edge. The narrow fascia is visible
  // from a four-crew camera; an eye-level rail never crosses an entrance.
  p.box(0,-.14,.42,length,.22,.84,paint);
  p.box(0,-.14,.86,length+.05,.29,.10,porcelain);
  for(let i=0;i<modules;i++) {
    const x=(i+.5)*length/modules-length/2,w=Math.min(2.2,length/modules*.79);
    if(id===1 || id===6 || id===10) {
      const bars=Math.max(1,Math.floor(w/.38));
      for(let j=0;j<bars;j++) p.box(x+(j+.5-bars/2)*w/bars,-.012,.50,.095,.05,.42,porcelain,0,0,id===6?.26:0);
    } else if(id===2 || id===4 || id===9) {
      p.box(x,-.012,.50,w,.1,.46,iron);
      for(let j=0;j<3;j++) p.box(x+(j-1)*w*.29,.044,.51,w*.18,.045,.30,j===1?brass:porcelain);
    } else if(id===3 || id===5 || id===7) {
      p.box(x,.002,.45,w,.065,.33,steel);
      for(let j=-1;j<=1;j++) p.box(x,.041,.46+j*.088,w*.75,.023,.038,iron);
    } else {
      p.bar(x-w*.43,.025,.17,x+w*.43,.025,.72,.07,brass);
      p.bar(x-w*.43,.026,.72,x+w*.43,.026,.17,.07,brass);
    }
  }
}
// Fitted fixtures occupy the matching collision rectangle. Tops are kept below the
// authored collision height so that a package resting on one still sits on its surface.
function workbench(p:DistrictParts,rect:Rect & {height:number},id:number,paint:Vector) {
  const d=Math.min(rect.w,rect.h),w=Math.max(rect.w,rect.h),h=rect.height;
  const tag=rect.tag.slice('district-'.length),wood:Vector=[.60,.42,.26];
  const bays=Math.max(1,Math.floor(w/1.3));
  const round=(x:number,y:number,z:number,width:number,depth:number,height:number,colour:Vector)=> { p.shape('district-round',x,y,z,width,depth,height,colour); };
  const box=(z:number,wRatio:number,dRatio:number,height:number,colour:Vector)=> { p.box(0,0,z,w*wRatio,d*dRatio,height,colour); };
  if(tag==='flower-bed'||tag==='floral-plinth'||tag==='produce-island'||tag==='bean-bin') {
    const flowers=id===6,base=h*(flowers?.50:.68);
    box(base/2,1,1,base,flowers?porcelain:wood);
    box(base-.035,1.01,1.015,.07,brass);
    for(let i=0;i<bays*2;i++) for(const side of [-1,1]) {
      const x=w*((i+.5)/(bays*2)-.5),y=side*d*.21;
      const width=Math.min(w/bays*.52,d*.58);
      round(x,y,(base+h)/2,width,d*.40,h-base,flowers?paint:id===4?(i%2?brass:paint):wood);
      if(flowers)round(x+.04,y,h-.08,width*.55,d*.29,.16,i%2?porcelain:brass);
    }
    return;
  }
  if(tag==='wash-trough') {
    box(h*.36,.96,.92,h*.72,steel);
    box(h*.74,1,1,h*.08,porcelain);
    for(let i=0;i<bays;i++) {
      const x=w*((i+.5)/bays-.5);
      p.box(x,0,h*.79,w/bays*.80,d*.77,.045,iron);
      p.bar(x,-d*.4,h*.76,x,-d*.4,h,.052,brass);
      p.bar(x,-d*.4,h,x,-d*.15,h,.052,brass);
    }
    return;
  }
  if(tag==='pigeonholes'||tag==='parcel-rack'||tag==='scenery-rack'||tag==='counterweights') {
    box(h/2,1,1,h,iron);
    for(let i=0;i<bays;i++) {
      const x=w*((i+.5)/bays-.5);
      for(const fraction of [.31,.72])p.box(x,d*.504,h*fraction,w/bays*.78,.028,h*.30,tag==='counterweights'?steel:paint);
      p.box(x,d*.524,h*.49,w/bays*.94,.08,.057,wood);
      if(tag==='scenery-rack')p.bar(x-w/bays*.32,d*.54,.1,x+w/bays*.32,d*.54,h-.1,.06,brass);
    }
    box(h-.04,1,1,.08,wood);return;
  }
  if(tag==='pressure-vessel'||tag==='pipe-bank'||tag==='paper-reel'||tag==='roast-hopper'||tag==='bamboo-stack') {
    box(.09,1,1,.18,iron);
    for(let i=0;i<bays;i++) {
      const x=w*((i+.5)/bays-.5),colour=id===5?porcelain:id===2||id===9?wood:steel;
      round(x,0,h*.55,w/bays*.96,d*.95,h*.90,colour);
      for(const side of [-1,1]) p.box(x+side*w/bays*.21,0,h*.40,.08,d*.92,h*.22,paint);
      p.box(x,0,h*.94,w/bays*.42,d*.36,h*.10,brass);
    }
    return;
  }
  if(tag==='platform-seat'||tag==='market-barrier') {
    for(const side of [-1,1])p.box(side*w*.33,0,h*.32,.16,d*.85,h*.64,iron);
    box(h*.65,1,1,h*.15,wood);
    p.box(0,-d*.35,h*.84,w,d*.19,h*.32,paint);return;
  }
  box(h/2,1,1,h,paint);
  box(h*.12,1,1,h*.13,iron);
  box(h-.045,1,1,.09,steel);
  for(let i=0;i<bays;i++) {
    const x=(i+.5)*w/bays-w/2,bay=w/bays;
    p.box(x,d/2+.01,h*.52,bay*.8,.027,h*.55,porcelain);
    p.box(x,d/2+.037,h*.67,bay*.29,.045,.05,iron);
  }
}

export function addDistrictFloor(queue:Queue,stage:Stage,district:FreightDistrict) {
  const world=districtParts(queue,{x:0,y:0},0,true);
  const {floor,paint}=districtPalette(stage.id);
  const seam:Vector=[floor[0]*.88,floor[1]*.88,floor[2]*.88];
  for(const d of district.doorways) {
    // Fill the cut through the original facade and mark the entrance with brass tread.
    world.box(d.x+d.w/2,d.y+d.h/2,-.18,d.w,d.h,.352,paint);
    const wide=d.w>d.h;
    for(const sign of [-1,1])world.box(d.x+d.w/2+sign*(wide?0:d.w*.19),d.y+d.h/2+sign*(wide?d.h*.19:0),.014,wide?d.w:.06,wide?.06:d.h,.026,brass);
  }
  const sites:{x:number;y:number;angle:number;priority:number}[]=[];
  for(const r of district.rooms) {
    const cx=r.x+r.w/2,cy=r.y+r.h/2;
    world.box(cx,cy,-.19,r.w,r.h,.38,floor);
    const boards=[1,2,6,8,10].includes(stage.id);
    const pitch=boards?1.15:2.35;
    for(let y=r.y+pitch;y<r.y+r.h-.04;y+=pitch)
      world.box(cx,y,.006,r.w,.031,.012,seam);
    if(!boards) for(let x=r.x+pitch;x<r.x+r.w-.04;x+=pitch)
      world.box(x,cy,.006,.031,r.h,.012,seam);
    for(const side of ['north','south','west','east'] as const) for(const {a,b} of outline(r,stage.rooms,side)) {
      const horizontal=side==='north'||side==='south',at=(a+b)/2;
      const x=horizontal?at:side==='west'?r.x:r.x+r.w;
      const y=horizontal?(side==='north'?r.y:r.y+r.h):at;
      const angle=side==='west'?-Math.PI/2:side==='east'?Math.PI/2:side==='south'?Math.PI:0;
      const wall=districtParts(queue,{x,y},angle,true);
      wall.box(0,-.085,-.23,b-a,.16,.50,iron);
      wall.box(0,-.47,-.22,b-a,.78,.11,steel);
      if(b-a>5.6) {
        const alongX=Math.cos(angle),alongY=Math.sin(angle);
        const fx=x+alongY*1.67,fy=y-alongX*1.67;
        const halfX=Math.abs(alongX)*2.80+Math.abs(alongY)*1.15;
        const halfY=Math.abs(alongY)*2.80+Math.abs(alongX)*1.15;
        if(!stage.rooms.some(r=>r.x<fx+halfX && r.x+r.w>fx-halfX && r.y<fy+halfY && r.y+r.h>fy-halfY)) {
          // Two deeper frontages give the new neighbourhood a skyline and keep the loading entrance clear.
          const distance=Math.hypot(fx-district.entrance.x,fy-district.entrance.y);
          if(distance>9) sites.push({x:fx,y:fy,angle,priority:distance+Math.min(12,(b-a)*.48)+(side==='north'||side==='west'?7:0)});
        }
      }
      if(side==='north'||side==='west') wallDetails(wall,stage.id,b-a,paint);
      else wall.box(0,-.065,.027,b-a,.12,.06,porcelain);
    }
  }
  sites.sort((a,b)=>b.priority-a.priority);
  const placed:typeof sites=[];
  for(const site of sites) {
    if(placed.some(other=>Math.hypot(site.x-other.x,site.y-other.y)<9))continue;
    frontage(districtParts(queue,site,site.angle,true),stage.id,paint,placed.length);
    placed.push(site);if(placed.length===3)break;
  }
  for(const f of district.fixtures) {
    const p=districtParts(queue,{x:f.x+f.w/2,y:f.y+f.h/2},f.h>f.w?Math.PI/2:0,true);
    workbench(p,f,stage.id,paint);
  }
}
