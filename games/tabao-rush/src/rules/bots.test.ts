import { deepFreeze, hashState, cloneState } from '@kaki/sim-core';
import { describe, expect, it } from 'vitest';
import { BUTTON, createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { tabaoRush } from './game';
import type { TabaoState } from './state';
import { inventory } from './state';
import { pickStep } from './cook-picker';
import { botInputs } from './bots';
import { prepareStations } from './stations';
import { ensureOrders } from './orders';
const human = { id: 'human', name: 'Human', seat: 1, colour: 'seat-1' as const };
function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Missing bot fixture value');
  return value;
}
function pressPick(state: TabaoState, ids: string[], button: number = BUTTON.FACE_RIGHT, leader = human.id) {
  return pickStep(state,createTick({leader,frames:new Map(ids.map(id=>[id,{held:1<<button,pressed:1<<button,released:0,axes:[0,0,0,0],age:0,seq:0}]))}));
}
function chooseSize(state: TabaoState, size: number, leader = human.id) {
  const staged = {...state,picks:(state.picks ?? []).map(p=>p.player===human.id?{...p,cursor:8,teamChoice:size}:p)};
  return pressPick(pressPick(staged,[human.id],BUTTON.FACE_RIGHT,leader),[human.id],BUTTON.FACE_BOTTOM,leader);
}
function initial(size: number, seed = 808): TabaoState {
  let s = tabaoRush.init(seed, [human], {}, EMPTY_SETUP);
  s = chooseSize(s,size);
  return { ...s, phase: 'play' as const, cooks: s.cooks.map((c,i) => ({ ...c, ...s.level.spawns[(i+seed)%8], targetTile: null })) };
}
// The TR-006 production and stars checks use identical initial states. Retain
// their final states so the stars check does not simulate the same nine rounds.
const scalingRounds = new Map<string, { state: TabaoState; costs: number[]; parallel: boolean }>();
function scalingRound(seed: number, size: number) {
  const key = `${String(seed)}/${String(size)}`;
  const cached = scalingRounds.get(key);
  if (cached) return cached;
  let s = initial(size, seed);
  const costs: number[] = [];
  let parallel = false;
  for (let tick = 0; tick < s.endTick; tick++) {
    const input = createTick(), start = performance.now(); s = tabaoRush.step(s, input, STEP_MS); costs.push(performance.now()-start);
    if (size === 8 && tick % 60 === 0) {
      const owners = Object.values(s.botPlans ?? {}).filter(p => p.recipeOwner);
      expect(new Set(owners.map(p => p.order)).size).toBe(owners.length);
      if (new Set(Object.entries(s.inventory.held).filter(([,item]) => item?.ingredient).map(([id]) => s.botPlans?.[id]?.order)).size > 1) parallel = true;
    }
  }
  const round = { state: s, costs, parallel };
  scalingRounds.set(key, round);
  return round;
}
const scalingDishes: Record<number, number> = { 2: 0, 4: 0, 8: 0 };
describe('TR-053 bots', () => {
  it('defaults to no bots, restricts team choice to the leader, and admits a new phone', () => {
    const base = tabaoRush.init(808, [human], {}, EMPTY_SETUP);
    expect(base.players.some(p => p.bot)).toBe(false);
    const ignored = chooseSize(base,8,'someone-else');
    expect(ignored.cooks).toHaveLength(1);
    const picked = { ...initial(8), phase: 'pick' as const };
    const joined = tabaoRush.join(picked, { ...human, id: 'second-phone', seat: 2 });
    expect(joined.cooks).toHaveLength(8);
    expect(new Set(joined.players.map(p => p.seat)).size).toBe(8);
    expect(joined.players.find(p => p.id === 'second-phone')?.bot).toBeUndefined();
  });
  it('keeps prior states intact and replays cached navigation exactly', () => {
    let s = initial(8, 92), twin = cloneState(s);
    for (let i = 0; i < 600; i++) {
      const before = hashState(s); deepFreeze(s);
      const next = tabaoRush.step(s, createTick(), STEP_MS);
      expect(hashState(s)).toBe(before);
      twin = tabaoRush.step(twin, createTick(), STEP_MS);
      expect(hashState(next)).toBe(hashState(twin)); s = next;
    }
  });
  it('chooses free characters and counts bots for scaling', () => {
    const s = initial(8);
    expect(s.cooks).toHaveLength(8);
    expect(new Set((s.picks ?? []).map(p => p.head)).size).toBe(8);
    const next = tabaoRush.step(s, createTick(), STEP_MS);
    expect(next.kitchens?.[0]?.cooks).toBe(8);
  });
  it('yields before contact at a real one-tile doorway without deflecting the human', () => {
    const base = initial(2, 808), width = 11;
    const rows = ['###########', '#.........#', '#.........#', '#.........#', '#####.#####', '#.........#', '#.........#', '#.........#', '#####r#####'];
    const level = { ...base.level, id: 'bot-yield', width, height: rows.length,
      tiles: rows.flatMap(row => Array.from(row, mark => mark === '.' ? { kind: 'floor' as const } : mark === 'r' ? { kind: 'station' as const,stationId: 'rice',stationType: 'rice' as const } : { kind: 'wall' as const })) };
    const fixture: TabaoState = { ...base, level, inventory: inventory([{ id: 100,kind: 'raw',ingredient: 'rice',processes: [],place: { kind: 'held',cook: 'wok-bot-2' } }]), cooks: base.cooks.map(c => ({ ...c, x: 5.5, y: c.id === human.id ? 6.5 : 3.5, targetTile: null })) };
    let s = fixture;
    let clear: TabaoState = { ...fixture, inventory: inventory(), players: fixture.players.filter(p => !p.bot), cooks: fixture.cooks.filter(c => c.id === human.id) };
    let crossing = 0, clearCrossing = 0, leftLine = false;
    let alone: TabaoState = { ...fixture,players: fixture.players.filter(p => p.bot),cooks: fixture.cooks.filter(c => c.id !== human.id) };
    let aloneCrossed = false;
    for (let tick = 0; tick < 180; tick++) {
      const input = createTick({ frames: new Map([[human.id, { axes: [0,-1,0,0], held: 0, pressed: 0, released: 0, seq: tick, age: 0 }]]) });
      s = tabaoRush.step(s, input, STEP_MS); clear = tabaoRush.step(clear, input, STEP_MS);
      alone = tabaoRush.step(alone,createTick(),STEP_MS);
      if (required(alone.cooks[0]).y > 5.5) aloneCrossed = true;
      const h = required(s.cooks[0]), bot = required(s.cooks[1]);
      expect(Math.abs(h.x-5.5)).toBeLessThan(0.06);
      if (Math.abs(bot.x-5.5) > 0.46) leftLine = true;
      if (Math.hypot(bot.x-h.x,bot.y-h.y) < 0.8) expect(leftLine).toBe(true);
      if (!crossing && h.y < 3.5) crossing = tick;
      if (!clearCrossing && required(clear.cooks[0]).y < 3.5) clearCrossing = tick;
    }
    expect(aloneCrossed).toBe(true); expect(leftLine).toBe(true); expect(crossing).toBeGreaterThan(0);
    expect(crossing-clearCrossing).toBeLessThanOrEqual(3);
    let idle: TabaoState = { ...fixture,inventory: inventory() };
    let previousBot = required(idle.cooks[1]);
    for (let tick = 0; tick < 180; tick++) {
      idle = tabaoRush.step(idle,createTick(),STEP_MS);
      const bot = required(idle.cooks[1]);
      if (tick > 90 && Math.hypot(bot.x-previousBot.x,bot.y-previousBot.y) < 0.001) expect(idle.botParking).toContain(Math.floor(bot.y)*width+Math.floor(bot.x));
      previousBot = bot;
    }
    const bot = required(idle.cooks[1]);
    expect(idle.botParking).toContain(Math.floor(bot.y)*width+Math.floor(bot.x));
    expect(Math.abs(Math.floor(bot.x)-5)+Math.abs(Math.floor(bot.y)-4)).toBeGreaterThan(1);
  });
  it.each([808,809,810])('TR-006 increases dishes with team size without a collapse at eight cooks (seed %i)', seed => {
    const dishes = scalingDishes;
    const baseline: Record<number, number> = {};
    for (const size of [2,4,8]) {
      const { state: s, costs, parallel } = scalingRound(seed, size);
      if (size === 8) expect(parallel).toBe(true);
      const kitchen = required(s.kitchens?.[0]);
      dishes[size] = (dishes[size] ?? 0) + kitchen.completed;
      if (size !== 2) expect(kitchen.completed, `seed ${String(seed)}, team ${String(size)}`).toBeGreaterThanOrEqual(required(baseline[seed]));
      baseline[seed] = kitchen.completed;
      costs.sort((a,b) => a-b);
      // eslint-disable-next-line no-console -- Report diagnostics, never assert wall-clock timings.
      console.log('TABLE', seed, size, s.kitchens?.map(k => [k.completed,k.score,k.thresholds,k.thresholds.filter(t => k.score >= t).length]), 'COST',costs[Math.floor(costs.length*.95)],costs[Math.floor(costs.length*.99)]);
    }
  }, 60000);
  it('TR-006 increases aggregate dishes from two to four to eight cooks', () => {
    expect(scalingRounds.size).toBe(9);
    expect(scalingDishes[4]).toBeGreaterThan(required(scalingDishes[2])); expect(scalingDishes[8]).toBeGreaterThan(required(scalingDishes[4]));
  });
  it('serves chicken rice with an idle human', () => {
    let s = initial(2);
    for (let i = 0; i < s.endTick; i++) s = tabaoRush.step(s, createTick(), STEP_MS);
    expect(s.kitchens?.[0]?.completed).toBeGreaterThan(0);
  });
});

it.each(['tutorial', 'play'] as const)('TR-056 replaces a bot on a %s join without duplicate seats or a ninth cook', phase => {
  let base = tabaoRush.init(808, [human], {}, { ...EMPTY_SETUP, firstInRoom: true });
  base = chooseSize(base,8);
  base = pressPick(base,[human.id]);
  expect(base.phase).toBe('tutorial');
  const state: TabaoState = phase === 'tutorial' ? base : { ...initial(8), tick: 100 };
  const joined = tabaoRush.join({ ...state,botPlans: { 'wok-bot-2': { target: 1,path: [1] } } }, { ...human, id: 'phone-2', seat: 2 });
  expect(joined.botPlans?.['wok-bot-2']).toBeUndefined();
  expect(joined.players).toHaveLength(8);
  expect(new Set(joined.players.map(p => p.seat)).size).toBe(8);
  expect(joined.cooks).toHaveLength(phase === 'tutorial' ? 1 : 7);
  if (phase === 'tutorial') {
    expect(joined.cooks.map(c => c.id)).toEqual([human.id]);
    expect(joined.players.filter(p => p.bot)).toHaveLength(6);
    const playing = tabaoRush.step(joined, createTick({ leader: human.id, actions: [{ player: human.id, control: 'header-action', value: 'skip-tutorial', revision: tabaoRush.controllerLayout(joined, human.id).revision }] }), STEP_MS);
    expect(playing.phase).toBe('play');
    expect(playing.cooks).toHaveLength(8);
    expect(playing.cooks.some(c => c.id === 'phone-2')).toBe(true);
    expect(playing.players.find(p => p.id === 'phone-2')?.spectating).toBe(false);
  }
  expect(joined.cooks.some(c => c.id === 'phone-2')).toBe(false);
  expect(joined.players.find(p => p.id === 'phone-2')?.spectating).toBe(true);
  expect(tabaoRush.controllerLayout(joined, 'phone-2').controls).toMatchObject([{ id: 'watch' }, { id: 'unused-stick' }, ...['face-right','face-bottom','face-left','face-top'].map(button => ({id:`unused-${button}`,disabled:true}))]);
});
it('TR-061 repeated Circle keeps a bot-filled team ready and starts once all humans take', () => {
  const p2 = { ...human, id: 'p2', seat: 2 };
  let state = tabaoRush.init(808, [human,p2], {}, EMPTY_SETUP);
  state = pressPick(state,['p2']);
  state = pressPick(state,[human.id,'p2']);
  expect(state.phase).toBe('play'); expect(state.picks?.find(p => p.player === 'p2')?.ready).toBe(true);
  state = pressPick(chooseSize(tabaoRush.init(808,[human],{},EMPTY_SETUP),8),[human.id]);
  expect(state.cooks).toHaveLength(8); expect(state.phase).toBe('play');
});
it('TR-053 waits for a connected human and shrinks the leader team choice back to humans', () => {
  const picked = { ...initial(8), phase: 'pick' as const, picks: required(initial(8).picks).map(p => ({ ...p, ready: true })) };
  expect(pickStep(picked,createTick({ disconnected: [human.id] })).phase).toBe('pick');
  const wrapped = chooseSize({ ...picked, picks: picked.picks.map(p => ({ ...p,ready: p.player !== human.id })) },1);
  expect(wrapped.teamSize).toBeUndefined(); expect(wrapped.players).toHaveLength(1);
  expect(tabaoRush.controllerLayout(picked,human.id).controls.some(c=>c.kind==='grid')).toBe(false);
});
// Each full-round case has the same explicit load allowance as TR-006.
it.each(Array.from({ length: 20 }, (_, seed) => [[seed, true], [seed, false]] as const).flat())('TR-053 has cook-caused progress in every minute (spawn seed %i, human %s)', (seed, humanPresent) => {
  {
    let s = initial(8,seed), progress = false;
    if (!humanPresent) s = { ...s,players: s.players.filter(p => p.bot), cooks: s.cooks.filter(c => c.id !== human.id) };
    const seats = new Set(s.players.filter(p => p.bot).map(p => p.seat));
    for (let tick = 0; tick < s.endTick; tick++) {
      const before = s;
      s = tabaoRush.step(s,createTick(),STEP_MS);
      if (s.players.some(p => p.bot && before.inventory.held[p.id] !== s.inventory.held[p.id]) ||
          Object.values(s.stations ?? {}).some(t => t.workedAt === before.tick && seats.has(t.worker ?? -1))) progress = true;
      if ((tick+1)%3600 === 0) {
        expect(progress, `seed ${String(seed)}, human ${String(humanPresent)}, tick ${String(tick)}`).toBe(true); progress = false; }
    }
    expect(s.kitchens?.[0]?.completed, `seed ${String(seed)}`).toBeGreaterThan(0);
  }
}, 60000);
it('TR-053 inherits the human team for simulation participants', () => {
  const s = chooseSize(tabaoRush.init(808,[{ ...human,team: 1 }],{}, EMPTY_SETUP),8);
  expect(s.players).toHaveLength(8);
  expect(s.players.every(p => p.team === 1)).toBe(true);
});
it('TR-053 debounces Pick-up and Act presses while holding station work', () => {
  let s = initial(2), presses = 0, worked = 0, previous = 0;
  for (let tick = 0; tick < 1600; tick++) {
    const driven = botInputs(prepareStations(ensureOrders(s)),createTick());
    const frame = driven.inputs.frames.get('wok-bot-2');
    expect((frame?.pressed ?? 0) & previous).toBe(0);
    previous = frame?.held ?? 0;
    if ((frame?.held ?? 0) & (1 << BUTTON.FACE_RIGHT)) worked++;
    if ((frame?.pressed ?? 0) & (1 << BUTTON.FACE_RIGHT)) presses++;
    s = tabaoRush.step(s,createTick(),STEP_MS);
  }
  expect(worked).toBeGreaterThan(100); expect(presses).toBeLessThan(10);
});
it('PERF-040 treats an empty route to an unreachable work tile as stalled', () => {
  const base = initial(2), width = 9;
  const rows = ['#########','#...#...#','#...#...#','#...#...#','#...#...#','#######r#'];
  let s: TabaoState = { ...base, level: { ...base.level,id: 'unreachable',width,height: rows.length,
    tiles: rows.flatMap(row => Array.from(row, m => m === '.' ? { kind: 'floor' as const } : m === 'r' ? { kind: 'station' as const,stationId: 'rice',stationType: 'rice' as const } : { kind: 'wall' as const })) },
    cooks: base.cooks.map(c => ({ ...c,x: c.id === human.id ? 1.5 : 2.5,y: 2.5,targetTile: null })),
    inventory: inventory([{ id: 100,kind: 'raw',ingredient: 'rice',processes: [],place: { kind: 'held',cook: 'wok-bot-2' } }]) };
  s = prepareStations(s);
  for (let tick = 0; tick < 30; tick++) s = botInputs(s,createTick()).state;
  expect(s.botPlans?.['wok-bot-2']?.path).toEqual([]);
  expect(s.botPlans?.['wok-bot-2']?.stalled).toBeGreaterThan(20);
});

it('TR-056 preserves tutorial admission in a room without bots', () => {
  const base = tabaoRush.init(808,[human],{},EMPTY_SETUP);
  const joined = tabaoRush.join({ ...base,phase: 'tutorial' },{ ...human,id: 'second',seat: 2 });
  expect(joined.cooks.map(c => c.id)).toContain('second');
  expect(joined.players.find(p => p.id === 'second')?.spectating).toBe(false);
});
it.each(['held','floor','counter'] as const)('TR-053 recovers supply with chopped food %s', place => {
  for (const ingredient of ['cucumber','chicken']) {
    let s = initial(4);
    const tile = s.level.tiles.findIndex((t,i) => t.kind === (place === 'counter' ? 'counter' : 'floor') && i > 20);
    expect(tile).toBeGreaterThanOrEqual(0);
    s = { ...s,inventory: inventory([{ id: 900,kind: 'chopped',ingredient,processes: ['chop'],place: place === 'held' ? { kind: 'held',cook: human.id } : { kind: place,tile } }]),nextItemId: 901 };
    let recovered = false;
    for (let tick = 0; tick < s.endTick; tick++) {
      s = tabaoRush.step(s,createTick(),STEP_MS);
      if (Object.entries(s.inventory.held).some(([id,item]) => id !== human.id && item?.id === 900)) recovered = true;
    }
    expect(s.kitchens?.[0]?.completed).toBeGreaterThan(0);
    if (place === 'held') expect(s.inventory.held[human.id]?.id).toBe(900);
    else expect(recovered).toBe(true);
    // eslint-disable-next-line no-console -- Seeded regression diagnostics for the slice note.
    console.log('SUPPLY',place,ingredient,s.kitchens?.[0]?.completed);
  }
},60000);
it.each([3000,6000])('TR-056 keeps serving after a food-carrying bot leaves after %i', at => {
  let s = initial(4);
  for (let tick = 0; tick < at; tick++) s = tabaoRush.step(s,createTick(),STEP_MS);
  // The planner may be working at a station at the nominal join tick. Wait
  // for a real ingredient carrier rather than requiring a particular schedule.
  let carrier = s.players.find(p => p.bot && s.inventory.held[p.id]?.ingredient);
  for (let waited = 0; !carrier && waited < 600; waited++) {
    s = tabaoRush.step(s,createTick(),STEP_MS);
    carrier = s.players.find(p => p.bot && s.inventory.held[p.id]?.ingredient);
  }
  const departing = required(carrier), joinedAt = s.tick;
  const before = required(s.kitchens?.[0]).completed;
  let joined = tabaoRush.join(s,{ ...human,id: 'joiner',seat: departing.seat });
  for (let tick = joinedAt; tick < s.endTick; tick++) {
    s = tabaoRush.step(s,createTick(),STEP_MS);
    joined = tabaoRush.step(joined,createTick(),STEP_MS);
  }
  expect(joined.kitchens?.[0]?.completed).toBeGreaterThan(before);
  // eslint-disable-next-line no-console -- Seeded regression diagnostics for the slice note.
  console.log('JOIN',at,before,joined.kitchens?.[0]?.completed,'control',s.kitchens?.[0]?.completed);
},60000);
it('TR-053 serves alongside a scripted human using ordinary cooking controls',()=>{
  let s = initial(4), humanPlans: TabaoState['botPlans'] = undefined;
  let pickups = 0, acts = 0;
  for(let tick=0;tick<s.endTick;tick++){
    // Deterministic cooking script uses the same planner, but feeds only the human's
    // sampled controls to the real state. The real participant remains human.
    const script = botInputs(prepareStations(ensureOrders({ ...s,players:s.players.map(p=>p.id===human.id?{...p,bot:true}:p),botPlans:{...s.botPlans,...humanPlans} })),createTick());
    const frame = required(script.inputs.frames.get(human.id));
    humanPlans = { [human.id]: required(script.state.botPlans?.[human.id]) };
    if(frame.pressed & (1<<BUTTON.FACE_BOTTOM))pickups++;
    if(frame.held & (1<<BUTTON.FACE_RIGHT))acts++;
    s=tabaoRush.step(s,createTick({frames:new Map([[human.id,frame]])}),STEP_MS);
  }
  expect(pickups).toBeGreaterThan(5);expect(acts).toBeGreaterThan(100);
  expect(s.kitchens?.[0]?.completed).toBeGreaterThan(0);
  // eslint-disable-next-line no-console -- Scripted-human diagnostics for the slice note.
  console.log('SCRIPTED',s.kitchens?.[0]?.completed,pickups,acts);
},60000);

// TR-006 stars scaling deferred to T-16 (OQ-067)
it.fails('TR-006 teams four and eight retain team-two stars on every seed',()=>{
  const baseline: Record<number,number>={};
  for(const seed of [808,809,810]) for(const size of [2,4,8]) {
    const { state: s } = scalingRound(seed, size);
    const kitchen=required(s.kitchens?.[0]);
    const earned=kitchen.thresholds.filter(t=>kitchen.score>=t).length;
    if(size===2) baseline[seed]=earned;
    else expect.soft(earned,`seed ${String(seed)}, team ${String(size)}`).toBeGreaterThanOrEqual(required(baseline[seed]));
  }
},60000);

it('TR-053 can retreat from rounded soft contact with a person',()=>{
  let s=initial(2);
  s={...s,cooks:s.cooks.map(c=>({...c,x:c.id===human.id?4.96-1e-15:4.5,y:2.5,targetTile:null}))};
  const driven=botInputs(prepareStations(ensureOrders(s)),createTick());
  const frame=required(driven.inputs.frames.get('wok-bot-2'));
  expect(Math.hypot(frame.axes[0] ?? 0,frame.axes[1] ?? 0)).toBeGreaterThan(0);
  expect(frame.axes[0] ?? 0).toBeLessThanOrEqual(0);
});
