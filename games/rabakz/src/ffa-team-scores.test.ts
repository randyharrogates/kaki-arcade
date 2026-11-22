import { expect, it } from 'vitest';
import { applyHostEvent, applyPhoneEvent, createRoom, createSession, STEP_MS } from '@kaki/platform';
import type { RoomState, SessionEvent } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { createInputBuffer } from '@kaki/sim-core';
import { rabakz, DEFAULT_SETTINGS, CATEGORY_DATA, QUESTION_DATA, questionData } from './index';
import { scenario } from '../host/scenarios';

const context = (teams: boolean) => ({ teams, saved: null,
  data: { [QUESTION_DATA]: questionData(scenario('open').questions),
    [CATEGORY_DATA]: { budgetBytes: 100, categories: [{ id: 'general', title: 'General', region: 'general',
      plain: { easy: 10, medium: 0, hard: 0 }, pictures: { easy: 0, medium: 0, hard: 0 }, bytes: 0, largestPicture: 0 }] } } });

it.each([2, 3, 4] as const)('RZ-012 initialises exactly %i team scores', count => {
  const state = rabakz.init(42, makePlayers(count * 2, true, count), DEFAULT_SETTINGS, context(true));
  expect(state.teams).toBe(true);
  expect(rabakz.publicView(state).teamScores).toEqual(Array<number>(count).fill(0));
  expect(rabakz.publicView(state).teamChanges).toEqual(Array<number>(count).fill(0));
});

function join(room: RoomState, seat: number): RoomState {
  return applyPhoneEvent(room, { seat, deviceId: `d${String(seat)}`, connectionId: `c${String(seat)}` },
    { type: 'join', name: `Guest ${String(seat)}`, seatToken: String(seat).repeat(32) }, room.clock).state;
}

it.each([{ teams: [0, 0, 0, 1, 2] }, { teams: [0, 0, 0, 0, 0, 1, 2, 3] }])(
  'RZ-012 RZ-014 D-371 team split $teams followed by FFA in the same room has no team totals after running joins', ({ teams }) => {
    let room = createRoom();
    for (let seat = 1; seat <= teams.length; seat++) {
      room = join(room, seat);
      room = applyHostEvent(room, { type: 'team', seat, team: (['red', 'blue', 'gold', 'green'] as const)[teams[seat - 1] ?? 0] ?? 'red' }, room.clock).state;
    }
    room = applyHostEvent(room, { type: 'phase', phase: 'playing', allowRunningJoin: true }, room.clock).state;
    const events: SessionEvent[] = [];
    const start = (teams: boolean) => createSession({ game: rabakz, settings: { length: 10, difficulty: 'mixed', timePerQuestion: 20 }, seed: 42,
      room, context: context(teams),
      buffer: createInputBuffer<string>({ seqModulus: 65536, staleAfterSteps: 15, axisCount: 4 }),
      transport: { sendLayout: () => true, sendPrivateView: () => true,
        fence() { /* No wire transport. */ }, status() { /* No shell. */ }, subscribe: () => () => { /* No subscription. */ } },
      publicView() { /* Read authoritative state below. */ }, event: event => events.push(event) });
    const team = start(true);
    expect(events).toEqual([]);
    expect(team.state?.teamScores).toEqual(Array<number>(Math.max(...teams) + 1).fill(0));
    team.dispose();
    room = applyHostEvent(room, { type: 'phase', phase: 'lobby', allowRunningJoin: false }, room.clock).state;
    for (let seat = 5; seat <= teams.length; seat++) {
      room = applyPhoneEvent(room, { seat, deviceId: `d${String(seat)}`, connectionId: `c${String(seat)}` },
        { type: 'leave' }, room.clock).state;
    }
    for (let seat = 1; seat <= 4; seat++) {
      room = applyHostEvent(room, { type: 'team', seat, team: null }, room.clock).state;
    }
    room = applyHostEvent(room, { type: 'phase', phase: 'playing', allowRunningJoin: true }, room.clock).state;
    const ffa = start(false);
    expect(events.filter(event => event.type === 'error')).toEqual([]);
    const view = () => {
      const state = ffa.state;
      if (!state) throw new Error('Session did not initialise');
      expect(state.teams).toBe(false);
      const result = rabakz.publicView(state);
      expect(result.teamScores).toEqual([]);
      expect(result.teamChanges).toEqual([]);
      expect(result.players.every(player => player.team === undefined)).toBe(true);
      return result;
    };
    expect(view()).toMatchObject({ round: 1, phase: 'question' });
    ffa.advance(STEP_MS);
    for (let seat = 5; seat <= 8; seat++) {
      room = join(room, seat);
      ffa.updateRoom(room);
      expect(view().players).toHaveLength(seat);
    }
    expect(view().players.slice(4).every(player => player.waiting && player.score === 0)).toBe(true);
    // Exercise wrong-answer deductions and the reveal/advance maps in FFA as well.
    const state = ffa.state;
    if (!state) throw new Error('Missing running state');
    let next = rabakz.step(state, { actions: [{ player: 'seat-1', control: 'answer', revision: 1,
      value: String(((state.questions[0]?.correct ?? 0) + 1) % 4) }], leader: 'seat-1', frames: new Map(), connected: new Map(), disconnected: [] }, STEP_MS);
    for (let step = 0; step < 1600; step++) {
      next = rabakz.step(next, { actions: [], leader: 'seat-1', frames: new Map(), connected: new Map(), disconnected: [] }, STEP_MS);
      expect(rabakz.publicView(next).teamScores).toEqual([]);
      expect(rabakz.publicView(next).teamChanges).toEqual([]);
    }
    expect(next.round).toBeGreaterThan(0);
    expect(events.filter(event => event.type === 'error')).toEqual([]);
    ffa.dispose();
});
