import assert from 'node:assert/strict';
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
  await h.until(() => portraitsReady(first.locator('.ka-layout-content[data-kind="grid"] img')),
    { timeoutMs: 15000, label: 'Eight phone portraits loaded' });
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
  const taps = await Promise.all([first, second].map(async phone => {
    const target = phone.getByRole('button', { name: /community cat/i });
    await target.waitFor();
    const box = await target.boundingBox();
    assert.ok(box);
    return () => phone.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }));
  await Promise.all(taps.map(tap => tap()));
  await h.until(async () => ['1', '2'].includes(await cat.getAttribute('data-claimed-seat') ?? ''),
    { timeoutMs: 15000, label: 'Exactly one of the simultaneous claimants has the cat' });
  const winnerSeat = Number(await cat.getAttribute('data-claimed-seat'));
  const winner = winnerSeat === 1 ? first : second;
  const other = winnerSeat === 1 ? second : first;
  await h.reloadPhone(winner);
  const ownCat = winner.getByRole('button', { name: /community cat/i });
  await ownCat.waitFor();
  await h.until(async () => await ownCat.getAttribute('aria-pressed') === 'true'
    && await other.getByRole('button', { name: /community cat/i }).isDisabled(),
    { timeoutMs: 15000, label: 'Reconnected owner and competing phone agree on the cat' });
  await h.until(async () => await cat.getAttribute('data-claimed-seat') === String(winnerSeat),
    { timeoutMs: 15000, label: 'The returning mover keeps the cat' });
  const remaining = ['Water monitor', 'Myna', 'Wild boar', 'Macaque', 'Pangolin', 'Hornbill', 'Otter'];
  const pages = [other, ...phones.slice(2)];
  for (const [i, phone] of pages.entries()) {
    const species = remaining[i];
    assert.ok(species);
    if (i === 6) await h.shot('seven-claimed-movers');
    await phone.getByRole('button', { name: new RegExp(species, 'i') }).click();
  }
  await picker.waitFor({ state: 'hidden' });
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
  await h.until(async () => view.locator('.ll-room').evaluate(node => {
    if (!(node instanceof HTMLCanvasElement) || !node.width || !node.height) return false;
    const ctx = node.getContext('2d');
    if (!ctx) return false;
    const colours = new Set();
    for (let x=1; x<6; x++) for (let y=1; y<6; y++)
      colours.add(ctx.getImageData(Math.floor(node.width*x/6),Math.floor(node.height*y/6),1,1).data.join(','));
    return colours.size > 8;
  }), { timeoutMs: 15000, label: 'First Flat is painted beneath the crew' });
  await h.shot('custom-crew-playing-first-flat');
}
