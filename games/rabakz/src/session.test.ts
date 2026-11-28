// C-10 review: Rabakz run through createSession and the harness with identical inputs.
import { describe, expect, it } from 'vitest';
import { cloneState, hashState } from '@kaki/sim-core';
import type { Tick } from '@kaki/platform';
import { driveStep, createSession, AXIS_COUNT } from '@kaki/platform';
import { createInputBuffer } from '@kaki/sim-core';
import { applyPhoneEvent } from '@kaki/platform';
import { QUESTION_DATA, questionData, rabakz } from './index';
import type { Question } from './index';
import { FakeTransport, makeRoom, joinRoom, twin } from '../../../packages/platform/src/session/testing.fixture';

const bank = (n = 10): Question[] => Array.from({ length: n }, (_, i) => ({
  id: `q-${String(i)}`, prompt: `Question ${String(i)}`,
  options: [`Right ${String(i)}`, `Wrong a ${String(i)}`, `Wrong b ${String(i)}`, `Wrong c ${String(i)}`],
  correct: 0, category: 'General', difficulty: 'easy', type: 'multiple-choice', region: 'general',
}));
const context = { data: { 'categories.json': { budgetBytes: 0, categories: [{ id: 'general', title: 'General', region: 'general', plain: { easy: 50, medium: 50, hard: 50 }, pictures: { easy: 0, medium: 0, hard: 0 }, bytes: 0, largestPicture: 0 }] }, [QUESTION_DATA]: questionData(bank()) } };
const settings = { length: 10, difficulty: 'mixed' } as const;

function playRound(t: ReturnType<typeof twin>, limit: number): number {
  let mismatches = 0;
  for (let i = 0; i < limit && !t.session.ended; i++) {
    const view = t.match.publicView() as { phase: string; question?: { options: string[] } | null };
    if (view.phase === 'question' && i % 40 === 5) {
      const options = view.question?.options ?? [];
      for (const p of t.players) {
        const right = options.findIndex(o => o.startsWith('Right'));
        const wrong = options.findIndex(o => o.startsWith('Wrong'));
        t.tap(p.id, 'answer', String(p.seat === 1 ? right : wrong));
      }
    }
    if (view.phase === 'scoreboard' && i % 40 === 7) t.tap('seat-1', 'continue', 'next');
    t.step();
    const [a, b] = t.hashes(); if (a !== b) mismatches++;
  }
  return mismatches;
}

describe('C-10 review: Rabakz through the session runner', { timeout: 60_000 }, () => {
  it.each([[1, false], [4, false], [8, true]] as const)('whole match, %i players, teams %s: same hash as the harness, no leak', (n, teams) => {
    const t = twin({ game: rabakz, seed: 42, players: n, teams, settings, context });
    const mismatches = playRound(t, 30_000);
    expect(t.session.ended).toBe(true);
    expect(t.match.isOver).toBe(true);
    expect(mismatches).toBe(0);
    expect(t.hashes()[0]).toBe(t.hashes()[1]);
    const ev = t.events.find(e => e.type === 'results');
    expect(ev?.type === 'results' && ev.results).toEqual(t.match.results());
    if (teams) expect(ev?.type === 'results' && ev.results.mode).toBe('teams');
    expect(t.leaksFound).toEqual([]);
    expect(ev?.type === 'results' && ev.results.players.find(p => p.id === 'seat-1')?.score).toBeGreaterThan(1000);
    expect(t.transport.sent.length).toBeGreaterThan(20);
  });

  it('privacy across reconnect, leader change and mid-match join (Rabakz)', () => {
    const t = twin({ game: rabakz, seed: 7, players: 3, settings, context });
    for (let i = 0; i < 30; i++) t.step();
    // seat 2 reconnects on a new connection
    let room = applyPhoneEvent(t.room, { deviceId: 'd2', connectionId: 'c2-r' }, { type: 'resume', seatToken: '2'.repeat(32) }, 0).state;
    t.session.updateRoom(room);
    // leader leaves → seat 2 leads
    room = applyPhoneEvent(room, { deviceId: 'd1', connectionId: 'c1', seat: 1 }, { type: 'leave' }, 0).state;
    t.session.updateRoom(room);
    room = joinRoom(room, 4); t.session.updateRoom(room);
    for (let i = 0; i < 600; i++) t.step();
    expect(t.leaksFound).toEqual([]);
    expect(t.session.ended).toBe(false);
  });
});

it('PLAT-008 RZ-014 late seat waits safely, starts next question at zero and preserves existing scores', () => {
  const t = twin({ game: rabakz, seed: 7, players: 2, settings, context });
  t.step();
  const before = t.session.state;
  if (!before) throw new Error('No match');
  const correct = before.questions[0]?.correct;
  t.tap('seat-1', 'answer', String(correct)); t.step();
  const room = joinRoom(t.room, 3); t.session.updateRoom(room);
  expect(t.session.state?.players[2]).toMatchObject({ score: 0, eligible: false, joinedMidGame: true });
  expect(t.transport.lastLayout.get('c3')?.controls.some(c => c.id === 'answer')).toBe(false);
  const existing = t.session.state?.players.slice(0, 2).map(p => p.score);
  expect(existing).toEqual(before.players.map(p => p.score));
  for (let i = 0; i < 1000 && t.session.state?.round === 0; i++) t.step();
  expect(t.session.state?.round).toBe(1);
  expect(t.session.state?.players[2]).toMatchObject({ score: 0, eligible: true });
  expect(t.session.state?.players[0]?.score).toBe(100);
  expect(t.session.state?.players[1]?.score).toBe(0);
  expect(t.transport.lastLayout.get('c3')?.controls.some(c => c.id === 'answer')).toBe(true);
  expect(t.leaksFound).toEqual([]);
  t.session.quit('seat-1', true);
});


it('RZ-004 production overflow in reveal is delivered before the next question', () => {
  const t = twin({ game: rabakz, seed: 7, players: 2, settings, context });
  t.session.advance(1200); // overflow starts the phone resend throttle
  for (let i = 0; i < 12; i++) t.session.advance(1000 / 60); // repay before reveal
  t.tap('seat-1', 'header-action', 'skip');
  t.session.advance(1000 / 60);
  expect(t.session.state?.phase).toBe('reveal');
  t.session.advance(1000 + 1000 / 60 * 8); // retain 1 s, hold a 33 ms drop remainder
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(1);
  t.session.advance(200); // cross the threshold while still in reveal
  expect(t.session.state?.phase).toBe('reveal');
  const corrections = t.events.filter(e => e.type === 'clock-resync');
  expect(corrections).toHaveLength(2);
  expect(corrections[1]?.droppedMs).toBeCloseTo(1000 / 60 * 8);
  const delivered = t.events.length;
  for (let i = 0; i < 240 && t.session.state?.phase === 'reveal'; i++) t.session.advance(1000 / 60);
  expect(t.session.state).toMatchObject({ phase: 'question', round: 1 });
  expect(t.events).toHaveLength(delivered);
  // A sub-threshold reveal remainder cannot suppress a later question's correction.
  t.tap('seat-1', 'header-action', 'skip');
  t.session.advance(1000 / 60);
  t.session.advance(1000 + 1000 / 60 * 8);
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(2);
  for (let i = 0; i < 240 && t.session.state?.phase === 'reveal'; i++) t.session.advance(1000 / 60);
  expect(t.session.state).toMatchObject({ phase: 'question', round: 2 });
  t.session.advance(8000);
  const later = t.events.filter(e => e.type === 'clock-resync');
  expect(later).toHaveLength(3);
  expect(later[2]?.droppedMs).toBeCloseTo(6900 + 1000 / 60 * 2);
});

it('RZ-004 a repayable stall closes at 20 seconds and preserves the full reveal', () => {
  const t = twin({ game: rabakz, seed: 7, players: 2, settings, context });
  // 600 ms is retained entirely, then repaid within six steps per frame.
  t.session.advance(600);
  for (let i = 0; i < 1163; i++) t.session.advance(1000 / 60);
  expect(t.session.state).toMatchObject({ phase: 'question', elapsed: 1199 });
  t.session.advance(1000 / 60);
  expect(t.session.state).toMatchObject({ phase: 'reveal', elapsed: 0, round: 0 });
  for (let i = 0; i < 60; i++) t.session.advance(1000 / 60);
  expect(t.session.state).toMatchObject({ phase: 'reveal', round: 0 });
  expect(t.events.filter(e => e.type === 'clock-resync')).toHaveLength(0);
});

it('RZ-006 repayment judges the same-time window by real receive times', () => {
  const t = twin({ game: rabakz, seed: 7, players: 3, settings, context });
  t.session.advance(600, 600);
  const right = String(t.session.state?.questions[0]?.correct);
  const tap = (seat: number, receivedAt: number) => { t.transport.receive({ type: 'tap', connectionId: `c${String(seat)}`,
    action: { control: 'answer', value: right, revision: t.transport.lastLayout.get(`c${String(seat)}`)?.revision ?? -1 }, receivedAt }); };
  tap(1, 600);
  t.session.advance(1000 / 60, 600 + 1000 / 60);
  tap(2, 849);
  tap(3, 851);
  const before = t.session.step;
  // Both taps arrived between frames; wall time reaches the later receipt while debt remains.
  t.session.advance(851 - (600 + 1000 / 60), 851);
  expect(t.session.step - before).toBe(6);
  expect(t.session.state?.winners.map(player => player.info.id)).toEqual(['seat-1', 'seat-2']);
  expect(t.session.state?.firstCorrectAt).toBe(600);
});

it('RZ-012 D-371 free-for-all started with four stays free-for-all after running joins to eight', () => {
  const t = twin({ game: rabakz, seed: 7, players: 4, teams: false, settings, context });
  t.step();
  let room = t.room;
  for (const seat of [5, 6, 7, 8]) {
    room = joinRoom(room, seat);
    t.session.updateRoom(room);
    t.step();
  }
  expect(t.session.state?.players).toHaveLength(8);
  expect(t.session.state?.teams).toBe(false);
  expect(t.session.state?.players.every(p => p.info.team === undefined)).toBe(true);
  expect(t.session.state && rabakz.results(t.session.state).mode).toBe('players');
  expect(t.leaksFound).toEqual([]);
});

it('RZ-006 host-time window survives multiple six-step debt frames and replays exactly', () => {
  const t = twin({ game: rabakz, seed: 7, players: 3, settings, context });
  const state = t.session.state;
  if (state === undefined) throw new Error('Missing initial state');
  const initial = cloneState(state);
  const recorded: Tick[] = [];
  const original = rabakz.step.bind(rabakz);
  const game = { ...rabakz, step(state: Parameters<typeof original>[0], input: Parameters<typeof original>[1], dt: number) {
    recorded.push(cloneState(input) as Tick);
    return original(state, input, dt);
  } };
  const run = twin({ game, seed: 7, players: 3, settings, context });
  run.session.advance(1000, 1000);
  const right = String(run.session.state?.questions[0]?.correct);
  const tap = (seat: number, receivedAt: number) => { run.transport.receive({ type: 'tap', connectionId: `c${String(seat)}`, receivedAt,
    action: { control: 'answer', value: right, revision: run.transport.lastLayout.get(`c${String(seat)}`)?.revision ?? -1 } }); };
  tap(1, 1000);
  for (let i = 0; i < 3; i++) {
    const before = run.session.step;
    run.session.advance(16.7, 1000 + (i + 1) * 16.7);
    expect(run.session.step - before).toBe(6);
    expect(run.session.state?.phase).toBe('question');
  }
  tap(2, 1200);
  run.session.advance(149.9, 1200);
  expect(run.session.state?.winners.map(p => p.info.id)).toEqual(['seat-1', 'seat-2']);
  expect(run.session.state?.phase).toBe('question');
  tap(3, 1251);
  run.session.advance(51, 1251);
  expect(run.session.state?.phase).toBe('reveal');
  expect(run.session.state?.players.map(p => p.score)).toEqual([100, 100, 0]);
  let replayed = initial;
  for (const input of recorded) replayed = driveStep(rabakz, replayed, input, 1000 / 60);
  expect(hashState(replayed)).toBe(hashState(run.session.state));
  expect(recorded.every(input => input.hostTime !== undefined)).toBe(true);
});


it.each([200, 250, 251])('RZ-006 live normal-speed +%i ms with epoch room clock records and replays host time', offset => {
  const transport = new FakeTransport();
  const recorded: Tick[] = [], hooked: Tick[] = [];
  const session = createSession({ game: rabakz, seed: 7, settings,
    room: { ...makeRoom(2), clock: 1_800_000_000_000 },
    context: { firstInRoom: false, saved: null, teams: false, ...context },
    buffer: createInputBuffer<string>({ axisCount: AXIS_COUNT, seqModulus: 65536, staleAfterSteps: 15 }), transport,
    publicView() { /* No display in this fixture. */ }, event() { /* No shell events needed. */ },
    record(input) { recorded.push(cloneState(input)); },
    recordInput(input) { if (input.kind === 'tick') hooked.push(cloneState(input.tick)); },
  });
  if (!session.state) throw new Error('Missing initial state');
  const initial = cloneState(session.state);
  const right = String(initial.questions[0]?.correct);
  const tap = (seat: number, receivedAt: number) => { transport.receive({ type: 'tap', connectionId: `c${String(seat)}`, receivedAt,
    action: { control: 'answer', value: right, revision: transport.lastLayout.get(`c${String(seat)}`)?.revision ?? -1 } }); };
  tap(1, 1000);
  session.advance(1000 / 60, 1000);
  expect(session.state.phase).toBe('question');
  let sent = false;
  for (let frame = 1; frame <= 16; frame++) {
    const now = 1000 + frame * 1000 / 60;
    if (!sent && now + 1e-7 >= 1000 + offset) { tap(2, 1000 + offset); sent = true; }
    const before = session.step;
    session.advance(1000 / 60, now);
    expect(session.step - before).toBe(1);
    if (frame <= 15) expect(session.state.phase).toBe('question');
  }
  expect(session.state).toMatchObject({ phase: 'reveal', firstCorrectAt: 1000 });
  expect(session.state.players.map(p => p.score)).toEqual([100, offset <= 250 ? 100 : 0]);
  expect(recorded).toEqual(hooked);
  expect(recorded.map(t => t.hostTime)).toEqual(Array.from({ length: 17 }, (_, i) => 1000 + i * 1000 / 60));
  for (const inputs of [recorded, hooked]) {
    let replayed = cloneState(initial);
    for (const input of inputs) replayed = driveStep(rabakz, replayed, input, 1000 / 60);
    expect(hashState(replayed)).toBe(hashState(session.state));
  }
  session.dispose();
});
