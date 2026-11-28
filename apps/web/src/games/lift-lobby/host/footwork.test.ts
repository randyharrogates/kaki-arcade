import { expect,it } from 'vitest';
import { initLift } from '../src/rules';
import { makeFootwork } from './footwork';
import type { Dust } from './footwork';
import { makeMotion } from './motion';

function fixture(reduced=false,lower=false) {
  const arena=initLift([{id:'p',seat:1,name:'P',colour:'seat-1'}],{stage:1},false,null).arenas[0];
  const mover=arena?.movers[0];
  if(!arena||!mover)throw Error('Missing crew');
  const fx=makeFootwork(()=>reduced,lower),motion=makeMotion(reduced);
  const frame=(tick:number,dx=0,dy=0,actor=mover)=>{
    actor.x+=dx;actor.y+=dy;
    const rig=motion(arena,actor,tick);
    const tip={...rig.arms[0].tip},sole={...rig.legs[0].tip};
    const lean=fx.update(arena,actor,rig,tick,0);
    const dust:Dust[]=[];
    fx.draw(tick,p=>dust.push(p));
    expect(rig.arms[0].tip).toEqual(tip);expect(rig.legs[0].tip).toEqual(sole);
    return {lean,dust};
  };
  return {arena,mover,frame};
}
it('leans into a start and against braking, with a short puff at actual support height',()=>{
  const {mover,frame}=fixture();mover.z=.42;
  expect(frame(0).dust).toEqual([]);
  const start=frame(1,.075);
  expect(start.lean.pitch).toBeGreaterThan(.1);expect(start.dust).toHaveLength(2);
  expect(start.dust[0]?.z).toBeGreaterThan(.42);
  expect(start.dust[0]?.x).toBeLessThan(mover.x);
  for(let i=2;i<20;i++)frame(i,.075);
  expect(frame(20).lean.pitch).toBeLessThan(-.1);
  for(let i=21;i<40;i++)frame(i);
  expect(frame(40).dust).toEqual([]);
});
it('uses turn direction for sideways lean and measures travel against sampled ticks',()=>{
  const {frame}=fixture();frame(0);
  for(let t=1;t<20;t++)frame(t,.075);
  const turn=frame(21,0,.15);
  expect(turn.lean.roll).toBeLessThan(-.08);
  expect(turn.dust.length).toBeGreaterThan(0);
});
it('emits spaced heel scuffs during a heavy carry and never for a standing hold',()=>{
  const {arena,mover,frame}=fixture();
  const sofa=arena.items.find(i=>i.kind==='sofa');if(!sofa)throw Error('Missing sofa');
  mover.holding=sofa.id;sofa.holders=[mover.id];
  frame(0);
  let scuffed=false;
  for(let t=1;t<=60;t++)if(frame(t,.030).dust.length)scuffed=true;
  expect(scuffed).toBe(true);
  for(let t=61;t<85;t++)frame(t);
  expect(frame(85).dust).toEqual([]);
});
it('keeps reduced motion quiet and discards stale teleports, disconnects and reused seats',()=>{
  const half=fixture(false,true);half.frame(0);
  const push=half.frame(1,.075);expect(push.lean.pitch).toBeGreaterThan(.1);expect(push.dust).toEqual([]);
  const quiet=fixture(true);quiet.frame(0);
  expect(quiet.frame(1,.075)).toEqual({lean:{pitch:0,roll:0},dust:[]});
  const {mover,frame}=fixture();frame(0);frame(1,.075);
  expect(frame(2,5).dust).toEqual([]);
  frame(3,.075);mover.connected=false;
  expect(frame(4).dust).toEqual([]);
  mover.connected=true;
  expect(frame(5,.075,0,{...mover,id:'replacement'}).dust).toEqual([]);
  expect(frame(0).dust).toEqual([]);
});
