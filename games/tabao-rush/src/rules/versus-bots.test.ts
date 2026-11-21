import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { createRound } from './game';
import { pickStep } from './cook-picker';
import { botInputs } from './bots';

for (const arena of [1, 2, 3]) for (const humans of [1, 2, 3]) for (const seed of [808, 809]) {
  it(`TR-052 TR-053 TR-058 arena ${String(arena)} ${String(humans)}v1 seed ${String(seed)}`, () => {
    const players = makePlayers(humans + 1, true).map((p, i) => ({ ...p, team: i < humans ? 0 as const : 1 as const }));
    const game = createRound({ versus: true, levelId: `arena-${String(arena)}` });
    let s = game.init(seed, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
    s = pickStep(s, createTick({ actions: players.map(p => ({ player: p.id, control: 'ready', value: 'ready', revision: 0 })) }));
    expect(s.phase).toBe('play');
    expect(s.players.filter(p => p.bot)).toHaveLength(humans - 1);
    expect(new Set(s.picks?.map(p => p.head)).size).toBe(s.players.length);
    for (const p of s.players) expect(s.cooks.find(c => c.id === p.id)?.kitchen).toBe(`team-${String(p.team)}`);
    const served: [number, number] = [0, 0];
    let pantry = false, trade = false, gold = false, longest = 0;
    const anchors = new Map<string, { x: number; y: number; held: number; at: number }>();
    // Human seats use the same sampled policy as a deterministic active-human fixture.
    for (let tick = 0; tick < s.endTick; tick++) {
      const original = s.players;
      const driven = botInputs({ ...s, players: s.players.map(p => ({ ...p, bot: true })) }, createTick());
      if (tick === 60) {
        expect(botInputs({ ...s, players: s.players.map(p => ({ ...p, bot: true })) }, createTick())).toEqual(driven);
        expect(game.publicView({ ...s, botPlans: driven.state.botPlans ?? {}, botCrates: { secret: 1 } })).toEqual(game.publicView(s));
      }
      for (const c of s.cooks) {
        const frame = driven.inputs.frames.get(c.id);
        const work = driven.state.botPlans?.[c.id]?.work;
        const shared = s.level.twists?.flatMap(t => t.tiles ?? []) ?? [];
        if (work !== undefined && work >= 0 && !shared.includes(work)) expect(work % s.level.width < 7).toBe(c.kitchen === 'team-0');
        const hatches = s.level.twists?.find(t => t.kind === 'sabo')?.tiles ?? [];
        expect(!!(frame && frame.pressed & (1 << BUTTON.FACE_BOTTOM)) && hatches.includes(c.targetTile ?? -1)).toBe(false);
      }
      s = game.step({ ...driven.state, players: original.map(p => ({ ...p, bot: false })) }, driven.inputs, STEP_MS);
      s = { ...s, players: original };
      for (const e of s.orderEvents ?? []) if (e.type === 'served') served[e.kitchen === 'team-0' ? 0 : 1]++;
      pantry ||= (s.pantry?.ingredient ?? 4) < 4;
      trade ||= s.inventory.flights.some(i => i.place.kind === 'flight' && (i.place.start.x < 7.5) !== (i.place.end.x < 7.5));
      gold ||= s.orderEvents?.some(e => e.type === 'served' && e.order === -1) ?? false;
      for (const c of s.cooks) {
        if (!original.find(p => p.id === c.id)?.bot) continue;
        const held = s.inventory.held[c.id]?.id ?? -1, a = anchors.get(c.id);
        const worked = Object.values(s.stations ?? {}).some(t => t.workedAt === s.tick - 1 && t.worker === s.players.find(p => p.id === c.id)?.seat);
        if (!a || Math.hypot(c.x-a.x,c.y-a.y) > 0.3 || a.held !== held || worked) anchors.set(c.id, { x: c.x, y: c.y, held, at: s.tick });
        else longest = Math.max(longest, s.tick-a.at);
      }
      expect(s.saboEvents ?? []).toEqual([]);
    }
    process.stdout.write(JSON.stringify({ arena, humans, seed, served, longest, pantry, trade, gold })+'\n');
    expect(longest).toBeLessThanOrEqual(600);
    if (arena !== 2) expect(pantry).toBe(true);
    if (arena === 2) expect(trade).toBe(true);
    if (arena === 1) expect(gold).toBe(true);
    expect(served[0]).toBeGreaterThan(0);
    expect(served[1]).toBeGreaterThan(0);
  }, 120_000);
}

it('TR-053 planner source is pure', () => {
  const source = readFileSync(new URL('./bots.ts', import.meta.url), 'utf8');
  expect(source).not.toMatch(/Math\.random|setTimeout|setInterval|Date\.now/);
});

it('TR-052 TR-053 late joins replace only their own team bot and leaves stay local', () => {
  const game = createRound({ versus: true, levelId: 'arena-1' });
  const players = makePlayers(4, true).map((p,i) => ({ ...p, team: i < 3 ? 0 as const : 1 as const }));
  let s = game.init(808, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
  s = pickStep(s, createTick({ actions: players.map(p => ({ player: p.id, control: 'ready', value: 'ready', revision: 0 })) }));
  const bots = s.players.filter(p => p.bot);
  const first = players[0], bot = bots[0];
  if (!first || !bot) throw new Error('Missing team fixture');
  const occupied = bot.seat;
  const extra = game.join({ ...s, tick: 60 }, { ...first, id: 'larger-team', seat: occupied, team: 0 as const });
  expect(extra.players.filter(p => p.bot)).toHaveLength(2);
  expect(new Set(extra.players.map(p => p.seat)).size).toBe(extra.players.length);
  const newcomer = { ...first, id: 'late', seat: 7, team: 1 as const };
  s = game.join({ ...s, tick: 60 }, newcomer);
  expect(s.players.filter(p => p.bot)).toHaveLength(1);
  expect(s.players.find(p => p.id === 'late')?.spectating).toBe(true);
  expect(s.cooks.some(c => c.id === 'late')).toBe(false);
  for (const p of players.filter(p => p.team === 0)) expect(s.players.find(person => person.id === p.id)).toMatchObject(p);
  s = game.leave(s, first.id);
  expect(s.players.filter(p => p.bot)).toHaveLength(1);
  expect(bots.every(p => p.team === 1)).toBe(true);
});

it('PERF-040 diagnostic eight-cook versus round', () => {
  const game = createRound({ versus: true, levelId: 'arena-2' });
  const players = makePlayers(8, true);
  let s = game.init(808, players, {}, { firstInRoom: false, teams: true, data: {}, saved: null });
  s = { ...s, phase: 'play', players: s.players.map(p => ({ ...p, bot: true })) };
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
  s = pickStep(s, createTick({ actions: players.map(p => ({ player: p.id, control: 'ready', value: 'ready', revision: 0 })) }));
  let completed = 0;
  for (let tick = 0; tick < s.endTick; tick++) {
    s = game.step(s, createTick(), STEP_MS);
    completed += s.orderEvents?.filter(e => e.type === 'served' && e.kitchen === 'team-1').length ?? 0;
  }
  expect(completed).toBeGreaterThan(0);
}, 120_000);
