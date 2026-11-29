import { STAGES } from './stages';
import { expect, it } from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import { advanceLift, initLift, medalTimes } from './rules';
import type { LiftState } from './rules';
import { carryMode, gripPoint, impactPoint, signal } from './feedback';

const players=[{id:'a',seat:1,name:'A',colour:'seat-1'},{id:'b',seat:2,name:'B',colour:'seat-2'}] as const;
function tap(state: LiftState,id: string,button: number) {
  return advanceLift(state,createTick({frames:new Map([[id,{held:0,pressed:1<<button,released:0,axes:[0,0,0,0],age:0,seq:0}]])}));
}
it('reports ordered, world-space contact, a partner lift and a supported set-down',()=>{
  let s=initLift(players,{stage:1},false,null);
  const a=s.arenas[0],sofa=a?.items.find(i=>i.kind==='sofa');
  const l=a?.movers[0],r=a?.movers[1]; if(!a||!sofa||!l||!r)throw Error('Missing fixture');
  l.x=sofa.x-sofa.w/2-.35;l.y=sofa.y;r.x=sofa.x+sofa.w/2+.35;r.y=sofa.y;
  s=tap(s,l.id,BUTTON.FACE_BOTTOM);
  expect(s.arenas[0]?.events.map(e=>[e.kind,e.end])).toEqual([['reach',-1],['grip',-1]]);
  s=tap(s,r.id,BUTTON.FACE_BOTTOM);
  expect(s.arenas[0]?.events.slice(-3).map(e=>[e.kind,e.end])).toEqual([['reach',1],['grip',1],['lift',1]]);
  s=tap(s,l.id,BUTTON.FACE_BOTTOM);
  expect(s.arenas[0]?.events.slice(-2).map(e=>e.kind)).toEqual(['land','release']);
  expect(a.events).toEqual([]);
  expect(gripPoint({...sofa,angle:Math.PI/2},{x:sofa.x,y:sofa.y-2}).y).toBeCloseTo(sofa.y-sofa.w/2);
  const solo={...a,movers:[l]};expect(carryMode(solo,{...sofa,holders:[l.id]})).toBe('dolly');
});
it('identifies the actual colliding end and keeps ordered histories bounded',()=>{
  const body={x:1,y:4,w:3,h:1,angle:0};
  expect(impactPoint(body,{x:2.55,y:4.5,w:.2,h:.3,angle:0})).toMatchObject({end:1});
  expect(impactPoint(body,undefined,undefined,{x:0,y:0,w:20,h:14,tag:"test"})).toMatchObject({end:-1});
  const a=initLift(players,{stage:1},false,null).arenas[0];if(!a)throw Error('Missing crew');
  for(let n=1;n<=70;n++)signal(a,n,'reach',body,'a');
  expect(a.events).toHaveLength(48);expect(a.events.at(-1)?.seq).toBe(70);
});
it('reports a blocked far landing with a retriable cargo and then the matching transfer',()=>{
  let s=initLift(players,{stage:3},false,null);
  const a=s.arenas[0],box=a?.items[0],obstacle=a?.items[1],m=a?.movers[0];
  if(!a||!box||!obstacle||!m)throw Error('Missing fixture');
  box.x=8;box.y=5.5;box.holders=[m.id];m.holding=box.id;m.x=7;m.y=5.5;
  obstacle.x=13.05;obstacle.y=5.5;
  s=tap(s,m.id,BUTTON.FACE_BOTTOM);
  expect(s.arenas[0]?.events.at(-1)).toMatchObject({kind:'blocked',x:8,toX:13.05,item:0});
  const obstructing=s.arenas[0]?.items[1];if(!obstructing)throw Error('Missing obstruction');
  obstructing.y=10;
  s=tap(s,m.id,BUTTON.FACE_BOTTOM);s=tap(s,m.id,BUTTON.FACE_BOTTOM);
  expect(s.arenas[0]?.events.at(-1)).toMatchObject({kind:'transfer',x:8,toX:13.05});
});

it('returns the inclusive last gold and silver ticks under the existing crew-size curve',()=>{
  for(const stage of STAGES) for(let crew=1;crew<=8;crew++) {
    const {gold,silver}=medalTimes(stage,crew);
    const allowance=stage.seconds*60*Math.max(.60,1-(crew-1)*.045);
    for(const [last,ratio] of [[gold,.48],[silver,.75]] as const) {
      expect(last/allowance).toBeLessThanOrEqual(ratio);
      expect((last+1)/allowance).toBeGreaterThan(ratio);
    }
  }
});

it('reports the contacted front edge on a blocked move through the real simulation',()=>{
  const state=initLift([players[0]],{stage:1},false,null);
  const arena=state.arenas[0],load=arena?.items[0],mover=arena?.movers[0];
  if(!arena||!load||!mover)throw Error('Missing fixture');
  // Aim at the solid partition south of the laundry grille.
  load.x=9.52;load.y=4.8;load.holders=[mover.id];mover.holding=load.id;
  mover.x=load.x-load.w/2-.35;mover.y=load.y;
  const next=advanceLift(state,createTick({frames:new Map([[mover.id,{held:0,pressed:0,released:0,axes:[1,0,0,0],age:0,seq:0}]])}));
  expect(next.arenas[0]?.events.at(-1)).toMatchObject({kind:'impact',item:load.id,end:1});
  expect(next.arenas[0]?.items[0]?.x).toBe(load.x);
});

it('distinguishes a caught throw from an actual floor landing',()=>{
  let state=initLift([players[0]],{stage:1},false,null);
  const arena=state.arenas[0],item=arena?.items[0],m=arena?.movers[0];
  if(!arena||!item||!m)throw Error('Missing fixture');
  m.x=item.x-item.w/2-.35;m.y=item.y;
  state=tap(state,m.id,BUTTON.FACE_BOTTOM);
  state=tap(state,m.id,BUTTON.FACE_TOP);
  expect(state.arenas[0]?.events.slice(-2).map(e=>e.kind)).toEqual(['release','throw']);
  state=tap(state,m.id,BUTTON.FACE_BOTTOM);
  expect(state.arenas[0]?.events.slice(-3).map(e=>e.kind)).toEqual(['reach','catch','lift']);
  state=tap(state,m.id,BUTTON.FACE_TOP);
  for(let i=0;i<60;i++)state=advanceLift(state,createTick());
  expect(state.arenas[0]?.events.filter(e=>e.kind==='land')).toHaveLength(1);
});

it('settles a moving solo dolly once when the missing partner reconnects',()=>{
  let state=initLift(players,{stage:1},false,null);
  const a=state.arenas[0],heavy=a?.items.find(i=>i.kind==='sofa'),m=a?.movers[0],p=a?.movers[1];
  if (!a||!heavy||!m||!p) throw Error('Missing crew');
  heavy.holders=[m.id];m.holding=heavy.id;m.x=heavy.x-heavy.w/2-.35;m.y=heavy.y;
  p.connected=false;
  const frames=new Map([[m.id,{held:0,pressed:0,released:0,axes:[1,0,0,0],age:0,seq:0}]]);
  state=advanceLift(state,createTick({frames,disconnected:[p.id]}));
  const rolling=state.arenas[0]?.items[heavy.id];expect(rolling?.vx).toBeGreaterThan(0);
  state=advanceLift(state,createTick({frames}));
  const after=state.arenas[0]?.items[heavy.id];expect(after).toMatchObject({x:rolling?.x,vx:0,vy:0,holders:[m.id]});
  state=advanceLift(state,createTick({frames}));
  expect(state.arenas[0]?.events.filter(e=>e.kind==='land')).toMatchObject([{item:heavy.id,mover:m.id,tick:2}]);
});

it('preserves catch height and lets the mover walk out after releasing an overlapping carton',()=>{
  let state=initLift(players,{stage:1},false,null);
  const a=state.arenas[0],m=a?.movers[1],carton=a?.items[0];if(!a||!m||!carton)throw Error('Missing fixture');
  carton.x=5.0275;carton.y=9.61;carton.z=.7;
  m.x=5.669717;m.y=9.635767;
  state=tap(state,m.id,BUTTON.FACE_BOTTOM);
  expect(state.arenas[0]?.events.find(e=>e.kind==='catch')?.z).toBe(.7);
  state=tap(state,m.id,BUTTON.FACE_BOTTOM);
  while(state.arenas[0]?.items[carton.id]?.lowering) state=advanceLift(state,createTick({}));
  const walk=(x:number)=>createTick({frames:new Map([[m.id,{held:0,pressed:0,released:0,axes:[x,0,0,0],age:0,seq:0}]])});
  state=advanceLift(state,walk(-1));
  expect(state.arenas[0]?.movers[1]?.x).toBe(m.x);
  for(let i=0;i<4;i++)state=advanceLift(state,walk(1));
  expect(state.arenas[0]?.movers[1]?.x).toBeCloseTo(m.x+.3);
});
