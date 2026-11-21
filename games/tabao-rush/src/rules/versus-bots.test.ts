import { hashState } from '@kaki/sim-core';
import { takeCooks } from './picker.fixture';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { createRound } from './game';
import { items } from './state';
import type { TabaoState } from './state';
import { food } from './recipes';

// N2: observed minima 14/14/15 for arena 1/2/3 at 3v1; 9 at 2v1, minus one.
const SERVED_FLOORS: Readonly<Record<string, number>> = { '1/3': 13, '2/3': 13, '3/3': 14, '1/2': 8, '3/2': 8 };
// Nine production cases: five team/arena configurations and seed-dependent human spawns.
for (const [arena, humans, seed] of [[1,3,808],[1,3,809],[2,3,808],[2,3,809],[3,3,808],[3,3,809],[3,2,808],[3,2,809],[1,2,808]] as const) {
  it(`TR-052 TR-053 TR-058 production arena ${String(arena)} ${String(humans)}v1 seed ${String(seed)}`, () => {
    const players = makePlayers(humans + 1, true).map((p, i) => ({ ...p, team: i < humans ? 0 as const : 1 as const }));
    const game = createRound({ versus: true, levelId: `arena-${String(arena)}` });
    let s = game.init(seed, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
    s = takeCooks(s, players.map(p => p.id), game);
    const added = new Set(s.players.filter(p => p.bot).map(p => p.id));
    expect(added.size).toBe(humans - 1);
    // Alternate stationary human spawn samples; bot seats and planner stay production-owned.
    const relocate = (state: typeof s) => ({ ...state, cooks: state.cooks.map(c => {
      if (added.has(c.id)) return c;
      const spawns = state.level.spawns.filter(p => p.kitchen === c.kitchen);
      const spawn = spawns[(seed + players.findIndex(p => p.id === c.id)) % spawns.length];
      return { ...c, ...spawn, targetTile: null };
    }) });
    s = relocate(s);
    const humanSpawns = s.cooks.filter(c => !added.has(c.id)).map(c => ({ id:c.id,x:c.x,y:c.y }));
    // N1: replay one complete production round with the exact same input stream.
    let replay: TabaoState | undefined = arena === 1 && humans === 3 && seed === 808
      ? relocate(takeCooks(game.init(seed, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null }), players.map(p => p.id), game)) : undefined;
    if (replay) expect(hashState(replay)).toBe(hashState(s));
    let recoveryYields = 0, holdingRescues = 0;
    let pantry = false, trade = false, gold = false, washed = false, longest = 0, completed = 0;
    const spells: { cook: string; ticks: number; held: boolean; endedWithYield: boolean }[] = [];
    const anchors = new Map<string, { x: number; y: number; held: number; at: number }>();
    for (let tick = 0; tick < s.endTick; tick++) {
      const before = s;
      const frames = new Map(createTick().frames);
      if (arena === 2) {
        const human = s.cooks.find(c => c.id === players[0]?.id);
        if (!human) throw new Error('Missing trading human');
        const held = s.inventory.held[human.id];
        const crate = s.level.tiles.findIndex(t => t.kind === 'station' && t.ingredient === 'cucumber' && t.kitchen === human.kitchen);
        const hatch = s.level.twists?.find(t => t.kind === 'trade-across')?.tiles?.[0];
        if (crate < 0 || hatch === undefined) throw new Error('Missing trade geometry');
        const goal = held ? { x: hatch % s.level.width - 0.5, y: Math.floor(hatch / s.level.width) + 0.5 }
          : { x: crate % s.level.width + 0.5, y: Math.floor(crate / s.level.width) + 1.5 };
        const dx = goal.x-human.x, dy = goal.y-human.y, length = Math.hypot(dx,dy);
        let x = length > 0.04 ? dx*Math.min(20,1/length) : held ? 0.2 : 0;
        let y = length > 0.04 ? dy*Math.min(20,1/length) : held ? 0 : -0.2;
        let mask = length < 0.04 && tick % 2 === 0 && (held ? human.facing === 0 : human.targetTile === crate) ? 1 << (held ? BUTTON.FACE_TOP : BUTTON.FACE_BOTTOM) : 0;
        if (mask) { x=0; y=0; }
        const supplied = items(s).some(i => food(i).some(f => f.ingredient === 'cucumber') && (i.place.kind === 'held' ? added.has(i.place.cook) : i.place.kind === 'flight' ? i.place.end.x > s.level.width/2 : i.place.tile % s.level.width > s.level.width/2));
        if (!held && supplied) { x=0; y=0; mask=0; }

        frames.set(human.id,{axes:[x,y,0,0],held:mask,pressed:mask,released:0,age:0,seq:tick});
      }
      const input = createTick({frames});
      s = game.step(s, input, STEP_MS);
      if (replay) {
        replay = game.step(replay, input, STEP_MS);
        if (tick % 600 === 0 || tick === s.endTick - 1) expect(hashState(s)).toBe(hashState(replay));
      }
      if (tick === 60) {
        const view = game.publicView(s);
        for (const key of ['botTrade', 'botKitchenCrates', 'botPlans']) expect(view).not.toHaveProperty(key);
      }
      for (const c of s.cooks) {
        if (!added.has(c.id)) continue;
        const work = s.botPlans?.[c.id]?.work;
        const shared = s.level.twists?.flatMap(t => t.tiles ?? []) ?? [];
        if (work !== undefined && !shared.includes(work)) expect(work % s.level.width > Math.floor(s.level.width/2)).toBe(true);
        expect(c.x).toBeGreaterThan(s.level.width/2);
        const yielded = (s.botPlans?.[c.id]?.yieldUntil ?? 0) > (before.botPlans?.[c.id]?.yieldUntil ?? 0);
        if (yielded) {
          recoveryYields++;
          if (before.inventory.held[c.id]) holdingRescues++;
        }
        const previous = before.cooks.find(p => p.id === c.id);
        pantry ||= !!previous && (before.level.twists?.find(t => t.kind === 'shared-pantry')?.tiles ?? []).includes(previous.targetTile ?? -1) && !before.inventory.held[c.id] && !!s.inventory.held[c.id];
        gold ||= !!previous && (before.level.twists?.find(t => t.kind === 'gold-order')?.tiles ?? []).includes(previous.targetTile ?? -1) && !!before.inventory.held[c.id] && !s.inventory.held[c.id] && !!s.orderEvents?.some(e => e.type === 'served' && e.order === -1);
        const held = s.inventory.held[c.id]?.id ?? -1, a = anchors.get(c.id);
        washed ||= Object.values(s.stations ?? {}).some(t => t.type === 'sink' && t.workedAt === s.tick - 1 && t.worker === s.players.find(p => p.id === c.id)?.seat);
        const worked = Object.values(s.stations ?? {}).some(t => t.workedAt === s.tick - 1 && t.worker === s.players.find(p => p.id === c.id)?.seat);
        if (!a || Math.hypot(c.x-a.x,c.y-a.y) > 0.3 || a.held !== held || worked || yielded) {
          if (a && s.tick - a.at > 1) spells.push({ cook: c.id, ticks: s.tick - a.at, held: a.held !== -1, endedWithYield: yielded });
          anchors.set(c.id, { x: c.x, y: c.y, held, at: s.tick });
        }
        else {
          longest = Math.max(longest, s.tick-a.at);
        }
      }
      trade ||= s.inventory.flights.some(i => i.place.kind === 'flight' && i.ingredient === 'chicken' && added.has(i.place.thrower) && (i.place.start.x < s.level.width/2) !== (i.place.end.x < s.level.width/2));
      completed += s.orderEvents?.filter(e => e.type === 'served' && e.kitchen === 'team-1').length ?? 0;
      expect(s.saboEvents ?? []).toEqual([]);
    }
    for (const [cook, a] of anchors) if (s.tick - a.at > 1) spells.push({ cook, ticks: s.tick - a.at, held: a.held !== -1, endedWithYield: false });
    // Spell tuples: seat, duration in steps, holding flag, ended-with-recovery flag.
    process.stdout.write(JSON.stringify({ arena, humans, seed, completed, longest, recoveryYields, holdingRescues, spells: spells.map(p => [s.players.find(c => c.id === p.cook)?.seat, p.ticks, Number(p.held), Number(p.endedWithYield)]), pantry, trade, gold, washed, added:[...added], humanSpawns })+'\n');
    expect(longest).toBeLessThan(300);
    expect(holdingRescues, 'Holding workers must finish without recovery yields').toBe(0);
    expect(completed).toBeGreaterThanOrEqual(SERVED_FLOORS[`${String(arena)}/${String(humans)}`] ?? Infinity);
    expect(washed).toBe(true);
    if (arena !== 2) expect(pantry).toBe(true);
    if (arena === 2) expect(trade).toBe(true);
    if (arena === 1) expect(gold).toBe(true);
  }, 120_000);
}

it('TR-053 planner source is pure', () => {
  for (const file of ['bots.ts', 'cook-picker.ts', 'game.ts']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    expect(source).not.toMatch(/Math\.random|setTimeout|setInterval|Date\.now|new\s+Date/);
  }
});

it('TR-052 TR-053 TR-056 TR-061 late joins retain bots and reseat clashes and leaves stay local', () => {
  const game = createRound({ versus: true, levelId: 'arena-1' });
  const players = makePlayers(4, true).map((p,i) => ({ ...p, team: i < 3 ? 0 as const : 1 as const }));
  let s = game.init(808, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
  s = takeCooks(s, players.map(p => p.id), game);
  const bots = s.players.filter(p => p.bot);
  const first = players[0], bot = bots[0];
  if (!first || !bot) throw new Error('Missing team fixture');
  const occupied = bot.seat;
  const extra = game.join({ ...s, tick: 60 }, { ...first, id: 'larger-team', seat: occupied, team: 0 as const });
  expect(extra.players.filter(p => p.bot)).toHaveLength(2);
  expect(new Set(extra.players.map(p => p.seat)).size).toBe(extra.players.length);
  const unteamed = game.join({ ...s, tick: 60 }, { id: 'unteamed', name:first.name, colour:first.colour, seat: occupied });
  expect(unteamed.players.find(p => p.id === 'unteamed')?.spectating).toBe(true);
  expect(new Set(unteamed.players.map(p => p.seat)).size).toBe(unteamed.players.length);
  const newcomer = { ...first, id: 'late', seat: 7, team: 1 as const };
  s = game.join({ ...s, tick: 60 }, newcomer);
  expect(s.players.filter(p => p.bot)).toHaveLength(2);
  expect(s.players.find(p => p.id === 'late')?.spectating).toBe(true);
  expect(s.cooks.some(c => c.id === 'late')).toBe(false);
  for (const p of players.filter(p => p.team === 0)) expect(s.players.find(person => person.id === p.id)).toMatchObject(p);
  s = game.leave(s, first.id);
  expect(s.players.filter(p => p.bot)).toHaveLength(2);
  expect(bots.every(p => p.team === 1)).toBe(true);
});

it('TR-056 TR-061 full team spectators do not share a virtual bot seat', () => {
  const game = createRound({ versus: true, levelId: 'arena-1' });
  const players = makePlayers(5, true).map((p,i) => ({ ...p, team: i < 4 ? 0 as const : 1 as const }));
  let s = game.init(808, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
  s = takeCooks(s, players.map(p => p.id), game);
  const bot = s.players.find(p => p.bot), first = players[0];
  if (!bot || !first) throw new Error('Missing full-team fixture');
  s = game.join(s, { ...first, id:'fifth', seat:bot.seat });
  expect(s.players.find(p => p.id === 'fifth')?.spectating).toBe(true);
  expect(s.players.filter(p => p.bot)).toHaveLength(3);
  expect(new Set(s.players.map(p => p.seat)).size).toBe(s.players.length);
  expect(s.cooks).toHaveLength(8);
});

it('TR-053 kitchen planner replaces jobs, carries counters and bridge, and caches supply', () => {
  const game = createRound({ versus:true, levelId:'arena-1' });
  const players = makePlayers(4,true).map((p,i) => ({ ...p,team:i < 3 ? 0 as const : 1 as const }));
  let s = game.init(808,players,{}, { firstInRoom:false,teams:true,data:{},saved:null });
  s = takeCooks(s, players.map(p => p.id), game);
  const bot = s.players.find(p => p.bot);
  if (!bot) throw new Error('Missing planner fixture');
  const stale = { order:-1,dish:'kopi-teh' };
  s = game.step({ ...s,level:{...s.level,allowedDishes:['chicken-rice','kopi-teh']},
    botJobs:{40:stale,3:stale},botBridge:{cook:'departed',until:999},
    botPlans:{[bot.id]:{target:40,path:[],delivering:'chicken-rice'}} },createTick(),STEP_MS);
  expect(s.botJobs?.[40]).toBeUndefined();
  expect(s.botJobs?.[3]).toEqual(stale);
  expect(s.botServed?.['chicken-rice']).toBe(1);
  expect(s.botBridge).toBeUndefined();
  const crates = s.botKitchenCrates;
  s = game.step(s,createTick(),STEP_MS);
  expect(s.botKitchenCrates).toBe(crates);
});

it('PERF-040 diagnostic eight-cook versus round', () => {
  const game = createRound({ versus: true, levelId: 'arena-2' });
  const players = makePlayers(5, true).map((p,i) => ({ ...p, team: i < 4 ? 0 as const : 1 as const }));
  let s = game.init(808, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
  s = takeCooks(s, players.map(p => p.id), game);
  const costs: number[] = [];
  for (let tick = 0; tick < s.endTick; tick++) {
    const start = performance.now();
    s = game.step(s, createTick(), STEP_MS);
    costs.push(performance.now()-start);
  }
  costs.sort((a,b) => a-b);
  // Diagnostic only; formal assessment stays with pnpm perf.
  process.stdout.write(JSON.stringify({ diagnostic: 'PERF-040 versus eight cooks', samples: costs.length, p95: costs[Math.floor(costs.length*0.95)] })+'\n');
}, 120_000);

it('TR-053 production smaller-team bots work with stationary humans', () => {
  const game = createRound({ versus: true, levelId: 'arena-1' });
  const players = makePlayers(4, true).map((p,i) => ({ ...p, team: i < 3 ? 0 as const : 1 as const }));
  let s = game.init(808, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
  s = takeCooks(s, players.map(p => p.id), game);
  let completed = 0;
  for (let tick = 0; tick < s.endTick; tick++) {
    s = game.step(s, createTick(), STEP_MS);
    completed += s.orderEvents?.filter(e => e.type === 'served' && e.kitchen === 'team-1').length ?? 0;
  }
  expect(completed).toBeGreaterThan(0);
}, 120_000);

for (const arena of [1, 2, 3]) for (const size of [2, 4]) for (const seed of [808, 809, 810]) {
  it(`TR-052 bot balance arena ${String(arena)} ${String(size)}v${String(size)} seed ${String(seed)}`, () => {
    const game = createRound({ versus: true, levelId: `arena-${String(arena)}` });
    const players = makePlayers(size * 2, true).map((p, i) => ({ ...p, team: i < size ? 0 as const : 1 as const }));
    let s = takeCooks(game.init(seed, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null }), players.map(p => p.id), game);
    s = { ...s, players: s.players.map(p => ({ ...p, bot: true })) };
    for (let tick = 0; tick < s.endTick; tick++) s = game.step(s, createTick(), STEP_MS);
    const scores = (s.kitchens ?? []).map(k => k.score);
    const low = Math.min(...scores), high = Math.max(...scores);
    process.stdout.write(JSON.stringify({ balance: true, arena, size, seed, scores }) + '\n');
    expect(high).toBeGreaterThan(0);
    expect(low).toBeGreaterThanOrEqual(high * 0.75); // T-16: both teams within 25% of the higher score.
  }, 120_000);
}
