import { expect, it } from 'vitest';
import { makePlayers, checkResults } from '@kaki/platform/kit';
import { rabakz, DEFAULT_SETTINGS, QUESTION_DATA, questionData } from '../index';
import { advance, answer, scenario } from '../../host/scenarios';
import { scoreboardModel, finalPodiumModel } from '../../host/standings';
import { screenModel } from '../../host/view-model';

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
