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
  await check('D-430 no per-cook scores', async () => {
    assert.equal(await results.locator('#results-ranking > li > strong').count(), 0, 'Co-op has no per-cook scores');
  });
  await check('D-430 no place numerals', async () => {
    assert.equal(await results.locator('#results-ranking > li > span:first-child:not(.seat-number):not(.ranking-name)').count(), 0, 'Co-op has no place numerals');
  });
}
