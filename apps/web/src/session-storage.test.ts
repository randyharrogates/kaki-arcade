import { expect, it, vi } from 'vitest';
import { makePlayers } from '@kaki/platform/kit';
import { peekPoker } from '../../../games/peek-poker/src';
import { saveSession, readSaved } from './session-storage';
import type { LoadedGame } from './session-adapter';

it('PP-012 DATA-002 a readable store with a failed write never claims New best', async () => {
  const setItem = vi.fn(() => { throw new Error('quota'); });
  vi.stubGlobal('localStorage', { getItem: () => JSON.stringify({ schemaVersion: 1, data: { best: 10 } }), setItem });
  try {
    const saved = await readSaved('peek-poker');
    expect(saved).toEqual({ best: 10 });
    const state = peekPoker.init(42, makePlayers(1, false), { rounds: 3 }, { data: {}, saved, teams: false });
    state.phase = 'over'; state.players.forEach(p => { p.score = 12; });
    const view = peekPoker.publicView(state);
    expect(await saveSession(peekPoker as LoadedGame, state, view)).toBe(view);
    expect(view.newBest).toBe(false);
    expect(setItem).toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); }
});

it('TR-054 DATA-002 Wok Kaki uses host-only records, defaults to zero and survives unavailable storage', async () => {
  const { createLevelSelect, emptyProgress } = await import('../../../games/tabao-rush/src');
  const values = new Map<string,string>();
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, removeItem: (key: string) => { values.delete(key); } });
  try {
    expect(await readSaved('tabao-rush')).toEqual(emptyProgress());
    const game = createLevelSelect();
    const best = { ...emptyProgress(), 'hawker-wok-line': 3 };
    const state = game.init(808, makePlayers(1, false), {}, { data: {}, teams: false, saved: best });
    await saveSession(game, state, game.publicView(state));
    expect([...values.keys()]).toEqual(['kaki.host-device.game.tabao-rush.progress-v1']);
    expect(await readSaved('tabao-rush')).toEqual(best);
    values.clear(); expect(await readSaved('tabao-rush')).toEqual(emptyProgress());
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('disabled'); }, setItem: () => { throw new Error('disabled'); } });
    const saved = await readSaved('tabao-rush'); expect(saved).toBeNull();
    const fallback = game.init(808, makePlayers(1, false), {}, { data: {}, teams: false, saved });
    expect(fallback.progress).toEqual(emptyProgress()); expect(fallback.phase).toBe('level-select');
    await expect(saveSession(game as LoadedGame, fallback, game.publicView(fallback), false)).resolves.toBeDefined();
  } finally { vi.unstubAllGlobals(); }
});

it('keeps Turing Terrain deals across host sessions, target changes and legacy saves', async () => {
  const { createTuringTerrain } = await import('./games/turing-terrain/src/index');
  const { saveWordHistory } = await import('./games/turing-terrain/src/rules');
  const { default: bank } = await import('./games/turing-terrain/src/secrets.json');
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  });
  try {
    const game = createTuringTerrain();
    const players = makePlayers(8, false);
    const init = async (target: number) => game.init(450, players, { target, turns: 10 },
      { data: {}, teams: false, saved: await readSaved(game.meta.id) });
    const key = 'kaki.host-device.game.turing-terrain.progress-v1';
    const first = await init(100);
    const words = first.turns.map(turn => turn.word);
    values.set(key, JSON.stringify({ schemaVersion: 1, data: words }));
    const second = await init(100);
    expect(second.turns.some(turn => words.includes(turn.word))).toBe(false);
    const end = { ...second, round: second.turns.length - 1 };
    await saveSession(game as LoadedGame, end, null);
    const third = await init(5);
    const previous = new Set([...words, ...second.turns.map(turn => turn.word)]);
    expect(third.turns.some(turn => previous.has(turn.word))).toBe(false);
    // A completely dealt bank must survive the real host-store size guard.
    values.set(key, JSON.stringify({ schemaVersion: 1, data: { counts: bank.map(() => 1), recent: [] } }));
    const rollover = await init(5);
    await saveSession(game as LoadedGame, rollover, null);
    const expected = saveWordHistory(rollover);
    expect(expected.counts).toContain(2);
    expect(await readSaved(game.meta.id)).toEqual(expected);
  } finally { vi.unstubAllGlobals(); }
});
