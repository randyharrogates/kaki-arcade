import { expect, it } from 'vitest';
import { createInputBuffer } from '@kaki/sim-core';
import { BUTTON, createTick, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import { tabaoRush } from './game';
import { WALK_SPEED } from './state';

it('TR-064 NET-005 D-355 an 80 ms flick missed between steps moves the picker exactly one tile', () => {
  const buffer = createInputBuffer<string>({ axisCount: 4, seqModulus: 65536, staleAfterSteps: 15 });
  buffer.add('p1');
  let state = tabaoRush.init(42, [{ id: 'p1', seat: 1, name: 'Cook', colour: 'seat-1' }], {}, EMPTY_SETUP);
  state = tabaoRush.step(state, createTick({ leader: 'p1', frames: buffer.sample() }), STEP_MS);
  // Both the press at t=5 and release at t=85 arrive before the next step at t=100.
  buffer.receive('p1', 0, 0, [1, 0, 0, 0]);
  buffer.receive('p1', 1, 0, [0, 0, 0, 0]);
  state = tabaoRush.step(state, createTick({ leader: 'p1', frames: buffer.sample() }), STEP_MS);
  expect(state.picks?.[0]?.cursor).toBe(1);
  for (let i = 0; i < 24; i++) state = tabaoRush.step(state, createTick({ leader: 'p1', frames: buffer.sample() }), STEP_MS);
  expect(state.picks?.[0]?.cursor).toBe(1);
  expect(state.picks?.[0]?.direction).toBe(0);
});

it('NET-005 PLAT-032 a one-step excursion moves a Wok Kaki cook for exactly one step', () => {
  const buffer = createInputBuffer<string>({ axisCount: 4, seqModulus: 65536, staleAfterSteps: 15 });
  buffer.add('p1');
  const initial = tabaoRush.init(42, [{ id: 'p1', seat: 1, name: 'Cook', colour: 'seat-1' }], {}, EMPTY_SETUP);
  const circle = 1 << BUTTON.FACE_RIGHT;
  buffer.receive('p1', 0, circle);
  let state = tabaoRush.step(initial, createTick({ leader: 'p1', frames: buffer.sample() }), STEP_MS);
  expect(state.phase).toBe('play');
  buffer.reset('p1');
  const before = state.cooks[0];
  if (!before) throw new Error('Missing cook');
  buffer.receive('p1', 0, 0, [1, 0, 0, 0]);
  buffer.receive('p1', 1, 0, [0, 0, 0, 0]);
  state = tabaoRush.step(state, createTick({ frames: buffer.sample() }), STEP_MS);
  expect((state.cooks[0]?.x ?? 0) - before.x).toBeCloseTo(WALK_SPEED / 60);
  const after = state.cooks[0];
  for (let i = 0; i < 10; i++) state = tabaoRush.step(state, createTick({ frames: buffer.sample() }), STEP_MS);
  expect(state.cooks[0]?.x).toBe(after?.x);
  expect(state.cooks[0]?.y).toBe(after?.y);
});
