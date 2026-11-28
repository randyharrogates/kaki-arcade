import { PLAYER_COLOURS } from '@kaki/ui';
import { crewIndex } from './crew-motion';
import { art, project, wallMasks } from './artwork';
import type { RoomArt } from './artwork';
import { foldRow, makeRoomMotion } from './room-motion';
import { loadPose, local, makeMotion } from './motion';
import type { Joint, Limb, Rig } from './motion';
import type { Arena, Load, Mover, Point } from '../src/types';
import { FURNITURE, STAGES } from '../src/stages';

const tau=Math.PI*2;
const fur=['#855134','#282d32','#946b46','#ca7e43','#86684e','#795747','#403c35','#67784b']; // design-lint-ignore-line: matches the eight Blender fur, feather and scale materials
const jackets=['#408d8d','#d77741','#9f6350','#4c78a4','#738355','#527b72','#bb9755','#806d92']; // design-lint-ignore-line: matches the eight Blender work jackets
const pants='#21495b',sock='#334e56'; // design-lint-ignore-line: articulated legs match the baked shorts and boot materials
const column=(angle:number,n:number) => (Math.round(angle/tau*n)%n+n)%n;
const screen=(p:Joint) => project(p.x,p.y,p.z);
interface Bounds {left:number;top:number;right:number;bottom:number}
interface Piece extends Point { draw:()=>void; depth:number; bounds:Bounds }
const bounds=(p:Point,left:number,top:number,right:number,bottom:number):Bounds=>
  ({left:p.x-left,top:p.y-top,right:p.x+right,bottom:p.y+bottom});
export function makeScene(canvas: HTMLCanvasElement, images:RoomArt, stage:number, lower:boolean, split:boolean) {
  canvas.width=lower ? Math.ceil(art.width/2) : art.width;
  canvas.height=lower ? Math.ceil(art.height/2) : art.height;
  const surface=canvas.getContext('2d',{alpha:false});
  if (!surface) throw new Error('Cannot create Lift Lobby drawing surface');
  const ctx=surface;
  ctx.scale(canvas.width/art.width,canvas.height/art.height);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const polygons=art.occluders?.[String(stage)]??[];
  const walls=wallMasks(stage).map((wall,i)=>{
    const points=polygons[i]?.polygon??[],xs=points.map(p=>p[0]??0),ys=points.map(p=>p[1]??0);
    return {...wall,left:Math.min(...xs)-1,right:Math.max(...xs)+1,top:Math.min(...ys)-1,bottom:Math.max(...ys)+1};
  });
  const world=STAGES.find(s=>s.id===stage);
  const css=getComputedStyle(canvas), ink=css.getPropertyValue('--ka-ink').trim(), paper=css.getPropertyValue('--ka-panel-from').trim();
  const gold=css.getPropertyValue('--ka-target-ring').trim();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const room=makeRoomMotion(ctx,stage,split);
  const pose=makeMotion(reduced);
  const px=Math.hypot(art.xAxis[0]??0,art.yAxis[0]??0);
  const imageScale=lower ? .5 : 1;
  let prior:Arena|undefined,priorTick=-1;
  function furniture(row:number,p:Joint,angle:number) {
    const pos=screen(p), w=art.cell.w,h=art.cell.h;
    const c=column(angle,art.furnitureDirections??art.cell.directions);
    ctx.drawImage(images.furniture,c*w*imageScale,row*h*imageScale,w*imageScale,h*imageScale,
      pos.x-(art.cell.pivot[0]??0),pos.y-(art.cell.pivot[1]??0),w,h);
  }
  function bodyPart(row:number,p:Joint,angle:number) {
    const pos=screen(p),c=column(angle,16),scale=px/83;
    // All bearings of a given miniature part share this padded visible rectangle.
    const rect=row<8 ? [0,0,96,122] as const : row===8 ? [28,98,40,36] as const : [32,106,32,28] as const;
    const [left,top,w,h]=rect;
    ctx.drawImage(images.movers,(c*96+left)*imageScale,(row*140+top)*imageScale,w*imageScale,h*imageScale,
      pos.x+(left-48)*scale,pos.y+(top-(row===1 || row===3 || row===5 ? 128 : 121))*scale,w*scale,h*scale);
  }
  function segment(a:Joint,b:Joint,width:number,colour:string) {
    const p=screen(a),q=screen(b);
    ctx.lineCap='round';ctx.lineWidth=width*px;ctx.strokeStyle=colour;
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
  }
  function arm(l:Limb,which:number,m:Mover,angle:number) {
    segment(l.root,l.bend,.195,jackets[crewIndex(m)]??paper);
    segment(l.bend,l.tip,.13,fur[crewIndex(m)]??paper);
    bodyPart((l.open ? 9 : 11)+which,l.tip,angle);
  }
  function actor(m:Mover,rig:Rig) {
    const near=screen(rig.arms[0].root).y>screen(rig.arms[1].root).y ? 0 : 1;
    const far=near===0 ? 1 : 0;
    for (const i of [far,near] as const) {
      const leg=rig.legs[i];
      segment(leg.root,leg.bend,.178,pants);
      segment(leg.bend,{...leg.tip,z:leg.tip.z+.15},.134,sock);
      bodyPart(8,leg.tip,rig.angle);
    }
    arm(rig.arms[far],far,m,rig.angle);
    bodyPart(crewIndex(m),rig.center,rig.angle);
    arm(rig.arms[near],near,m,rig.angle);
  }
  function paintPiece(p:Piece) {
    ctx.save();
    for (const wall of walls) {
      const b=p.bounds;
      if (b.left>wall.right || b.right<wall.left || b.top>wall.bottom || b.bottom<wall.top) continue;
      const x=Math.min(wall.x+wall.w,Math.max(wall.x,p.x));
      const y=Math.min(wall.y+wall.h,Math.max(wall.y,p.y));
      if (p.depth<project(x,y).y) ctx.clip(wall.mask,'evenodd');
    }
    p.draw();ctx.restore();
  }
  function shadow(p:Point,rx:number,ry:number,alpha:number) {
    const ground=project(p.x,p.y);
    ctx.fillStyle=ink;ctx.globalAlpha=alpha;ctx.beginPath();
    ctx.ellipse(ground.x,ground.y,px*rx,px*ry,0,0,tau);ctx.fill();ctx.globalAlpha=1;
  }
  function castors(item:Load,dolly:boolean,travel:number,heading:number) {
    const w=item.w*(dolly ? .98 : .80),h=item.h*(dolly ? 1.08 : .79);
    const at=(x:number,y:number,z:number) => local(item,item.angle,x,y,z);
    if (dolly) {
      const corners=[[-1,-1],[1,-1],[1,1],[-1,1]] as const;
      ctx.beginPath();
      corners.forEach(([x,y],i)=>{const p=screen(at(x*w/2,y*h/2,.17));if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);});
      ctx.closePath();ctx.fillStyle=gold;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=px*.037;ctx.stroke();
    }
    for (const x of [-1,1]) for (const y of [-1,1]) {
      const p=at(x*w/2,y*h/2,.09);
      const fork=local(p,heading,-.072,0,.09);
      segment({...p,z:.19},fork,.052,paper);
      const pt=screen(fork);
      ctx.beginPath();ctx.arc(pt.x,pt.y,px*.084,0,tau);ctx.fillStyle=ink;ctx.fill();
      const angle=travel/.084;
      segment(fork,{...local(fork,heading,Math.cos(angle)*.052,0,.09),z:.09+Math.sin(angle)*.052},.028,paper);
    }
  }
  const wheels=new Map<number,{at:Point;travel:number;heading:number}>();
  return (arena:Arena,tick:number) => {
    if (prior===arena && priorTick===tick) return;
    if (tick<priorTick) wheels.clear();
    ctx.drawImage(images.background,0,0,art.width,art.height);
    room.floor(arena,tick);
    const pieces:Piece[]=[],rigs=new Map<string,Rig>();
    const add=(p:Point,bounds:Bounds,draw:()=>void,extraDepth=0)=>pieces.push({...p,draw,bounds,depth:project(p.x,p.y).y+extraDepth});
    const spriteBounds=(p:Joint)=>{
      const x=art.cell.pivot[0]??0,y=art.cell.pivot[1]??0;
      return bounds(screen(p),x+2,y+2,art.cell.w-x+2,art.cell.h-y+2);
    };
    if (world?.fold) {
      const row=foldRow(arena,tick,reduced), f=world.fold;
      const p={x:f.x+f.w/2,y:f.y+f.h/2,z:0};
      if (row!==undefined) add(p,spriteBounds(p),()=>{furniture(row,p,0);});
    }
    for (const item of arena.items) {
      const {z,mode,opacity}=loadPose(arena,item,tick);
      const row=art.furnitureRows[item.kind];
      if (row===undefined || !opacity) continue;
      const old=wheels.get(item.id),dx=item.x-(old?.at.x??item.x),dy=item.y-(old?.at.y??item.y);
      const d=Math.hypot(dx,dy);
      const wheel={at:{x:item.x,y:item.y},travel:(old?.travel??0)+(d<2 ? d : 0),heading:d>.003 && d<2 ? Math.atan2(dy,dx) : old?.heading??item.angle};
      wheels.set(item.id,wheel);
      shadow(item,Math.min(1.3,item.w*.43),item.h*.30,opacity*Math.max(.07,.21-z*.05));
      add(item,spriteBounds({...item,z}),()=>{
        ctx.globalAlpha=opacity;
        const dolly=mode==='dolly';
        if ((dolly || FURNITURE[item.kind].rolls) && z<.35) castors(item,dolly,wheel.travel,wheel.heading);
        furniture(row,{...item,z},item.angle);
        if (!item.delivered && FURNITURE[item.kind].heavy) {
          for (const end of [-1,1]) {
            const h=local(item,item.angle,end*item.w/2,0,z+.52);
            // Mark an available handle with a recessed grip that stays on its physical end.
            segment(local(h,item.angle,0,-.16,h.z),local(h,item.angle,0,.16,h.z),.079,ink);
            segment(local(h,item.angle,0,-.13,h.z+.016),local(h,item.angle,0,.13,h.z+.016),.036,paper);
          }
        }
      });
    }
    for (const mover of arena.movers) {
      const rig=pose(arena,mover,tick);rigs.set(mover.id,rig);
      shadow(mover,.33,.17,.18);
      const joints=[rig.center,...rig.arms.flatMap(a=>[a.root,a.bend,a.tip]),...rig.legs.flatMap(l=>[l.root,l.bend,l.tip])].map(screen);
      const c=screen(rig.center);
      const actorBounds={left:Math.min(c.x-px*.58,...joints.map(p=>p.x-px*.24)),
        right:Math.max(c.x+px*.58,...joints.map(p=>p.x+px*.24)),top:Math.min(c.y-px*1.58,...joints.map(p=>p.y-px*.22)),
        bottom:Math.max(...joints.map(p=>p.y+px*.24))};
      add(rig.center,actorBounds,()=>{actor(mover,rig);});
      // At the far end of a long load the furniture may layer in front of the mover.
      // Sort the glove at the handle as well so contact survives this overlap.
      const held=arena.items.find(item=>item.id===mover.holding);
      if (held) for (const i of [0,1] as const) {
        const hand=rig.arms[i];
        const endDepth=project(hand.tip.x,hand.tip.y).y;
        const itemDepth=project(held.x,held.y).y;
        // The grip sits on the object's visible end rail. Keep the cuff and glove
        // above the rail even when the carrier's torso is behind the sofa back.
        const layer=Math.max(0,itemDepth-endDepth)+px*.045;
        add(hand.tip,bounds(screen(hand.tip),px*.37,px*.37,px*.37,px*.37),()=>{
          const cuff={x:hand.tip.x*.79+hand.bend.x*.21,y:hand.tip.y*.79+hand.bend.y*.21,z:hand.tip.z*.79+hand.bend.z*.21};
          segment(cuff,hand.tip,.13,fur[crewIndex(mover)]??paper);
          bodyPart((hand.open ? 9 : 11)+i,hand.tip,rig.angle);
        },layer);
      }
    }
    pieces.sort((a,b)=>a.depth-b.depth);
    pieces.forEach(paintPiece);
    room.front(arena,tick);
    for (const mover of arena.movers) {
      const rig=rigs.get(mover.id);
      if (!rig) continue;
      const p=project(rig.center.x,rig.center.y,1.93),r=split ? 17 : 12;
      ctx.globalAlpha=mover.connected ? 1 : .55;
      ctx.fillStyle=PLAYER_COLOURS[mover.seat-1]?.colour??paper;ctx.strokeStyle=ink;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(p.x,p.y-r,r,0,tau);ctx.fill();ctx.stroke();
      ctx.fillStyle=ink;ctx.font='bold '+String(r*1.48)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(mover.seat),p.x,p.y-r);
      ctx.globalAlpha=1;
    }
    prior=arena;priorTick=tick;
  };
}
