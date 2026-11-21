import { expect, it } from 'vitest';
import type { TeamId } from '@kaki/platform';
import { makePlayers, checkResults } from '@kaki/platform/kit';
import { rabakz, DEFAULT_SETTINGS, QUESTION_DATA, questionData } from '../index';
import { advance, answer, scenario } from '../../host/scenarios';
import { scoreboardModel, finalPodiumModel } from '../../host/standings';
import { fallbackMeasure, screenModel } from '../../host/view-model';

for (const count of [3, 4] as const) {
  it(`RZ-007 RZ-012 RZ-016 handles ${String(count)} teams through step`, () => {
    const source = scenario('open');
    let state = rabakz.init(42, makePlayers(count * 2, true, 4), DEFAULT_SETTINGS,
      { data: { [QUESTION_DATA]: questionData(source.questions) }, saved: null, teams: true });
    state = { ...state, teamScores: state.teamScores.map(() => 30),
      players: state.players.map((p, i) => ({ ...p, score: 30, streak: i === 0 ? 2 : 0 })) };
    const correct = state.questions[0]?.correct ?? 0;
    // First member pays the floor; the team-mate remains able to win.
    state = advance(state, [answer(state, count - 1, (correct + 1) % 4)]);
    expect(state.teamScores[count - 1]).toBe(0);
    expect(state.players[count - 1]?.pick).not.toBeNull();
    state = advance(state, state.players.flatMap((_, i) => i === count - 1 ? [] : [answer(state, i, correct)]));
    while (state.phase === 'question') state = advance(state);
    expect(state.teamScores).toEqual(Array.from({ length: count }, (_, i) => i === 0 ? 140 : i === count - 1 ? 60 : 90));
    expect(state.teamChanges?.[0]).toBe(110); // largest award once, including personal streak
    expect(state.teamChanges?.[count - 1]).toBe(30); // -30 then +60
    expect(state.players[0]?.streak).toBe(3);
    expect(state.players[count]?.streak).toBe(1);
    // Equal final totals share first place on TV, phones and contract results.
    state = { ...state, phase: 'over', teamScores: state.teamScores.map(() => 100) };
    const result = rabakz.results(state);
    expect(result.teams).toHaveLength(count);
    expect(result.teams?.every(t => t.place === 1 && t.extras?.detail)).toBe(true);
    expect(checkResults(result, state.players.map(p => p.info))).toEqual([]);
    const board = scoreboardModel(rabakz.publicView(state));
    expect(finalPodiumModel(board)[0]?.label).toBe('=1');
    expect(rabakz.privateView(state, state.players.at(-1)?.info.id ?? '')?.headerBadge?.text).toBe(count === 4 ? 'Green team' : 'Gold team');
  });
}

it('RZ-012 fits default four-team footer on the shared 1080p artboard', () => {
  const base = scenario('open');
  const state = rabakz.init(42, makePlayers(8, true, 4), DEFAULT_SETTINGS,
    { data: { [QUESTION_DATA]: questionData(base.questions) }, saved: null, teams: true });
  const model = screenModel(rabakz.publicView(state));
  expect(model?.teams).toHaveLength(4);
  expect(model?.teamFooter.fits).toBe(true);
});

it('RZ-007 four teams charge each wrong player 50 and keep both floors at zero', () => {
  const source = scenario('open');
  let state = rabakz.init(42, makePlayers(8, true, 4), DEFAULT_SETTINGS,
    { data: { [QUESTION_DATA]: questionData(source.questions) }, saved: null, teams: true });
  state = { ...state, teamScores: [125, 125, 125, 75], players: state.players.map(p => ({ ...p, score: 75 })) };
  const wrong = ((state.questions[0]?.correct ?? 0) + 1) % 4;
  state = advance(state, [answer(state, 3, wrong), answer(state, 7, wrong)]);
  expect(state.teamScores).toEqual([125, 125, 125, 0]);
  expect(state.teamChanges).toEqual([0, 0, 0, -75]);
  expect(state.players[3]?.score).toBe(25);
  expect(state.players[7]?.score).toBe(25);
  expect(state.players[2]?.pick).toBeNull();
});

function splits(total: number, count: number): number[][] {
  if (count === 1) return [[total]];
  return Array.from({ length: total - count + 1 }, (_, i) => i + 1)
    .flatMap(first => splits(total - first, count - 1).map(rest => [first, ...rest]));
}

it('RZ-012 every legal ordered split of 5–8 players fits question and reveal at 1080p through the RZ-009 maximum score', () => {
  const source = scenario('open');
  for (const total of [5, 6, 7, 8]) for (const count of [2, 3, 4] as const) for (const split of splits(total, count)) {
    const players = makePlayers(total, true, count).map((p, i) => ({ ...p,
      team: split.findIndex((_, team) => i < split.slice(0, team + 1).reduce((a, b) => a + b, 0)) as TeamId }));
    const state = rabakz.init(42, players, DEFAULT_SETTINGS,
      { data: { [QUESTION_DATA]: questionData(source.questions) }, saved: null, teams: true });
    for (const phase of ['question', 'reveal'] as const) for (const score of count > 2 ? [0, 150, 1000, 1500, 9999, 15000] : [0]) {
      const raw = rabakz.publicView({ ...state, phase, players: state.players.map(p => ({ ...p, score })) });
      const view = { ...raw, players: raw.players.map(p => ({ ...p, gained: phase === 'reveal' ? 150 : 0 })) };
      const model = screenModel(view);
      expect(model?.teamFooter.fits, `${split.join('-')} ${phase}`).toBe(true);
      expect(model?.fit.fits, `${split.join('-')} ${phase}`).toBe(true);
      expect(model?.teamFooter.needed).toBeLessThanOrEqual(model?.fit.boxes.awards.height ?? 0);
      expect(model?.teamFooter.halves.every(h => h.nameWidth >= h.minimumNameWidth)).toBe(true);
      const oversized = screenModel(view, (text, size, face) => /[0-9]/u.test(text) ? 1000 : fallbackMeasure(text, size, face));
      expect(oversized?.teamFooter.halves.every(h => h.nameWidth < h.minimumNameWidth)).toBe(true);
      expect(oversized?.teamFooter.fits).toBe(false);
      expect(oversized?.fit.fits).toBe(false);
    }
  }
});

it('RZ-006 RZ-008 four-team reveal keeps streak and time-out wording, with fixed footer corners', () => {
  const source = scenario('open');
  let state = rabakz.init(42, makePlayers(8, true, 4), DEFAULT_SETTINGS,
    { data: { [QUESTION_DATA]: questionData(source.questions) }, saved: null, teams: true });
  state = { ...state, teamScores: [10, 20, 30, 40], players: state.players.map((p, i) => ({ ...p, streak: i === 0 ? 2 : 0 })) };
  const ids = screenModel(rabakz.publicView(state))?.teams.map(t => t.id);
  state = advance(state, [answer(state, 3, ((state.questions[0]?.correct ?? 0) + 1) % 4)]);
  expect(screenModel(rabakz.publicView(state))?.teams.map(t => t.id)).toEqual(ids);
  state = advance(state, [answer(state, 0, state.questions[0]?.correct ?? 0)]);
  while (state.phase === 'question') state = advance(state);
  const model = screenModel(rabakz.publicView(state));
  expect(model?.outcome).toContain('Streak 3 · +50 bonus');
  expect(model?.teams.map(t => t.id)).toEqual(ids);
  expect(screenModel(rabakz.publicView({ ...state, phase: 'question', teamScores: [0, 200, 30, 40] }))?.teams.map(t => t.id)).toEqual(ids);
  let ended = rabakz.init(42, makePlayers(8, true, 4), DEFAULT_SETTINGS,
    { data: { [QUESTION_DATA]: questionData(source.questions) }, saved: null, teams: true });
  while (ended.phase === 'question') ended = advance(ended);
  expect(screenModel(rabakz.publicView(ended))?.outcome).toBe('Nobody got it right');
});

it('RZ-016 multi-team player rows rank overall by score including ties; two teams keep groups', () => {
  const base = rabakz.publicView(scenario('open', 8));
  const view = { ...base, teamScores: [100, 200, 300, 400], players: base.players.map((p, i) => ({ ...p, team: i % 4 as TeamId, score: i < 2 ? 900 : i * 10 })) };
  const board = scoreboardModel(view);
  expect(board.ordered.map(p => p.id)).toEqual(['seat-1', 'seat-2', 'seat-8', 'seat-7', 'seat-6', 'seat-5', 'seat-4', 'seat-3']);
  expect(board.ordered.map(p => p.place)).toEqual([1, 1, 3, 4, 5, 6, 7, 8]);
  expect(board.ordered.slice(0, 2).map(p => [p.place, p.tied])).toEqual([[1, true], [1, true]]);
  const two = scoreboardModel({ ...view, teamScores: [100, 200], players: view.players.map(p => ({ ...p, team: p.team % 2 as TeamId })) });
  expect(two.ordered).toEqual(two.teams.flatMap(t => t.players));
  expect(finalPodiumModel(scoreboardModel({ ...view, teamScores: [100, 100] }))[0]?.label).toBe('Tied for first');
});
