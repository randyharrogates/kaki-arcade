import { expect, it } from 'vitest';
import { createTick, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import { createRound } from './game';
import { stationViews } from './stations';
import { chooseSize, takeCooks } from './picker.fixture';

for (const idleHuman of [true, false]) it(`TR-053 full-house holding progress (idle human ${String(idleHuman)})`, () => {
  for (let seed = 808; seed <= 817; seed++) {
    const game = createRound({ levelId: 'zi-char-full-house' });
    const human = { id: 'human', name: 'H', seat: 1, colour: 'seat-1' as const };
    let s = takeCooks(chooseSize(game.init(seed, [human], {}, EMPTY_SETUP), 8, human.id, game), [human.id], game);
    s = { ...s, phase: 'play', ...(idleHuman ? {} : { cooks: s.cooks.filter(c => c.id !== human.id), players: s.players.filter(p => p.id !== human.id) }) };
    const tracked = new Map<string, { signature: string; at: number; item: number | undefined; since: number; max: number; carrying: number }>();
    let first: unknown;
    for (let t = s.tick; t < s.endTick; t++) {
      s = game.step(s, createTick(), STEP_MS);
      const visibleStations = stationViews(s);
      for (const c of s.cooks.filter(c => c.id !== human.id)) {
        const item = s.inventory.held[c.id]?.id;
        const stations = visibleStations.filter(st => st.worker === s.players.find(p => p.id === c.id)?.seat).map(st => [st.tile, st.progress, st.status]);
        const signature = JSON.stringify([Math.round(c.x * 10), Math.round(c.y * 10), item, stations]);
        const old = tracked.get(c.id);
        const at = old?.signature === signature ? old.at : s.tick;
        const since = old && old.item === item ? old.since : s.tick;
        const max = Math.max(old?.max ?? 0, item === undefined ? 0 : s.tick - at);
        tracked.set(c.id, { signature, at, item, since, max, carrying: Math.max(old?.carrying ?? 0, item === undefined ? 0 : s.tick - since) });
        if (!first && max > 300) first = { tick: s.tick, cook: c, held: s.inventory.held[c.id], plan: s.botPlans?.[c.id], cooks: s.cooks, stations: s.stations, jobs: s.botJobs };
      }
    }
    process.stdout.write(JSON.stringify({ seed, idleHuman, human: s.cooks.find(c => c.id === human.id), bots: Object.fromEntries([...tracked].map(([id, a]) => [id, { still: a.max, carrying: a.carrying }])), first }) + '\n');
    expect.soft(Math.max(...[...tracked.values()].map(a => a.max)), `seed ${String(seed)}`).toBeLessThanOrEqual(300);
  }
}, 300000);
