/** RZ-012: capture real dev footer alternatives; start the web dev server first. */
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const output = process.argv[2];
if (!output) throw new Error('Usage: node tools/design/r15-footer-options.mjs <output-folder> [base-url]');
const base = process.argv[3] ?? 'http://localhost:5150';
const folder = resolve(output);
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  for (const scenario of ['question-teams-5-3', 'question-teams-7-1', 'question-teams-wide', 'reveal-teams-split']) {
    for (const variant of ['a', 'b', 'c']) {
      const url = new URL(`/@fs${new URL('../../games/rabakz/dev/index.html', import.meta.url).pathname}`, base);
      url.search = new URLSearchParams({ state: scenario, players: '8', reduced: '1', teamFooter: variant }).toString();
      await page.goto(url.href);
      await page.waitForSelector('html[data-rz-ready="1"]');
      await page.evaluate(async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
      await page.screenshot({ path: resolve(folder, `${scenario}-${variant}.png`) });
    }
  }
} finally {
  await browser.close();
}
