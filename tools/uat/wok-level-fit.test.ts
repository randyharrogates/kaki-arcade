import { expect, it, vi } from 'vitest';
import type * as FsPromises from 'node:fs/promises';
import { writeFile } from 'node:fs/promises';
import { captureLevelFit } from '../../uat/slices/X-13-wok-kaki-versus.mjs';
import { postconditions } from './postconditions';
import type { Harness } from './harness';

vi.mock('node:fs/promises', async original => ({
  ...await original<typeof FsPromises>(), writeFile: vi.fn(),
}));

function fixture(fault?: 'geometry' | 'shot' | 'resize' | 'park' | 'record' | 'restore' | 'fit') {
  let size = { width: 1920, height: 1080 }, hostTime = 0, parked = false, restores = 0;
  const errors: Error[] = [], shots: { width: number; time: number }[] = [];
  const write = vi.mocked(writeFile);
  write.mockReset();
  if (fault === 'record') write.mockRejectedValue(new Error('Disk fault'));
  const host = {
    viewportSize: () => size, evaluate: () => Promise.resolve(),
    context: () => ({ browser: () => undefined }),
    setViewportSize(next: typeof size) {
      if (fault === 'resize' && next.width === 1280) throw Error('Resize fault');
      if (next.width === 1920 && size.width === 1280 && ++restores === 1 && fault === 'restore') throw Error('Restore fault');
      size = next;
    },
    locator: () => ({ evaluate: () => {
      if (fault === 'geometry') throw Error('No Pixi observer');
      hostTime += 100;
      // The DOM has disappeared when this fixture starts. Its Pixi pan ends at t=377.
      const x = Math.max(0, 377 - hostTime);
      return { hostTime, tick: hostTime, level: 'arena-1', phase: 'play',
        cooks: [{ id: 'a', x: Number(parked), y: 0 }], viewport: [size.width,size.height],
        document: [size.width,size.height], scroll: [0,0], canvas: { x: 0, y: 0, ...size },
        kitchen: { x, y: 0, width: fault === 'fit' && size.width === 1280 ? 2200 : 1000, height: 800, alpha: 1, visible: true } };
    } }),
  };
  const harness = {
    activeStep: 'arena', host, evidence: '/test-evidence',
    async until(predicate: () => Promise<unknown>) {
      for (let i = 0; i < 30; i++) { const result = await predicate(); if (result) return result; }
      throw Error('Predicate timed out');
    },
    async check(_label: string, action: () => unknown) { try { await action(); } catch { /* Soft failure recorded by postconditions. */ } },
    shot(name: string) {
      shots.push({ width: size.width, time: hostTime });
      if (fault === 'shot' && size.width === 1280) throw Error('Shot fault');
      return { file: name };
    },
  } as unknown as Harness;
  const park = vi.fn(() => { parked = true; return fault === 'park' ? Promise.reject(new Error('Park fault')) : Promise.resolve(); });
  return { run: () => captureLevelFit(harness, postconditions(harness,errors), 'arena-1', 'arena', park), errors, host, park, shots, write };
}

it('TR-057 waits until the actual kitchen bounds stay still for the entire Pixi transition', async () => {
  const f = fixture();
  await f.run();
  expect(f.errors).toEqual([]);
  expect(f.shots.map(s => s.width)).toEqual([1920,1280]);
  expect(f.shots[0]?.time).toBeGreaterThanOrEqual(377 + 377);
  expect(f.write).toHaveBeenCalledTimes(3);
});

it.each(['geometry','shot','resize','record','restore','fit'] as const)('TR-057 retains an independent %s failure while driving the arena and restoring 1080p', async fault => {
  const f = fixture(fault);
  await f.run();
  const label = { geometry: 'rendered kitchen settles', shot: 'screenshot', resize: 'viewport', record: 'fit record', restore: 'restore 1920 viewport', fit: 'whole active kitchen fits' }[fault];
  expect(f.errors.some(error => error.message.includes(label))).toBe(true);
  expect(f.park).toHaveBeenCalledTimes(1);
  expect(f.host.viewportSize()).toEqual({ width: 1920, height: 1080 });
  if (fault === 'geometry') expect(f.shots.map(s => s.width)).toEqual([1920,1280]);
  if (fault === 'shot') expect(f.write).toHaveBeenCalledTimes(3);
});

it('TR-057 preserves original gameplay failure and still restores the viewport', async () => {
  const f = fixture('park');
  await expect(f.run()).rejects.toThrow('Park fault');
  expect(f.host.viewportSize()).toEqual({ width: 1920, height: 1080 });
});
