import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Harness } from './harness';

/** NFR-TEST: retain independent assertion failures in both slice and harness evidence.
 * Navigation, input acknowledgements and values needed by later actions stay hard waits.
 */
export function postconditions(h: Harness, appFaults: Error[]) {
  return async (label: string, assertion: () => unknown): Promise<void> => {
    const check = () => h.check(label, async () => {
      try { await assertion(); }
      catch (cause) {
        appFaults.push(new Error(`${label}: ${cause instanceof Error ? cause.message : String(cause)}`, { cause }));
        throw cause;
      }
    });
    if (h.activeStep) await check();
    else await h.step(label, check);
  };
}

/** D-430 / TR-005: co-op Results present shared points/stars and unranked cooks. */
export async function coopResults(host: Page, cooks: number, check: (label: string, assertion: () => unknown) => Promise<void>): Promise<void> {
  const results = host.getByRole('main', { name: 'Results', exact: true });
  let stars: number | undefined;
  await check('D-430 shared score and stars', async () => {
    const score = (await results.locator('.winner-score > strong').innerText()).trim();
    const match = /^(\d[\d,]*) points · ([0-3]) of 3 stars$/u.exec(score);
    assert.ok(match, `D-430 shared score and stars: ${score}`);
    stars = Number(match[2]);
  });
  if (stars !== undefined) await check('D-430 star headline', async () => {
    assert.equal(await results.locator('h1').innerText(), ['No stars this time', 'One star', 'Two stars', 'Three stars!'][stars ?? -1]);
  });
  await check('D-430 Cooks badges', async () => {
    assert.equal(await results.getByRole('group', { name: 'Cooks', exact: true }).locator('.seat-number').count(), cooks);
  });
  await check('D-430 cook list', async () => { assert.equal(await results.locator('#results-ranking > li').count(), cooks); });
  // Empty grid placeholders are permitted; hidden text or generated graphics are not.
  const emptyColumn = async (selector: string) => {
    const faults = await results.locator('#results-ranking > li').evaluateAll((rows, column) => {
      return rows.flatMap((row, index) => Array.from(row.querySelectorAll(column)).flatMap(element => {
        const reasons: string[] = [];
        if (element.textContent.trim()) reasons.push('non-whitespace text');
        if (element.getAttribute('aria-hidden') !== 'true') reasons.push('not aria-hidden');
        for (const node of [element, ...element.querySelectorAll('*')]) {
          // A descendant must not opt back into accessibility or supply a name.
          if (node.getAttribute('aria-hidden') === 'false' ||
              ['aria-label', 'aria-labelledby', 'aria-describedby', 'title', 'alt'].some(name => node.getAttribute(name)?.trim())) {
            reasons.push('accessible content');
          }
          const rect = node.getBoundingClientRect();
          const style = getComputedStyle(node);
          if (style.display === 'none' || style.visibility === 'hidden' || rect.width <= 0 || rect.height <= 0) continue;
          // A grid box alone is harmless. Content can also be painted without textContent.
          if (node.matches('img, svg, canvas, video, input, object, embed') || style.backgroundImage !== 'none' ||
              !['none', 'normal', '""', "''"].includes(style.content)) reasons.push('painted content');
          for (const pseudo of ['::before', '::after', '::marker']) {
            const generated = getComputedStyle(node, pseudo);
            if (generated.display !== 'none' && generated.visibility !== 'hidden' &&
                (!['none', 'normal', '""', "''"].includes(generated.content) || generated.backgroundImage !== 'none')) {
              reasons.push(`painted ${pseudo} content`);
            }
          }
        }
        return reasons.length ? [{ row: index + 1, column, reasons }] : [];
      }));
    }, selector);
    assert.deepEqual(faults, [], 'Co-op columns must be empty, aria-hidden and paint no content');
  };
  await check('D-430 no per-cook scores', () => emptyColumn(':scope > strong'));
  await check('D-430 no place numerals', () => emptyColumn(':scope > span:first-child'));
}
