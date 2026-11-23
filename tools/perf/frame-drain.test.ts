import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { startFrames, stopFrames, quiesceFrames } from './browser.js';
it('drains many observer batches without changing any sample (PERF-030)', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearInterval'] });
  let tick: FrameRequestCallback = () => undefined;
  let tasks: PerformanceEntry[] = [];
  vi.stubGlobal('document', { hidden: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { tick = callback; return 1; });
  vi.stubGlobal('PerformanceObserver', class {
    static supportedEntryTypes = ['longtask'];
    observe = vi.fn(); disconnect = vi.fn();
    takeRecords() { const entries = tasks; tasks = []; return entries; }
  });
  const page = { evaluate: (fn: () => unknown) => Promise.resolve(fn()) } as unknown as Page;
  const expected: number[] = [];
  try {
    await startFrames(page);
    tick(0);
    let now = 0;
    for (let cycle = 0; cycle < 100; cycle++) {
      for (let i = 0; i < 60; i++) { const duration = i % 2 ? 16 : 60; expected.push(duration); now += duration; tick(now); }
      tasks.push({ duration: cycle, startTime: now } as PerformanceEntry);
      await vi.advanceTimersByTimeAsync(1000);
      // Periodic drain leaves no page-side samples awaiting export.
      const batch = (globalThis as unknown as { __kakiPerfDrain(): { frames: number[]; longTasks: number[]; slowFrames: unknown[]; longTaskEntries: unknown[] } }).__kakiPerfDrain();
      expect(batch.frames).toHaveLength(0); expect(batch.longTasks).toHaveLength(0);
      expect(batch.slowFrames).toHaveLength(0); expect(batch.longTaskEntries).toHaveLength(0);
    }
    const pending = quiesceFrames(page, 'cycle-end'); await vi.advanceTimersByTimeAsync(1); await pending;
    const result = await stopFrames(page);
    expect(result.frames).toEqual(expected);
    expect(result.cycles?.[0]).toMatchObject({ boundary: 'cycle-end', framesMs: { count: 6000, median: 16, p95: 60, max: 60 }, longTasksMs: { count: 100 } });
    expect(result.longTasks).toEqual(Array.from({ length: 100 }, (_, i) => i));
    expect(result.slowFrames).toHaveLength(3000);
    expect(Reflect.has(globalThis, '__kakiPerfStop')).toBe(false);
    expect(Reflect.has(globalThis, '__kakiPerfDrain')).toBe(false);
  } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
});
