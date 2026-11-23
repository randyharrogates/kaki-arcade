import { expect, it } from 'vitest';
import { createTick, driveStep, STEP_MS } from '@kaki/platform';
import type { PlayerAction } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { rabakz, QUESTION_DATA, questionData, DEFAULT_SETTINGS } from '../index';
import type { Question } from '../index';
import { actionReason } from './flow';

const bank: Question[] = Array.from({ length: 10 }, (_, i) => ({ id: `q${String(i)}`, prompt: `Question ${String(i)}`,
  options: ['Right', 'Wrong A', 'Wrong B', 'Wrong C'], correct: 0, category: 'General', difficulty: 'easy', type: 'multiple-choice', region: 'general' }));
function init() { return rabakz.init(42, makePlayers(2, false), DEFAULT_SETTINGS, { data: { [QUESTION_DATA]: questionData(bank) }, saved: null, teams: false }); }

it.each([100, 250, 251, 400])('RZ-006 host receive times %i ms apart decide tied answers', delay => {
  let state = init();
  const right = String(state.questions[0]?.correct);
  const action = (seat: number, receivedAt: number): PlayerAction => ({ player: state.players[seat]?.info.id ?? '', control: 'answer', revision: 1, value: right, receivedAt });
  state = driveStep(rabakz, state, createTick({ actions: [action(0, 1000)] }), STEP_MS);
  const second = { ...action(1, 1000 + delay), retired: true };
  const refused: string[] = [];
  state = driveStep(rabakz, state, createTick({ actions: [second] }), STEP_MS, (_, reason) => { refused.push(reason); });
  expect(refused).toEqual(delay <= 250 ? [] : ['game-filter:closed']);
  for (let i = 0; i < 16; i++) state = driveStep(rabakz, state, createTick(), STEP_MS);
  expect(state.players[0]?.score).toBeGreaterThan(0);
  expect(state.players[1]?.score).toBe(delay <= 250 ? state.players[0]?.score : 0);
});

it('RZ-006 refuses a retained answer for a different question even with the same option index', () => {
  const state = { ...init(), round: 1 };
  expect(actionReason(state, { player: state.players[0]?.info.id ?? '', control: 'answer', revision: 1, value: '0', retired: true, receivedAt: 1000 })).toBe('wrong-question');
});

it('RZ-006 refuses a correct retired answer after reveal as closed', () => {
  const state = { ...init(), phase: 'reveal' as const, firstCorrectAt: 1000 };
  expect(actionReason(state, { player: state.players[1]?.info.id ?? '', control: 'answer', revision: 1, value: String(state.questions[0]?.correct), retired: true, receivedAt: 1400 })).toBe('closed');
});

it('RZ-006 checks original question identity even when unchanged controls were remapped', () => {
  const state = { ...init(), round: 1 };
  expect(actionReason(state, { player: state.players[0]?.info.id ?? '', control: 'answer', revision: 6, layoutRevision: 1, value: '0', receivedAt: 1000 })).toBe('wrong-question');
});

it.each([false, true])('D-442 wrong answer after first correct is closed (retired=%s)', retired => {
  const initial = init();
  let state: ReturnType<typeof init> = { ...initial, players: initial.players.map(player => ({ ...player, score: 100 })) };
  const right = state.questions[0]?.correct ?? 0;
  state = driveStep(rabakz, state, createTick({ actions: [{ player: state.players[0]?.info.id ?? '', control: 'answer', revision: 1, value: String(right), receivedAt: 1000 }] }), STEP_MS);
  const action = { player: state.players[1]?.info.id ?? '', control: 'answer', revision: 1, value: String((right + 1) % 4), receivedAt: 1100, retired };
  expect(actionReason(state, action)).toBe('closed');
  const after = driveStep(rabakz, state, createTick({ actions: [action] }), STEP_MS);
  expect(after.players[1]?.score).toBe(state.players[1]?.score);
  expect(after.wrong).toEqual([]);
});

it.each([251, 400])('D-442 ordinary correct at %i ms is closed', delay => {
  const state = { ...init(), firstCorrect: 1, firstCorrectAt: 1000 };
  expect(actionReason(state, { player: state.players[1]?.info.id ?? '', control: 'answer', revision: 1, value: String(state.questions[0]?.correct), receivedAt: 1000 + delay })).toBe('closed');
});

it('D-442 retains the correct tie window across the deadline', () => {
  let state = { ...init(), elapsed: 1199, tick: 1199 };
  const right = String(state.questions[0]?.correct);
  const tap = (seat: number, receivedAt: number): PlayerAction => ({ player: state.players[seat]?.info.id ?? '', control: 'answer', revision: 1, value: right, receivedAt });
  state = driveStep(rabakz, state, createTick({ actions: [tap(0, 19999)] }), STEP_MS);
  state = driveStep(rabakz, state, createTick({ actions: [tap(1, 20100)] }), STEP_MS);
  expect(state.winners).toHaveLength(2);
  const expired = { ...init(), elapsed: 1200, tick: 1200 };
  expect(driveStep(rabakz, expired, createTick({ actions: [tap(0, 20100)] }), STEP_MS).winners).toHaveLength(0);
});

it('RZ-006 synthetic late correct uses the same host stamp for closed-pick recheck', () => {
  const state = { ...init(), firstCorrect: 1, firstCorrectAt: 1000 };
  const after = rabakz.step(state, createTick({ hostTime: 1251, actions: [{
    player: state.players[1]?.info.id ?? '', control: 'answer', revision: 1,
    value: String(state.questions[0]?.correct),
  }] }), STEP_MS);
  expect(after.players[1]?.closedPick).toBe(state.players[1]?.closedPick);
  expect(after.players[1]?.score).toBe(0);
  expect(after.phase).toBe('reveal');
});
