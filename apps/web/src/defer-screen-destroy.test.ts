import { afterEach, expect, it, vi } from 'vitest';
import { deferScreenDestroy } from './defer-screen-destroy';
afterEach(() => { vi.unstubAllGlobals(); });
it('PERF-001 retains the renderer through a results paint and destroys only in idle', () => {
  const frames: (() => void)[] = [];
  const idle: (() => void)[] = [];
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => { frames.push(callback); });
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => { idle.push(callback); });
  const destroy = vi.fn();
  deferScreenDestroy(destroy);
  expect(destroy).not.toHaveBeenCalled();
  frames.shift()?.(); expect(idle).toHaveLength(0);
  frames.shift()?.(); expect(destroy).not.toHaveBeenCalled();
  idle.shift()?.(); expect(destroy).toHaveBeenCalledOnce();
});
it('PERF-001 fallback defers disposal after two frames without idle support', () => {
  const frames: (() => void)[] = [];
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => { frames.push(callback); });
  vi.stubGlobal('requestIdleCallback', undefined);
  const timeout = vi.fn(); vi.stubGlobal('setTimeout', timeout);
  const destroy = vi.fn(); deferScreenDestroy(destroy);
  frames.shift()?.(); frames.shift()?.();
  expect(destroy).not.toHaveBeenCalled(); expect(timeout).toHaveBeenCalledWith(expect.any(Function), 0);
  const finish = timeout.mock.calls.find(call => call[1] === 0)?.[0] as () => void;
  finish(); expect(destroy).toHaveBeenCalledOnce();
});

it('PERF-001 hidden tabs release WebGL without waiting for rAF and destroy exactly once', () => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { hidden: true });
  const frame = vi.fn(); vi.stubGlobal('requestAnimationFrame', frame);
  const destroy = vi.fn(); deferScreenDestroy(destroy);
  expect(frame).not.toHaveBeenCalled(); expect(destroy).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1000); expect(destroy).toHaveBeenCalledOnce();
  vi.useRealTimers();
});
