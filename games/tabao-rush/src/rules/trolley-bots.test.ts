import { expect, it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { createRound } from './game';
import { pickStep } from './cook-picker';
import { LEVELS } from '../levels/catalogue';
import { COOK_RADIUS } from './state';
const ORD = [4, 6, 8];
const SEEDS = [808, 809, 810, 811];
import type { TabaoState } from './state';
it.each(ORD.flatMap(ord => SEEDS.flatMap(seed => [false,true].map(idleHuman => ({ ord,seed,idleHuman })))) )('TR-050/TR-053 trolley level $ord seed $seed idle human $idleHuman', ({ ord,seed,idleHuman }) => {
    const def = LEVELS.find(l => l.ordinal === ord);
    if (!def) throw new Error('Missing trolley level');
    const game = createRound({ levelId: def.id });
    const human = { id: 'human', name: 'H', seat: 1, colour: 'seat-1' as const };
    let s: TabaoState = game.init(seed, [human], {}, EMPTY_SETUP);
    s = pickStep(s, createTick({ leader: human.id, actions: [{ player: human.id, control: 'header-action', value: '8', revision: 0 }] }));
    s = { ...s, phase: 'play', players: s.players.map((p) => ({ ...p, bot: idleHuman ? !!p.bot : true })),
      cooks: s.cooks.map((c, i) => ({ ...c, ...s.level.spawns[(i + seed) % 8], targetTile: null })) };
    const path: readonly number[] = def.twists.find((t) => t.kind === 'moving-trolley')?.path ?? [];
    const W = s.level.width;
    let moves = 0, lastTile = s.trolley?.tile, lastMove = 0, still = 0, stillAt = 0, reversals = 0, lastDir = s.trolley?.direction ?? 1;
    const anchor: Record<string, { x: number; y: number; t: number; held: number }> = {};
    const stuckBots = new Set<string>();
    const worst: Record<string, number> = {}; const causes: string[] = [];
    let unsafePlan = '';
    let onPathIdle = 0, cookBlockTicks = 0, longestPath = 0; const pathSince = new Map<string,number>();
    for (let tick = 0; tick < s.endTick; tick++) {
      s = game.step(s, createTick(), STEP_MS);
      const tr = s.trolley;
      if (tr) {
        if (tr.tile !== lastTile) { moves++; const gap = s.tick - lastMove; if (gap > still) { still = gap; stillAt = s.tick; } lastMove = s.tick; lastTile = tr.tile; }
        if ((tr.direction ?? 1) !== lastDir) { reversals++; lastDir = tr.direction ?? 1; }
        const dir = tr.direction ?? 1; const nt = path[(tr.index + dir + path.length) % path.length];
        if (nt === undefined) throw new Error('Missing next trolley tile');
        const x = nt % W, y = Math.floor(nt / W);
        if (s.cooks.some((c) => c.x + COOK_RADIUS > x && c.x - COOK_RADIUS < x + 1 && c.y + COOK_RADIUS > y && c.y - COOK_RADIUS < y + 1)) cookBlockTicks++;
      }
      for (const c of s.cooks.filter(c => s.players.find(p => p.id===c.id)?.bot)) {
        const held = s.inventory.held[c.id]?.id ?? -1;
        const plan = s.botPlans?.[c.id];
        const nextTrolley = tr ? path[(tr.index + (tr.direction ?? 1) + path.length) % path.length] : undefined;
        if (plan && (path.includes(plan.target) || plan.path.some(tile => tile === tr?.tile || tile === nextTrolley))) unsafePlan ||= JSON.stringify({ tick: s.tick, cook: c.id, plan, tr, nextTrolley });
        if (s.botParking?.some(tile => path.some(t => Math.abs(t % W-tile % W)<=1 && Math.abs(Math.floor(t/W)-Math.floor(tile/W))<=1))) unsafePlan ||= 'parking';
        const tileNow = Math.floor(c.y) * W + Math.floor(c.x);
        if (path.includes(tileNow)) { const since=pathSince.get(c.id) ?? s.tick; pathSince.set(c.id,since); longestPath=Math.max(longestPath,s.tick-since); } else pathSince.delete(c.id);
        if (path.includes(tileNow) && Math.hypot(c.vx, c.vy) < 0.05) onPathIdle++;
        const a = anchor[c.id];
        const atGoal = plan?.path.length===0 && Math.floor(c.y)*W+Math.floor(c.x)===plan.target && plan.work===undefined && s.botParking?.includes(plan.target) && !Object.entries(s.botPlans ?? {}).some(([id,p])=>id!==c.id && (p.waitingFor===plan.target || p.path.includes(plan.target)));
        const worked = Object.values(s.stations ?? {}).some(t=>t.workedAt===s.tick-1 && t.worker===s.players.find(p=>p.id===c.id)?.seat);
        if (!a || Math.hypot(c.x - a.x, c.y - a.y) > 0.3 || a.held !== held || atGoal || worked) { anchor[c.id] = { x: c.x, y: c.y, t: s.tick, held }; continue; }
        const dur = s.tick - a.t;
        if (dur > (worst[c.id] ?? 0)) worst[c.id] = dur;
        if (dur > 600) stuckBots.add(c.id);
        if (dur === 601) causes.push(JSON.stringify({ cook: c.id, tick: s.tick, tile: tileNow, next: plan?.path[0], goal: plan?.target, trolley: tr?.tile, viaTrolley: tr ? plan?.path.includes(tr.tile) : false }));
        if(dur===601) process.stdout.write(JSON.stringify({stuckState:true,level:ord,seed,idleHuman,tick:s.tick,cook:c.id,cooks:s.cooks,plans:s.botPlans,held:s.inventory.held})+'\n');
      }
    }
    if (s.trolley && s.tick - lastMove > still) { still = s.tick - lastMove; stillAt = s.tick; }
    const k = s.kitchens?.[0];
    if (!k) throw new Error('Missing kitchen');
    const maxStuck = Math.max(0, ...Object.values(worst));
    process.stdout.write(JSON.stringify({ level: ord, seed, idleHuman, served: k.completed, expired: k.expired, moves, reversals, longestStillTicks: still, stillAt, cookBlockTicks, cookBlockedShare: 100 * cookBlockTicks / s.endTick, onPathIdle, longestPath, maxStuck, stuckBots: stuckBots.size, causes }) + '\n');
    expect(unsafePlan).toBe(''); expect(moves).toBeGreaterThanOrEqual(40); expect(still).toBeLessThan(600); expect(longestPath).toBeLessThanOrEqual(120); expect(stuckBots.size).toBe(0);

}, 60000);
