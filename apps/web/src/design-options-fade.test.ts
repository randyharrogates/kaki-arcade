import { expect, it, vi } from 'vitest';
import { duration } from '@kaki/ui';
import { fadeChip } from './design-options-fade';

it('PLAT-034 leaves one chip after repeated moves, variant cleanup and stalled fades', async () => {
  vi.useFakeTimers();
  const nodes = new Set<unknown>();
  const animation = () => ({ cancel: vi.fn(), finished: new Promise<void>(() => undefined) });
  const current = { parentElement: { append: (node: unknown) => nodes.add(node) }, animate: animation } as unknown as HTMLElement;
  nodes.add(current);
  const snapshot = () => {
    const old = { dataset: {}, setAttribute: vi.fn(), animate: animation, remove: () => nodes.delete(old) };
    return old as unknown as HTMLElement;
  };
  try {
    for (let move = 0; move < 5; move++) {
      fadeChip(snapshot(), current);
      expect(nodes.size).toBe(2);
      await vi.advanceTimersByTimeAsync(duration.base + 1000 / 60);
      expect(nodes.size).toBe(1);
    }
    const stop = fadeChip(snapshot(), current);
    stop();
    expect(nodes.size).toBe(1);
  } finally { vi.useRealTimers(); }
});

it('PLAT-034 removes the outgoing chip when its animation finishes', async () => {
  let finish: () => void = () => undefined;
  const remove = vi.fn();
  const old = { dataset: {}, setAttribute: vi.fn(), remove, animate: () => ({ cancel: vi.fn(), finished: new Promise<void>(resolve => { finish = resolve; }) }) } as unknown as HTMLElement;
  const current = { parentElement: { append: vi.fn() }, animate: () => ({ cancel: vi.fn() }) } as unknown as HTMLElement;
  const stop = fadeChip(old, current);
  finish(); await Promise.resolve();
  expect(remove).toHaveBeenCalledOnce();
  stop();
});
