import assert from 'node:assert/strict';
import { walkPoints } from '../../tools/uat/walk.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function officeWindow(h) {
  await h.createRoom();
  const [phone] = await startMovingJob(h, false, false, 5, 2);
  assert.ok(phone);
  const game = h.host.locator('.ll-game').last();
  const read = () => game.evaluate(el => {
    const arena = /** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (el).__liftView.arenas[0];
    if (!arena) throw Error('Missing Office Hours crew');
    return arena;
  });
  const who = async () => {
    const player = (await read()).movers[0];
    assert.ok(player);
    return player;
  };
  await walkPoints(phone, who, [{ x: 2, y: 8.4 }, { x: 7.5, y: 8.4 }, { x: 7.5, y: 3.7 }]);
  await phone.getByRole('button', { name: 'Grip / drop', exact: true }).click();
  await h.until(async () => (await who()).holding === 1, { timeoutMs: 6000, label: 'Lift the office carton' });
  await walkPoints(phone, who, [{ x: 10.35, y: 3.7 }]);
  assert.equal((await read()).glassBrokenAt, undefined);
  await h.shot('office-before-the-throw');
  await phone.getByRole('button', { name: 'Throw / lift', exact: true }).click();
  await h.until(async () => (await read()).glassBrokenAt !== undefined, { timeoutMs: 6000, label: 'Thrown carton opens the window' });
  await walkPoints(phone, who, [{ x: 10.72, y: 3.7 }], .12);
  await phone.getByRole('button', { name: 'Use / turn', exact: true }).click();
  await h.until(async () => (await who()).x > 11.75, { timeoutMs: 6000, label: 'Mover vaults onto the dispatch floor' });
  await h.shot('through-the-open-window');
}
