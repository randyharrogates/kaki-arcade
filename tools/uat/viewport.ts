import type { Page } from 'playwright';

const rawResize = new WeakMap<Page, Page['setViewportSize']>();
/** CTRL-004: apply to every harness page, including callers using setViewportSize. */
export function installViewportRestore(page: Page) {
  if (rawResize.has(page) || !('setViewportSize' in page)) return;
  rawResize.set(page, page.setViewportSize.bind(page));
  page.setViewportSize = size => resizeViewport(page, size);
}
/** Exit DOM fullscreen and restore the native Chromium window before resizing. */
export async function resizeViewport(page: Page, size: { width: number; height: number }) {
  await page.evaluate(async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
  });
  if (page.context().browser()?.browserType().name() === 'chromium') {
    const session = await page.context().newCDPSession(page);
    try {
      const { windowId } = await session.send('Browser.getWindowForTarget');
      await session.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } });
    } finally { await session.detach(); }
  }
  await (rawResize.get(page) ?? page.setViewportSize.bind(page))(size);
}
