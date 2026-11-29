import { createTick } from '@kaki/platform/kit';
import { expect, it } from 'vitest';
import { liftLobby } from '../src';
import { seatReturning, signal } from '../src/feedback';
import { advanceLift, initLift } from '../src/rules';
import { cargoState,nextRaceCargo,receiptCargo } from './manifest';

const players=[{id:'r',seat:1,name:'R',team:0 as const,colour:'seat-1' as const},
  {id:'b',seat:2,name:'B',team:1 as const,colour:'seat-2' as const}];
it('aligns one opening entry with the bay and stamps only the delivering crew on the scoring tick',()=>{
  const state=initLift(players,{stage:8},true,null);
  const [red,blue]=state.arenas;
  if(!red||!blue) throw Error('Missing matched crews');
  const first=red.items[0];if(!first) throw Error('Missing manifest load');
  expect(cargoState(red,0).opening).toBe(first.id);
  expect(cargoState(red,119).opening).toBe(first.id);
  expect(cargoState(red,120).opening).toBeUndefined();
  first.delivered=true;red.delivered=1;
  signal(red,182,'delivery',first,null,first.id);
  expect(cargoState(red,181).stamped.size).toBe(0);
  expect(cargoState(red,182).stamped.has(first.id)).toBe(true);
  expect(cargoState(blue,182).stamped.size).toBe(0);
  expect(cargoState(red,229).nextChange).toBe(230);
  expect(cargoState(red,230).stamped.size).toBe(0);
});
it('requires a clear and a strictly faster time for a new best; timeout lists unfinished cargo',()=>{
  const a=initLift(players,{stage:1},false,null).arenas[0];
  if(!a) throw Error('Missing arena');
  expect(receiptCargo(a,1)).toMatchObject({record:false,label:'Still to load'});
  expect(receiptCargo(a,1).list).toContain('Packing carton');
  a.items.forEach(item=>{item.delivered=true;});a.finishTick=500;
  expect(receiptCargo(a,1)).toMatchObject({record:true,label:'Loaded'});
  a.bestTicks=500;expect(receiptCargo(a,1).record).toBe(false);
  a.bestTicks=499;expect(receiptCargo(a,1).record).toBe(false);
  a.bestTicks=501;expect(receiptCargo(a,1).record).toBe(true);
});
it('identifies both independently returning phones by original seat and retires each pulse without more input',()=>{
  let state=initLift(players,{stage:2},true,null);
  state=advanceLift(state,createTick({disconnected:['r','b']}));
  state=advanceLift(state,createTick({disconnected:['r']}));
  expect(liftLobby.privateView(state,'b')?.headerBadge).toEqual({text:'P2 · Back',colour:'seat-2'});
  expect(liftLobby.privateView(state,'r')?.headerBadge?.text).toBe('Red crew');
  state=advanceLift(state,createTick());
  const a=state.arenas[0]?.movers[0];if(!a)throw Error('Missing red mover');
  expect(seatReturning(a,state.tick)).toBe(true);
  const returning=liftLobby.privateView(state,'r');expect(returning?.headerBadge?.text).toBe('P1 · Back');
  for(let i=0;i<90;i++) state=advanceLift(state,createTick());
  const done=liftLobby.privateView(state,'r');
  expect(done?.headerBadge?.text).toBe('Red crew');
  expect(done?.revision).toBeGreaterThan(returning?.revision??0);
});
it('names a venue load in the manifest and receipt independently of the ordinary boxes',()=>{
  const arena=initLift(players,{stage:8},false,null).arenas[0];
  const load=arena?.items.find(item=>item.kind==='box');
  if(!arena || !load) throw Error('The last job needs a packing carton');
  load.signature=true;
  expect(receiptCargo(arena,8).list).toContain('Wayang gong');
  load.delivered=true;
  arena.finishTick=20;
  expect(receiptCargo(arena,8).list).toBe('Wayang gong');
});

it.each([
  [4,'chiller','crate'],[6,'piano','table'],[8,'sofa','fan'],
  [9,'signature','chiller'],[10,'signature','washer'],
] as const)('keeps the stage %i race hint in legal delivery order', (stage,deferred,prerequisite)=>{
  const arena=initLift(players,{stage},false,null).arenas[0];
  if(!arena) throw Error('Expected a full arena');
  const last=arena.items.find(item=>deferred==='signature'?item.signature:item.kind===deferred);
  const first=arena.items.find(item=>item.kind===prerequisite && !item.signature);
  if(!last || !first) throw Error('Expected both loads in the authored manifest');
  arena.items=[last,first];
  expect(nextRaceCargo(arena,stage)).toBe(first.id);
  first.delivered=true;
  expect(nextRaceCargo(arena,stage)).toBe(last.id);
  last.delivered=true;
  expect(nextRaceCargo(arena,stage)).toBeUndefined();
});
