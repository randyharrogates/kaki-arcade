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
    __kakiSoakControlReceipt: (receipt: {seat:number; control:string; seq:number; held:boolean; at:number}) => void;
    __kakiSoakTapReceipt: (receipt: { connectionId: string; seat: number; control: string; value: string; reason: string; at: number }) => void;
    __kakiSoak: (event: { kind: 'step'; inputs: { frames: Map<string, { held: number; pressed?: number; axes: number[] }>; actions: { player: string; control: string; value: string }[] } }) => void;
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

it('matches calibrated release receipts to the held arm, control, seat and newer sequence', () => {
  const { window, arm } = observer();
  arm.continuous = true;
  const receipt = { seat: 1, control: 'answer', seq: 10, held: true, at: 1100 };
  window.__kakiSoakControlReceipt({ ...receipt, held: false });
  expect(arm.hostReleaseReceiptMs).toBeUndefined();
  window.__kakiSoakControlReceipt(receipt);
  for (const patch of [{ seat: 2 }, { control: 'move' }, { seq: 9 }]) {
    window.__kakiSoakControlReceipt({ ...receipt, held: false, seq: 11, ...patch });
    expect(arm.hostReleaseReceiptMs).toBeUndefined();
  }
  window.__kakiSoakControlReceipt({ ...receipt, held: false, seq: 11, at: 1110 });
  expect(arm.hostReleaseReceiptMs).toBe(1210);
  const nextArm = { ...arm, pressedMs: 1250 };
  delete nextArm.hostReleaseReceiptMs;
  delete nextArm.heldReceiptSequence;
  window.__soak.arm = nextArm;
  window.__kakiSoakControlReceipt({ ...receipt, held: false, seq: 12, at: 1160 });
  expect(nextArm.hostReleaseReceiptMs).toBeUndefined();
});


it('matches a recovered button edge even when another button is still held', () => {
  const { window, arm } = observer();
  arm.continuous = true;
  arm.buttonMask = 16;
  const step = (pressed: number) => {
    window.__kakiSoak({ kind: 'step', inputs: {
      frames: new Map([['seat-1', { held: 32, pressed, axes: [0, 0] }]]), actions: [],
    } });
  };
  step(32);
  expect(arm.appliedMs).toBeNull();
  step(16);
  expect(arm.appliedMs).toBe(1200);
  expect(arm.hostReleaseEvidenceMs).toBe(1200);
});
