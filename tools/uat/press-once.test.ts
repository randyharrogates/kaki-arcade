/* eslint-disable @typescript-eslint/require-await -- Non-DOM asynchronous test doubles. */
/* eslint-disable @typescript-eslint/unbound-method -- Mock call assertions. */
import { expect, it, vi } from 'vitest';
import type { Locator, Page } from 'playwright';
import type { Harness } from './harness.js';
import { pressOnce } from './press-once.js';
vi.mock('node:fs/promises', () => ({ writeFile: vi.fn() }));
import { writeFile } from 'node:fs/promises';

function fixture() {
  let ms = 0;
  const phone = { evaluate: vi.fn(async () => ({ revisions: ['7'], text: 'Island River', controls: [] })) } as unknown as Page;
  const host = { evaluate: vi.fn(async () => ms) } as unknown as Page;
  const button = { isEnabled: vi.fn(async () => true), click: vi.fn(async () => undefined) } as unknown as Locator;
  const h = { host, evidence: '/evidence', until: async (predicate, options) => {
    for (let n = 0; n < 20; n++) { const value = await predicate(); if (value) return value; ms += options.stepMs ?? 0; }
    throw new Error('bounded wait');
  } } as Pick<Harness, 'host' | 'until' | 'evidence'>;
  return { h, phone, button, acknowledged: async () => ms >= 300 };
}
it('RZ-003 gives a queued answer multiple simulation steps without tapping again', async () => {
  const { h, phone, button, acknowledged } = fixture();
  await pressOnce(h, phone, button, acknowledged, 'Island');
  expect(button.click).toHaveBeenCalledTimes(1);
});
it('RZ-003 records revisions and both states after one second without retrying a lost enabled press', async () => {
  vi.mocked(writeFile).mockClear();
  const { h, phone, button } = fixture();
  await expect(pressOnce(h, phone, button, async () => false, 'Island')).rejects.toThrow(/app fault: Island.*1000 ms.*no retry/);
  expect(button.click).toHaveBeenCalledTimes(1);
  const payload = vi.mocked(writeFile).mock.calls[0]?.[1];
  if (typeof payload !== 'string') throw new Error('Expected JSON diagnostics');
  const record = JSON.parse(payload) as { hostMs: number; before: { phone: { revisions: string[] } }; after: { phone: { revisions: string[] } } };
  expect(record.hostMs).toBe(1000);
  expect(record.before.phone.revisions).toEqual(['7']);
  expect(record.after.phone.revisions).toEqual(['7']);
});
it('PP-011 rejects a disabled card without sending an input', async () => {
  const { h, phone, button, acknowledged } = fixture();
  vi.mocked(button.isEnabled).mockResolvedValue(false);
  await expect(pressOnce(h, phone, button, acknowledged, 'Card 1')).rejects.toThrow('expected an enabled control');
  expect(button.click).not.toHaveBeenCalled();
});
