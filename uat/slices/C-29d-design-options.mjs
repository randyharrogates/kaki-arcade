import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
/** PLAT-034, PLAT-035: runtime design board, no simulated game state.
 * @param {import('../../tools/uat/harness.ts').Harness} h
 */
export default async function designOptions(h) {
  // Screen changes crossfade, so the old and new frames briefly coexist: wait until exactly one matches.
  /** @param {string} selector @param {number} timeout */
  const settledOne = async (selector, timeout) => {
    await h.host.locator(selector).first().waitFor({ timeout });
    await h.host.waitForFunction(s => document.querySelectorAll(s).length === 1, selector, { timeout });
  };
  assert.ok(h.maxPhones >= 3, 'C-29d needs --phones 3');
  /** @type {object[]} */
  const measurements = [];
  await h.createRoom();
  const leader = (await h.joinPhone('Mei')).page;
  let second = (await h.joinPhone('Randy')).page;
  const third = (await h.joinPhone('Cloud')).page;
  await h.host.waitForFunction(() => Boolean(Reflect.get(window, '__kakiDesign')));
  /** @param {{waiting?:string,code?:string}} options */
  const set = async options => {
    await h.host.evaluate(value => {
      /** @type {unknown} */
      const api = Reflect.get(window, '__kakiDesign');
      if (!api || typeof api !== 'object' || !('set' in api) || typeof api.set !== 'function') throw Error('Design API unavailable');
      const apply = /** @type {function(unknown): void} */ (api.set);
      apply(value);
    }, options);
    await h.host.clock.runFor(400);
  };
  /** @param {string} waiting @param {string} state @param {number} width */
  const measureWaiting = async (waiting, state, width) => {
    const layout = await h.host.evaluate(() => {
      const code = document.querySelector('.pause-rejoin')?.getBoundingClientRect();
      const controls = document.querySelector('.pause-controls')?.getBoundingClientRect();
      const panel = document.querySelector('.host-pause section')?.getBoundingClientRect();
      if (!code || !controls || !panel) throw Error('Missing waiting panel');
      return { codeWidth: code.width, controlsWidth: controls.width, ratio: code.width / controls.width, panelWidth: panel.width, panelHeight: panel.height };
    });
    measurements.push({ part: 'waiting', waiting, state, width, ...layout });
    await writeFile(join(h.evidence, 'design-measurements.json'), JSON.stringify(measurements, null, 2) + '\n');
    if (waiting === 'c') assert.ok(Math.abs(layout.ratio - 1.618) < 0.01, 'Waiting c has a wider code side at 1.618 : 1');
  };
  await leader.getByRole('button', { name: 'Pick a game', exact: true }).click();
  for (const game of ['tabao-rush', 'peek-poker', 'rabakz']) {
    while (!(await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count())) {
      await leader.getByRole('button', { name: 'Next', exact: true }).click();
      await h.host.waitForTimeout(250);
    }
    await leader.getByRole('button', { name: 'Select', exact: true }).click();
    await leader.getByRole('button', { name: 'Start', exact: true }).click();
    if (game === 'tabao-rush') {
      // A tap that lands before the picker settles is dropped: press each phone until its own Ready shows selected.
      for (const phone of [leader, second, third]) {
        const ready = phone.getByRole('button', { name: 'Ready', exact: true });
        await ready.waitFor({ timeout: 30000 });
        for (let attempt = 0; attempt < 5 && await ready.getAttribute('aria-pressed', { timeout: 2000 }).catch(() => 'true') !== 'true'; attempt++) {
          await ready.click().catch(() => undefined);
          await phone.locator('button[aria-pressed="true"]', { hasText: 'Ready' }).waitFor({ timeout: 2000 }).catch(() => undefined);
        }
      }
      await h.host.locator('.tr-cook-picker[hidden]').waitFor({ state: 'attached' });
    }
    await h.host.locator(game === 'tabao-rush' ? '.mounted-game-screen canvas' : game === 'peek-poker' ? '.pp-table' : '.rz-question').waitFor();
    const states = game === 'tabao-rush' ? ['play'] : game === 'peek-poker' ? ['memorise', 'pick'] : ['question', 'reveal'];
    if (game === 'tabao-rush') await h.host.clock.install();
    for (const state of states) {
      if (game === 'peek-poker') await h.host.locator(`.pp-table[data-phase="${state}"]`).waitFor({ timeout: 60000 });
      if (game === 'rabakz') await settledOne(state === 'reveal' ? '.rz-frame[data-reveal="true"]' : '.rz-frame:not([data-reveal]) .rz-question', 45000);
      if (game === 'tabao-rush') {
        await set({ code: 'w' });
        const box = await leader.locator('.ka-stick').boundingBox(); assert.ok(box);
        await leader.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await leader.mouse.down();
        await leader.mouse.move(box.x + box.width / 2 + 55, box.y + box.height / 2);
        await h.frameStrip('tabao-rush-cooks-moving', h.host, { frames: 6, everyMs: 55 });
        await leader.mouse.up();
      }
      await h.host.clock.pauseAt(new Date(await h.host.evaluate(() => Date.now()) + 100));
      for (const [width, height] of [[1920, 1080], [1280, 720]]) {
        assert.ok(width && height); await h.host.setViewportSize({ width, height });
        for (const code of ['x', 'y', 'z', 'w']) {
          await set({ code });
          await h.host.locator(`[data-code-variant="${code}"]:not([data-outgoing])`).waitFor();
          for (let attempt = 0; attempt < 60; attempt++) {
            const settled = await h.host.evaluate(() => [...document.querySelectorAll('.design-code')].every(el => el.getAnimations().every(animation => animation.playState !== 'running')));
            if (settled && await h.host.locator('.design-code').count() === 1) break;
            await h.host.clock.runFor(34);
          }
          assert.equal(await h.host.locator('.design-code').count(), 1, 'Exactly one chip after crossfade');
          assert.equal(await h.host.evaluate(() => [...document.querySelectorAll('.design-code')].some(el => el.getAnimations().some(animation => animation.playState === 'running'))), false, 'Chip animations settled');
          const measurement = await h.host.evaluate(() => {
            /** @type {unknown} */
            const api = Reflect.get(window, '__kakiDesign');
            if (!api || typeof api !== 'object' || !('measure' in api) || typeof api.measure !== 'function') throw Error('Missing measurement API');
            const measure = /** @type {() => ReturnType<typeof import('../../apps/web/src/design-options-measure').measureCode>} */ (api.measure);
            return measure();
          });
          measurements.push({ game, state, code, width, height, ...measurement });
          await h.shot(`code-${code}-${game}-${state}-${String(width)}${measurement.overlap ? '-overlap' : ''}`, h.host, undefined, false, true);
          await writeFile(join(h.evidence, 'design-measurements.json'), JSON.stringify(measurements, null, 2) + '\n');
          assert.equal(measurement.addressNoWrap, true, 'Join address must not wrap');
          assert.equal(measurement.overflow, false, 'Code chip must fit its text');
          if (code === 'x' || code === 'y') assert.ok(measurement.codeSize >= 34 * 1.618, 'Code meets the token type floor');
          // w is not asserted: a screen with no free corner is a finding for Randy's choice, kept by the -overlap label and the measurements.
        }
      }
      await h.host.clock.resume();
    }
    if (game === 'rabakz') {
      await settledOne('.rz-frame:not([data-reveal]) .rz-question', 20000);
      break;
    }
    await h.host.keyboard.press('Escape');
    await h.host.getByRole('button', { name: 'Quit to picker', exact: true }).click();
    await leader.getByRole('button', { name: 'Next', exact: true }).waitFor();
  }
  await second.close();
  await h.host.getByRole('heading', { name: 'Waiting for Randy to rejoin', exact: true }).waitFor();
  for (const [width, height] of [[1920, 1080], [1280, 720]]) for (const waiting of ['a', 'b', 'c']) {
    assert.ok(width && height); await h.host.setViewportSize({ width, height }); await set({ waiting });
    await h.shot(`waiting-${waiting}-waiting-${String(width)}`);
    await measureWaiting(waiting, 'waiting', width);
  }
  // Freeze the real countdown after it starts so every runtime option captures
  // the same state. The room/session state is never replaced or injected.
  second = await h.newPhone(); await h.openJoin(second, 'New phone');
  await second.getByRole('button', { name: 'Join', exact: true }).click();
  await second.getByRole('heading', { name: 'Are you one of these players?', exact: true }).waitFor();
  await second.getByRole('button', { name: /Randy/ }).click();
  await h.host.locator('.rejoin-countdown').waitFor();
  await h.host.clock.pauseAt(new Date(await h.host.evaluate(() => Date.now()) + 100));
  await h.host.clock.runFor(250);
  for (const [width, height] of [[1920, 1080], [1280, 720]]) for (const waiting of ['a', 'b', 'c']) {
    assert.ok(width && height); await h.host.setViewportSize({ width, height });
    // rAF is frozen; set directly and advance only the presentation clock.
    await h.host.evaluate(value => {
      /** @type {unknown} */
      const api = Reflect.get(window, '__kakiDesign');
      if (!api || typeof api !== 'object' || !('set' in api) || typeof api.set !== 'function') throw Error('Design API unavailable');
      const apply = /** @type {function(unknown): void} */ (api.set);
      apply({ waiting: value });
    }, waiting);
    await h.host.clock.runFor(34);
    await h.shot(`waiting-${waiting}-countdown-${String(width)}`, h.host, undefined, false, true);
    await measureWaiting(waiting, 'countdown', width);
  }
  await h.host.clock.resume();
  await writeFile(join(h.evidence, 'design-measurements.json'), JSON.stringify(measurements, null, 2) + '\n');
}
