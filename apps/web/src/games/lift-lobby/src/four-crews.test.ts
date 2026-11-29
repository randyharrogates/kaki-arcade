import { expect, it } from 'vitest';
import { BUTTON, TEAM_COLOURS, TEAM_LABELS, createTick } from '@kaki/platform';
import type { PlayerInfo } from '@kaki/platform';
import { recordedFrames } from '../../../../../../tools/lift-lobby/replay';
import recordings from './crew-routes.fixture.json' with {type:'json'};
import { liftLobby } from './index';
import { advanceLift, initLift, liftProgress, validLiftRecord } from './rules';
import { getStage } from './stages';

const crews=[0,1,2,3] as const;
const roster=crews.flatMap(team=>[0,1].map((n):PlayerInfo=>{
  const seat=team*2+n+1;
  return {id:'p'+String(seat),seat,name:'Mover '+String(seat),team,colour:'seat-1'};
}));
const red=roster.slice(0,2);
const four=(players=roster)=>initLift(players,{stage:1},true,{});

it('gives each crew its own movers, cargo and phone badge with equal asymmetric manifests',()=>{
  const state=four(roster.filter(p=>p.seat!==4 && p.seat!==7));
  expect(state.arenas.map(a=>a.startingCrew)).toEqual([2,1,2,1]);
  expect(new Set(state.arenas.map(a=>a.total)).size).toBe(1);
  for(const arena of state.arenas) {
    expect(arena.items).toEqual(state.arenas[0]?.items);
    if (arena.team!==0) expect(arena.items[0]).not.toBe(state.arenas[0]?.items[0]);
    for(const mover of arena.movers)
      expect(liftLobby.privateView(state,mover.id)?.headerBadge).toEqual({text:TEAM_LABELS[arena.team]+' crew',colour:TEAM_COLOURS[arena.team]});
  }
  const oneTick=advanceLift(state,createTick());
  const moved=advanceLift(oneTick,createTick({frames:new Map([['p6',{axes:[1,0,0,0],held:0,pressed:0,released:0,seq:0,age:0}]])}));
  expect(moved.arenas[2]?.movers[1]?.x).toBeGreaterThan(oneTick.arenas[2]?.movers[1]?.x??Infinity);
  for(const team of [0,1,3])expect(moved.arenas[team]).toBe(oneTick.arenas[team]);
});

it('reserves a disconnected fourth-crew mover and returns it to the same character and arena',()=>{
  const state=liftLobby.init(3,roster,{stage:1},{data:{},saved:null,teams:true});
  const picked=advanceLift(state,createTick({actions:roster.map(p=>({control:'crew-pick',player:p.id,revision:0,value:8-p.seat}))}));
  expect(picked.crew).toBeUndefined();
  const dropped=advanceLift(picked,createTick({disconnected:['p2','p8']}));
  const back=advanceLift(dropped,createTick());
  expect(back.arenas[3]?.movers[1]).toMatchObject({id:'p8',team:3,characterIndex:0,connected:true});
  expect(back.arenas[0]?.movers[1]).toMatchObject({id:'p2',team:0,characterIndex:6,connected:true});
  const eighth=roster[7];
  if(!eighth)throw Error('Missing eighth seat');
  expect(liftLobby.join(back,eighth)).toBe(back);
  const left=liftLobby.leave(back,'p8');
  const returned=liftLobby.join(left,eighth);
  expect(returned.arenas.map(a=>a.movers.length)).toEqual([2,2,2,2]);
  expect(returned.arenas[3]?.movers[1]).toMatchObject({id:'p8',team:3,joinedMidGame:true});
});

it.each(recordings.filter(r=>r.crew===2))('plays four independent crews to a simultaneous finish on job $stage',route=>{
  const settings={stage:route.stage};
  let state=initLift(roster,settings,true,{});
  for(const pair of recordedFrames(route)) {
    const frames=new Map(pair);
    for(const team of crews.slice(1)) for(const [id,input] of pair)
      frames.set('p'+String(team*2+Number(id.slice(1))),input);
    state=advanceLift(state,createTick({frames}));
  }
  expect(state.over).toBe(true);
  expect(state.arenas.map(a=>[a.delivered===a.total,a.finishTick])).toEqual(crews.map(()=>[true,route.ticks]));
  expect(liftLobby.results(state).teams?.map(a=>a.place)).toEqual([1,1,1,1]);
  const saved=liftProgress(state);
  expect(validLiftRecord(saved)).toBe(true);
  const version = route.stage===10 ? 'v8:' : [1,3,8,9].includes(route.stage) ? 'v7:' : route.stage===5 ? 'v6:' : route.stage===7 ? 'v5:' : 'v4:';
  expect(saved[version+String(route.stage)+':versus4:2:2']).toMatchObject({ticks:route.ticks,medal:'gold'});
  expect(initLift(roster,settings,true,saved).arenas.every(a=>a.bestTicks===route.ticks)).toBe(true);
  expect(initLift(roster.slice(0,4),settings,true,saved).arenas.map(a=>a.bestTicks)).toEqual([null,null]);
  expect(initLift(red,settings,false,saved).arenas[0]?.bestTicks).toBeNull();
});

it('resolves one finishing tick for all crews and ranks the remaining partial loads',()=>{
  let state=four();
  const job=getStage(1),grip=1<<BUTTON.FACE_BOTTOM;
  for(const arena of state.arenas){
    if(arena.team===0){arena.score=100;continue;}
    if(arena.team===2){arena.score=200;continue;}
    arena.delivered=arena.total-1;
    for(const load of arena.items)load.delivered=load.id!==0;
    const last=arena.items[0];
    if(!last)throw Error('Empty manifest');
    last.x=job.truck.x+job.truck.w/2;
    last.y=job.truck.y+job.truck.h/2;
  }
  state=advanceLift(state,createTick({frames:new Map([['p1',{axes:[0,0,0,0],held:0,pressed:grip,released:0,seq:0,age:0}]])}));
  expect(state.over).toBe(true);
  const ranked=liftLobby.results(state).teams;
  expect(ranked?.map(r=>[r.team,r.place])).toEqual([[1,1],[3,1],[2,3],[0,4]]);
  expect(state.arenas.map(a=>a.finishTick)).toEqual([null,1,null,1]);
});

it('separates a solo mover’s four-crew bests by the starting size of the manifest',()=>{
  const singles=roster.filter(p=>p.seat%2===1);
  const mixed=roster.filter(p=>p.seat%2===1 || p.seat===4);
  const settings={stage:1};
  const small=initLift(singles,settings,true,{});
  const winner=small.arenas[0];
  if(!winner)throw Error('Missing red crew');
  winner.finishTick=500;winner.medal='gold';
  const earlier=liftProgress(small);
  const large=initLift(mixed,settings,true,earlier);
  const second=large.arenas[0];
  if(!second)throw Error('Missing current red crew');
  expect(second.startingCrew).toBe(winner.startingCrew);
  expect(second.total).toBeGreaterThan(winner.total);
  expect(second.bestTicks).toBeNull();
  second.finishTick=640;second.medal='gold';
  const record=liftProgress(liftLobby.leave(large,'p4'));
  expect(validLiftRecord(record)).toBe(true);
  expect(initLift(singles,settings,true,record).arenas[0]?.bestTicks).toBe(500);
  expect(initLift(mixed,settings,true,record).arenas[0]?.bestTicks).toBe(640);
});
