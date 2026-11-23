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
  expect(destroy).not.toHaveBeenCalled(); expect(timeout).toHaveBeenCalledWith(destroy, 0);
});
