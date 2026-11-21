import { BUTTON, createTick, STEP_MS } from '@kaki/platform';
import type { TabaoState } from './state';
import { tabaoRush } from './game';
/** TR-064, TR-061: take cooks through the same Circle frames as a phone (D-355). */
export function pickFrames(ids: readonly string[], button: number = BUTTON.FACE_RIGHT) {
  return new Map(ids.map(id => [id, { held: 1 << button, pressed: 1 << button, released: 0, axes: [0,0,0,0], age: 0, seq: 0 }]));
}
export function takeCooks(state: TabaoState, ids = state.players.filter(p => !p.bot && !p.spectating).map(p => p.id), game = tabaoRush) {
  return game.step(state, createTick({ frames: pickFrames(ids) }), STEP_MS);
}
/** Enter the rail, choose with Left/Right, then confirm and return without taking a cook. */
export function chooseSize(state: TabaoState, size: number, leader = state.players.find(p => !p.bot)?.id ?? '', game = tabaoRush) {
  const press = (button: number) => {
    state = game.step(state, createTick({ leader, frames: pickFrames([leader], button) }), STEP_MS);
    state = game.step(state, createTick({ leader }), STEP_MS);
  };
  press(BUTTON.DPAD_DOWN); press(BUTTON.DPAD_DOWN);
  for (let i = state.players.length; i < size; i++) press(BUTTON.DPAD_RIGHT);
  for (let i = state.players.length; i > size; i--) press(BUTTON.DPAD_LEFT);
  press(BUTTON.FACE_RIGHT); press(BUTTON.FACE_BOTTOM);
  return state;
}
