import { describe, expect, it } from 'vitest';
import { assessSoak, desynchronised, memoryGrowth, stuckInput } from './soak.js';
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
    for (const patch of [{ appliedMs: null }, { clearedMs: null }, { appliedMs: 51 }, { clearedMs: 151 }, { appliedMs: -1 }, { clearedMs: NaN }, { releasedMs: -1 }]) expect(stuckInput({ ...s, ...patch })).toBe(true);
  });
  it('includes one second, rejects missing and backwards convergence', () => {
    expect(desynchronised({ sentMs: 100, convergedMs: 1100 })).toBe(false);
    for (const convergedMs of [null, 1101, 99, NaN, Infinity]) expect(desynchronised({ sentMs: 100, convergedMs })).toBe(true);
  });
  it('fails one bad phone even when seven converge', () => {
    const r = complete();
    r.views[7] = [{ sentMs: 0, convergedMs: null }];
    expect(assessSoak(r).status).toBe('fail');
  });
  it('never passes incomplete coverage or a dry run', () => {
    for (const patch of [{ elapsedMs: 60000 }, { phones: 4 }, { completedGames: ['tabao-rush'] }, { inputs: [] }, { views: [] }, { heap: [{ elapsedMs: 0, bytes: 100 }, { elapsedMs: 1800000, bytes: 100 }] }]) expect(assessSoak({ ...complete(), ...patch }).status).toBe('insufficient samples');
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
