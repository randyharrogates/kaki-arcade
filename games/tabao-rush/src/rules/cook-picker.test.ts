import { controllerImages } from '../controller-images';
import { expect, it } from 'vitest';
import { BUTTON, createTick, EMPTY_SETUP, STEP_MS, checkLayout } from '@kaki/platform';
import { deepFreeze, hashState } from '@kaki/sim-core';
import { tabaoRush } from './game';
import type { TabaoState } from './state';
import { HEADS, moveCursor, pickLayout, pickStep } from './cook-picker';
const players = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${String(i+1)}`, seat: i+1, name: `Cook ${String(i+1)}`, colour: `seat-${String(i+1)}` as 'seat-1' }));
const init = (n: number) => tabaoRush.init(42,players(n),{},EMPTY_SETUP);
function drive(state: TabaoState, id: string, x = 0, y = 0, pressed = 0, leader: string | null = 'p1', held = pressed): TabaoState {
  return pickStep(state,createTick({ leader,frames:new Map([[id,{axes:[x,y,0,0],held,pressed,released:0,age:0,seq:0}]]) }));
}
const circle = 1 << BUTTON.FACE_RIGHT, cross = 1 << BUTTON.FACE_BOTTOM;
it.each([1,4,8])('TR-064 TR-061 D-355 deterministic picker starts %i seats with Circle', n => {
  let state = init(n), twin = state;
  for (const p of state.players) {
    expect(checkLayout(pickLayout(state,p.id))).toEqual([]);
    const before = hashState(state); deepFreeze(state);
    state = drive(state,p.id,0,0,circle); twin = drive(twin,p.id,0,0,circle);
    expect(hashState(twin)).toBe(hashState(state)); expect(hashState(state)).not.toBe(before);
  }
  expect(state.phase).toBe('play'); expect(state.tick).toBe(0);
  expect(tabaoRush.step(state,createTick(),STEP_MS).tick).toBe(1);
});
it('TR-064 TR-061 cursor snaps by dominant axis, clamps every edge and never moves another seat', () => {
  expect(HEADS).toHaveLength(8);
  for (let i=0;i<8;i++) {
    expect(moveCursor(i,-1)).toBe(i%4 ? i-1 : i);
    expect(moveCursor(i,1)).toBe(i%4<3 ? i+1 : i);
    expect(moveCursor(i,-4)).toBe(i>=4 ? i-4 : i);
    expect(moveCursor(i,4)).toBe(i<4 ? i+4 : i);
  }
  let s = drive(init(2),'p2',0.49,0.1); expect(s.picks?.[1]?.cursor).toBe(1);
  s = drive(s,'p2',0.7,0.9); expect(s.picks?.[1]?.cursor).toBe(5);
  expect(s.picks?.[0]?.cursor).toBe(0);
  s = drive(s,'p2',0,-1); expect(s.picks?.[1]?.cursor).toBe(1);
  s = drive(s,'p2',0,0,1 << BUTTON.DPAD_LEFT); expect(s.picks?.[1]?.cursor).toBe(0);
});
it('TR-064 TR-061 held stick repeats on simulation steps, neutral re-arms and borrowed frames are not stored', () => {
  let s = drive(init(2),'p2',1);
  expect(s.picks?.[1]?.cursor).toBe(2); expect(s.picks?.[1]?.held).toBe(true);
  const picks = s.picks, revision = s.pickRevision;
  for (let i=0;i<11;i++) {
    s = drive(s,'p2',1);
    expect(s.picks).toBe(picks); expect(s.pickRevision).toBe(revision);
  }
  expect(s.picks?.[1]?.cursor).toBe(2);
  s = drive(s,'p2',1); expect(s.picks?.[1]?.cursor).toBe(3);
  s = drive(s,'p2'); expect(s.picks?.[1]?.held).toBe(false);
  s = drive(s,'p2',-1); expect(s.picks?.[1]?.cursor).toBe(2);
});
it('TR-064 TR-061 take readies, Cross releases and held Circle never toggles Ready', () => {
  let s = drive(init(2),'p1',0,0,circle);
  expect(s.picks?.[0]).toMatchObject({head:0,ready:true});
  expect(pickLayout(s,'p1').controls[0]).toMatchObject({text:'Ready · × to release'});
  s = drive(s,'p1',0,0,0,'p1',circle); expect(s.picks?.[0]?.ready).toBe(true);
  s = drive(s,'p1',0,0,cross); expect(s.picks?.[0]?.ready).toBe(false);
  s = drive(s,'p1',1); s = drive(s,'p1',0,0,circle);
  expect(s.picks?.[0]).toMatchObject({head:1,ready:true});
});
it('TR-064 TR-061 simultaneous takes use ascending seat order, loser keeps focus and sees the taker', () => {
  const base = init(3);
  const s = pickStep({...base,picks:(base.picks ?? []).map(p=>({...p,cursor:7}))},createTick({frames:new Map(['p2','p1'].map(id=>[id,{axes:[0,0,0,0],held:circle,pressed:circle,released:0,age:0,seq:0}]))}));
  expect(s.picks?.[0]).toMatchObject({head:7,ready:true});
  expect(s.picks?.[1]).toMatchObject({cursor:7,ready:false});
  expect(pickLayout(s,'p2').controls[0]).toMatchObject({text:'Taken by Seat 1'});
  const released = drive(s,'p1',0,0,cross);
  expect(drive(released,'p2',0,0,circle).picks?.[1]).toMatchObject({head:7,ready:true});
});
it('TR-053 leader reaches Team size, stages a bounded value, confirms bots and Cross returns', () => {
  let s = drive(init(2),'p1',0,1); s = drive(s,'p1'); s = drive(s,'p1',0,1);
  expect(s.picks?.[0]?.cursor).toBe(8);
  s = drive(s,'p1',1); expect(s.players).toHaveLength(2);
  expect(s.picks?.[0]?.teamChoice).toBe(3);
  s = drive(s,'p1',0,0,circle); expect(s.players).toHaveLength(3);
  expect(s.picks?.find(p=>p.player==='wok-bot-3')).toMatchObject({ready:true});
  expect(s.players[2]?.bot).toBe(true);
  s = drive(s,'p1',0,0,cross); expect(s.picks?.[0]?.cursor).toBe(4);
  expect(s.picks?.[0]?.ready).toBe(false);
  let eight: TabaoState = {...init(8),picks:(init(8).picks ?? []).map(p=>({...p,cursor:p.player==='p1'?8:p.head}))};
  eight = drive(eight,'p1',-1); expect(eight.picks?.[0]?.teamChoice).toBe(8);
  expect(drive(eight,'p1',0,0,circle).players).toHaveLength(8);
  const tooLarge = {...s,picks:(s.picks ?? []).map(p=>p.player==='p1'?{...p,cursor:8,teamChoice:8}:p)};
  expect(drive(tooLarge,'p1',1).picks?.[0]?.teamChoice).toBe(8);
});
it('TR-053 co-op seats can adjust Team size and versus teams retain their size; versus picks keep team aprons', () => {
  let s = drive(init(2),'p2',0,1); s = drive(s,'p2'); s = drive(s,'p2',0,1);
  expect(s.picks?.[1]?.cursor).toBe(8);
  let vs = tabaoRush.init(42,players(4).map((p,i)=>({...p,team:(i%2) as 0|1})),{}, {...EMPTY_SETUP,teams:true});
  vs = drive(vs,'p1',0,1); vs = drive(vs,'p1'); vs = drive(vs,'p1',0,1);
  expect(vs.picks?.[0]?.cursor).toBe(4);
  vs = drive(vs,'p1',0,0,circle);
  expect(vs.players.map(p=>p.team)).toEqual([0,1,0,1]);
  for (const p of vs.players.slice(1)) vs = drive(vs,p.id,0,0,circle);
  expect(vs.phase).toBe('play');
  expect(vs.cooks.filter(c=>c.kitchen===vs.level.kitchenIds?.[0])).toHaveLength(2);
});
it('TR-064 TR-061 disconnected players cannot move/take; all disconnected waits; join/leave retain cursors', () => {
  const base = init(2);
  const waiting = pickStep(base,createTick({disconnected:['p1','p2']})); expect(waiting.phase).toBe('pick');
  const joined = tabaoRush.join(waiting,{id:'late',seat:6,name:'Late',colour:'seat-6'});
  expect(joined.picks?.find(p => p.player === 'late')?.head).toBe(2);
  expect(joined.players.find(p=>p.id==='late')).toMatchObject({spectating:false,joinedMidGame:true});
  expect(tabaoRush.leave(joined,'late').picks).toHaveLength(2);
  const refused = pickStep(base,createTick({disconnected:['p1'],frames:new Map([['p1',{axes:[1,0,0,0],held:circle,pressed:circle,released:0,age:0,seq:0}]])}));
  expect(refused.picks?.[0]).toEqual(base.picks?.[0]);
});
it('TR-064 TR-061 D-355 phone has only status, stick, Circle and Cross; stale picker taps have no effect', () => {
  const s = init(2), controls = pickLayout(s,'p1').controls;
  expect(controllerImages).toEqual({});
  expect(controls.map(c=>c.kind)).toEqual(['text','stick','button','button']);
  expect(controls[0]).toMatchObject({text:'Cap · ○ to take'});
  expect(pickStep(s,createTick({actions:[{player:'p1',control:'cooks',value:7,revision:0},{player:'p1',control:'ready',revision:0}]})).picks?.[0]?.ready).toBe(false);
});

it('TR-064 TR-061 disconnected unready seat gets a free head if its default was taken', () => {
  const base = init(2);
  const taken = {...base,picks:(base.picks ?? []).map(p=>p.player==='p1'?{...p,cursor:1}:p)};
  const next = pickStep(taken,createTick({disconnected:['p2'],frames:new Map([['p1',{held:circle,pressed:circle,released:0,axes:[0,0,0,0],age:0,seq:0}]])}));
  expect(next.phase).toBe('play');
  expect(new Set(next.picks?.map(p=>p.head)).size).toBe(2);
});

it('TR-053 disconnect or leadership hand-off cannot leave a stale size row blocking start', () => {
  const base = init(2);
  const state = {...base,picks:(base.picks ?? []).map(p=>({...p,ready:true,cursor:p.player==='p1'?8:p.head}))};
  expect(pickStep(state,createTick({leader:'p2',disconnected:['p1']})).phase).toBe('play');
  const handed = drive({...state,picks:state.picks.map(p=>({...p,ready:false}))},'p1',0,0,0,'p2');
  expect(handed.picks?.[0]?.cursor).toBe(8);
});

it('TR-064 TR-061 cursor and hold changes keep the phone revision when its status is unchanged', () => {
  const ready = drive(init(2),'p1',0,0,circle);
  const moved = drive(ready,'p1',1);
  expect(moved.picks).not.toBe(ready.picks);
  expect(moved.pickRevision).toBe(ready.pickRevision);
  const neutral = drive(moved,'p1');
  expect(neutral.picks).not.toBe(moved.picks);
  expect(neutral.pickRevision).toBe(moved.pickRevision);
});

it('TR-064 TR-061 disconnect starts the tutorial with a new tappable-layout revision', () => {
  let state = tabaoRush.init(42, players(2), {}, {...EMPTY_SETUP, firstInRoom:true});
  state = drive(state,'p1',0,0,circle);
  const revision = pickLayout(state,'p1').revision;
  state = pickStep(state,createTick({leader:'p1',disconnected:['p2']}));
  expect(state.phase).toBe('tutorial');
  expect(tabaoRush.controllerLayout(state,'p1').revision).toBeGreaterThan(revision);
  expect(tabaoRush.controllerLayout(state,'p1').controls.some(c=>c.id==='header-action')).toBe(true);
});

// X-11 cookTarget(leader, 0, 4): one Down flick (80 ms), then neutral;
// row reaches 4 immediately, so all three column legs send zero flicks.
it.each([1,4,8])('TR-064 TR-061 X-11 80 ms tile-4 flick with %i seats retains the exact target', n => {
  for (const offset of [0, STEP_MS / 2, STEP_MS - 0.001]) {
    let state = init(n);
    expect(state.picks?.map(p => p.cursor ?? p.head)).toEqual(Array.from({length:n}, (_, i) => i));
    const others = state.picks?.slice(1);
    // Real picker dead-zone: sub-threshold input must not arm movement.
    state = drive(state, 'p1', 0, 0.49);
    expect(state.picks?.[0]?.cursor ?? state.picks?.[0]?.head).toBe(0);
    for (let elapsed = offset; elapsed < 80; elapsed += STEP_MS) state = drive(state, 'p1', 0, 1);
    expect(state.picks?.[0]).toMatchObject({cursor:4,direction:4,held:true,ready:false});
    state = drive(state, 'p1');
    expect(state.picks?.[0]).toMatchObject({cursor:4,direction:0,held:false,ready:false});
    // The unchanged 15 s acknowledgement wait must not cause a neutral repeat.
    for (let elapsed = 0; elapsed < 15000; elapsed += STEP_MS) state = drive(state, 'p1');
    expect(state.picks?.[0]?.cursor).toBe(4);
    expect(state.picks?.slice(1)).toEqual(others);
  }
});


it.each([3,8])('TR-053 TR-064 returning from Team size with %i cooks consumes Up until neutral', size => {
  let state = drive(init(1), 'p1', 0, 1);
  state = drive(state, 'p1');
  state = drive(state, 'p1', 0, 1);
  state = drive(state, 'p1');
  for (let choice = 1; choice < size; choice++) {
    state = drive(state, 'p1', 1);
    state = drive(state, 'p1');
  }
  state = drive(state, 'p1', 0, 0, circle);
  expect(state.players).toHaveLength(size);
  expect(state.picks?.[0]).toMatchObject({cursor:8,gridCursor:4});
  const bots = state.picks?.slice(1);
  // Cover the 80 ms pulse and delayed release across several repeat boundaries.
  for (let step = 0; step < 37; step++) {
    state = drive(state, 'p1', 0, -1);
    expect(state.picks?.[0]).toMatchObject({cursor:4,direction:-4,ready:false});
  }
  state = drive(state, 'p1');
  expect(state.picks?.[0]).toMatchObject({cursor:4,direction:0,awaitNeutral:false});
  for (let step = 0; step < 60; step++) state = drive(state, 'p1');
  expect(state.picks?.[0]?.cursor).toBe(4);
  expect(state.picks?.slice(1)).toEqual(bots);
  // A fresh Up is still an ordinary grid gesture, and reaches Cap exactly.
  state = drive(state, 'p1', 0, -1);
  expect(state.picks?.[0]?.cursor).toBe(0);
});

it('opens the second half of the grid for every seat and retains distinct locked characters', () => {
  let state = pickStep(init(2), createTick({ gameData: 'festival-unlocked' }));
  for (const id of ['p1', 'p2']) {
    state = drive(state, id, 0, 1);
    state = drive(state, id);
    state = drive(state, id, 0, 1);
    state = drive(state, id, 0, 0, circle);
  }
  expect(state.phase).toBe('play');
  expect(tabaoRush.publicView(state)).toMatchObject({ heads: { p1: 'mei', p2: 'nur' } });
  expect(moveCursor(15, 4, true, 16)).toBe(16);
  expect(moveCursor(15, 4, false, 16)).toBe(15);
});
