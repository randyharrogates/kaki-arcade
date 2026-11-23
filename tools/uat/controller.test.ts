/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous method contracts. */
import { expect, it } from 'vitest';
import type { Page } from 'playwright';
import { prepareController } from './controller';

it('TR-064 declines the motion prompt once before controls are queried', async () => {
  const calls: string[] = []; let shown = true;
  const prompt = {
    count: async () => shown ? 1 : 0, isVisible: async () => shown,
    getByRole: (_role: string, options: { name: string }) => ({ click: async () => { calls.push(options.name); shown = false; } }),
    waitFor: async (options: { state: string }) => { calls.push(options.state); },
  };
  const page = { locator: (selector: string) => { expect(selector).toBe('.ka-layout-engine:not(.ka-layout-ghost) .ka-motion-parts'); return prompt; } } as unknown as Page;
  await prepareController(page); await prepareController(page);
  expect(calls).toEqual(['Not now', 'hidden']);
});
