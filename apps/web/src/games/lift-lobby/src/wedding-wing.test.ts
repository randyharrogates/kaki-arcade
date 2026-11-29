import assert from 'node:assert/strict';
import {BUTTON,createTick} from '@kaki/platform/kit';
import {expect,it} from 'vitest';
import recordings from './crew-routes.fixture.json' with {type:'json'};
import {recordedFrames} from '../../../../../../tools/lift-lobby/replay';
import {initLift,advanceLift,type LiftState} from './rules';
import {wingBody,wingLatch,wingOpeningTicks} from './wedding-wing';

const players=[{id:'p1',seat:1,team:0,name:'Mei',colour:'seat-1'},{id:'p2',seat:2,team:0,name:'Ben',colour:'seat-2'}] as const;
const use=1<<BUTTON.FACE_RIGHT,grip=1<<BUTTON.FACE_BOTTOM;

function step(state:LiftState,first:number[],second:number[]=[]) {
  return advanceLift(state,createTick({frames:new Map([first,second].map((stick,i)=>['p'+String(i+1),{
    axes:[stick[0]??0,stick[1]??0,0,0],pressed:stick[2]??0,held:0,released:0,seq:0,age:0,
  }]))}));
}

it('keeps the wing latched for the banquet and opens only the operating crew’s passage',()=>{
  let state=initLift([...players,{...players[1],id:'rival',seat:3,team:1}],{stage:6},true,{});
  const arena=state.arenas[0],operator=arena?.movers[0];
  if(!arena||!operator) throw Error('Missing operator');
  Object.assign(operator,{x:wingLatch.x-.8,y:wingLatch.y});
  state=step(state,[0,0,use]);
  expect(state.arenas[0]?.wingOpenedAt).toBeUndefined();
  expect(state.arenas[0]?.movers[0]?.hint).toContain('banquet tables');
  for(const item of state.arenas[0]?.items??[]) if(item.kind==='table') item.delivered=true;
  state=step(state,[0,0,use]);
  const start=state.arenas[0]?.wingOpenedAt;
  expect(start).toBe(state.tick);
  expect(state.arenas[1]?.wingOpenedAt).toBeUndefined();
  const width=(t:number)=>wingBody(start,t).h;
  expect(width(state.tick)).toBeCloseTo(3.25);
  expect(width(state.tick+wingOpeningTicks/2)).toBeCloseTo((3.25+.34)/2);
  expect(width(state.tick+wingOpeningTicks)).toBeCloseTo(.34);
});

it('takes the piano through the stage wing and delivers it using the two carriers’ grips',()=>{
  const route=recordings.find(r=>r.stage===6&&r.crew===2);
  if(!route) throw Error('Missing paired wedding recording');
  let state=initLift(players,{stage:6},false,{});
  for(const frames of recordedFrames(route)) {
    state=advanceLift(state,createTick({frames}));
    if(state.arenas[0]?.items.every(i=>i.kind!=='table'||i.delivered)) break;
  }
  const crew=()=>{const arena=state.arenas[0];assert.ok(arena);return arena;};
  expect(crew().items.filter(i=>i.kind==='table'&&i.delivered)).toHaveLength(2);
  const walk=(i:number,x:number,y:number)=>{
    for(let t=0;t<600;t++){
      const m=crew().movers[i];assert.ok(m);
      const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy);
      if(d<.075) return;
      const axes=[dx/d,dy/d];
      state=step(state,i===0?axes:[],i===1?axes:[]);
    }
    throw Error('Could not reach '+[i,x,y,crew().movers[i]?.x,crew().movers[i]?.y].join(','));
  };
  walk(0,16.0,7.3);walk(0,10.6,7.3);walk(0,10.6,5.99);
  state=step(state,[0,0,use]);
  expect(crew().wingOpenedAt).toBeDefined();
  walk(0,9.3,6.1);walk(0,3.6,6.1);walk(0,3.64,3.1);
  walk(1,16.0,7.3);walk(1,7.0,7.3);walk(1,7.0,3.1);
  state=step(state,[0,0,grip],[0,0,grip]);
  const piano=()=>{const load=crew().items.find(i=>i.kind==='piano');assert.ok(load);return load;};
  expect(piano().holders).toHaveLength(2);
  const carry=(x:number,y:number)=>{
    for(let i=0;i<600;i++){
      const dx=x-piano().x,dy=y-piano().y,d=Math.hypot(dx,dy);
      if(d<.06)return;
      state=step(state,[dx/d,dy/d],[dx/d,dy/d]);
    }
    throw Error('Piano stopped at '+[piano().x,piano().y].join(',')+' en route to '+[x,y].join(','));
  };
  carry(8.6,4.5);carry(13.4,4.5);carry(18.05,6.55);
  state=step(state,[0,0,grip],[0,0,grip]);
  for(let i=0;i<32;i++)state=step(state,[]);
  expect(piano().delivered).toBe(true);
});
