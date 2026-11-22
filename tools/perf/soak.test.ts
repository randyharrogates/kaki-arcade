import { EventEmitter } from 'node:events';
import type { Page } from 'playwright';
import { watchSoakPage } from './soak.js';
import type { HeapSample } from './soak.js';
import { describe, expect, it } from 'vitest';
import { classifyPress, correlatePress, inputOutcomes, assessSoak, desynchronised, memoryGrowth, stuckInput, inputLatencyDiagnostics, inputLatencyMarkdown, phoneInputTimes, revisionReached, pairViewReceipt, viewTimingDiagnostics } from './soak.js';
import { releasedAtRoundEnd, roundEndReleases, releaseSkippedAtPhaseEnd, needsTeamSetup, inputObservationTimeout } from './soak.js';
import { meta as aliMeta } from '../../games/peek-poker/src/rules/meta.js';
import { meta as wokMeta } from '../../games/tabao-rush/src/rules/meta.js';
import { meta as rabakzMeta } from '../../games/rabakz/src/meta.js';
import type { SoakResult } from './soak.js';

function complete(): SoakResult {
  return {
    elapsedMs: 1800000, phones: 8,
    completedGames: ['tabao-rush', 'peek-poker', 'rabakz'], crashes: [],
    heap: Array.from({ length: 31 }, (_, i) => ({ elapsedMs: i * 60000, bytes: 1000 + i })),
    inputs: Array.from({ length: 8 }, () => [{ pressedMs: 0, appliedMs: 50, releasedMs: 100, clearedMs: 150 }]),
    views: Array.from({ length: 8 }, () => [{ sentMs: 0, convergedMs: 1000 }]),
  };
}

describe('PERF-030 memory growth', () => {
  it('uses the warm baseline and final sample, rather than peak or average', () => {
    expect(memoryGrowth([{ elapsedMs: 0, bytes: 100 }, { elapsedMs: 60000, bytes: 500 }, { elapsedMs: 120000, bytes: 105 }])).toBeCloseTo(0.05);
  });
  it('rejects missing, nonfinite, nonpositive and unordered samples', () => {
    expect(memoryGrowth([])).toBeNull();
    for (const bytes of [0, -1, NaN, Infinity]) expect(memoryGrowth([{ elapsedMs: 0, bytes }, { elapsedMs: 1, bytes: 100 }])).toBeNull();
    expect(memoryGrowth([{ elapsedMs: 1, bytes: 100 }, { elapsedMs: 1, bytes: 100 }])).toBeNull();
  });
  it('fails exactly ten percent and permits shrinking heaps', () => {
    const r = complete();
    r.heap[r.heap.length - 1] = { elapsedMs: r.elapsedMs, bytes: 1100 };
    expect(assessSoak(r).status).toBe('fail');
    r.heap[r.heap.length - 1] = { elapsedMs: r.elapsedMs, bytes: 900 };
    expect(assessSoak(r).status).toBe('pass');
  });
});

describe('PERF-030 stuck inputs and NFR-REL convergence', () => {
  it('includes the input deadline and checks releases independently', () => {
    const s = complete().inputs[0]?.[0];
    if (!s) throw Error('fixture');
    expect(stuckInput(s)).toBe(false);
    expect(stuckInput({ ...s, appliedMs: 68, clearedMs: 176 })).toBe(false);
    expect(stuckInput({ ...s, appliedMs: 250, clearedMs: 350 })).toBe(false);
    for (const patch of [{ appliedMs: null }, { clearedMs: null }, { appliedMs: 251 }, { clearedMs: 351 }, { appliedMs: -1 }, { clearedMs: NaN }, { releasedMs: -1 }]) expect(stuckInput({ ...s, ...patch })).toBe(true);
  });
  it('includes one second, rejects missing convergence and counts backwards timing separately', () => {
    expect(desynchronised({ sentMs: 100, convergedMs: 1100 })).toBe(false);
    for (const convergedMs of [null, 1101, NaN, Infinity]) expect(desynchronised({ sentMs: 100, convergedMs })).toBe(true);
  });
  it('fails one bad phone even when seven converge', () => {
    const r = complete();
    r.views[7] = [{ sentMs: 0, convergedMs: null }];
    expect(assessSoak(r).status).toBe('fail');
  });
  it('never passes incomplete coverage or a dry run', () => {
    for (const patch of [{ elapsedMs: 60000 }, { phones: 4 }, { completedGames: ['tabao-rush'] }, { views: [] }, { heap: [{ elapsedMs: 0, bytes: 100 }, { elapsedMs: 1800000, bytes: 100 }] }]) expect(assessSoak({ ...complete(), ...patch }).status).toBe('insufficient samples');
  });
  it('fails zero gameplay inputs even during a short diagnostic', () => {
    for (const inputs of [[], Array.from({ length: 8 }, () => [])]) {
      expect(assessSoak({ ...complete(), elapsedMs: 120000, warmupComplete: false, inputs })).toMatchObject({ status: 'fail', reason: 'no gameplay inputs recorded' });
    }
  });
  it('reports short pre-warm-up runs and missing samples as insufficient', () => {
    for (const heap of [[], [{ elapsedMs: 0, bytes: 100 }], [{ elapsedMs: 0, bytes: 100 }, { elapsedMs: 1000, bytes: 200 }]]) {
      expect(assessSoak({ ...complete(), elapsedMs: 1000, warmupComplete: false, heap }).status).toBe('insufficient samples');
    }
    expect(assessSoak({ ...complete(), heap: [{ elapsedMs: 0, bytes: NaN }, { elapsedMs: 1000, bytes: 100 }] }).status).toBe('fail');
  });
  it('preserves real failures during a short dry run', () => {
    expect(assessSoak({ ...complete(), elapsedMs: 1000, crashes: ['phone 8 pageerror'] }).status).toBe('fail');
  });
});

it('summarises apply and clear latency independently as diagnostics (D-388)', () => {
  const inputs = [[68, 22, 251].map((ms, i) => ({ pressedMs: 10, appliedMs: ms + 10, releasedMs: 100, clearedMs: 100 + (i + 1) * 20 })),
    [{ pressedMs: 0, appliedMs: null, releasedMs: 100, clearedMs: null },
      { pressedMs: 10, appliedMs: 7, releasedMs: 100, clearedMs: NaN }]];
  const diagnostics = inputLatencyDiagnostics(inputs);
  expect(diagnostics).toEqual({
    label: 'diagnostic; PERF-010 is assessed on production builds (D-249, D-385)',
    clampedSamples: 0,
    inversions: 1,
    maxInversionMs: 3,
    applyMs: { count: 4, median: 22, p95: 251, max: 251 },
    receiptMs: { count: 0, median: null, p95: null, max: null },
    clearMs: { count: 3, median: 40, p95: 60, max: 60 },
  });
  expect(inputLatencyMarkdown(diagnostics)).toContain('| applyMs | 4 | 22 | 251 | 251 |');
  expect(inputLatencyMarkdown(diagnostics)).toContain(diagnostics.label);
  expect(inputLatencyDiagnostics([]).applyMs).toEqual({ count: 0, median: null, p95: null, max: null });
});

it('uses calibrated phone timestamps and counts observed inversions independently of calibrated uncertainty', () => {
  expect(phoneInputTimes({ down: 100, up: 200 }, 50)).toEqual({ pressedMs: 150, releasedMs: 250 });
  expect(Number.isNaN(phoneInputTimes({ down: null, up: null }, 50).pressedMs)).toBe(true);
  const sample = { pressedMs: 100, appliedMs: 99.2, releasedMs: 200, clearedMs: 199.2, uncertaintyMs: 2 };
  expect(stuckInput(sample)).toBe(false);
  expect(stuckInput({ ...sample, appliedMs: 87.1 })).toBe(false);
  expect(stuckInput({ ...sample, clearedMs: 187.1 })).toBe(false);
  expect(stuckInput({ ...sample, appliedMs: 97, uncertaintyMs: 3 })).toBe(false);
  expect(stuckInput({ ...sample, uncertaintyMs: NaN })).toBe(true);
  const diagnostics = inputLatencyDiagnostics([[sample, { ...sample, appliedMs: 88, clearedMs: 188 }]]);
  expect(diagnostics.clampedSamples).toBe(1);
  expect(diagnostics.applyMs).toEqual({ count: 2, median: 0, p95: 0, max: 0 });
  expect(inputLatencyMarkdown(diagnostics)).toContain('Clamped input samples: 1');
});


it('fails unreliable timing above 50 ms anywhere, independently of stuck inputs (D-388)', () => {
  for (const endpoint of ['appliedMs', 'clearedMs'] as const) {
    const r = complete();
    const sample = { pressedMs: 100, appliedMs: 100, releasedMs: 200, clearedMs: 200 };
    r.inputs[7]?.push({ ...sample, [endpoint]: endpoint === 'appliedMs' ? 49 : 149 });
    expect(stuckInput(r.inputs[7]?.at(-1) ?? sample)).toBe(false);
    expect(assessSoak(r)).toMatchObject({ status: 'fail', reason: 'input timing measurement unreliable: inversion 51 ms > 50 ms' });
    r.inputs[7] = [{ ...sample, [endpoint]: endpoint === 'appliedMs' ? 50 : 150 }];
    expect(assessSoak(r).status).toBe('pass');
  }
  const sample = { pressedMs: 100, appliedMs: 87.1, releasedMs: 200, clearedMs: 187.1 };
  expect(stuckInput(sample)).toBe(false);
  const diagnostics = inputLatencyDiagnostics([[sample]]);
  expect(diagnostics.inversions).toBe(2);
  expect(diagnostics.maxInversionMs).toBeCloseTo(12.9);
  expect(diagnostics.applyMs.max).toBe(0);
  expect(inputLatencyMarkdown(diagnostics)).toContain('Inversions: 2; max inversion:');
  expect(stuckInput({ ...sample, releasedMs: 99 })).toBe(true);
});


it('accepts only same-phone numeric revisions at or above the expected revision', () => {
  expect(revisionReached('12', 12)).toBe(true);
  expect(revisionReached('13', 12)).toBe(true);
  for (const actual of ['11', null, '', 'NaN', 'Infinity']) expect(revisionReached(actual, 12)).toBe(false);
  expect(revisionReached('13', null)).toBe(false);
});

it('counts raw view inversions and caps timing reliability at 50 ms', () => {
  const r = complete();
  r.views[7] = [{ sentMs: 100, convergedMs: 50 }, { sentMs: 100, convergedMs: 99.2 }];
  expect(viewTimingDiagnostics(r.views)).toEqual({ inversions: 2, maxInversionMs: 50 });
  expect(desynchronised({ sentMs: 100, convergedMs: 50 })).toBe(false);
  expect(assessSoak(r).status).toBe('pass');
  r.views[7].push({ sentMs: 100, convergedMs: 49 });
  expect(assessSoak(r)).toMatchObject({ status: 'fail', reason: 'view timing measurement unreliable: inversion 51 ms > 50 ms' });
  expect(viewTimingDiagnostics([])).toEqual({ inversions: 0, maxInversionMs: 0 });
});

it('includes 61-second heap gaps, rejects larger gaps and uncovered boundaries', () => {
  const r = complete();
  r.heap[1] = { elapsedMs: 61000, bytes: 1001 };
  expect(assessSoak(r).status).toBe('pass');
  r.heap[1] = { elapsedMs: 61001, bytes: 1001 };
  expect(assessSoak(r).status).toBe('insufficient samples');
  r.heap = complete().heap.slice(1);
  expect(assessSoak(r).status).toBe('insufficient samples');
  r.heap = complete().heap.slice(0, -1);
  expect(assessSoak(r).status).toBe('insufficient samples');
});

it('NFR-REL pairs source revisions only with receipts after the calibrated send window', () => {
  const history = [
    { layout: '4', view: '9', phase: 'playing', at: 812264.3 },
    { layout: '5', view: '10', phase: 'playing', at: 813200 },
  ];
  expect(pairViewReceipt(history, 'view', 10, 813191.6, 10, 2)).toBe(813210);
  expect(pairViewReceipt(history.slice(0, 1), 'view', 10, 813191.6, 10, 2)).toBeNull();
  expect(pairViewReceipt(history, 'view', 11, 810731.2, 10, 2)).toBeNull();
  expect(pairViewReceipt(history, 'view', 9, 810731.2, 10, 2)).toBe(812274.3);
  expect(pairViewReceipt([{ layout: '4', view: '9', phase: 'playing', at: 813300, privateAt: 812264.3 }], 'view', 10, 813191.6, 10, 2)).toBeNull();
  expect(pairViewReceipt([], 'view', 0, 813191.6, 10, 2)).toBeNull();
  expect(pairViewReceipt([{ layout: '4', view: '9', phase: 'playing', at: 99 }], 'layout', 4, 100, 0, 2)).toBe(99);
  expect(pairViewReceipt([{ layout: '4', view: '9', phase: 'results', at: 812264.3 }], 'view', 9, 810731.2, 10, 2)).toBeNull();
});

describe('soak phase and team routing (D-388, D-389)', () => {
  it('retains timed-out presses during play as stuck samples without a crash', () => {
    expect(inputObservationTimeout(true)).toBe('sample');
    const r = complete();
    r.inputs[0]?.push({ pressedMs: 100, releasedMs: 189, appliedMs: null, clearedMs: null });
    expect(r.crashes).toEqual([]);
    expect(assessSoak(r)).toMatchObject({ status: 'fail' });
    expect(assessSoak(r).reason).toBe('unacknowledged/late input or uncleared release');
  });
  it('skips observation timeouts only after the phase ends', () => {
    expect(inputObservationTimeout(false)).toBe('skip');
  });
  it('uses current metadata: Ali Bomb and Wok bypass teams; Rabakz uses teams at 5–8', () => {
    for (let players = 1; players <= 8; players++) {
      expect(needsTeamSetup(aliMeta, players)).toBe(false);
      expect(needsTeamSetup(wokMeta, players)).toBe(false);
      expect(needsTeamSetup(rabakzMeta, players)).toBe(players >= 5);
    }
  });
});

it('D-390 excludes warm-up samples, then compares matching post-warm-up picker boundaries', async () => {
  const { cycleMemoryGrowth, cycleHeapBoundary } = await import('./soak.js');
  expect(cycleHeapBoundary(0)).toBeUndefined();
  expect(cycleHeapBoundary(1)).toBe('baseline');
  expect(cycleHeapBoundary(2)).toBe('cycle-end');
  const warmup = [{ elapsedMs: 0, bytes: 10 }, { elapsedMs: 30000, bytes: 90 }];
  expect(cycleMemoryGrowth(warmup)).toBeNull();
  const heap: HeapSample[] = [
    ...warmup,
    { elapsedMs: 60000, bytes: 100, boundary: 'baseline' as const },
    { elapsedMs: 90000, bytes: 900 },
    { elapsedMs: 120000, bytes: 103, boundary: 'cycle-end' as const },
    { elapsedMs: 180000, bytes: 105, boundary: 'cycle-end' as const },
    { elapsedMs: 210000, bytes: 900 },
  ];
  expect(cycleMemoryGrowth(heap)).toBeCloseTo(0.05);
  expect(cycleMemoryGrowth(heap.slice(0, 4))).toBeNull();
  expect(cycleMemoryGrowth(heap.filter(s => s.boundary !== 'baseline'))).toBeNull();
  // Measured clock resets only AFTER the warm-up, at its picker boundary.
  const measured: HeapSample[] = Array.from({ length: 61 }, (_, i) => ({ elapsedMs: i * 30000, bytes: 900,
    ...(i === 0 ? { bytes: 100, boundary: 'baseline' as const } :
      i === 30 ? { bytes: 103, boundary: 'cycle-end' as const } :
        i === 60 ? { bytes: 105, boundary: 'cycle-end' as const } : {}) }));
  const r = { ...complete(), cycleBoundaries: true, allGames: true, heap: measured };
  expect(assessSoak(r).status).toBe('pass');
  expect(assessSoak({ ...r, heap: measured.map(s => s.elapsedMs === 900000 ? { elapsedMs: s.elapsedMs, bytes: s.bytes } : s) }).status).toBe('insufficient samples');
  expect(assessSoak({ ...r, elapsedMs: 90000 }).status).toBe('insufficient samples');
  expect(assessSoak({ ...r, heap: measured.filter(s => s.boundary !== 'cycle-end') }).status).toBe('insufficient samples');
});

it('pairs content fingerprints exactly and exempts only a successfully superseded send of the same kind', async () => {
  const { settleViewSends } = await import('./soak.js');
  expect(pairViewReceipt([{ layout: '5', view: '900', phase: 'playing', at: 101 }], 'view', 10, 100, 0, 2)).toBeNull();
  const samples = settleViewSends([
    { kind: 'view', sentMs: 100, convergedMs: null },
    { kind: 'layout', sentMs: 110, convergedMs: null },
    { kind: 'view', sentMs: 200, convergedMs: 250 },
    { kind: 'view', sentMs: 300, convergedMs: null },
  ]);
  expect(samples.map(desynchronised)).toEqual([false, true, false, true]);
  expect(pairViewReceipt([{ layout: '5', view: '9', phase: 'playing', at: 200, layoutAt: 99 }], 'layout', 5, 150, 0, 2)).toBeNull();
});

it('NFR-REL classifies wire sends without excusing an overdue latest view', async () => {
  const { settleViewSends } = await import('./soak.js');
  const send = { game: 'peek-poker', kind: 'view' as const, revision: 42, sentMs: 100, convergedMs: null };
  const later = { ...send, revision: 43, sentMs: 200, convergedMs: 220 };
  expect(settleViewSends([send, later])[0]?.nullClass).toBe('superseded');
  for (const change of [{ kind: 'layout' as const }, { game: 'rabakz' }, { sentMs: 1101, convergedMs: 1110 }, { convergedMs: 1201 }]) {
    expect(settleViewSends([send, { ...later, ...change }])[0]?.nullClass).toBe('delivery-failure');
  }
  expect(settleViewSends([{ ...send, leftViewMs: 1100 }])[0]?.nullClass).toBe('left-view');
  expect(settleViewSends([{ ...send, leftViewMs: 1101 }])[0]?.nullClass).toBe('delivery-failure');
  expect(settleViewSends([{ ...send, superseded: true }])[0]?.superseded).toBe(false);
});

it('D-390 all-games mode ends after warm-up and two measured cycles even when time expires early', async () => {
  const { continueSoak } = await import('./soak.js');
  expect(continueSoak(true, 0, true, 0)).toBe(true);
  expect(continueSoak(true, 0, true, 3)).toBe(true);
  expect(continueSoak(true, 1, false, 6)).toBe(true);
  expect(continueSoak(true, 1, true, 6)).toBe(true);
  expect(continueSoak(true, 2, true, 9)).toBe(false);
  expect(continueSoak(true, 2, true, 7)).toBe(true);
  expect(continueSoak(false, 0, true, 3)).toBe(false);
  expect(continueSoak(false, 0, true, 2)).toBe(true);
});

import { gameplayTargetRejection } from './soak.js';
describe('PERF-030 gameplay eligibility', () => {
  const state = { phase: 'playing', layout: { controls: [
    { id: 'grid', kind: 'grid', cells: Array.from({ length: 16 }, (_, i) => ({ state: i < 2 ? 'selected' : 'plain' })) },
    { id: 'lock', kind: 'options' }, { id: 'console-menu-back', kind: 'button' },
    { id: 'console-pause', kind: 'button' },
  ] } };
  it('rejects shell controls even if present in the published layout', () => {
    for (const id of ['console-menu-back', 'console-menu-confirm', 'console-pause', 'session-menu', 'header-leave', 'Menu', 'Leave']) {
      expect(gameplayTargetRejection(state, id, id)).not.toBeNull();
    }
    expect(gameplayTargetRejection(state, 'lock', 'lock:go')).toBeNull();
  });
  it.each(['over', 'results', 'lobby', 'paused', undefined])('stops in phase %s', phase => {
    expect(gameplayTargetRejection({ ...state, phase }, 'grid', 'grid:0')).toBe('non-play phase');
  });
  it('PP-005 rejects a third new pick but permits deselection and a second pick', () => {
    expect(gameplayTargetRejection(state, 'grid', 'grid:5')).toBe('PP-005: third pick ignored');
    expect(gameplayTargetRejection(state, 'grid', 'grid:0')).toBeNull();
    const one = { phase: 'playing', layout: { controls: [{ id: 'grid', kind: 'grid', cells: [{ state: 'selected' }, { state: 'plain' }] }] } };
    expect(gameplayTargetRejection(one, 'grid', 'grid:1')).toBeNull();
    expect(gameplayTargetRejection(one, 'grid', 'grid:16')).toBe('grid cell unavailable');
    expect(gameplayTargetRejection({ phase: 'playing', layout: { controls: [] } }, 'grid', 'grid:5')).toBe('outside game layout');
  });
});

it('PERF-030 aggregates snapshot names, growth and cycle slopes', async () => {
  const { summarizeHeapSnapshot, parseHeapSnapshotSummary, constructorGrowth, cycleHeapDiagnostics } = await import('./soak.js');
  const totals = summarizeHeapSnapshot({ snapshot: { meta: { node_fields: ['name', 'self_size'] } }, nodes: [0, 10, 0, 20, 1, 5], strings: ['Object', 'Array'] });
  expect(parseHeapSnapshotSummary(JSON.stringify({ snapshot: { meta: { node_fields: ['type', 'name', 'self_size'], node_types: [['object', 'string']] } }, nodes: [0, 0, 12, 1, 1, 9], strings: ['Widget', 'private text'] }))).toEqual([{ name: 'Widget', count: 1, selfBytes: 12 }, { name: '(string)', count: 1, selfBytes: 9 }]);
  expect(totals).toEqual([{ name: 'Object', count: 2, selfBytes: 30 }, { name: 'Array', count: 1, selfBytes: 5 }]);
  expect(constructorGrowth([], totals)[0]?.selfBytesGrowth).toBe(30);
  expect(constructorGrowth(totals, totals)[0]?.countGrowth).toBe(0);
  const diagnostics = cycleHeapDiagnostics([{ elapsedMs: 0, bytes: 100, boundary: 'baseline' }, { elapsedMs: 30000, bytes: 900 }, { elapsedMs: 60000, bytes: 110, boundary: 'cycle-end' }, { elapsedMs: 120000, bytes: 120, boundary: 'cycle-end' }]);
  expect(diagnostics.series).toHaveLength(3);
  expect(diagnostics.bytesPerCycle).toBe(10);
  expect(diagnostics.bytesPerMinute).toBe(10);
  expect(cycleHeapDiagnostics([]).bytesPerCycle).toBeNull();
});

it('NFR-REL classifies host refusals without forgiving lost or duplicate presses', () => {
  const lost = { pressedMs: 100, releasedMs: 189, appliedMs: null, clearedMs: null };
  const refused = (reason: string) => ({ ...lost, refusal: { reason, at: 110, connectionId: 'a' } });
  expect(stuckInput(refused('superseded'))).toBe(true);
  expect(stuckInput(refused('option "a" is disabled'))).toBe(false);
  expect(stuckInput(refused('no control "answer" in the layout'))).toBe(false);
  expect(stuckInput(refused('duplicate-in-one-step'))).toBe(true);
  expect(stuckInput(refused('unknown'))).toBe(true);
  expect(stuckInput(lost)).toBe(true);
  expect(inputOutcomes([[lost, refused('superseded'), { ...lost, appliedMs: 120 }]])).toEqual({ releasedAtRoundEnd: 0, applied: 1, lost: 1, interrupted: 0, reasons: {}, refusedNamed: 1, namedReasons: { superseded: 1 }, unacknowledged: 1 });
});

it('PERF-030 retries stale choices before dispatch and bounds layout churn', async () => {
  const { retryGameplayChoice } = await import('./soak.js');
  let attempts = 0;
  await retryGameplayChoice(() => Promise.resolve(++attempts < 3));
  expect(attempts).toBe(3);
  attempts = 0;
  await retryGameplayChoice(() => { attempts++; return Promise.resolve(true); });
  expect(attempts).toBe(4);
  await expect(retryGameplayChoice(() => Promise.reject(Error('dispatch failed')))).rejects.toThrow('dispatch failed');
});
it('PERF-030 separates interrupted observation from lost and preserves host receipts', () => {
  const sample = { pressedMs: 100, releasedMs: 189, appliedMs: null, clearedMs: null };
  expect(inputOutcomes([[sample, { ...sample, interrupted: true }, { ...sample, interrupted: true, appliedMs: 120 },
    { ...sample, interrupted: true, refusal: { reason: 'superseded', at: 110, connectionId: 'a' } }]]))
    .toEqual({ releasedAtRoundEnd: 0, applied: 1, lost: 1, interrupted: 1, reasons: {}, refusedNamed: 1, namedReasons: { superseded: 1 }, unacknowledged: 1 });
  const result = complete();
  result.crashes.push('scenario crash');
  result.inputs[0]?.push({ ...sample, interrupted: true });
  expect(assessSoak(result).status).toBe('fail');
});

it('PERF-030 correlates every press boundary and keeps all explicit drops as failures', () => {
  const press = { control: 'answer', target: 'answer:2', value: '2', revision: 56, seat: 5, start: 100, end: 200 };
  const message = { rev: 56, viewRev: 80, data: { control: 'answer', value: '2' } };
  const sent = { at: 110, stage: 'phone-sent', message, readyState: 'open', bufferedAmount: 0 };
  expect(correlatePress([], press, false).stoppedAt).toBe('before-phone-handler');
  expect(correlatePress([sent], press, false).stoppedAt).toBe('transport-or-host-entry');
  for (const reason of ['player-disconnected', 'invalid-message', 'no-receiver', 'no-layout', 'superseded']) {
    const result = correlatePress([sent, { at: 120, stage: 'host-drop', seat: 5, message, reason }], press, false);
    expect(result.stoppedAt).toBe(`host-drop:${reason}`); expect(result.failed).toBe(true);
  }
  expect(correlatePress([{ at: 102, stage: 'phone-drop', target: 'answer:2', reason: 'target-already-held' }], press, false).stoppedAt).toBe('phone-drop:target-already-held');
  expect(correlatePress([sent, { at: 120, stage: 'host-forward', seat: 5, message }], press, false).stoppedAt).toBe('after-host-forward');
  expect(correlatePress([sent], press, true).failed).toBe(false);
  expect(correlatePress([sent, { ...sent, at: 99 }, { ...sent, message: { ...message, rev: 55 } },
    { ...sent, seat: 4 }, { ...sent, target: 'answer:1' }, { ...sent, message: { ...message, data: { control: 'answer', value: '1' } } }], press, false).receipts).toEqual([sent]);
});

it('PERF-030 skips an empty dispatch layout rather than recording a lost input', () => {
  const result = complete();
  const before = result.inputs.flat().length;
  const availability = { visible: true, enabled: true, active: true, expected: true };
  // A stale rendered answer can remain under the pointer after its layout closes.
  const layout = { revision: 189, controls: [] };
  const reason = gameplayTargetRejection({ phase: 'playing', layout }, 'answer', 'answer:2', availability);
  const skipped = reason ? [{ revision: layout.revision, reason }] : [];
  if (!reason) result.inputs[0]?.push({ pressedMs: 100, releasedMs: 189, appliedMs: null, clearedMs: null });
  expect(skipped).toEqual([{ revision: 189, reason: 'outside game layout' }]);
  expect(result.inputs.flat()).toHaveLength(before);
  expect(inputOutcomes(result.inputs).lost).toBe(0);
  expect(assessSoak(result).status).toBe('pass');
});

it('PERF-030 keeps a present enabled dispatch with no host receipt as lost and failing', () => {
  const result = complete();
  const state = { phase: 'playing', layout: { revision: 210, controls: [{ id: 'answer', kind: 'options' }] } };
  const availability = { visible: true, enabled: true, active: true, expected: true };
  expect(gameplayTargetRejection(state, 'answer', 'answer:2', availability)).toBeNull();
  result.inputs[0]?.push({ pressedMs: 100, releasedMs: 189, appliedMs: null, clearedMs: null });
  expect(inputOutcomes(result.inputs).lost).toBe(1);
  expect(assessSoak(result)).toMatchObject({ status: 'fail', reason: 'unacknowledged/late input or uncleared release' });
  for (const key of ['visible', 'enabled', 'active', 'expected'] as const) {
    expect(gameplayTargetRejection(state, 'answer', 'answer:2', { ...availability, [key]: false })).not.toBeNull();
  }
});


describe('PERF-030 releases across round completion', () => {
  const sample = { pressedMs: 100, appliedMs: 140, releasedMs: 225, clearedMs: null };
  it.each([
    [1795328101900.7197, 1795328101940.502, 1795328102024.0195, 1795328101981.7017],
    [1795329628067.3345, 1795329628103.882, 1795329628187.5344, 1795329628116.4016],
    [1795328595871.5007, 1795328595889.3657, 1795328595972.401, 1795328595934.0017],
  ])('skips soak30k round-end release %s without inventing a clear', (pressedMs, appliedMs, releasedMs, endedMs) => {
    const observation = { pressedMs, appliedMs, releasedMs, clearedMs: null };
    expect(releaseSkippedAtPhaseEnd(observation, endedMs)).toBe(true);
    expect(observation.clearedMs).toBeNull();
  });
  it('does not reclassify a host refusal as a round-end skip', () => {
    expect(releaseSkippedAtPhaseEnd({ ...sample, refusal: { reason: 'superseded', at: 120, connectionId: 'test' } }, 200)).toBe(false);
  });
  it('keeps genuinely stuck releases and absent or late presses failing', () => {
    for (const [observation, endedMs] of [
      [sample, undefined], [sample, 226], [sample, 99], [sample, NaN],
      [{ ...sample, appliedMs: null }, 200],
      [{ ...sample, appliedMs: 351, releasedMs: 400 }, 375],
    ] as const) {
      expect(releaseSkippedAtPhaseEnd(observation, endedMs)).toBe(false);
      const result = complete();
      result.inputs[0]?.push(observation);
      expect(assessSoak(result)).toMatchObject({ status: 'fail', reason: 'unacknowledged/late input or uncleared release' });
    }
  });
});

describe('PERF-030 page lifecycle evidence', () => {
  function fixture() {
    const page = new EventEmitter(), context = new EventEmitter(), browser = new EventEmitter();
    const frame = { url: () => 'http://localhost/play' };
    Object.assign(page, { context: () => context, mainFrame: () => frame });
    Object.assign(context, { browser: () => browser });
    const events: Parameters<Parameters<typeof watchSoakPage>[3]>[0][] = [];
    const result = complete();
    const stop = watchSoakPage(page as unknown as Page, 'phone 8',
      () => ({ elapsedMs: 1569200, step: 'tabao-rush: gameplay', game: 'tabao-rush' }),
      (event, failure) => { events.push(event); if (failure) result.crashes.push(failure); });
    return { page, context, browser, frame, events, result, stop };
  }
  it.each([
    ['page', 'crash', 'renderer-crash'], ['page', 'close', 'page-close'],
    ['context', 'close', 'context-close'], ['browser', 'disconnected', 'browser-disconnected'],
  ] as const)('records %s %s distinctly and keeps the gate failing', (source, event, kind) => {
    const f = fixture(); f[source].emit(event);
    expect(f.events).toEqual([{ page: 'phone 8', kind, elapsedMs: 1569200, step: 'tabao-rush: gameplay', game: 'tabao-rush' }]);
    expect(assessSoak(f.result).status).toBe('fail');
    f.stop();
  });
  it('preserves crash followed by close rather than relabelling a close as a crash', () => {
    const f = fixture(); f.page.emit('crash'); f.page.emit('close');
    expect(f.events.map(event => event.kind)).toEqual(['renderer-crash', 'page-close']);
    expect(f.result.crashes).toEqual(['phone 8: renderer crash', 'phone 8: closed']);
    f.stop();
  });
  it('records main-frame navigation without treating a navigation as a crash and detaches all listeners', () => {
    const f = fixture(); f.page.emit('framenavigated', {}); f.page.emit('framenavigated', f.frame);
    expect(f.events).toHaveLength(1); expect(f.events[0]).toMatchObject({ kind: 'navigation', detail: 'http://localhost/play' });
    expect(f.result.crashes).toEqual([]);
    f.stop(); f.page.emit('crash'); f.page.emit('close'); f.context.emit('close'); f.browser.emit('disconnected'); f.page.emit('framenavigated', f.frame);
    expect(f.events).toHaveLength(1);
  });
});

it('PERF-030 matches named phone refusals to the control and current press window', () => {
  const press = { control: 'answer', target: 'answer:0', value: '0', revision: 4, seat: 1, start: 100, end: 1100 };
  const sample = { pressedMs: 100, releasedMs: 189, appliedMs: null, clearedMs: null };
  expect(classifyPress([], press, true).outcome).toBe('applied');
  for (const reason of ['closed', 'wrong-cycle']) {
    const classified = classifyPress([{ stage: 'phone-receipt', at: 120, controlId: 'answer', accepted: false, reason }], press, false);
    expect(classified.outcome).toBe('refused-named');
    expect(stuckInput({ ...sample, ...classified })).toBe(false);
    expect(inputOutcomes([[{ ...sample, ...classified }]])).toMatchObject({ applied: 0, refusedNamed: 1, namedReasons: { [reason]: 1 }, unacknowledged: 0 });
    expect(stuckInput({ ...sample, phoneReceipt: { at: 351, reason, accepted: false } })).toBe(true);
  }
  for (const receipts of [[], [{ stage: 'phone-receipt', at: 120, controlId: 'other', reason: 'closed', accepted: false }],
    [{ stage: 'phone-receipt', at: 99, controlId: 'answer', reason: 'closed', accepted: false }]]) {
    const classified = classifyPress(receipts, press, false);
    expect(classified.outcome).toBe('unacknowledged');
    expect(stuckInput({ ...sample, ...classified })).toBe(true);
  }
});

// PERF-030 / D-445: soak30n discarded completion epochs for these failures.
// Without authoritative completion evidence neither may be retrospectively skipped.
describe('soak30n missing completion evidence', () => {
  it.each([
    [1795354861450.9045, 1795354861464.1145, 1795354861543.2046, 1795354861552],
    [1795354358151.9167, 1795354358165.1497, 1795354358245.8167, 1795354358262.4],
  ])('retains the failure for press %s and for live play exceeding 250 ms', (pressedMs, appliedMs, releasedMs, hostReleasedMs) => {
    const observation = { pressedMs, appliedMs, releasedMs, hostReleasedMs, clearedMs: null };
    expect(releaseSkippedAtPhaseEnd(observation, undefined)).toBe(false);
    expect(releaseSkippedAtPhaseEnd(observation, hostReleasedMs + 251)).toBe(false);
    expect(stuckInput(observation)).toBe(true);
    const result = complete();
    result.inputs[0]?.push(observation);
    expect(assessSoak(result)).toMatchObject({ status: 'fail', reason: 'unacknowledged/late input or uncleared release' });
  });
});

// PERF-030 / D-445: synthetic completion evidence, never retroactive soak30n evidence.
describe('released at recorded round end', () => {
  it.each([
    [1795354861450.9045, 1795354861464.1145, 1795354861543.2046, 1795354861552, 7.4],
    [1795354358151.9167, 1795354358165.1497, 1795354358245.8167, 1795354358262.4, 14.8],
  ])('classifies press %s only with timely completion evidence', (pressedMs, appliedMs, releasedMs, hostReleasedMs, delta) => {
    const sample = { pressedMs, appliedMs, releasedMs, hostReleasedMs, hostReleaseEvidenceMs: releasedMs, clearedMs: null, endedMs: releasedMs + delta };
    expect(releasedAtRoundEnd(sample)).toBe(true);
    expect(stuckInput(sample)).toBe(false);
    expect(inputOutcomes([[sample]])).toMatchObject({ applied: 0, lost: 0, releasedAtRoundEnd: 1 });
    expect(roundEndReleases([[sample]])).toEqual([{ ...sample, hostReleaseReceiptMs: null, phone: 1, sample: 0, classification: 'released at round end' }]);
    const result = complete();
    result.inputs[0]?.push(sample);
    expect(assessSoak(result).status).toBe('pass');
    for (const endedMs of [undefined, releasedMs + 251, releasedMs + 1000, releasedMs - 1]) {
      const missingClear = { ...sample, endedMs };
      expect(releasedAtRoundEnd(missingClear)).toBe(false);
      expect(stuckInput(missingClear)).toBe(true);
      expect(roundEndReleases([[missingClear]])).toEqual([]);
      result.inputs = [[missingClear]];
      expect(assessSoak(result).status).toBe('fail');
    }
    expect(releasedAtRoundEnd({ ...sample, endedMs: releasedMs })).toBe(true);
    expect(releasedAtRoundEnd({ ...sample, endedMs: releasedMs + 250 })).toBe(true);
    for (const patch of [
      { hostReleaseEvidenceMs: undefined }, { hostReleaseEvidenceMs: releasedMs + delta + 1 }, { appliedMs: null }, { appliedMs: pressedMs + 251 }, { endedMs: NaN },
      { refusal: { reason: 'superseded', at: appliedMs, connectionId: 'test' } },
      { phoneReceipt: { reason: 'closed', accepted: false, at: appliedMs } },
      { clearedMs: releasedMs + 251 },
    ]) expect(releasedAtRoundEnd({ ...sample, ...patch })).toBe(false);
  });
});

it.each(['superseded', 'no-layout', 'session-receive-threw', 'unknown'])('PERF-030 fails non-rule refusal %s even with an apply', reason => {
  const sample = { pressedMs: 100, releasedMs: 180, appliedMs: 120, clearedMs: 190, phoneReceipt: { at: 125, reason, accepted: false } };
  expect(stuckInput(sample)).toBe(true);
  expect(inputOutcomes([[sample]]).namedReasons).toEqual({ [reason]: 1 });
});
it('PERF-030 host rule refusal overrides applied without a phone receipt', () => {
  const refusal = { reason: 'closed', at: 130, connectionId: 'a' };
  const sample = { pressedMs: 100, releasedMs: 180, appliedMs: 120, clearedMs: null, refusal };
  expect(classifyPress([], { control: 'answer', target: 'answer:0', value: '0', revision: 4, seat: 1, start: 100, end: 1100 }, true, refusal).outcome).toBe('refused-named');
  expect(inputOutcomes([[sample]])).toMatchObject({ applied: 0, refusedNamed: 1 });
  expect(stuckInput(sample)).toBe(false);
});

// soak30p: exact failing epochs; a round boundary cannot invent neutral-frame evidence.
it('retains the soak30p phone 3 sample 399 release failure (PERF-030)', () => {
  const sample = { pressedMs: 1795361359494.2578, appliedMs: 1795361359557.301,
    releasedMs: 1795361359623.3577, clearedMs: null, endedMs: 1795361359640.701,
    hostPressedMs: 1795361359489.9, hostReleasedMs: 1795361359627, uncertaintyMs: 2 };
  expect(stuckInput(sample)).toBe(true);
  expect(releasedAtRoundEnd(sample)).toBe(false);
  expect(releaseSkippedAtPhaseEnd(sample, sample.endedMs)).toBe(false);
  expect(stuckInput({ ...sample, hostReleaseEvidenceMs: sample.endedMs })).toBe(false);
  expect(stuckInput({ ...sample, clearedMs: sample.releasedMs + 251 })).toBe(true);
  expect(assessSoak({ ...complete(), inputs: [[sample]] })).toMatchObject({ status: 'fail', reason: 'unacknowledged/late input or uncleared release' });
  expect(inputOutcomes([[sample]])).not.toHaveProperty('refused');
});

it('D-445 accepts a timely host release receipt for soak30p without a neutral step', () => {
  const sample = { pressedMs: 1795361359494.2578, appliedMs: 1795361359557.301,
    releasedMs: 1795361359623.3577, endedMs: 1795361359640.701, clearedMs: null };
  expect(releasedAtRoundEnd(sample)).toBe(false);
  expect(roundEndReleases([[{ ...sample, hostReleaseReceiptMs: sample.releasedMs + 5 }]])[0]).toMatchObject({ hostReleaseEvidenceMs: null, hostReleaseReceiptMs: sample.releasedMs + 5 });
  expect(releasedAtRoundEnd({ ...sample, hostReleaseReceiptMs: sample.releasedMs + 5 })).toBe(true);
  expect(releasedAtRoundEnd({ ...sample, hostReleaseReceiptMs: sample.endedMs + 1 })).toBe(false);
  expect(releasedAtRoundEnd({ ...sample, hostReleaseReceiptMs: sample.releasedMs - 1 })).toBe(false);
  expect(stuckInput({ ...sample, hostReleaseReceiptMs: sample.releasedMs + 5, endedMs: sample.releasedMs + 251 })).toBe(true);
});
