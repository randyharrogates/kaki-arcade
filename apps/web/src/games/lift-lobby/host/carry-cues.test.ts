import {it,expect} from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import {advanceLift,initLift} from '../src/rules';
import {gripPoint3D,signal} from '../src/feedback';
import {makeMotion} from './motion';
import {crewEffect} from './audio';
import {cargoCorners,dollyOffset,openEnd,returningSeatScale} from './carry-cues';
import {earlyCatch,handoff} from '../../../../../../tools/lift-lobby/handoff';
import {rehearsal} from '../../../../../../tools/lift-lobby/first-flat';

function required<T>(v:T|undefined):T {if(v===undefined)throw Error('Missing fixture');return v;}
const room=()=>initLift([{id:'a',name:'A',seat:1,colour:'seat-1'},{id:'b',name:'B',seat:2,colour:'seat-2'}],{stage:1},false,null);
it('shows the available heavy handle, raises both bodies and preserves gloves through a handoff',()=>{
  const arena=required(room().arenas[0]),sofa=required(arena.items.find(i=>i.kind==='sofa'));
  const first=required(arena.movers[0]),next=required(arena.movers[1]);
  first.x=sofa.x-sofa.w/2-.4;first.y=sofa.y;next.x=sofa.x+sofa.w/2+.4;next.y=sofa.y;
  first.holding=sofa.id;sofa.holders=[first.id];
  expect(openEnd(arena,sofa)).toBe(1);
  const sample=makeMotion(false);
  const waiting=sample(arena,first,15);
  expect(waiting.arms.every(a=>!a.open)).toBe(true);
  next.holding=sofa.id;sofa.holders.push(next.id);
  signal(arena,16,'grip',next,next.id,sofa.id,1);signal(arena,16,'lift',sofa,next.id,sofa.id);
  const taking=sample(arena,first,17),balanced=sample(arena,first,30);
  expect(balanced.center.z-taking.center.z).toBeGreaterThan(.12);
  expect(balanced.arms[0].tip).toEqual(taking.arms[0].tip);
  sofa.holders=[first.id];next.holding=null;
  const end=gripPoint3D(sofa,next);signal(arena,32,'release',end,next.id,sofa.id,end.end,undefined,end.z);
  expect(sample(arena,next,33).arms.every(a=>a.open)).toBe(true);
  expect(sample(arena,first,33).arms[0].tip).toEqual(balanced.arms[0].tip);
});
it('moves the solo dolly in from outside the load and then leaves it under the cargo',()=>{
  const a=required(room().arenas[0]),item=required(a.items.find(i=>i.kind==='sofa'));
  signal(a,10,'lift',item,'a',item.id);
  expect(dollyOffset(a,item,10,false)).toBeGreaterThan(item.h);
  expect(dollyOffset(a,item,16,false)).toBeCloseTo((item.h+.36)/2);
  expect(dollyOffset(a,item,22,false)).toBe(0);
  expect(dollyOffset(a,item,11,true)).toBe(0);
});
it('plays one scrape during a real sustained jamb snag, then clears on retreat',()=>{
  const {snapshots}=rehearsal({advanceLift,initLift});
  let scrapes=0,braced=0,cleared=false;
  for(let i=1;i<snapshots.length;i++) {
    const snap=required(snapshots[i]),prior=required(snapshots[i-1]);
    const a=required(snap.state.arenas[0]),b=required(prior.state.arenas[0]);
    const sofa=required(a.items.find(o=>o.kind==='sofa'));
    if(crewEffect(b,a,prior.state.tick,snap.state)?.cue==='scrape')scrapes++;
    if(sofa.snag && snap.label==='Brace at the jamb')braced++;
    if(braced>0 && !sofa.snag && snap.label==='Back away')cleared=true;
  }
  expect(scrapes).toBe(1);expect(braced).toBe(10);expect(cleared).toBe(true);
});
it('plants the jammed handle while its partner turns, and clears both hints after retreat or release',()=>{
  const {snapshots}=rehearsal({advanceLift,initLift});
  const jam=required(snapshots.find(s=>s.label==='Brace at the jamb'));
  const arena=required(jam.state.arenas[0]);
  const sofa=required(arena.items.find(o=>o.kind==='sofa'));
  const anchor=required(arena.movers.find(m=>m.hint.includes('stay still')));
  const turning=required(arena.movers.find(m=>m.hint.includes('centre stick')));
  const retreat=required(snapshots.find(s=>s.label==='Back away' && !s.state.arenas[0]?.items[sofa.id]?.snag));
  expect(retreat.state.arenas[0]?.movers.every(m=>!m.hint.includes('Wedged'))).toBe(true);
  const command=(button:number)=>advanceLift(jam.state,createTick({frames:new Map([
    [turning.id,{held:0,pressed:1<<button,released:0,axes:[0,0,0,0],age:0,seq:0}],
  ])}));
  const turned=required([BUTTON.FACE_LEFT,BUTTON.FACE_RIGHT].map(command).map(s=>s.arenas[0])
    .find(a=>a?.items[sofa.id]?.angle!==sofa.angle));
  const planted=required(turned.movers.find(m=>m.id===anchor.id));
  const swung=required(turned.movers.find(m=>m.id===turning.id));
  expect(planted.x).toBeCloseTo(anchor.x,9);
  expect(planted.y).toBeCloseTo(anchor.y,9);
  expect(Math.hypot(swung.x-turning.x,swung.y-turning.y)).toBeGreaterThan(.01);
  expect(Math.hypot(planted.x-swung.x,planted.y-swung.y)).toBeCloseTo(Math.hypot(anchor.x-turning.x,anchor.y-turning.y),9);
  let drop=command(BUTTON.FACE_BOTTOM);
  for(let i=0;i<10;i++)drop=advanceLift(drop,createTick());
  const after=required(drop.arenas[0]);
  expect(after.movers.find(m=>m.id===turning.id)?.holding).toBeNull();
  expect(after.movers.every(m=>!m.hint.includes('Wedged'))).toBe(true);
});
it.each([BUTTON.FACE_LEFT,BUTTON.FACE_RIGHT])('gives both carriers an open escape direction when a sustained pivot stalls (%i)',button=>{
  const jam=required(rehearsal({advanceLift,initLift}).snapshots.find(s=>s.label==='Brace at the jamb'));
  let state=jam.state;
  const start=required(state.arenas[0]);
  const sofa=required(start.items.find(o=>o.kind==='sofa'));
  const turning=required(start.movers.find(m=>m.hint.includes('centre stick')));
  const frame=(x:number,y:number,held:number)=>({held,pressed:0,released:0,axes:[x,y,0,0],age:0,seq:0});
  for(let tick=0;tick<180;tick++)
    state=advanceLift(state,createTick({frames:new Map([[turning.id,frame(0,0,1<<button)]])}));
  const stalled=required(state.arenas[0]),load=required(stalled.items[sofa.id]);
  expect(Math.abs(load.angle-sofa.angle)).toBeGreaterThan(.5);
  const hint=required(stalled.movers[0]).hint;
  expect(stalled.movers.every(m=>m.hint===hint)).toBe(true);
  const direction=required(/^Both move stick (left|right|up|down) to back out$/.exec(hint)?.[1]);
  const x=Number(direction==='right')-Number(direction==='left'), y=Number(direction==='down')-Number(direction==='up');
  for(let tick=0;tick<5;tick++)
    state=advanceLift(state,createTick({frames:new Map(stalled.movers.map(m=>[m.id,frame(x,y,0)]))}));
  const freed=required(state.arenas[0]),moved=required(freed.items[sofa.id]);
  expect(Math.hypot(moved.x-load.x,moved.y-load.y)).toBeGreaterThan(.25);
  expect(moved.snag).toBeUndefined();
  expect(freed.movers.every(m=>m.holding===sofa.id && !m.hint.includes('back out'))).toBe(true);
});
it('reacts in the incoming direction on a catch, shows open hands on a miss, and preserves the rail on a glance',()=>{
  const arena=required(room().arenas[0]),m=required(arena.movers[0]),carton=required(arena.items[0]);
  m.x=carton.x-.65;m.y=carton.y;m.holding=carton.id;carton.holders=[m.id];
  signal(arena,10,'catch',carton,m.id,carton.id,0,undefined,.62,{incoming:{x:.16,y:0}});
  const sample=makeMotion(false);
  const recoil=sample(arena,m,15);
  expect(recoil.center.x-sample(arena,m,30).center.x).toBeGreaterThan(.12);
  carton.holders=[];m.holding=null;carton.z=1.15;carton.vz=.13;
  signal(arena,34,'miss',m,m.id);
  const miss=sample(arena,m,41);
  expect(miss.arms.every(a=>a.open&&a.tip.z>1)).toBe(true);
  const sofa=required(arena.items.find(i=>i.kind==='sofa'));
  m.x=sofa.x-sofa.w/2-.43;m.y=sofa.y;m.holding=sofa.id;sofa.holders=[m.id,'b'];
  for(let t=60;t<92;t++) {
    m.x-=.05;sofa.x-=.05;
    const rig=sample(arena,m,t,1),grip=gripPoint3D(sofa,m);
    expect(rig.arms[0].tip.x).toBeCloseTo(grip.x);
    if(t===87)expect(Math.abs(rig.torsoTurn??0)).toBeGreaterThan(.7);
  }
});
it('pulses only a reconnected seat and gives reduced motion a static acknowledgement',()=>{
  expect(returningSeatScale(undefined,true,120,false)).toBe(1);
  expect(returningSeatScale(100,true,115,false)).toBeGreaterThan(1.22);
  expect(returningSeatScale(100,true,130,true)).toBe(1.18);
  expect(returningSeatScale(100,false,115,false)).toBe(1);
  expect(returningSeatScale(100,true,190,false)).toBe(1);
});

it('preserves the first carrier through a normal controller handoff to a newly joined third player',()=>{
  const run=rehearsal({advanceLift,initLift});
  const paired=required(run.snapshots.find(s=>s.label==='Back the sofa toward the jamb'));
  const replacement=handoff(paired.state);
  expect(replacement.every(s=>s.arenas[0]?.items.find(i=>i.kind==='sofa')?.holders.includes('p1'))).toBe(true);
  const events=required(replacement.at(-1)?.arenas[0]).events;
  expect(events.findLast(e=>e.kind==='release')?.mover).toBe('p2');
  expect(events.findLast(e=>e.kind==='lift')?.mover).toBe('p3');
});

it('keeps a missed throw in the air when the receiver reaches early using real controls',()=>{
  const {snapshots}=rehearsal({advanceLift,initLift});
  const ready=required(snapshots.findLast(s=>s.label==='Face the catcher'));
  const missed=earlyCatch(ready.state);
  const a=required(missed.at(-1)?.arenas[0]);
  expect(a.movers[1]?.holding).toBeNull();expect(a.items[0]?.z).toBeGreaterThan(.65);
  expect(a.events.findLast(e=>e.kind==='miss')?.mover).toBe('p2');
});

it('marks free cargo and removes the cue during a lift, throw, stage lock or delivery',()=>{
  const arena=required(room().arenas[0]);
  for(const item of arena.items) {
    expect(cargoCorners(item,false)).toBe(true);
    expect(cargoCorners(item,true)).toBe(false);
    expect(cargoCorners({...item,holders:['a']},false)).toBe(false);
    expect(cargoCorners({...item,lowering:{remaining:1,releasing:['a']}},false)).toBe(false);
    expect(cargoCorners({...item,vz:.1},false)).toBe(false);
    expect(cargoCorners({...item,delivered:true},false)).toBe(false);
  }
});
