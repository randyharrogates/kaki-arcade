/// <reference lib="dom" />
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Locator, Page } from 'playwright';
import type { Harness } from './harness.js';
import { safeName } from './core.js';

/** RZ-003 / PP-011: retain the visible state and live layout revision without app mutation. */
async function snapshot(page: Page) {
  return page.evaluate(() => ({
    text: document.body.innerText,
    revisions: [...document.querySelectorAll('.ka-layout-engine:not(.ka-layout-ghost)')].map(el => el.getAttribute('data-revision')),
    controls: [...document.querySelectorAll<HTMLButtonElement>('.ka-layout-engine:not(.ka-layout-ghost) button')].map(el => ({
      text: el.textContent, disabled: el.disabled, target: el.getAttribute('data-target'),
      control: el.closest('[data-part]')?.getAttribute('data-part') ?? null,
    })),
  }));
}

/** One enabled private-choice press, never retried. Give it a full second of host time
 * to acknowledge, polling with the shared paused-clock helper rather than a real-time wait.
 * Real-work timeout remains separate: a stalled harness is not evidence of a lost input. */
export async function pressOnce(h: Pick<Harness, 'host' | 'until' | 'evidence'>, phone: Page, button: Locator, acknowledged: () => Promise<boolean>, label: string) {
  const before = { phone: await snapshot(phone), host: await snapshot(h.host) };
  const enabled = await button.isEnabled();
  if (!enabled) throw new Error(`${label}: expected an enabled control before pressing`);
  const started = await h.host.evaluate(() => Date.now());
  await button.click();
  let hostMs = 0;
  try {
    await h.until(async () => {
      if (await acknowledged()) return true;
      hostMs = await h.host.evaluate(() => Date.now()) - started;
      if (hostMs >= 1000) throw new Error(`app fault: ${label}: enabled control press unacknowledged after ${String(hostMs)} ms host time; no retry`);
      return false;
    }, { label, page: phone, stepMs: 100, timeoutMs: 15000 });
  } catch (error) {
    const record = { label, enabled, hostMs, before, after: { phone: await snapshot(phone), host: await snapshot(h.host) }, error: String(error) };
    const path = join(h.evidence, `press-fault-${safeName(label)}-${String(Date.now())}.json`);
    await writeFile(path, JSON.stringify(record, null, 2) + '\n');
    throw new Error(`${String(error)}; control/layout/phone/host diagnostics: ${path}`, { cause: error });
  }
}
