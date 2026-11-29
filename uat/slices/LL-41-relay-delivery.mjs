import assert from 'node:assert/strict';
import { walkPoints } from '../../tools/uat/walk.js';
import { startMovingJob } from './LL-07-manifest-clearance.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function relayDelivery(h) {
  assert.equal(h.maxPhones, 2);
  await h.createRoom();
  const [thrower, catcher] = await startMovingJob(h, false, false, 1, 2);
  assert.ok(thrower && catcher);
  const game = h.host.locator('.ll-game').last();
  const arena = () => game.evaluate(node => {
    const view = /** @type {HTMLElement & {__liftView:import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (node).__liftView;
    const first = view.arenas[0];
    if (!first) throw Error('Missing First Flat crew');
    return first;
  });
  /** @param {string} name */
  const mover = async name => {
    const person = (await arena()).movers.find(m => m.name === name);
    assert.ok(person);
    return person;
  };
  const carton = (await arena()).items.find(load => load.kind === 'box');
  assert.ok(carton);
  const grip = { name: 'Grip / drop', exact: true };
  // The catcher crosses the doorway before the carrier brings the carton into the lane.
  await walkPoints(catcher, () => mover('Ben'), [{ x: 3.4, y: 7.15 }, { x: 10.35, y: 7.15 }]);
  await walkPoints(thrower, () => mover('Mei'), [{ x: carton.x - .87, y: carton.y }]);
  await thrower.getByRole('button', grip).click();
  await h.until(async () => (await mover('Mei')).holding === carton.id, { timeoutMs: 6000, label: 'Mei holds the carton' });
  await walkPoints(thrower, () => mover('Mei'), [{ x: 3.4, y: 7.15 }, { x: 8, y: 7.15 }]);
  await thrower.getByRole('button', { name: 'Throw / lift', exact: true }).click();
  await catcher.getByRole('button', grip).click();
  await h.until(async () => (await mover('Ben')).holding === carton.id, { timeoutMs: 6000, label: 'Ben catches the thrown carton' });
  await h.shot('teammate-with-relay-carton');
  await walkPoints(catcher, () => mover('Ben'), [{ x: 18.6, y: 7.15 }]);
  await catcher.getByRole('button', grip).click();
  await h.until(async () => (await arena()).relayStampTick !== undefined, { timeoutMs: 6000, label: 'Crew earns its relay stamp' });
  const end = await arena();
  assert.equal(end.score, 100);
  assert.equal(end.delivered, 1);
  await h.shot('one-delivery-and-relay-stamp');
}
