import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { sampleAgreement } from '../../uat/perf/soak-live.mjs';

async function probe(hostStillPlaying: boolean, phoneSeat = 1, phonePhase = 'results') {
  const host = { evaluate: vi.fn()
    .mockResolvedValueOnce({ playing: true, history: [], now: performance.timeOrigin + performance.now() })
    .mockResolvedValueOnce({ playing: hostStillPlaying, latest: undefined }) };
  const phone = { evaluate: vi.fn().mockResolvedValue({ seat: phoneSeat, phase: phonePhase, privateView: null }) };
  return sampleAgreement(host as unknown as Page, [phone as unknown as Page]);
}

it('brackets a phone entering Results with authoritative host reads', async () => {
  expect(await probe(false)).toMatchObject([{ matches: true, scoreChecked: false, hostCompletedDuringSample: true }]);
  expect(await probe(true)).toMatchObject([{ matches: false }]);
  expect(await probe(false, 2)).toMatchObject([{ matches: false }]);
  expect(await probe(false, 1, 'lobby')).toMatchObject([{ matches: false }]);
});
