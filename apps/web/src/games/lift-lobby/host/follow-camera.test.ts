import { expect, it } from 'vitest';
import { initLift } from '../src/rules';
import type { Arena } from '../src/types';
import { heightOf, transformPoint } from '../src/volume';
import { followCrew } from './follow-camera';
import { gameCamera } from './transforms';
import type { Matrix } from './transforms';

function room(seats:number) {
  const players=Array.from({length:seats},(_,i)=>({id:'p'+String(i),seat:i+1,name:'P'+String(i),colour:'seat-1' as const}));
  const arena=initLift(players,{stage:1},false,null).arenas[0];
  if(!arena) throw Error('Missing test room');
  return arena;
}
type Track=ReturnType<typeof followCrew>;
function settle(track:Track,arena:Arena,start=0,end=320) {
  let m=track(arena,start);
  for(let tick=start+1;tick<=end;tick++) m=track(arena,tick);
  return m.slice();
}
function screen(m:Matrix,x:number,y:number,z:number) {
  const at=(axis:number)=>(m[axis]??0)*x+(m[4+axis]??0)*y+(m[8+axis]??0)*z+(m[12+axis]??0);
  return [at(0),at(1)] as const;
}
it('holds the establishing shot, closes on work and tracks right through the doorway with fixed axes',()=>{
  const arena=room(1),mover=arena.movers[0];
  if(!mover) throw Error('Missing mover');
  const camera=followCrew(false);
  const start=camera(arena,0).slice();
  expect(camera(arena,23)).toEqual(start);
  const close=settle(camera,arena,24);
  expect(close[0]).toBeGreaterThan((start[0]??0)*1.4);
  const previous=close[12]??0;
  for(let tick=321;tick<=540;tick++) {
    mover.x+=.047;
    const view=camera(arena,tick);
    expect(Math.abs(screen(view,mover.x,mover.y,2)[0])).toBeLessThan(.89);
    expect((view[4]??0)/(view[0]??1)).toBeCloseTo((gameCamera.matrix[4]??0)/(gameCamera.matrix[0]??1));
  }
  expect(camera(arena,540)[12]).toBeLessThan(previous-.55);
});
it('independently widens one spread-out crew while another stays close and stable',()=>{
  const a=room(4),b=room(4),red=followCrew(false),blue=followCrew(false);
  const close=settle(blue,b);settle(red,a);
  a.movers.forEach((m,i)=>{m.x=i%2===0?.27:19.73;m.y=i<2?.27:13.73;m.z=i===0?.42:0;});
  const spread=settle(red,a,321,440);
  expect(spread[0]).toBeLessThan((close[0]??0)*.82);
  for(const m of a.movers) for(const z of [m.z??0,(m.z??0)+2.32]) {
    const [x,y]=screen(spread,m.x,m.y,z);
    expect(Math.abs(x)).toBeLessThan(.90);expect(Math.abs(y)).toBeLessThan(.85);
  }
  const independent=followCrew(false);
  expect(settle(blue,b,321,440)).toEqual(settle(independent,b,0,440));
});
it('keeps the oriented corners of held and airborne furniture inside the camera margins',()=>{
  const arena=room(1),mover=arena.movers[0],item=arena.items.find(i=>i.kind==='sofa');
  if(!mover||!item) throw Error('Missing sofa');
  mover.x=4;mover.y=10;item.x=9;item.y=4;item.angle=.66;item.roll=.35;item.pitch=-.28;item.z=.76;
  item.holders=[mover.id];mover.holding=item.id;
  const track=followCrew(false);
  for(const t of [0,320]) {
    if(t) {item.holders=[];mover.holding=null;item.vz=.13;item.z=2.3;item.x=14;}
    const view=settle(track,arena,t,t+300);
    for(const x of [-item.w/2,item.w/2]) for(const y of [-item.h/2,item.h/2]) for(const z of [0,heightOf(item)]) {
      const c=transformPoint(item,x,y,z),p=screen(view,c.x,c.y,c.z);
      expect(Math.abs(p[0])).toBeLessThan(.89);expect(Math.abs(p[1])).toBeLessThan(.83);
    }
  }
});
it('freezes an empty crew and resumes smoothly after a distant seat returns',()=>{
  const arena=room(2),a=arena.movers[0],b=arena.movers[1];
  if(!a || !b) throw Error('Missing pair');
  a.x=4;b.x=17;b.connected=false;
  const camera=followCrew(false),last=settle(camera,arena);
  a.connected=false;
  expect(settle(camera,arena,321,480)).toEqual(last);
  b.connected=true;
  const resumed=camera(arena,481);
  expect(Math.abs((resumed[12]??0)-(last[12]??0))).toBeLessThan(.04);
  expect(Math.abs(screen(resumed,b.x,b.y,2.08)[0])).toBeLessThan(.89);
});
it('keeps reduced-motion framing invariant and rewinds a replay to its opening view',()=>{
  const arena=room(2),track=followCrew(false),still=followCrew(true);
  const first=track(arena,0).slice();
  settle(track,arena);
  expect(track(arena,2)).toEqual(first);
  const before=still(arena,0).slice();
  arena.movers.forEach(m=>{m.x=19;m.y=1;});
  expect(still(arena,750)).toEqual(before);
});

it('keeps all eight seats framed at every tick as two lines fan out to opposite ends',()=>{
  const arena=room(8),camera=followCrew(false);
  for(let t=0;t<=240;t++) {
    const k=t/240;
    arena.movers.forEach((m,i)=>{
      m.x=10+(i%2===0?-1:1)*9.7*k;
      m.y=7+((i%4)-1.5)*4.4*k;
      m.z=i===6?.42*k:0;
    });
    const view=camera(arena,t);
    for(const m of arena.movers) for(const z of [m.z??0,(m.z??0)+2.32]) {
      const [x,y]=screen(view,m.x,m.y,z);
      expect(Math.abs(x)).toBeLessThan(.90);
      expect(Math.abs(y)).toBeLessThan(.91);
    }
  }
});
it('pans the two views in opposite directions while retaining all four movers in each',()=>{
  const teams=[room(4),room(4)],cameras=[followCrew(false),followCrew(false)] as const;
  const shifts:number[][]=[[],[]];
  for(let t=0;t<=280;t++) teams.forEach((arena,team)=>{
    const track=cameras[team],history=shifts[team];
    if(!track||!history) throw Error('Missing camera');
    arena.movers.forEach((m,i)=>{
      m.x=10+(team===0?-1:1)*Math.max(0,t-70)*.039;
      m.y=6+i*.45;
    });
    const view=track(arena,t);
    for(const m of arena.movers) {
      const [x,y]=screen(view,m.x,m.y,2.32);
      expect(Math.abs(x)).toBeLessThan(.90);expect(Math.abs(y)).toBeLessThan(.84);
    }
    if(t===70 || t===280) history.push(view[12]??0);
  });
  const delta=(values:number[]|undefined)=>(values?.[1]??0)-(values?.[0]??0);
  expect(delta(shifts[0])).toBeGreaterThan(.4);
  expect(delta(shifts[1])).toBeLessThan(-.4);
});

it('fits a whole expanded job in its opening and tracks work on either side of the old room',()=>{
  const field={x:-17,y:-8,w:37,h:31},arena=room(4);
  const camera=followCrew(false,field),wide=followCrew(true,field)(arena,0);
  expect(camera(arena,0)).toEqual(wide);
  for(const x of [field.x,field.x+field.w]) for(const y of [field.y,field.y+field.h]) {
    for(const z of [0,3.5]) {
      const [u,v]=screen(wide,x,y,z);expect(Math.abs(u)).toBeLessThan(.94);expect(Math.abs(v)).toBeLessThan(.94);
    }
  }
  for(const mover of arena.movers) {mover.x=-15;mover.y=-6;}
  const close=settle(camera,arena,1,450);
  expect(close[0]).toBeGreaterThan(2*(wide[0]??0));
  expect(Math.abs(screen(close,-15,-6,1.5)[0])).toBeLessThan(.20);
  const last=arena.movers.at(-1);
  if(!last) throw Error('Missing carrier');
  last.x=19;last.y=22;last.connected=false;
  const far=camera(arena,451);
  for(const mover of arena.movers) {
    const [u,v]=screen(far,mover.x,mover.y,2.4);
    expect(Math.abs(u)).toBeLessThan(.90);expect(Math.abs(v)).toBeLessThan(.88);
  }
});

it('closes further on a pair in a quadrant and opens to keep both crew markers visible',()=>{
  const arena=room(2);
  const whole=settle(followCrew(false),arena);
  const track=followCrew(false,undefined,true);
  const close=settle(track,arena);
  expect(close[0]).toBeGreaterThan((whole[0]??0)*1.15);
  const [first,second]=arena.movers;
  if(!first||!second) throw Error('Expected a pair of movers');
  Object.assign(first,{x:.5,y:1});Object.assign(second,{x:18.5,y:12});
  const wide=track(arena,321);
  for(const m of arena.movers) for(const z of [0,2.08]) {
    const [x,y]=screen(wide,m.x,m.y,z);
    expect(Math.abs(x)).toBeLessThan(1);
    expect(Math.abs(y)).toBeLessThan(1);
  }
});
