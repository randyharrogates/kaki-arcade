/* eslint-disable @typescript-eslint/require-await -- Non-DOM Playwright doubles preserve asynchronous method contracts. */
import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { resizeViewport } from './viewport';

it('CTRL-004 waits for fullscreen exit before resizing and propagates failures', async () => {
  const calls: string[] = [];
  const fake = {
    context: () => ({ browser: () => null }),
    evaluate: vi.fn(async () => { await Promise.resolve(); calls.push('exit'); }),
    setViewportSize: vi.fn(() => { calls.push('resize'); return Promise.resolve(); }),
  };
  const page = fake as unknown as Page;
  await resizeViewport(page, { width: 390, height: 844 });
  expect(calls).toEqual(['exit', 'resize']);
  expect(fake.setViewportSize).toHaveBeenCalledWith({ width: 390, height: 844 });
  fake.evaluate.mockRejectedValueOnce(new Error('exit failed'));
  await expect(resizeViewport(page, { width: 844, height: 390 })).rejects.toThrow('exit failed');
  expect(fake.setViewportSize).toHaveBeenCalledTimes(1);
});

it('restores a native Chromium window before resizing, including wrapped direct calls', async () => {
  const calls: string[] = [];
  const session = {
    send: async (method: string) => { calls.push(method); return { windowId: 7 }; },
    detach: async () => { calls.push('detach'); },
  };
  const page = {
    evaluate: async () => { calls.push('exit'); },
    context: () => ({ browser: () => ({ browserType: () => ({ name: () => 'chromium' }) }), newCDPSession: async () => session }),
    setViewportSize: async () => { calls.push('resize'); },
  } as unknown as Page;
  const { installViewportRestore } = await import('./viewport');
  installViewportRestore(page); installViewportRestore(page);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(calls).toEqual(['exit', 'Browser.getWindowForTarget', 'Browser.setWindowBounds', 'detach', 'resize']);
});
