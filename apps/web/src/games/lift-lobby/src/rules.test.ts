import { describe, expect, it } from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import type { PlayerInfo } from '@kaki/platform';
import { bodyOf, overlaps } from './geometry';
import { liftLobby } from './index';
import { advanceLift, initLift, liftProgress, validLiftRecord } from './rules';
import type { Arena, LiftState } from './rules';
import { floorHeight } from './volume';
import { STAGES, FURNITURE } from './stages';

const players = (count: number): PlayerInfo[] => Array.from({length:count}, (_, i) => ({
  id: 'p' + String(i+1), name: 'Mover ' + String(i+1), seat: i+1, colour:'seat-1', team: i%2===0 ? 0 : 1,
}));
function frame(x=0,y=0,pressed=0,held=0) {
  return {axes:[x,y,0,0],pressed,held,released:0,seq:0,age:0};
}
const grip=1<<BUTTON.FACE_BOTTOM;
const use=1<<BUTTON.FACE_RIGHT;
const toss=1<<BUTTON.FACE_TOP;
function step(state: LiftState, frames: [string, ReturnType<typeof frame>][] = [], disconnected: string[] = []) {
  return advanceLift(state,createTick({frames:new Map(frames),disconnected}));
}
function first<T>(items:T[]):T {
  const firstItem=items[0]; if(!firstItem) throw Error('Expected fixture element'); return firstItem;
}
function arenaAt(stage=1,count=1,teams=false) {
  return initLift(players(count),{stage},teams,{});
}
function hold(arena:Arena, index:number, player=0) {
  const mover=arena.movers[player],item=arena.items[index];
  if(!mover || !item) throw Error('Missing item or mover');
  mover.x=item.x-item.w/2-.35; mover.y=item.y; mover.holding=item.id; item.holders.push(mover.id);
  return {mover,item};
}
describe('Lift Lobby moving jobs',()=>{
  it('opens only the racing crew’s office window with a thrown carton, then vaults the loading shortcut',()=>{
    let state=arenaAt(5,2,true);
    const office=STAGES.find(job=>job.id===5),window=office?.breakawayPane;
    if(!window) throw Error('Missing office glass');
    const arena=first(state.arenas),m=first(arena.movers),carton=arena.items.find(i=>i.kind==='box');
    if(!carton) throw Error('Missing office carton');
    // Start one metre west of the pane. An empty mover cannot walk through the glazing.
    m.x=window.x-1;m.y=window.y;
    for(let i=0;i<25;i++) state=step(state,[[m.id,frame(1)]]);
    expect(first(first(state.arenas).movers).x).toBeLessThan(window.x-.40);
    const after=first(state.arenas),runner=first(after.movers),box=after.items[carton.id];
    if(!box) throw Error('Missing load');
    runner.x=window.x-2; runner.y=window.y; runner.angle=0;
    box.x=runner.x+.6;box.y=runner.y;
    state=step(state,[[m.id,frame(0,0,grip)]]);
    expect(first(first(state.arenas).movers).holding).toBe(box.id);
    state=step(state,[[m.id,frame(0,0,toss)]]);
    for(let i=0;i<12;i++) state=step(state);
    const broken=first(state.arenas);
    expect(broken.glassBrokenAt).toBeGreaterThan(0);
    expect(broken.events.filter(e=>e.kind==='shatter')).toHaveLength(1);
    expect(state.arenas[1]?.glassBrokenAt).toBeUndefined();
    expect(broken.items[box.id]?.x).toBeGreaterThan(window.x);
    for(let i=0;i<16;i++) state=step(state,[[m.id,frame(1)]]);
    state=step(state,[[m.id,frame(0,0,use)]]);
    for(let i=0;i<5;i++) state=step(state);
    expect(first(first(state.arenas).movers).z).toBeGreaterThan(.45);
    for(let i=0;i<7;i++) state=step(state);
    const landed=first(first(state.arenas).movers);
    expect(landed.x).toBeGreaterThan(window.x+.55);
    expect(landed.z).toBe(0);
    expect(landed.vault).toBeUndefined();
  });
  it('starts all job manifests and crews clear of walls, furniture and folding stalls',()=>{
    for(const stage of STAGES) {
      const a=first(arenaAt(stage.id,8).arenas);
      const fixed=[...stage.walls,...(stage.fold?[stage.fold]:[])].map(bodyOf);
      const people=a.movers.map(m=>({...m,angle:0,w:.54,h:.54}));
      const loads=[...stage.items,...stage.wingCargo].map(l=>({...l,...FURNITURE[l.kind]}));
      for(const [i,load] of loads.entries()) {
        expect([...fixed,...people,...loads.slice(i+1)].some(x=>overlaps(load,x)),stage.name+' '+load.kind).toBe(false);
      }
      expect(people.every(p=>!fixed.some(w=>overlaps(p,w)))).toBe(true);
      for(const n of [1,2,4,8]) expect(first(arenaAt(stage.id,n).arenas).movers).toHaveLength(n);
      const versus=arenaAt(stage.id,8,true);
      expect(versus.arenas[0]?.items).toEqual(versus.arenas[1]?.items);
    }
  });
  it('moves all eight seats independently and does not mutate the previous tick',()=>{
    const start=arenaAt(1,8), snapshot=structuredClone(start);
    const next=step(start,players(8).map(p=>[p.id,frame(1,0)]));
    expect(first(next.arenas).movers.every((p,i)=>p.x>(first(start.arenas).movers[i]?.x??Infinity))).toBe(true);
    expect(start).toEqual(snapshot);
  });
  it('requires opposite ends to carry heavy furniture and pivots around its centre',()=>{
    let state=arenaAt(1,2);
    const arena=first(state.arenas), sofa=arena.items.find(i=>i.kind==='sofa');
    if(!sofa)throw Error('Missing sofa');
    const [left,right]=arena.movers;if(!left||!right)throw Error('Missing movers');
    left.x=sofa.x-sofa.w/2-.35;left.y=sofa.y;right.x=left.x;right.y=left.y;
    state=step(state,[[left.id,frame(1,0,grip)],[right.id,frame(1,0,grip)]]);
    expect(first(state.arenas).items[sofa.id]?.holders).toEqual([left.id]);
    expect(first(state.arenas).items[sofa.id]?.x).toBe(sofa.x);
    const partner=first(state.arenas).movers[1];if(!partner)throw Error('Missing partner');
    partner.x=sofa.x+sofa.w/2+.35;
    state=step(state,[[left.id,frame(1,0,0,use)],[right.id,frame(1,0,grip)]]);
    const carried=first(state.arenas).items[sofa.id];
    expect(carried?.holders.length).toBe(2);expect(carried?.angle).toBeGreaterThan(0);expect(carried?.x).toBeGreaterThan(sofa.x);
    const dropped=step(state,[[left.id,frame(1,0)]],[right.id]);
    expect(first(dropped.arenas).items[sofa.id]?.holders).toEqual([left.id]);
    expect(first(dropped.arenas).items[sofa.id]?.x).toBeGreaterThan(carried?.x??Infinity);
    expect(first(step(dropped).arenas).movers[1]?.connected).toBe(true);
  });
  it('moves a sofa over twice as far per tick with two coordinated movers as on the solo dolly',()=>{
    function distance(crew:number) {
      const state=arenaAt(1,crew),arena=first(state.arenas);
      const sofa=arena.items.find(item=>item.kind==='sofa');
      if (!sofa) throw Error('Missing sofa');
      const inputs: [string,ReturnType<typeof frame>][]=[];
      for (const [i,mover] of arena.movers.entries()) {
        mover.x=sofa.x+(i===0?-1:1)*(sofa.w/2+.35);
        mover.y=sofa.y;
        inputs.push([mover.id,frame(1,0,grip)]);
      }
      const next=first(step(state,inputs).arenas).items[sofa.id];
      expect(next?.holders).toHaveLength(crew);
      return (next?.x??sofa.x)-sofa.x;
    }
    const solo=distance(1);
    expect(solo).toBeGreaterThan(0);
    expect(distance(2)).toBeGreaterThan(2*solo);
  });
  it('grips, throws and catches a light item',()=>{
    let state=arenaAt(); const a=first(state.arenas),item=first(a.items),m=first(a.movers);
    m.x=item.x-item.w/2-.35;m.y=item.y;
    state=step(state,[[m.id,frame(0,0,grip)]]);
    expect(first(state.arenas).items[0]?.holders).toEqual([m.id]);
    state=step(state,[[m.id,frame(0,0,toss)]]);
    expect(first(state.arenas).items[0]?.z).toBeGreaterThan(0);
    state=step(state,[[m.id,frame(0,0,grip)]]);
    expect(first(state.arenas).items[0]?.z).toBeGreaterThan(.4);
    expect(first(state.arenas).items[0]?.vz).toBe(0);
    expect(first(state.arenas).items[0]?.holders).toEqual([m.id]);
  });
  it('sends loads through the two lift jobs, folds the stall and protects the piano call',()=>{
    for(const stage of STAGES.filter(s=>s.lift)) {
      let state=arenaAt(stage.id),a=first(state.arenas);
      if(!stage.lift)throw Error('Expected lift');
      const {entry,exit}=stage.lift;
      const item=first(a.items);item.x=entry.x+entry.w/2;item.y=entry.y+entry.h/2;
      const {mover}=hold(a,0);
      state=step(state,[[mover.id,frame(0,0,grip)]]);
      a=first(state.arenas);expect(first(a.items).x).toBeCloseTo(exit.x+exit.w/2);
      state=step(state,[[mover.id,frame(0,0,use)]]);
      expect(first(first(state.arenas).movers).x).toBeGreaterThan(exit.x);
    }
    const stage=STAGES.find(s=>s.fold),fold=stage?.fold;if(!stage||!fold)throw Error('Expected stall');
    const s=arenaAt(stage.id),m=first(first(s.arenas).movers);m.x=fold.x-.4;m.y=fold.y+fold.h/2;
    expect(first(step(s,[[m.id,frame(0,0,use)]]).arenas).folded).toBe(true);
    const p=arenaAt(6),a=first(p.arenas),piano=a.items.find(i=>i.kind==='piano');if(!piano)throw Error('Missing piano');
    const player=first(a.movers);player.x=piano.x-piano.w/2-.3;player.y=piano.y;
    expect(first(step(p,[[player.id,frame(0,0,grip)]]).arenas).items[piano.id]?.holders).toEqual([]);
    for(const i of a.items)if(i.kind==='table')i.delivered=true;
    expect(first(step(p,[[player.id,frame(0,0,grip)]]).arenas).items[piano.id]?.holders).toEqual([player.id]);
  });
  it('finishes both same-tick deliveries, persists crew records and ranks unequal teams',()=>{
    const state=arenaAt(1,4,true),stage=first(STAGES);
    for(const arena of state.arenas){
      for(const i of arena.items.slice(1))i.delivered=true;
      arena.delivered=arena.total-1;
      const item=first(arena.items);item.x=stage.truck.x+stage.truck.w/2;item.y=stage.truck.y+stage.truck.h/2;
    }
    const done=step(state);expect(done.over).toBe(true);
    expect(done.arenas.map(a=>a.finishTick)).toEqual([1,1]);
    expect(liftLobby.results(done).teams?.map(t=>t.place)).toEqual([1,1]);
    const record=liftProgress(done);expect(validLiftRecord(record)).toBe(true);
    expect(record['v8:1:versus:2']).toMatchObject({ticks:1,medal:'gold',challenge:true});
    const replay=structuredClone(done);replay.previous=record;
    for(const arena of replay.arenas){arena.finishTick=50;arena.challengeMet=false;}
    expect(liftProgress(replay)).toBe(record);
    const blue=done.arenas[1];if(!blue) throw Error('Missing team');
    blue.score--;expect(liftLobby.results(done).players.map(p=>p.place)).toEqual([1,1,3,3]);
  });
  it('advances the deadline with every player disconnected and isolates the second arena',()=>{
    const initial=arenaAt(1,2,true),start=step(initial);
    const moved=step(start,[['p1',frame(1,0)]]);
    expect(moved.arenas[1]).toBe(start.arenas[1]);
    const expired=step({...moved,tick:first(STAGES).seconds*60-1},[],['p1','p2']);
    expect(expired.over).toBe(true);expect(expired.remaining).toBe(0);
  });
});

it('only counts fruit crates toward the Pasar loading-order challenge',()=>{
  for(const fruitRemaining of [false,true]) {
    const state=arenaAt(4,8), arena=first(state.arenas);
    const chiller=first(arena.items.filter(load=>load.kind==='chiller'));
    const crates=arena.items.filter(load=>load.kind==='crate');
    const tiffin=crates.find(load=>load.signature) ?? first(crates);
    for(const crate of crates) crate.delivered=crate!==tiffin && !fruitRemaining;
    tiffin.signature=true;
    const truck=first(STAGES.filter(stage=>stage.id===4)).truck;
    chiller.x=truck.x+truck.w/2;chiller.y=truck.y+truck.h/2;
    const next=first(step(state).arenas);
    expect(next.items[chiller.id]?.delivered).toBe(true);
    expect(next.challengeMet).toBe(!fruitRemaining);
  }
});

it.each([9,10])('tracks the signature delivery order for job %i and saves its result',stageId=>{
  const stage=STAGES.find(job=>job.id===stageId);
  if(!stage) throw Error('Missing job');
  for(const signatureFirst of [true,false]) {
    let state=arenaAt(stageId);
    const arena=first(state.arenas);
    const required=first(arena.items.filter(load=>stageId===9 ? load.kind==='chiller' : !load.signature));
    const signature=first(arena.items.filter(load=>load.signature));
    for(const load of arena.items)load.delivered=load!==signature && load!==required;
    arena.delivered=arena.total-2;
    for(const id of (signatureFirst?[signature.id,required.id]:[required.id,signature.id])) {
      const load=first(state.arenas).items[id];
      if(!load)throw Error('Missing load');
      load.x=stage.truck.x+stage.truck.w/2;
      load.y=stage.truck.y+stage.truck.h/2;
      load.z=floorHeight(load,stage);
      state=step(state,[['p1',frame(1,0)]]);
    }
    expect(state.over).toBe(true);
    const saved=liftProgress(state);
    expect(validLiftRecord(saved)).toBe(true);
    expect(saved[(stageId===9?'v8:':'v9:')+String(stageId)+':coop:1']).toMatchObject({challenge:!signatureFirst,medal:'gold'});
  }
});

it.each([9,10])('rejects tied deliveries in either manifest order for job %i',stageId=>{
  const stage=first(STAGES.filter(job=>job.id===stageId));
  for(const signatureFirst of [true,false]) {
    const state=arenaAt(stageId),arena=first(state.arenas);
    const signature=first(arena.items.filter(load=>load.signature));
    const other=first(arena.items.filter(load=>stageId===9 ? load.kind==='chiller' : !load.signature));
    const pair=signatureFirst ? [signature,other] : [other,signature];
    arena.items=[...pair,...arena.items.filter(load=>!pair.includes(load))];
    for(const [index,load] of arena.items.entries()) {
      load.id=index;
      load.delivered=index>=2;
      if(!load.delivered) {
        load.x=stage.truck.x+stage.truck.w/2;
        load.y=stage.truck.y+stage.truck.h/2+(index===0 ? -1.2 : 1.2);
        load.z=floorHeight(load,stage);
      }
    }
    arena.delivered=arena.total-2;
    const complete=step(state);
    expect(complete.over).toBe(true);
    expect(first(complete.arenas).challengeMet).toBe(false);
  }
});
