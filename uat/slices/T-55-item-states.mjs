import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { CASES_PER_PAGE, ITEM_CASES } from '../../games/tabao-rush/dev/item-states.fixture';
import { assertAppearance } from '../../tools/uat/item-appearance.js';
import { resizeViewport } from '../../tools/uat/viewport.js';

/** @typedef {ReturnType<typeof import('../../games/tabao-rush/dev/item-states.fixture').itemStatePage>['ledger']} Entries */
/** @typedef {import('../../games/tabao-rush/host/model').View} View */
/** @typedef {ReturnType<typeof import('../../games/tabao-rush/host/uat-observer').observeSprite> & {item:number|null}} Sprite */

/** @typedef {{__trState(name:string, at:number):void, __trItemStates:{entries:Entries, page:number, pages:number}}} ReviewWindow */

/** Executed in Chromium after the production screen publishes the requested page. */
function observePage() {
  const root = /** @type {{__trView:View, __trObserve():{sprites:Sprite[]}}|null} */ (
    /** @type {unknown} */ (document.querySelector('[data-tr-texture-bytes]')));
  if (!root) throw Error('Renderer unavailable');
  const { __trItemStates: page } = /** @type {ReviewWindow} */ (/** @type {unknown} */ (window));
  const view = root.__trView;
  if (view.tick !== 500 + page.page) throw Error('Stale item-state publication');
  const sprites = root.__trObserve().sprites;
  /** @param {number} id */
  const inspect = id => {
    const item = view.items.find(i => i.id === id);
    const layers = sprites.filter(s => s.item === id && s.visible && s.alpha > 0 && s.width > 0 && s.height > 0);
    if (!item || layers.length < 1 + (item.contents?.length ?? 0) + (item.cup ? 1 : 0)) {
      throw Error('Missing item or food layers for ' + String(id));
    }
    const left = Math.min(...layers.map(s => s.x)), top = Math.min(...layers.map(s => s.y));
    const right = Math.max(...layers.map(s => s.x + s.width)), bottom = Math.max(...layers.map(s => s.y + s.height));
    if (left < 0 || top < 0 || right > 1920 || bottom > 1080) throw Error('Item outside the board ' + String(id));
    return { item, layers: layers.length, bounds1080: { left, top, right, bottom } };
  };
  return page.entries.map(entry => {
    const held = inspect(entry.heldId), station = inspect(entry.stationId);
    if (station.item.place.kind !== 'counter' || station.item.place.tile !== entry.tile ||
        view.stations.find(s => s.tile === entry.tile)?.contents?.id !== entry.stationId ||
        held.item.place.kind !== 'held' || held.item.place.cook !== view.cooks[entry.seat - 1]?.id ||
        held.layers !== station.layers) throw Error('Mismatched station/hand pair for ' + entry.name);
    return { ...entry, held, stationItem: station };
  });
}

/** TR-042 controlled renderer captures, with the normal game registry and mounted screen.
 * @param {import('../../tools/uat/harness').Harness} h */
export default async function itemStates(h) {
  const fixture = '/@fs' + new URL('../../games/tabao-rush/dev/renderer.fixture.ts', import.meta.url).pathname;
  /** @type {{file:string, width:number, height:number, detail:string, page:number, entries:ReturnType<typeof observePage>}[]} */
  const records = [];
  for (const [width, height, detail] of /** @type {const} */ ([[1920, 1080, 'full'], [1280, 720, 'half']])) {
    await resizeViewport(h.host, { width, height });
    await h.host.goto(h.origin + '/host/tabao-renderer?players=4&detail=' + detail + '&fixture=' + encodeURIComponent(fixture));
    await h.host.waitForFunction(() => document.documentElement.dataset.trReady === '1' && document.documentElement.dataset.trProductionReady === '1');
    /** @param {number} page */
    const show = page => h.host.evaluate(index => {
      const review = /** @type {ReviewWindow} */ (/** @type {unknown} */ (window));
      review.__trState('item-states', index);
      return review.__trItemStates.pages;
    }, page);
    const pages = await show(0);
    assert.equal(pages, Math.ceil(ITEM_CASES.length / CASES_PER_PAGE));
    for (let page = 0; page < pages; page++) await h.step('Item states ' + detail + ' page ' + String(page + 1), async () => {
      await show(page);
      await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const { file } = await h.shot(detail + '-item-states-' + String(page + 1));
      const entries = await h.host.evaluate(observePage);
      const expected = ITEM_CASES.slice(page * CASES_PER_PAGE, (page + 1) * CASES_PER_PAGE);
      assert.deepEqual(entries.map(entry => entry.name), expected.map(sample => sample.name));
      for (const [i, sample] of expected.entries()) {
        const entry = entries[i];
        assert.ok(entry);
        assertAppearance(entry.held.item, sample, 'in hand');
        assertAppearance(entry.stationItem.item, sample, 'on station');
      }
      assert.equal(await h.host.locator('[data-tr-pool-overflow]').getAttribute('data-tr-pool-overflow'), '0');
      records.push({ file, width, height, detail, page: page + 1, entries });
    }, undefined, { independent: true });
  }
  await writeFile(join(h.evidence, 'item-states.json'), JSON.stringify({
    source: 'Controlled recipe states through publicView and the registered Wok the Fudge screen',
    review: 'DirectPlacement records whether Cross accepts the shown item on this empty worktop. Other placements illustrate appearance and may only be possible on other stations. Open each full-size still. Use seat and station tile or 1920 × 1080 board bounds to locate each pair. Record recognisability separately. Physical TV distance is untested.',
    captures: records,
  }, null, 2) + '\n');
}
