import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it } from 'vitest';
import { stuckInput, type SoakArm, type SoakBrowserState } from './soak.js';

/** Execute the actual injected host observer with event hooks; no DOM or browser. */
function observer() {
  const source = readFileSync(new URL('../../uat/perf/X-08-soak.mjs', import.meta.url), 'utf8');
  const body = source.split("await bounded('install host DEV observer', () => h.host.evaluate(() => {")[1]?.split('\n    }));')[0];
  if (!body) throw Error('Missing host observer');
  const window = { __kakiPerfPeers: [] } as unknown as {
    __soak: SoakBrowserState;
    __kakiSoakTapReceipt: (receipt: { connectionId: string; seat: number; control: string; value: string; reason: string; at: number }) => void;
    __kakiSoak: (event: { kind: 'step'; inputs: { frames: Map<string, { held: number; axes: number[] }>; actions: { player: string; control: string; value: string }[] } }) => void;
  };
  runInNewContext(`(() => {${body}\n})()`, { window, performance: { timeOrigin: 1000, now: () => 100 } });
  const arm: SoakArm = { player: 'seat-1', control: 'answer', value: '0', continuous: false,
    pressedMs: 1150, appliedMs: null, releasedMs: null, clearedMs: null };
  window.__soak.arm = arm;
  window.__soak.offsetMs = 100;
  return { window, arm };
}

it('calibrates raw host refusals before matching and assessing the 250 ms deadline', () => {
  const { window, arm } = observer();
  const receipt = { connectionId: 'c', seat: 1, control: 'answer', value: '0', reason: 'closed', at: 1100 };
  window.__kakiSoakTapReceipt(receipt);
  expect(arm.refusal?.at).toBe(1200);
  expect(receipt.at).toBe(1100);
  if (!arm.refusal) throw Error('Missing calibrated refusal');
  const sample = { pressedMs: 1150, appliedMs: null, releasedMs: 1250, clearedMs: null, refusal: arm.refusal };
  expect(stuckInput(sample)).toBe(false);
  delete arm.refusal;
  window.__kakiSoakTapReceipt({ ...receipt, at: 1301 });
  const late = window.__soak.arm?.refusal;
  if (!late) throw Error('Missing late refusal');
  expect(stuckInput({ ...sample, refusal: late })).toBe(true);
  delete arm.refusal;
  window.__kakiSoakTapReceipt({ ...receipt, at: 1049 });
  expect(arm.refusal).toBeUndefined();
});

it('records neutral-frame round-end evidence only for continuous arms', () => {
  for (const continuous of [false, true]) {
    const { window, arm } = observer();
    arm.continuous = continuous;
    arm.appliedMs = 1160;
    window.__kakiSoak({ kind: 'step', inputs: { frames: new Map([['seat-1', { held: 0, axes: [0, 0] }]]), actions: [] } });
    expect(arm.hostReleaseEvidenceMs).toBe(continuous ? 1200 : undefined);
    expect(arm.clearedMs).toBeNull();
    delete arm.hostReleaseEvidenceMs;
    window.__kakiSoak({ kind: 'step', inputs: { frames: new Map([['seat-1', { held: 1, axes: [0, 0] }]]), actions: [] } });
    expect(arm.hostReleaseEvidenceMs).toBeUndefined();
  }
});
