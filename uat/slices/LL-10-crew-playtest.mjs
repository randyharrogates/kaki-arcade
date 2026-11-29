import { browseLiftCrew, confirmLiftCrew, skipLiftTutorial } from '../../tools/uat/lift-crew.js';
import assert from 'node:assert/strict';
import { verifyLiftWorld } from '../../tools/uat/lift-world.js';
import { pickGame, tvAction } from '../../tools/uat/tv-select.js';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function crewPlaytest(h) {
  assert.equal(h.maxPhones, 8);
  await h.createRoom();
  const phones = [];
  for (const name of ['Mei', 'Ben', 'Jia', 'Sal', 'Ali', 'Rui', 'Kai', 'Tim'])
    phones.push((await h.joinPhone(name)).page);
  const [first, second] = phones;
  assert.ok(first && second);
  await pickGame(h, first, 'lift-lobby');
  await tvAction(h, second, 'Start');
  const picker = h.host.locator('[data-lift-crew-picker]:visible');
  await picker.waitFor();
  const portraitsReady = (/** @type {import('playwright').Locator} */ images) => images.evaluateAll(nodes =>
    nodes.length === 8 && nodes.every(node => node instanceof HTMLImageElement && node.complete && node.naturalWidth > 0));
  await h.until(() => portraitsReady(picker.locator('img')), { timeoutMs: 15000, label: 'Eight TV portraits loaded' });
  await first.locator('[data-part="browse"] .ka-stick').waitFor();
  assert.equal(await first.locator('[data-kind="grid"] img').count(), 0);
  const initialSize = h.host.viewportSize();
  assert.ok(initialSize);
  for (const size of [{width:1280,height:720}, initialSize]) {
    await h.host.setViewportSize(size);
    await h.until(() => picker.evaluate(node => {
      const ready = node.querySelector('.ll-pick-status')?.getBoundingClientRect();
      const code = document.querySelector('.room-code-chip-layer .room-code-chip')?.getBoundingClientRect();
      return !!ready && !!code && ready.width > 0 && code.width > 0 && ready.right < code.left;
    }), { timeoutMs: 5000, label: 'Ready count clears the room code at ' + String(size.width) });
  }
  await h.shot('eight-original-movers');
  await h.shot('your-phone-character-picker', first);

  const cat = picker.locator('[data-character-index="3"]');
  await Promise.all([browseLiftCrew(h, first, 1, 3), browseLiftCrew(h, second, 2, 3)]);
  await Promise.all([confirmLiftCrew(first), confirmLiftCrew(second)]);
  await h.until(async () => ['1', '2'].includes(await cat.getAttribute('data-claimed-seat') ?? ''),
    { timeoutMs: 15000, label: 'Exactly one of the simultaneous claimants has the cat' });
  const winnerSeat = Number(await cat.getAttribute('data-claimed-seat'));
  const winner = winnerSeat === 1 ? first : second;
  const other = winnerSeat === 1 ? second : first;
  await h.reloadPhone(winner);
  await winner.getByText('Community cat ready', {exact:true}).waitFor();
  await other.getByText('Community cat · Taken by P' + String(winnerSeat), {exact:true}).waitFor();
  await h.until(async () => await cat.getAttribute('data-claimed-seat') === String(winnerSeat),
    { timeoutMs: 15000, label: 'The returning mover keeps the cat' });
  const remaining = [7, 6, 5, 4, 2, 1, 0];
  const pages = [other, ...phones.slice(2)];
  for (const [i, phone] of pages.entries()) {
    const species = remaining[i];
    assert.ok(species !== undefined);
    if (i === 6) await h.shot('seven-claimed-movers');
    await browseLiftCrew(h, phone, i === 0 ? 3 - winnerSeat : i + 2, species);
    await confirmLiftCrew(phone);
  }
  await picker.waitFor({ state: 'hidden' });
  await skipLiftTutorial(h,phones);
  const view = h.host.locator('.ll-game:visible').last();
  await h.until(async () => view.evaluate(root => {
    const state = /** @type {HTMLElement & {__liftView?: import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView}} */ (root).__liftView;
    return state?.arenas[0]?.movers.length === 8 && state.tick > 0;
  }), { timeoutMs: 15000, label: 'The whole selected crew is playing' });
  const choices = await view.evaluate(root => {
    const state = /** @type {HTMLElement & {__liftView: {arenas: {movers: {seat: number, characterIndex: number}[]}[]}}} */ (root).__liftView;
    return state.arenas.flatMap(arena => arena.movers).sort((a, b) => a.seat - b.seat)
      .map(mover => mover.characterIndex);
  });
  assert.deepEqual(choices, [winnerSeat === 1 ? 3 : 7, winnerSeat === 2 ? 3 : 7, 6, 5, 4, 2, 1, 0]);
  await verifyLiftWorld(h, view.locator('.ll-room'), 1);
  await h.shot('custom-crew-playing-first-flat');
}
