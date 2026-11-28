import { describe, expect, it } from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import { advanceLift, initLift } from '../src/rules';
import { gripPoint, gripPoint3D, signal } from '../src/feedback';
import { loadPose, makeMotion } from './motion';
import { crewIndex } from './crew-motion';

function need<T>(v:T|undefined):T {
  if(v===undefined) throw Error('Missing First Flat fixture');
  return v;
}
function fixture() {
  const players=Array.from({length:2},(_,i)=>({id:'p'+String(i),seat:i+1,team:0 as const,name:'P'+String(i),colour:'seat-1' as const}));
  const arena=need(initLift(players,{stage:1},false,null).arenas[0]);
  const sofa=need(arena.items.find(i=>i.kind==='sofa'));
  const mover=need(arena.movers[0]);
  mover.x=sofa.x-sofa.w/2-.4;mover.y=sofa.y;
  return {arena,sofa,mover};
}
describe('world-space mover animation',()=>{
  it('keeps a supporting foot planted while the other advances with measured travel',()=>{
    const {arena,mover}=fixture(),sample=makeMotion(false);
    const start=sample(arena,mover,1);
    for(let t=2;t<=4;t++) {
      mover.x+=.075;
      const next=sample(arena,mover,t);
      expect(next.legs[1].tip).toEqual(start.legs[1].tip);
      expect(next.legs[0].tip.z).toBeGreaterThan(0);
    }
  });
  it.each([true,false])('keeps both gloves at the accepted end through backward travel, reduced=%s',reduced=>{
    const {arena,sofa,mover}=fixture(),sample=makeMotion(reduced);
    const partner=need(arena.movers[1]);
    mover.holding=sofa.id;partner.holding=sofa.id;sofa.holders=[mover.id,partner.id];
    for(let t=1;t<=12;t++) {
      sofa.x-=.06;mover.x-=.06;mover.angle=Math.PI;
      const pose=sample(arena,mover,t),handle=gripPoint(sofa,mover);
      expect(pose.angle).toBeCloseTo(0);
      for(const arm of pose.arms) {
        expect(arm.tip.x).toBeCloseTo(handle.x);
        expect(Math.abs(arm.tip.y-handle.y)).toBeCloseTo(.16);
        expect(arm.open).toBe(false);
      }
    }
  });
  it('anchors both gloves on a rail tilted in three axes above the lorry deck',()=>{
    const {arena,sofa,mover}=fixture();
    const partner=need(arena.movers[1]);
    sofa.holders=[mover.id,partner.id];mover.holding=sofa.id;partner.holding=sofa.id;
    sofa.pitch=.14;sofa.roll=-.21;sofa.z=.71;sofa.angle=.61;
    mover.z=.42;
    const rig=makeMotion(false)(arena,mover,40);
    const target=gripPoint3D(sofa,mover);
    for(const axis of ['x','y','z'] as const)
      expect((rig.arms[0].tip[axis]+rig.arms[1].tip[axis])/2).toBeCloseTo(target[axis],7);
    expect(Math.hypot(rig.arms[0].tip.x-rig.arms[1].tip.x,
      rig.arms[0].tip.y-rig.arms[1].tip.y,rig.arms[0].tip.z-rig.arms[1].tip.z)).toBeCloseTo(.32);
    expect(Math.abs(rig.arms[0].tip.z-rig.arms[1].tip.z)).toBeGreaterThan(.03);
    expect(rig.legs[1].tip.z).toBeCloseTo(.42);
  });
  it('follows every real set-down pose and opens exactly when support contact is signalled',()=>{
    const state=initLift([{id:'m',seat:1,name:'M',colour:'seat-1'}],{stage:1},false,null);
    let current=state;
    const crew=need(state.arenas[0]),m=need(crew.movers[0]),box=need(crew.items.find(i=>i.kind==='box'));
    m.x=box.x-.62;m.y=box.y;m.holding=box.id;box.holders=[m.id];box.z=.54;
    const sample=makeMotion(false);
    let lastZ=box.z,descending=0,contact=false;
    for(let step=0;step<9;step++) {
      const command={held:0,pressed:step===0?1<<BUTTON.FACE_BOTTOM:0,released:0,axes:[0,0,0,0],age:0,seq:step};
      current=advanceLift(current,createTick({frames:new Map([[m.id,command]])}));
      const arena=need(current.arenas[0]),item=need(arena.items[box.id]),mover=need(arena.movers[0]);
      const hands=sample(arena,mover,current.tick).arms;
      if(item.lowering) {
        expect(item.z).toBeLessThan(lastZ);lastZ=item.z;descending++;
        expect(hands.every(arm=>!arm.open)).toBe(true);
        expect((hands[0].tip.z+hands[1].tip.z)/2).toBeCloseTo(gripPoint3D(item,mover).z);
      }
      if(arena.events.some(e=>e.tick===current.tick && e.kind==='land')) {
        expect(hands.every(arm=>arm.open)).toBe(true);
        expect(item.z).toBeCloseTo(0);contact=true;break;
      }
    }
    expect(descending).toBeGreaterThan(2);expect(contact).toBe(true);
  });
  it('lowers the load to its contact shadow before the hands open and the receipt fades',()=>{
    const {arena,sofa,mover}=fixture(),sample=makeMotion(false);
    sofa.delivered=true;
    signal(arena,20,'land',sofa,mover.id,sofa.id);
    signal(arena,20,'release',gripPoint(sofa,mover),mover.id,sofa.id);
    signal(arena,20,'delivery',sofa,null,sofa.id);
    expect(loadPose(arena,sofa,20).z).toBe(sofa.z);
    expect(sample(arena,mover,20).arms[0].open).toBe(true);
    expect(loadPose(arena,sofa,27)).toMatchObject({z:0,opacity:1});
    expect(sample(arena,mover,27).arms[0].open).toBe(true);
    expect(loadPose(arena,sofa,39).opacity).toBe(0);
  });
  it('releases on the source sill when a stage-three cargo transfer moves the carton to the far landing',()=>{
    const state=initLift([{id:'m',seat:1,name:'M',colour:'seat-1'}],{stage:3},false,null);
    const arena=need(state.arenas[0]),mover=need(arena.movers[0]),box=need(arena.items[0]);
    mover.x=7;mover.y=5.5;mover.holding=box.id;
    box.x=8;box.y=5.5;box.holders=[mover.id];
    const sample=makeMotion(false);
    const previous=sample(arena,mover,0);
    const frame={held:0,pressed:1<<BUTTON.FACE_BOTTOM,released:0,axes:[0,0,0,0],age:0,seq:1};
    const next=need(advanceLift(state,createTick({frames:new Map([[mover.id,frame]])})).arenas[0]);
    expect(next.events.at(-1)).toMatchObject({kind:'transfer',x:8,toX:13.05});
    const actual=sample(next,need(next.movers[0]),1);
    expect(actual.arms[0].tip.x).toBeCloseTo(previous.arms[0].tip.x);
    expect(actual.arms[1].tip.y).toBeCloseTo(previous.arms[1].tip.y);
    // A replacement can move or pivot the carton immediately at the far landing.
    const far=need(next.items[0]);far.x+=1;far.angle+=Math.PI/2;
    const released=sample(next,need(next.movers[0]),5);
    expect(released.arms[0].tip.x).toBeCloseTo(actual.arms[0].tip.x);
    expect(released.arms[0].tip.y).toBeCloseTo(actual.arms[0].tip.y);
  });
  it('gives a solo heavy load a dolly and leaves the first grip on a team load braced',()=>{
    const {arena,sofa,mover}=fixture();
    mover.holding=sofa.id;sofa.holders=[mover.id];
    expect(loadPose(arena,sofa,10)).toMatchObject({z:0,mode:'waiting'});
    need(arena.movers[1]).connected=false;
    sofa.z=.26;
    expect(loadPose(arena,sofa,10)).toMatchObject({z:.26,mode:'dolly'});
  });
});

describe('neighbourhood mover gestures',()=>{
  it('uses the character selection independently of the seat and preserves earlier replays',()=>{
    expect(crewIndex({seat:8,characterIndex:0})).toBe(0);
    expect(crewIndex({seat:1,characterIndex:7})).toBe(7);
    expect(crewIndex({seat:8})).toBe(7);
  });
  it('draws eight different ready poses and eight cheers while keeping every load grip identical',()=>{
    const {arena,mover,sofa}=fixture();
    const hands=(index:number,tick:number,reduced=false)=>{
      const player={...mover,characterIndex:index};
      return makeMotion(reduced)(arena,player,tick).arms.map(arm=>arm.tip);
    };
    const variants=(tick:number,reduced=false)=>new Set(Array.from({length:8},(_,i)=>JSON.stringify(hands(i,tick,reduced)))).size;
    expect(variants(18)).toBe(8);
    expect(variants(18,true)).toBe(1);
    signal(arena,90,'delivery',mover,null,sofa.id);
    expect(variants(106)).toBe(8);
    mover.holding=sofa.id;
    sofa.holders=[mover.id];
    expect(variants(106)).toBe(1);
  });
});
