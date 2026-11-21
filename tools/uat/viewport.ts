import type { Page } from 'playwright';

/** CTRL-004: a trusted landscape control press enters fullscreen. Exit before rotating. */
export async function resizeViewport(page: Page, size: { width: number; height: number }) {
  await page.evaluate(async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
  });
  await page.setViewportSize(size);
}
