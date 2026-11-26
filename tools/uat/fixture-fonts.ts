import { readFileSync } from 'node:fs';
import type { Page } from 'playwright';

/** Load the self-hosted A-17 faces into standalone browser fixtures with no web server. */
export async function loadFixtureFonts(page: Page) {
  const directory = new URL('../../packages/ui/fonts/', import.meta.url);
  const stylesheet = new URL('fonts.css', directory);
  const css = readFileSync(stylesheet, 'utf8').replace(/url\("\.\/([^"]+\.woff2)"\)/g, (_, name: string) => {
    const data = readFileSync(new URL(name, directory)).toString('base64');
    return `url("data:font/woff2;base64,${data}")`;
  });
  await page.addStyleTag({ content: css });
  await page.evaluate(async () => {
    for (const family of ['DM Sans', 'DM Serif Display', 'JetBrains Mono']) {
      const loaded = await document.fonts.load(`34px "${family}"`);
      if (!loaded.some(face => face.status === 'loaded' && face.family.replaceAll('"', '') === family)) {
        throw Error(`Missing fixture font ${family}`);
      }
    }
  });
}
