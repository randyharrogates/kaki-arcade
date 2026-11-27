// TR-032, TR-036 and TR-040. Exercise the reported recipes on their real shifts.
import assert from 'node:assert/strict';
import { cross, holdUntil, joinPhones, start, view, walk, workUntil } from './T-17-one-level.mjs';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function recipeControls(h) {
  assert.equal(h.maxPhones, 1);
  await h.createRoom();
  const phones = await joinPhones(h, 1);
  assert.ok(phones[0]);
  const phone = phones[0];
  for (const dish of ['kopi-teh', 'rojak']) {
    if (dish === 'rojak') {
      await h.newRoom();
      await h.resetPhone(phone);
      await joinPhones(h, 1, phones);
    }
    await h.step('Follow phone instructions for ' + dish, async () => {
      const coffee = dish === 'kopi-teh';
      // Pick a repeatable session with an open order for the dish this test will prepare.
      // The real order generator, its deadlines and the customer queue still run.
      await h.host.evaluate(seed => {
        const original = crypto.getRandomValues.bind(crypto);
        crypto.getRandomValues = array => {
          if (array instanceof Uint32Array && array.length === 1) {
            array[0] = seed;
            return array;
          }
          return original(array);
        };
        Reflect.set(window, '__restoreRecipeSeed', () => { crypto.getRandomValues = original; });
      }, coffee ? 18 : 67);
      try { await start(h, phones, coffee ? 1 : 5); }
      finally {
        await h.host.evaluate(() => {
          const restore = /** @type {() => void} */ (Reflect.get(window, '__restoreRecipeSeed'));
          restore();
          Reflect.deleteProperty(window, '__restoreRecipeSeed');
        });
      }
      const opening = await view(h.host);
      assert.equal(opening.kitchens[0]?.orders[0]?.dish, dish, 'Seeded customer orders the target recipe');
      const level = opening.level;
      assert.equal(level.id, coffee ? 'kopitiam-coffee-break' : 'pasar-rojak-night');
      // This kitchen has stationary access to every recipe station around the trolley circuit.
      const track = new Set(level.twists?.find(twist => twist.kind === 'moving-trolley')?.path);
      /** @param {number} tile */
      async function walkTo(tile) { await walk(h, phone, tile, track); }
      const heading = phone.locator('.ka-controller-heading');
      /** @param {string} text */
      async function hint(text) {
        await h.until(async () => await heading.textContent({ timeout: 1000 }).catch(() => '') === text,
          { label: text, timeoutMs: 5000 });
      }
      /** @param {string} type @param {string} [container] */
      function station(type, container) {
        const tile = level.tiles.findIndex(t => t.kind === 'station' &&
          t.stationType === type && !t.ingredient && (!container || (t.container ?? 'plate') === container));
        assert.ok(tile >= 0, 'Missing ' + (container ?? type));
        return tile;
      }
      /** @param {string} ingredient */
      async function pickIngredient(ingredient) {
        const tile = level.tiles.findIndex(t => t.kind === 'station' && t.ingredient === ingredient);
        assert.ok(tile >= 0, 'Missing ' + ingredient);
        await walkTo(tile);
        await cross(h, phone);
      }
      /** @param {string} next */
      async function holdFor(next) {
        await holdUntil(h, phone, 'circle', async () => await heading.textContent() === next,
          next, () => heading.textContent());
      }
      const plate = station('plating');
      const vessel = coffee ? 'cup' : 'plate';
      await walkTo(station('dish-rack', vessel));
      await cross(h, phone);
      await walkTo(plate);
      if (coffee) await hint('✕ Set cup here');
      await cross(h, phone);
      if (coffee) {
        await hint('Get kopi from its crate');
        await pickIngredient('kopi');
        await walkTo(station('drinks'));
        await hint('✕ Load kopi');
        await cross(h, phone);
        await hint('Hold ○ to brew');
        await h.shot('phone-brew', phone);
        await holdFor('✕ Take brewed drink');
        await cross(h, phone);
        await walkTo(plate);
        await hint('✕ Fill cup here');
        await h.shot('phone-fill-cup', phone);
        await cross(h, phone);
        await hint('✕ Take filled cup');
      } else {
        for (const [index, ingredient] of ['pineapple', 'turnip', 'cucumber'].entries()) {
          await pickIngredient(ingredient);
          await walkTo(station('chop'));
          await cross(h, phone);
          await workUntil(h, phone, 'chop');
          await cross(h, phone);
          await walkTo(plate);
          await cross(h, phone);
          const next = ['Add chopped turnip', 'Add chopped cucumber', 'Hold ○ to mix rojak'][index];
          assert.ok(next);
          await hint(next);
          await h.shot('phone-after-' + ingredient, phone);
        }
        await holdFor('✕ Take mixed rojak');
      }
      await cross(h, phone);
      await walkTo(station('serving'));
      assert.ok((await view(h.host)).kitchens[0]?.orders.some(o => o.dish === dish),
        'Target order is still open when the cook reaches Serve');
      await hint(coffee ? '✕ Serve drink' : '✕ Serve rojak');
      const completed = (await view(h.host)).kitchens[0]?.completed;
      assert.equal(typeof completed, 'number');
      await cross(h, phone);
      await h.until(async () => (await view(h.host)).kitchens[0]?.completed === Number(completed) + 1,
        { label: 'Host accepts ' + dish, timeoutMs: 4000 });
      await h.shot('host-served-' + dish);
    }, 240000);
  }
}
