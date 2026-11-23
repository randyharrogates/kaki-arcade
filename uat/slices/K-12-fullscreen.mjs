import { resizeViewport } from '../../tools/uat/viewport.js';
// CTRL-004, D-297. Run with --phones 1 --phone-browser chromium.
import assert from 'node:assert/strict';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function fullscreen(h) {
  assert.equal(h.maxPhones, 1, 'Use --phones 1');
  assert.equal(h.phoneEngine?.engine, 'chromium', 'Use --phone-browser chromium (Android Pixel emulation)');
  // Observe received control messages without replacing the transport or game logic.
  await h.host.addInitScript(() => {
    // Keep the receiver: apply below invokes the native method on its connection.
    // eslint-disable-next-line @typescript-eslint/unbound-method
    const original = RTCPeerConnection.prototype.createDataChannel;
    /** @param {RTCDataChannel} channel */
    const observe = channel => {
      channel.addEventListener('message', (/** @type {MessageEvent<unknown>} */ event) => {
        if (typeof event.data !== 'string') return;
        try {
          const message = /** @type {unknown} */ (JSON.parse(event.data));
          if (message && typeof message === 'object' && 't' in message && 'input' in message && message.t === 'picker-input' && message.input === 'open') {
            const root = document.documentElement;
            root.dataset.fullscreenOpenInputs = String(Number(root.dataset.fullscreenOpenInputs ?? 0) + 1);
          }
        } catch { /* Other channel payloads are irrelevant to this assertion. */ }
      });
      return channel;
    };
    /** @param {string} label @param {RTCDataChannelInit} [options] */
    RTCPeerConnection.prototype.createDataChannel = function (label, options) { return observe(original.call(this, label, options)); };
  });
  // D-327 supersedes D-307: the shared page head offers Home Screen installation on every route.
  /** @param {import('playwright').Page} page */
  const installationHead = async page => {
    const manifestLink = page.locator('head link[rel="manifest"]');
    assert.equal(await manifestLink.count(), 1, 'Page head links the manifest exactly once');
    const href = await manifestLink.getAttribute('href');
    assert.ok(href, 'Manifest link has a URL');
    for (const [name, content] of Object.entries({
      'apple-mobile-web-app-capable': 'yes',
      'mobile-web-app-capable': 'yes',
      'apple-mobile-web-app-status-bar-style': 'black-translucent',
      'apple-mobile-web-app-title': 'Kaki Arcade',
    })) {
      const tag = page.locator(`head meta[name="${name}"]`);
      assert.equal(await tag.count(), 1, `${name} is present once in the page head`);
      assert.equal(await tag.getAttribute('content'), content, `${name} has the installation value`);
    }
    return new URL(href, page.url()).href;
  };
  await h.host.goto(h.origin);
  const manifestUrl = await installationHead(h.host);
  const response = await h.host.request.get(manifestUrl);
  assert.ok(response.ok(), 'Manifest is served');
  const manifest = /** @type {unknown} */ (await response.json());
  assert.ok(manifest && typeof manifest === 'object');
  assert.ok('display' in manifest && 'orientation' in manifest && 'start_url' in manifest);
  assert.equal(manifest.display, 'fullscreen');
  assert.equal(manifest.orientation, 'landscape');
  assert.equal(manifest.start_url, '/play');
  await h.createRoom();
  const phone = await h.newPhone();
  await resizeViewport(phone, { width: 844, height: 390 });
  await h.openJoin(phone, 'Fern');
  await phone.getByRole('button', { name: 'Join', exact: true }).tap();
  await h.waitSeated(phone, 'Fern');
  await h.step('First landscape touch reaches the host once and enters fullscreen', async () => {
    await h.shot('before-tap', phone);
    assert.equal(await installationHead(phone), manifestUrl, 'Phone links the same full-screen manifest');
    assert.equal(await installationHead(h.host), manifestUrl, 'Host retains the shared D-327 installation head');
    const box = await phone.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').boundingBox();
    assert.ok(box, 'Pick a game has a touch target');
    const cdp = await phone.context().newCDPSession(phone);
    // No phone page scripts during this interval: let transient activation expire.
    await new Promise(resolve => setTimeout(resolve, 5500));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await phone.waitForFunction(() => Boolean(document.fullscreenElement));
    await h.host.locator('[data-game][data-focused="true"]').waitFor();
    await new Promise(resolve => setTimeout(resolve, 500));
    assert.equal(await h.host.locator('html').getAttribute('data-fullscreen-open-inputs'), '1');
    assert.equal(await h.host.evaluate(() => Boolean(document.fullscreenElement)), false);
    await h.shot('after-tap', phone);
  });
  await h.step('Portrait leaves fullscreen', async () => {
    // A fullscreen window cannot be resized, so turn the phone through device emulation, which changes the orientation media query.
    const cdp = await phone.context().newCDPSession(phone);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true, screenOrientation: { type: 'portraitPrimary', angle: 0 } });
    await phone.waitForFunction(() => !document.fullscreenElement);
    // Out of fullscreen the window can be resized again: match the viewport so the still is portrait.
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await resizeViewport(phone, { width: 390, height: 844 });
    assert.equal(await phone.evaluate(() => Boolean(document.fullscreenElement)), false);
    assert.ok(await phone.evaluate(() => matchMedia('(orientation: portrait)').matches), 'Phone is portrait');
    await h.shot('portrait', phone);
  });
}
