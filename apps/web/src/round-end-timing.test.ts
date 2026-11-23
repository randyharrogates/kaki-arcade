import { build } from 'vite';
import { PerformanceObserver } from 'node:perf_hooks';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import '../../../tools/perf/action-timing';
import { startFrames, stopFrames } from '../../../tools/perf/browser';

it('PERF-001 production-built host and renderer record only during capture and export once', async () => {
  const recorders: ((name: string) => () => void)[] = [];
  for (const entry of ['./round-end-timing.ts', '../../../games/tabao-rush/host/round-end-timing.ts']) {
    const output = await build({ configFile: false, mode: 'production', logLevel: 'silent', build: {
      write: false, minify: true, lib: { entry: fileURLToPath(new URL(entry, import.meta.url)), name: 'Timing', formats: ['iife'] },
    } });
    const bundle = Array.isArray(output) ? output[0] : output;
    if (!bundle || !('output' in bundle)) throw new Error('Expected production bundle');
    const chunk = bundle.output.find(chunk => chunk.type === 'chunk');
    if (!chunk) throw new Error('Missing production code');
    const context = { performance, Timing: undefined as { roundEndTiming(name: string): () => void } | undefined };
    runInNewContext(chunk.code, context);
    if (!context.Timing) throw new Error('Missing production exports');
    const timing = context.Timing;
    recorders.push(name => timing.roundEndTiming(name));
  }
  vi.stubGlobal('document', { hidden: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.stubGlobal('requestAnimationFrame', vi.fn()); vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.stubGlobal('PerformanceObserver', PerformanceObserver);
  const page = { evaluate: (fn: () => unknown) => Promise.resolve(fn()) } as unknown as Page;
  try {
    recorders.forEach((record, i) => { record(`production-${String(i)}`)(); });
    expect(performance.getEntriesByType('measure').filter(e => e.name.includes('production-'))).toHaveLength(0);
    await startFrames(page);
    recorders.forEach((record, i) => { record(`production-${String(i)}`)(); });
    // An extension may clear the shared timeline before the periodic poll.
    for (let i = 0; i < recorders.length; i++) performance.clearMeasures(`kaki:round-end:production-${String(i)}`);
    const raw = await stopFrames(page);
    expect(raw.userTiming.map(e => e.name)).toEqual(['kaki:round-end:production-0', 'kaki:round-end:production-1']);
    expect(raw.userTiming.every(e => Number.isFinite(e.startTime) && e.duration >= 0)).toBe(true);
    expect(performance.getEntriesByType('measure').filter(e => e.name.includes('production-'))).toHaveLength(0);
    recorders.forEach((record, i) => { record(`production-${String(i)}`)(); });
    expect(performance.getEntriesByType('measure').filter(e => e.name.includes('production-'))).toHaveLength(0);
  } finally { performance.clearMarks('kaki:round-end:enabled'); vi.unstubAllGlobals(); }
});
