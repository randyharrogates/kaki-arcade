import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
/** PLAT-034, PLAT-035: runtime design board, no simulated game state.
 * @param {import('../../tools/uat/harness.ts').Harness} h
 */
export default async function designOptions(h) {
  assert.ok(h.maxPhones >= 3, 'C-29d needs --phones 3');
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
    await h.host.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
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
      for (const phone of [leader, second, third]) await phone.getByRole('button', { name: 'Ready', exact: true }).click();
      await h.host.locator('.tr-cook-picker').waitFor({ state: 'hidden' });
    }
    await h.host.locator(game === 'tabao-rush' ? '.mounted-game-screen canvas' : game === 'peek-poker' ? '.pp-table' : '.rz-question').waitFor();
    for (const [width, height] of [[1920, 1080], [1280, 720]]) {
      assert.ok(width && height); await h.host.setViewportSize({ width, height });
      for (const code of ['x', 'y', 'z']) {
        await set({ code });
        await h.host.locator(`[data-code-variant="${code}"]`).waitFor();
        const measurement = await h.host.evaluate(({ game, code }) => {
          const chip = document.querySelector('.design-code')?.getBoundingClientRect();
          if (!chip) throw Error('Missing code');
          const codeRect = { x: chip.x, y: chip.y, width: chip.width, height: chip.height };
          const hit = (/** @type {{x:number,y:number,width:number,height:number}} */ box) => chip.x < box.x + box.width && chip.right > box.x && chip.y < box.y + box.height && chip.bottom > box.y;
          const selectors = game === 'rabakz' ? '.rz-header > *, .rz-question, .rz-media, .rz-card-box, .rz-seat-row' : '.pp-player, .pp-grid, .pp-side > *, .pp-best';
          if (game !== 'tabao-rush') {
            const collisions = [...document.querySelectorAll(selectors)].flatMap(el => {
              const rect = el.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0 && hit(rect) ? [{ selector: el.className, x: rect.x, y: rect.y, width: rect.width, height: rect.height }] : [];
            });
            const unsupported = game === 'peek-poker' && code === 'y';
            return { codeRect, collisions, unsupported, overlap: unsupported || collisions.length > 0 };
          }
          // Tabao's HUD is rasterised: its bottom-right panels occupy this band
          // (host/panels.ts). No existing header/footer code slot exists for y.
          const scale = innerWidth / 1920;
          const hud = { x: (1920 - 55 - 3 * 233 - 2 * 13) * scale, y: (1080 - 55 - 102) * scale, width: (3 * 233 + 2 * 13) * scale, height: 102 * scale };
          const collisions = hit(hud) ? [{ selector: 'raster HUD conservative band', ...hud }] : [];
          return { codeRect, collisions, unsupported: code === 'y', overlap: code === 'y' || collisions.length > 0 };
        }, { game, code });
        measurements.push({ game, code, width, height, ...measurement });
        await h.shot(`code-${code}-${game}-${String(width)}${measurement.overlap ? '-overlap' : ''}`);
      }
    }
    if (game === 'rabakz') break;
    await h.host.keyboard.press('Escape');
    await h.host.getByRole('button', { name: 'Quit to picker', exact: true }).click();
    await leader.getByRole('button', { name: 'Next', exact: true }).waitFor();
  }
  await second.close();
  await h.host.getByRole('heading', { name: 'Waiting for Randy to rejoin', exact: true }).waitFor();
  for (const [width, height] of [[1920, 1080], [1280, 720]]) for (const waiting of ['a', 'b', 'c']) {
    assert.ok(width && height); await h.host.setViewportSize({ width, height }); await set({ waiting });
    await h.shot(`waiting-${waiting}-waiting-${String(width)}`);
  }
  // Freeze the real countdown after it starts so every runtime option captures
  // the same state. The room/session state is never replaced or injected.
  await h.host.clock.install();
  second = await h.newPhone(); await h.openJoin(second, 'New phone');
  await second.getByRole('button', { name: 'Join', exact: true }).click();
  await second.getByRole('heading', { name: 'Are you one of these players?', exact: true }).waitFor();
  await second.getByRole('button', { name: /Randy/ }).click();
  await h.host.locator('.rejoin-countdown').waitFor();
  await h.host.clock.pauseAt(new Date(Date.now() + 100));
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
  }
  await h.host.clock.resume();
  await writeFile(join(h.evidence, 'design-measurements.json'), JSON.stringify(measurements, null, 2) + '\n');
}
