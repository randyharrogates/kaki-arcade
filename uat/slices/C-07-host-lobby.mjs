// NFR-TEST; PLAT-001, PLAT-004, PLAT-009, PLAT-010. Demo captures are labelled as demos.
import assert from 'node:assert/strict';
import { hostPresets } from '../../tools/uat/core.js';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function lobby(h) {
  const code = await h.createRoom(); await h.shot('real-room');
  await h.step('Reload reopens the same real room', async () => {
    await h.host.reload(); await h.host.getByLabel(`Room code ${code.slice(0, 4)} ${code.slice(4)}`).waitFor(); assert.equal(await h.host.getByLabel(/^Room code /).getAttribute('aria-label'), 'Room code ' + code.slice(0, 4) + ' ' + code.slice(4)); await h.shot('real-reloaded');
  });
  // Chromium emits network console errors during deliberate outages; other console errors still fail.
  await h.step('Pairing outage retains open room', async () => {
    h.expectSignalError(/^WebSocket connection to .* failed: Error in connection establishment: net::ERR_CONNECTION_REFUSED$/);
    h.expectSignalError(/^(Failed to load resource: net::ERR_CONNECTION_(REFUSED|RESET)|net::ERR_CONNECTION_(REFUSED|RESET))$/);
    await h.network.stopSignal(); await h.host.getByRole('status').filter({ hasText: 'Reconnecting' }).waitFor();
    assert.equal(await h.host.locator('header [role=status]').innerText(), 'Reconnecting');
    await h.host.getByLabel('Room code ' + code.slice(0, 4) + ' ' + code.slice(4)).waitFor(); await h.shot('real-server-stopped');
    await h.network.startSignal();
  });
  await h.step('Saved room missing from real server expires', async () => {
    h.expectSignalError(/^Failed to load resource: the server responded with a status of 404 \(Not Found\)$/);
    // The reopened host dials its old room: the handshake is refused and the request is abandoned.
    h.expectSignalError(/^WebSocket connection to .* failed: Error during WebSocket handshake: Unexpected response code: 404$/);
    h.expectSignalError(/^net::ERR_(ABORTED|CONNECTION_REFUSED)$/);
    h.expectSignalError(/^Failed to load resource: net::ERR_CONNECTION_REFUSED$/);
    await h.closeHost(); await h.network.resetSignal(); await h.reopenHost();
    await h.host.getByRole('heading', { name: 'This room has expired' }).waitFor(); assert.equal(await h.host.evaluate(() => sessionStorage.getItem('kaki.host-reconnect.v1')), null); await h.shot('real-expired');
  });
  for (const [preset, viewport] of Object.entries(hostPresets)) {
    await h.host.setViewportSize(viewport);
    for (const query of ['demo=0', 'demo=1', 'demo=3', 'demo=8', 'demo=8&names=long', ...['creating', 'restoring', 'unreachable', 'expired', 'replaced'].map(state => `demo=8&state=${state}`)]) {
      if (preset === '4K' && !['demo=8', 'demo=8&names=long'].includes(query)) continue;
      await h.step(`Demo ${preset} ${query}`, async () => {
        await h.host.goto(`${h.origin}/host?${query}`);
        await h.host.getByRole('list', { name: 'Player seats' }).waitFor();
        await h.shot(`demo-${preset}-${query.replace(/[=&]/g, '-')}`); await assertLayout(h);
      });
    }
  }
  await h.step('Demo 720p keyboard-focused Remove', async () => {
    await h.host.setViewportSize(hostPresets['720p']);
    await h.host.goto(`${h.origin}/host?demo=8`);
    const remove = h.host.locator('.seat .incoming .remove-player > button').first();
    await remove.waitFor();
    await h.host.keyboard.press('Tab');
    await remove.focus();
    assert.ok(await remove.evaluate(el => el === document.activeElement && el.matches(':focus-visible')), 'Remove must have keyboard focus');
    await h.shot('demo-720p-remove-keyboard-focus');
    await assertLayout(h);
  });
  await h.step('Demo 720p game pad hint', async () => {
    await h.host.goto(`${h.origin}/host?demo=8`);
    await h.host.getByRole('list', { name: 'Player seats' }).waitFor();
    await h.host.keyboard.press('Shift');
    await h.host.evaluate(() => {
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ index: 0, mapping: 'standard', axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }] });
      window.dispatchEvent(new Event('gamepadconnected'));
    });
    await h.host.getByText('Start on a game pad: join', { exact: true }).waitFor();
    await h.host.getByLabel(/^Room code /).waitFor();
    await h.host.waitForFunction(() => document.querySelectorAll('.seat .incoming .connection').length === 8 &&
      [...document.querySelectorAll('.seat .incoming .nickname')].every(el => el.textContent.trim() && !/^Seat \d+$/.test(el.textContent.trim())) &&
      document.getAnimations().every(a => a.playState !== 'running' && !a.pending));
    const header = await h.host.locator('.lobby header').evaluate(el => {
      const hints = el.querySelector('.host-hints');
      const count = el.querySelector('.player-count');
      if (!hints || !count) throw new Error('Missing hints or count');
      return { gap: count.getBoundingClientRect().left - hints.getBoundingClientRect().right, height: el.getBoundingClientRect().height / (innerWidth / 1920) };
    });
    assert.ok(header.gap >= 13, 'Header hints and count must have at least 13 screen px clearance');
    assert.ok(Math.abs(header.height - 89) < 0.1, 'Header must stay 89 board px tall');
    await h.shot('demo-720p-game-pad-hint');
    await assertLayout(h);
  });
  await h.host.setViewportSize(hostPresets['1080p']);
  // The demo timer is fixed at 2000 ms. Settle normally, then slow only future wipes.
  for (const change of ['join', 'held', 'leave', 'return']) {
    await h.step('Slowed demo ' + change + ' strip', async () => {
      await h.host.goto(`${h.origin}/host?demo=3&change=${change}`);
      await h.hostSeat('Cloud Noodle').waitFor();
      await h.host.evaluate(async () => {
        const deadline = performance.now() + 1500;
        let quiet = 0;
        while (quiet < 2 && performance.now() < deadline) {
          await new Promise(requestAnimationFrame);
          quiet = document.getAnimations().some(a => a.playState === 'running' || a.pending) ? 0 : quiet + 1;
        }
        if (quiet < 2) throw new Error('Initial demo reveal did not settle before change timer');
        const url = new URL(location.href); url.searchParams.set('slow', '10');
        history.replaceState(null, '', url);
      });
      const index = { join: 3, held: 0, leave: 2, return: 0 }[change];
      assert.notEqual(index, undefined);
      const clip = await h.host.evaluate(index => {
        const seats = document.querySelector('[aria-label="Player seats"]');
        if (!seats) throw new Error('Missing seats');
        const boxes = [...seats.children].slice(Math.max(0, index - 1), index + 2).map(e => e.getBoundingClientRect());
        const x = Math.floor(Math.min(...boxes.map(b => b.x)));
        const y = Math.floor(Math.min(...boxes.map(b => b.y)));
        return { x, y, width: Math.ceil(Math.max(...boxes.map(b => b.right))) - x, height: Math.ceil(Math.max(...boxes.map(b => b.bottom))) - y };
      }, Number(index));
      // Observe the applied identity on the next animation frame; no announcement polling delay.
      await h.host.waitForFunction(index => document.querySelector('[aria-label="Player seats"]')?.children[index]?.querySelector('.outgoing[aria-hidden="true"]'), Number(index), { polling: 'raf' });
      const reveal = await h.host.evaluate(index => {
        const seat = document.querySelector('[aria-label="Player seats"]')?.children[index];
        const animations = document.getAnimations().filter(a => seat?.contains(a.effect instanceof KeyframeEffect ? a.effect.target : null));
        // DESIGN §3: sample the real reveal at time zero, before screenshot IPC can advance it.
        for (const animation of animations) { animation.pause(); animation.currentTime = 0; }
        // MaskOverlap nests inside the seat's initial reveal. The first .incoming
        // may be that already-settled outer wrapper; inspect the incoming sibling
        // of the retained outgoing copy, with its own live clip-path animation.
        const outgoing = seat?.querySelector('.outgoing[aria-hidden="true"]');
        const incoming = outgoing?.parentElement?.querySelector(':scope > .incoming');
        const maskAnimation = animations.find(a => a.effect instanceof KeyframeEffect &&
          a.effect.target === incoming && a.effect.getKeyframes().some(k => 'clipPath' in k));
        if (!incoming || !maskAnimation) throw new Error('Missing incoming MaskOverlap reveal animation');
        maskAnimation.pause(); maskAnimation.currentTime = 0;
        const mask = getComputedStyle(incoming).clipPath;
        return { duration: Math.max(...animations.map(a => Number(a.effect?.getComputedTiming().endTime))),
          masked: mask.startsWith('inset(') && (mask.match(/-?\d*\.?\d+/g) ?? []).some(n => Number(n) !== 0) };
      }, Number(index));
      const { duration } = reveal;
      assert.ok(duration > 0 && Number.isFinite(duration));
      assert.ok(reveal.masked, 'Incoming copy must not be fully revealed');
      await h.frameStrip('demo-' + change + '-slow10', h.host, {
        frames: 9, everyMs: (duration + 100) / 8, clip,
        checkFrame: async frame => {
          if (frame === 1) await h.host.evaluate(index => {
            const seat = document.querySelector('[aria-label="Player seats"]')?.children[index];
            for (const animation of document.getAnimations().filter(a => seat?.contains(a.effect instanceof KeyframeEffect ? a.effect.target : null))) {
              animation.currentTime = Number(animation.effect?.getComputedTiming().endTime) / 8;
              animation.play();
            }
          }, Number(index));
          if (frame !== 0 && frame !== 8) return;
          const state = await h.host.evaluate(index => {
            const seat = document.querySelector('[aria-label="Player seats"]')?.children[index];
            return { outgoing: !!seat?.querySelector('.outgoing[aria-hidden="true"]') };
          }, Number(index));
          assert.equal(state.outgoing, frame === 0, 'Outgoing copy must exist only at strip start');

        },
      });
    });
  }
  await h.step('Reduced motion settles within one frame', async () => {
    await h.reducedMotion(true);
    await h.slowMotion(2, '/host?demo=3&change=join');
    await h.host.getByLabel(/^Room code /).waitFor();
    // Poll from the current document, checking immediately: no stale node or missed mutation.
    await h.host.waitForFunction(() => document.querySelector('[aria-label="Player seats"]')?.textContent.replace(/\s/g, '').includes('WaffleFern'), null, { timeout: 10000 });
    const settled = /** @type {unknown} */ (await h.host.evaluate(() => new Promise(resolve => {
      requestAnimationFrame(() => {
        const seats = document.querySelector('[aria-label="Player seats"]');
        const content = [...(seats?.querySelectorAll('[data-held]') ?? [])].filter(e => !e.closest('[aria-hidden="true"]'));
        resolve(content.length === 8 && content.every(e => getComputedStyle(e).opacity === '1') &&
          document.getAnimations().filter(a => seats?.contains(a.effect instanceof KeyframeEffect ? a.effect.target : null)).every(a =>
            a.playState === 'finished' || Number(a.effect?.getTiming().duration) === 0));
      });
    })));
    assert.equal(settled, true, 'Reduced motion must settle by next frame');
    await h.shot('demo-1080p-join-reduced-motion');
  });
}
/** @param {import('../../tools/uat/harness.ts').Harness} h */
async function assertLayout(h) {
  const layout = await h.host.evaluate(() => ({
    width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
    viewportWidth: innerWidth, viewportHeight: innerHeight,
    rows: [...document.querySelectorAll('.seat .incoming .connection')].map(e => e.getBoundingClientRect().y),
  }));
  assert.equal(layout.width, layout.viewportWidth, 'Horizontal scroll');
  assert.equal(layout.height, layout.viewportHeight, 'Vertical scroll');
  assert.equal(layout.rows.length, 8);
  assert.ok(layout.rows.every(y => Math.abs(y - (layout.rows[0] ?? 0)) < 1), 'Seat status rows must align');
}
