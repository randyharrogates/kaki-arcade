import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { resizeViewport } from './viewport';

it('CTRL-004 waits for fullscreen exit before resizing and propagates failures', async () => {
  const calls: string[] = [];
  const fake = {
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
