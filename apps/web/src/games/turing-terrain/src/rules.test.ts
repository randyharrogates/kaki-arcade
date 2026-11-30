import { describe, expect, it, vi } from 'vitest';
import { checkLayout, checkPrivateView, createTick, driveStep, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import type { PlayerInfo, PlayerAction, Tick } from '@kaki/platform';
import { hashState } from '@kaki/sim-core';
import { createMatch, replayMatch } from '@kaki/platform/harness';
import { createTuringTerrain } from './index';
import { controlId, initTerrain, saveWordHistory, turn } from './rules';
import type { TerrainState } from './rules';
import bank from './secrets.json';
import pendingBank from '../../../../../../tools/terrain/expansion-candidates.json';

const players: PlayerInfo[] = ['Ari', 'Mei', 'Jo', 'Lin', 'Bo', 'Sol', 'Rae', 'Cal'].map((name, i) => ({
  id: name, seat: i + 1, name, colour: `seat-${String(i + 1)}` as PlayerInfo['colour'],
}));
function start(count = 3, target = 90, turns = 1): TerrainState {
  const state = initTerrain(42, players.slice(0, count), { target, turns });
  const harbour = bank.find(entry => entry.word === 'harbour');
  if (!harbour) throw new Error('Missing harbour fixture');
  return { ...state, setterReady: true, turns: state.turns.map((t, i) => i === 0 ? { ...t, ...harbour } : t) };
}
const game = createTuringTerrain(() => Promise.reject(new Error('Unexpected model call during replay')));
function step(state: TerrainState, tick: Partial<Tick> = {}): TerrainState {
  return driveStep(game, state, createTick(tick), STEP_MS);
}
function press(state: TerrainState, player: string, value: string): PlayerAction {
  return { player, control: controlId(state), revision: game.controllerLayout(state, player).revision, value };
}
function send(state: TerrainState, player: string, value: string): TerrainState {
  return step(state, { actions: [press(state, player, value)] });
}
function score(state: TerrainState, value: number | null): TerrainState {
  const req = state.pending;
  if (!req) throw new Error('Expected pending clue');
  return step(state, { gameData: { round: req.round, submitted: req.submitted, score: value } });
}
function repeat(state: TerrainState, times: number): TerrainState {
  for (let i = 0; i < times; i++) state = step(state);
  return state;
}

describe('Turing Terrain', () => {
  it('assigns each normalized answer form to a single secret', () => {
    const forms = new Set<string>();
    for (const entry of [...bank, ...pendingBank]) {
      expect(entry.forms).toContain(entry.word);
      for (const form of entry.forms) {
        const key = form.normalize('NFKC').trim().toLowerCase();
        expect(key).toBe(form);
        expect(forms.has(key), form).toBe(false);
        forms.add(key);
      }
    }
  });

  it('draws fresh nouns for a complete 8-seat, 10-turn rotation and defaults to five turns', () => {
    const state = initTerrain(98765, players, { target: 95, turns: 10 });
    expect(state.turns).toHaveLength(80);
    expect(new Set(state.turns.map(t => t.word)).size).toBe(80);
    expect(state.turns.map(t => t.setter)).toEqual(Array.from({ length: 10 }, () => players.map(p => p.id)).flat());
    expect(game.settings).toMatchObject({ fields: [{ default: 90, options: Array.from({ length: 20 }, (_, i) => (i + 1) * 5).map(value => ({ value })) }, { default: 5 }] });
  });

  it.each([5, 90, 95, 100])('shuffles and exhausts the eligible vocabulary twice at target %i', target => {
    const settings = { target, turns: 10 };
    const eligible = bank.filter(entry => entry.maxTarget >= settings.target);
    const first = initTerrain(10, players, settings);
    expect(first.turns).toEqual(initTerrain(10, players, settings).turns);
    expect(first.turns).not.toEqual(initTerrain(11, players, settings).turns);
    expect(saveWordHistory(first).counts.reduce((sum, count) => sum + count, 0)).toBe(1);
    let history: ReturnType<typeof saveWordHistory> = { counts: [], recent: [] };
    const played: string[] = [];
    while (played.length <= eligible.length * 2) {
      const match = game.init(10, players, settings, { ...EMPTY_SETUP, saved: history });
      const words = match.turns.map(t => t.word);
      expect(new Set(words).size).toBe(words.length);
      played.push(...words);
      history = saveWordHistory({ ...match, round: words.length - 1 });
    }
    for (const offset of [0, eligible.length]) {
      expect(new Set(played.slice(offset, offset + eligible.length)).size).toBe(eligible.length);
    }
    expect(history.counts.reduce((sum, count) => sum + count, 0)).toBe(played.length);
  });

  it('remembers previously ineligible words when lowering the target after a rollover', () => {
    const high = bank.filter(entry => entry.maxTarget === 100);
    const lower = bank.filter(entry => entry.maxTarget < 100 && entry.maxTarget >= 5);
    expect(lower.length).toBeGreaterThan(0);
    const rollover = initTerrain(1, players, { target: 100, turns: 10 }, high.map(entry => entry.word));
    const history = saveWordHistory({ ...rollover, round: rollover.turns.length - 1 });
    const next = initTerrain(1, players, { target: 5, turns: 10 }, history);
    const fresh = new Set(lower.map(entry => entry.word));
    expect(next.turns.slice(0, fresh.size).every(t => fresh.has(t.word))).toBe(true);
  });

  it('deals only verified words through a target-100 rollover, including older saved histories', () => {
    const eligible = new Set(bank.filter(entry => entry.maxTarget >= 100).map(entry => entry.word));
    const state = initTerrain(321, players, { target: 100, turns: 10 }, bank.map(entry => entry.word));
    expect(state.turns).toHaveLength(80);
    expect(new Set(state.turns.map(t => t.word)).size).toBe(80);
    expect(state.turns.every(t => eligible.has(t.word))).toBe(true);
  });

  it('shows the word only to the setter, rejects forbidden and repeated clues privately, accepts names', () => {
    let state = start();
    const observer = game.privateView(state, 'Jo');
    expect(JSON.stringify(observer)).not.toContain('harbour');
    expect(JSON.stringify(game.privateView(state, 'Ari'))).toContain('harbour');
    expect(JSON.stringify(game.publicView(state))).not.toContain('harbour');
    expect(game.controllerLayout(state, 'Jo').controls).toEqual([]);
    for (const text of ['Pearl Harbour', 'Harbors', 'Pearl-harbour', 'Pearl, Harbour.', 'one two three four']) {
      state = send(state, 'Ari', text);
      expect(state.pending).toBeNull();
      expect(game.privateView(state, 'Jo')).toEqual(observer);
      expect(game.publicView(state).clues).toEqual([]);
    }
    state = send(state, 'Ari', 'Pearl River');
    expect(state.pending?.clue).toBe('Pearl River');
    state = score(state, 52);
    state = send(state, 'Ari', '  PEARL   RIVER ');
    expect(state.pending).toBeNull();
    expect(JSON.stringify(game.privateView(state, 'Ari'))).toContain('already been used');
    expect(checkLayout(game.controllerLayout(state, 'Ari'))).toEqual([]);
    expect(checkPrivateView(game.privateView(state, 'Ari'))).toEqual([]);
  });

  it.each(['St. Louis', 'Washington, D.C.', "St. John’s"])('accepts the proper name %s', name => {
    expect(send(start(), 'Ari', name).pending?.clue).toBe(name);
  });

  it('keeps a fresh setter clock until the matching round is delivered', () => {
    const waiting = { ...start(), setterReady: false };
    const late = repeat(waiting, 5500);
    expect(late.phase).toBe('clue');
    expect(late.remaining).toBe(5400);
    expect(step(late, { gameData: { setterReady: -1 } }).remaining).toBe(5400);
    expect(step(late, { gameData: { setterReady: 0 } }).remaining).toBe(5399);
  });

  it.each(Array.from({ length: 20 }, (_, i) => (i + 1) * 5))('qualifies a clue at the selected target of %i', target => {
    const pending = send(start(3, target), 'Ari', 'port');
    expect(score(pending, target - 1).phase).toBe('clue');
    expect(score(pending, target).phase).toBe('guess');
  });

  it('qualifies immediately but delays the displayed score for 30 ticks', () => {
    const state = score(send(start(), 'Ari', 'sheltered port'), 90);
    expect(state.phase).toBe('guess');
    expect(state.remaining).toBe(2700);
    expect(game.controllerLayout(state, 'Mei').controls[0]).toMatchObject({ kind: 'text-entry' });
    expect(game.publicView(repeat(state, 29)).clues[0]?.score).toBeNull();
    expect(game.publicView(repeat(state, 30)).clues[0]?.score).toBe(90);
  });

  it('locks all guesses privately, flips them together and awards all correct players on the same tick', () => {
    let state = score(send(start(), 'Ari', 'port'), 95);
    state = send(state, 'Mei', ' Harbours ');
    expect(game.publicView(state).players.find(p => p.id === 'Mei')).toMatchObject({ score: 0, locked: true });
    expect(game.publicView(state).players.find(p => p.id === 'Mei')).not.toHaveProperty('answer');
    expect(JSON.stringify(game.privateView(state, 'Jo'))).not.toContain('Harbours');
    expect(checkLayout(game.controllerLayout(state, 'Mei'))).toEqual([]);
    state = send(state, 'Jo', 'harbor');
    expect(state.phase).toBe('answers');
    expect(game.publicView(state).players.map(p => p.answer)).toEqual([undefined, 'Harbours', 'harbor']);
    expect(game.publicView(state)).not.toHaveProperty('secret');
    state = repeat(state, 38);
    expect(game.results(state).players.map(p => p.score)).toEqual([0, 0, 0]);
    state = step(state);
    expect(game.publicView(state)).toMatchObject({ phase: 'reveal', secret: 'harbour' });
    expect(game.results(state).players.map(p => [p.id, p.score, p.place])).toEqual([['Mei', 150, 1], ['Jo', 150, 1], ['Ari', 0, 3]]);
    state = repeat(state, 300);
    expect(state.phase).toBe('clue');
    expect(game.publicView(state).setterId).toBe('Mei');
    expect(game.publicView(state).players.some(p => p.locked || p.awarded)).toBe(false);
  });

  it('awards the setter for misses and blanks, while pre-qualification timeout gives nobody points', () => {
    const forfeited = repeat(start(), 5400);
    expect(forfeited.phase).toBe('forfeit');
    expect(game.results(forfeited).players.every(p => p.score === 0)).toBe(true);
    const qualified = score(send(start(), 'Ari', 'port'), 90);
    const missed = send(qualified, 'Mei', 'port');
    const reveal = repeat(missed, 2699 + 39);
    expect(reveal.phase).toBe('reveal');
    expect(game.publicView(reveal).players.find(p => p.id === 'Jo')?.answer).toBe('');
    expect(game.results(reveal).players[0]).toMatchObject({ id: 'Ari', score: 200 });
  });

  it('awards correct guessers and the setter together when some guesses miss', () => {
    let state = score(send(start(4), 'Ari', 'port'), 90);
    state = send(state, 'Mei', 'harbour');
    state = send(state, 'Jo', 'pier');
    state = send(state, 'Lin', 'dock');
    const reveal = game.publicView(repeat(state, 39));
    expect(reveal.players.map(p => [p.score, p.awarded])).toEqual([[200, 200], [150, 150], [0, 0], [0, 0]]);
  });

  it('awards no points for repeated low, rejected or unscored clues and pays each guess once', () => {
    let state = score(send(start(), 'Ari', 'port'), 89);
    expect(state.players.map(p => p.score)).toEqual([0, 0, 0]);
    state = send(state, 'Ari', 'port');
    expect(state.pending).toBeNull();
    state = score(send(state, 'Ari', 'dock'), null);
    expect(state.players.map(p => p.score)).toEqual([0, 0, 0]);
    state = score(send(state, 'Ari', 'bay'), 0);
    state = score(send(state, 'Ari', 'marina'), 90);
    expect(state.players.map(p => p.score)).toEqual([0, 0, 0]);
    const reveal = repeat(send(send(state, 'Mei', 'harbour'), 'Jo', 'dock'), 39);
    expect(reveal.players.map(p => [p.awarded, p.score])).toEqual([[100, 100], [150, 150], [0, 0]]);
    expect(repeat(reveal, 300).players.map(p => p.score)).toEqual([100, 150, 0]);
  });

  it('converts a previous half-point snapshot once when resuming and displaying results', () => {
    const legacy = start();
    delete legacy.pointUnit;
    legacy.players = legacy.players.map(p => ({ ...p, score: 1.5, awarded: true }));
    expect(game.publicView(legacy).players[0]).toMatchObject({ score: 150, awarded: 100 });
    expect(game.results(legacy).players[0]?.score).toBe(150);
    expect(step(step(legacy)).players[0]?.score).toBe(150);
  });

  it('bonuses consecutive correct guesses across setter turns and resets on a blank', () => {
    let state = start(2, 90, 5);
    const awards = [];
    for (let round = 0; round < 9; round++) {
      const active = turn(state);
      const guesser = active.setter === 'Ari' ? 'Mei' : 'Ari';
      state = step(state, { gameData: { setterReady: state.round } });
      state = score(send(state, active.setter, 'sample clue'), 90);
      state = round === 6 ? step({ ...state, remaining: 1 }) : send(state, guesser, active.word);
      state = repeat(state, 39);
      if (guesser === 'Mei') awards.push(state.players[1]?.awarded);
      state = repeat(state, 300);
    }
    expect(awards).toEqual([150, 200, 200, 0, 150]);
  });

  it('restores time spent waiting on a failed request and pauses until a scored retry', () => {
    const pending = send({ ...start(), remaining: 240 }, 'Ari', 'Port');
    const offline = repeat(pending, 600);
    expect(repeat(offline, 120).remaining).toBe(240);
    const recovered = score(send(offline, 'Ari', 'Port'), 80);
    expect(recovered.scoringUnavailable).toBe(false);
    expect(recovered.remaining).toBe(239);
  });

  it('holds a timely final clue for its receipt and never revives an expired request', () => {
    const pending = send(repeat(start(), 5399), 'Ari', 'Port');
    expect(pending.remaining).toBe(0);
    expect(score(pending, 90).phase).toBe('guess');
    expect(score(pending, 89).phase).toBe('forfeit');
    expect(score(pending, null).scoringUnavailable).toBe(true);
    const expired = repeat(pending, 600);
    expect(expired.scoringUnavailable).toBe(true);
    expect(expired.phase).toBe('clue');
    const retry = send(expired, 'Ari', 'Port');
    expect(score(retry, 90).phase).toBe('guess');
    const stale = step(expired, { gameData: { round: 0, submitted: pending.tick, score: 100 } });
    expect(stale.clues).toEqual([]);
  });

  it('removes a departing setter from future laps and safely handles empty rooms', () => {
    let state = start(3, 90, 2);
    state = game.leave(state, 'Ari');
    expect(state.phase).toBe('forfeit');
    expect(state.turns.map(t => t.setter)).toEqual(['Ari', 'Mei', 'Jo', 'Mei', 'Jo']);
    expect(turn(repeat(state, 300)).setter).toBe('Mei');
    state = game.leave(game.leave(state, 'Jo'), 'Mei');
    expect(game.publicView(state).players).toEqual([]);
    expect(game.results(state).players).toEqual([]);
  });

  it('retains a single scored tick surrounded by ordinary ticks in a compressed match replay', async () => {
    const scorer = vi.fn(() => Promise.resolve(97));
    const live = createTuringTerrain(scorer);
    const match = createMatch(live, { seed: 77, players: 2, hashEvery: 1 });
    match.tap('p1', controlId(match.state), 'Mary Poppins');
    match.step(2);
    await vi.waitFor(() => { expect(scorer).toHaveBeenCalledTimes(1); });
    match.step(5);
    expect(match.publicView().phase).toBe('guess');
    const replay = replayMatch(game, match.recording());
    expect(replay.divergence).toBeNull();
    expect(replay.finalHash).toBe(hashState(match.state));
    expect(scorer).toHaveBeenCalledTimes(1);
  });

  it('executes the model once on the host and replays its tick without another request', async () => {
    const scorer = vi.fn(() => Promise.resolve(90));
    const live = createTuringTerrain(scorer);
    const initial = live.init(55, players.slice(0, 2), { target: 90, turns: 1 }, EMPTY_SETUP);
    const action = press(initial, 'Ari', 'Mary Poppins');
    const tick = createTick({ actions: [action], gameData: { setterReady: 0 } });
    const pending = driveStep(live, initial, tick, STEP_MS);
    expect(live.sampleHostData?.(pending, () => true)).toBeUndefined();
    expect(live.sampleHostData?.(pending, () => true)).toBeUndefined();
    await vi.waitFor(() => { expect(scorer).toHaveBeenCalledTimes(1); });
    const data = live.sampleHostData?.(pending, () => true);
    expect(data).toEqual({ round: 0, submitted: 1, score: 90 });
    if (data === undefined) throw new Error('Missing receipt');
    const receiptTick = createTick({ gameData: data });
    expect(hashState(driveStep(live, pending, receiptTick, STEP_MS))).toBe(hashState(
      driveStep(game, driveStep(game, initial, tick, STEP_MS), receiptTick, STEP_MS)));
    expect(live.sampleHostData?.(pending, () => true)).toBeUndefined();
  });
});
