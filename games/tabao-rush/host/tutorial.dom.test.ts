import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { TUTORIAL_STEPS } from '../src/rules/tutorial';

it('fits both leader hints and aligns every step at 720p and 1080p (TR-055)', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[1280, 720], [1920, 1080]] as const) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.setContent('<div class="tr-tutorial"><div class="tr-tutorial-rail"><span class="tr-tutorial-count">Tutorial · about 60 seconds</span><div class="tr-tutorial-titles"><h1></h1></div><p class="tr-tutorial-instruction"></p><ol class="tr-tutorial-steps"></ol><p class="tr-tutorial-hint"></p></div></div>');
      for (const url of ['../../../packages/ui/tokens.css', './tutorial.css']) await page.addStyleTag({ content: readFileSync(new URL(url, import.meta.url), 'utf8') });
      await page.addStyleTag({ content: `body { margin:0; } .tr-tutorial { transform:translateX(-50%) scale(${String(width / 1920)}); }` });
      for (const [step, copy] of TUTORIAL_STEPS.entries()) {
        for (const hint of ['Leader: Skip on your phone', 'Leader: press K or Back to skip']) {
          const result = await page.evaluate(({ step, copy, hint, rows }) => {
            const required = (selector: string): HTMLElement => { const node = document.querySelector<HTMLElement>(selector); if (!node) throw new Error(selector); return node; };
            required('h1').textContent = copy.title;
            required('.tr-tutorial-instruction').textContent = copy.instruction;
            required('ol').innerHTML = rows.map((row, i) => `<li data-state="${i === step ? 'current' : 'next'}"><span class="tr-tutorial-number">${String(i + 1)}</span><span>${row}</span></li>`).join('');
            const node = required('.tr-tutorial-hint'); node.textContent = hint;
            const rail = required('.tr-tutorial-rail').getBoundingClientRect();
            return { size: getComputedStyle(node).fontSize, count: getComputedStyle(required('.tr-tutorial-count')).fontSize, bottom: node.getBoundingClientRect().bottom, railBottom: rail.bottom, starts: [...document.querySelectorAll('li > span:last-child')].map(n => n.getBoundingClientRect().left) };
          }, { step, copy, hint, rows: TUTORIAL_STEPS.map(s => s.row) });
          expect(result.size).toBe('34px'); expect(result.count).toBe('21px');
          expect(result.bottom).toBeLessThanOrEqual(result.railBottom);
          expect(new Set(result.starts).size).toBe(1);
        }
      }
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
