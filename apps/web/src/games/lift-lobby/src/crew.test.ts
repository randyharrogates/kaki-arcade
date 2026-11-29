import { skipTutorial } from './tutorial-test-helpers';
import { describe, expect, it } from 'vitest';
import { BUTTON, checkLayout, createTick, packPhone } from '@kaki/platform';
import type { JsonValue, PlayerInfo } from '@kaki/platform';
import { liftLobby } from './index';
import { advanceLift, initLift, validCrewSave } from './rules';
import type { LiftState } from './rules';

function actors(n: number): PlayerInfo[] {
  return Array.from({length:n}, (_,i) => ({ id:'p'+String(i+1), name:'Mover '+String(i+1), seat:i+1,
    colour:('seat-'+String(i+1)) as PlayerInfo['colour'], team:i%2===0?0:1 }));
}
function setup(n: number, teams=false, saved: JsonValue=null) {
  return liftLobby.init(13,actors(n),{stage:3},{data:{},saved,teams});
}
function choose(state: LiftState, moves: [string,number][], disconnected: string[]=[]) {
  return advanceLift(state,createTick({actions:moves.map(([player,value])=>({player,value,revision:0,control:'crew-pick'})),disconnected}));
}
function serialise(state: LiftState) { return JSON.parse(JSON.stringify(state)) as LiftState; }
describe('LL-001 LL-006 personal crew selection',()=>{
  it.each([false,true])('claims eight different characters across the entire room (teams %s)',teams=>{
    const state=setup(8,teams);
    const layout=liftLobby.controllerLayout(state,'p1');
    expect(checkLayout(layout)).toEqual([]);
    expect(layout.controls.map(c=>c.kind)).toEqual(['text','stick','button']);
    expect(packPhone(layout,null).fits).toBe(true);
    expect(liftLobby.privateView(state,'p1')).toBeNull();
    const raced=choose(state,[['p6',3],['p1',3],['p8',5],['p7',6]]);
    expect(state.crew?.every(p=>p.choice===null)).toBe(true);
    expect(raced.tick).toBe(0);
    expect(raced.crew?.find(p=>p.id==='p1')).toMatchObject({cursor:3,choice:null});
    expect(raced.crew?.find(p=>p.id==='p6')?.choice).toBe(3);
    expect(liftLobby.controllerLayout(raced,'p1').controls[0]).toMatchObject({text:'Community cat · Taken by P6'});
    const next=choose(serialise(raced),[['p1',4],['p2',2],['p3',7],['p4',0],['p5',1]]);
    expect(next.crew).toBeUndefined();
    const all=next.arenas.flatMap(a=>a.movers).sort((a,b)=>a.seat-b.seat);
    expect(all.map(m=>m.characterIndex)).toEqual([4,2,7,0,1,3,6,5]);
    const playing=skipTutorial(next);
    expect(advanceLift(playing,createTick()).tick).toBe(1);
    expect(liftLobby.controllerLayout(playing,'p1').controls[0]?.kind).toBe('stick');
    const save=liftLobby.save?.(next) ?? null;
    expect(validCrewSave(save)).toBe(true);
    expect(setup(8,teams,save).crew?.map(p=>p.cursor)).toEqual([4,2,7,0,1,3,6,5]);
  });
  it('retains a ready seat over simultaneous connection drops, assigns an unready offline seat and keeps its mover on return',()=>{
    let state=choose(setup(3),[['p1',2]]);
    state=choose(state,[],['p1','p2','p3']);
    expect(state.crew?.find(p=>p.id==='p1')).toMatchObject({online:false,choice:2});
    const next=choose(state,[['p2',0]],['p1','p3']);
    expect(next.crew).toBeUndefined();
    expect(next.arenas[0]?.movers.map(m=>m.characterIndex)).toEqual([2,0,1]);
    const back=skipTutorial(serialise(next));
    expect(back.arenas[0]?.movers.map(m=>[m.connected,m.characterIndex])).toEqual([[true,2],[true,0],[true,1]]);
  });
  it('frees previous and departed claims while allowing anyone to confirm from a local pad',()=>{
    let state=choose(setup(3),[['p1',3],['p2',2]]);
    state=choose(state,[['p1',4],['p2',3]]);
    state=liftLobby.leave(state,'p2');
    expect(state.crew?.map(p=>p.choice)).toEqual([4,null]);
    const next=advanceLift(state,createTick({frames:new Map([['p3',{axes:[1,0,0,0],held:0,pressed:1<<BUTTON.FACE_RIGHT,released:0,seq:0,age:0}]])}));
    expect(next.arenas[0]?.movers.map(m=>m.characterIndex)).toEqual([4,3]);
  });
  it.each([[7,5,8],[8,7,8],[2,8,9],[6,8,9],[10,8,9]] as const)('starts a fresh record for revised course %i and preserves prior times',(stage,oldVersion,newVersion)=>{
    const best = {ticks:2400,medal:'gold',challenge:true};
    const previous = {['v'+String(oldVersion)+':'+String(stage)+':coop:1']:best};
    const fresh = initLift(actors(1),{stage},false,previous);
    expect(fresh.previous).toEqual(previous);
    expect(fresh.arenas[0]?.bestTicks).toBeNull();
    const current = initLift(actors(1),{stage},false,{...previous,['v'+String(newVersion)+':'+String(stage)+':coop:1']:best});
    expect(current.arenas[0]?.bestTicks).toBe(2400);
  });
  it('preserves old saves and resumes old jobs without opening a crew picker halfway through play',()=>{
    const saved={'3:coop:1':{ticks:300,medal:'gold',challenge:true},'v2:3:coop:1':{ticks:600,medal:'gold',challenge:true},'v3:3:coop:1':{ticks:900,medal:'gold',challenge:true}};
    const state=setup(1,false,saved);
    expect(state.previous).toEqual(saved);
    expect(state.arenas[0]?.bestTicks).toBeNull();
    const current=setup(1,false,{...saved,'v8:3:coop:1':{ticks:1800,medal:'gold',challenge:true}});
    expect(current.arenas[0]?.bestTicks).toBe(1800);
    expect(choose(state,[['p1',9]]).crew?.[0]?.choice).toBeNull();
    const legacy=initLift(actors(1),{stage:3},false,saved);
    expect(advanceLift(legacy,createTick()).tick).toBe(1);
    expect(validCrewSave({records:saved,characters:[42]})).toBe(false);
  });
});
