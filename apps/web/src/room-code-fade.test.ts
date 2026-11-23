import type { DesignRect } from './room-code-layout';
import { panelContentReservations } from '../../../games/tabao-rush/host/panels';
import { adaptiveCorner, codePlacement } from './room-code-layout';
import { tv } from '@kaki/ui';
import { roomSlot, cardLayout } from '../../../games/tabao-rush/host/card-layout';
import { kitchenFit, kitchenDrawnBounds } from '../../../games/tabao-rush/host/content-bounds';
import { expect, it, vi } from 'vitest';
import { duration, exitDuration, easing } from '@kaki/ui';
import { fadeChip, chipClearsContent, discardUnsafeChip, reconcileChipPlacement, chipPlacementVisible } from './room-code-fade';

it('PLAT-034 leaves one chip after repeated moves, cleanup and stalled fades', async () => {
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
  const current = { parentElement: { append: vi.fn() }, animate: () => ({ cancel: vi.fn(), finished: new Promise<void>(() => undefined) }) } as unknown as HTMLElement;
  const stop = fadeChip(old, current);
  finish(); await Promise.resolve();
  expect(remove).toHaveBeenCalledOnce();
  stop();
});


it('PLAT-034 D-472 discards the outgoing tutorial footprint before the first kitchen frame', () => {
  const boxes = [kitchenFit(8, 6).bounds, cardLayout()];
  const footprint = { ...codePlacement(), x: tv.safeMargin, y: tv.height - tv.safeMargin - codePlacement().height };
  const remove = vi.fn();
  const snapshot = (rect: DesignRect) => ({
    style: { left: `${String(rect.x)}px`, top: `${String(rect.y)}px`, width: `${String(rect.width)}px`, height: `${String(rect.height)}px` }, remove,
  }) as unknown as HTMLElement;
  expect(discardUnsafeChip(snapshot(footprint), boxes)).toBeNull();
  expect(remove).toHaveBeenCalledOnce();
  expect(chipClearsContent(roomSlot(), boxes)).toBe(true);
  expect(chipClearsContent(footprint, null)).toBe(false);
  remove.mockClear();
  const safe = snapshot(roomSlot());
  expect(discardUnsafeChip(safe, boxes)).toBe(safe);
  expect(remove).not.toHaveBeenCalled();
});

it('PLAT-034 safe old and new chips overlap with a shorter exit', () => {
  const animate = vi.fn(() => ({ cancel: vi.fn(), finished: new Promise<void>(() => undefined) }));
  const old = { dataset: {}, setAttribute: vi.fn(), remove: vi.fn(), animate } as unknown as HTMLElement;
  const incoming = vi.fn(() => ({ cancel: vi.fn(), finished: new Promise<void>(() => undefined) }));
  const current = { parentElement: { append: vi.fn() }, animate: incoming } as unknown as HTMLElement;
  const stop = fadeChip(old, current);
  expect(animate.mock.calls[0]).toEqual([[{ opacity: 1 }, { opacity: 0 }], { duration: exitDuration('base'), easing: easing.inOut }]);
  expect(incoming).toHaveBeenCalledWith([{ opacity: 0 }, { opacity: 1 }], expect.objectContaining({ duration: duration.base }));
  stop();
});

it('PLAT-034 repeated immediate and slow measurements preserve placement identity, including rapid and reduced-motion switches', () => {
  const placed = { rect: roomSlot(), corner: 'bottom-right', compact: true, fallback: false };
  let current = placed;
  for (let switchIndex = 0; switchIndex < 8; switchIndex++) {
    current = reconcileChipPlacement(current, { ...placed, rect: { ...placed.rect } });
    expect(current).toBe(placed); // Preact does not re-run the placement fade effect.
  }
  expect(reconcileChipPlacement(placed, { ...placed, fallback: true })).not.toBe(placed);
  expect(reconcileChipPlacement(placed, { ...placed, rect: { ...placed.rect, x: 55 } })).not.toBe(placed);
});

it('PLAT-034 hides only the stale footprint during a kitchen switch and reveals the measured slot immediately', () => {
  const kitchen = { x: -88, y: 60, width: 1692.6432531322764, height: 779 };
  expect(chipClearsContent({ x: 1564, y: 55, width: 301, height: 89 }, [kitchenFit(11, 6).bounds])).toBe(false);
  const candidate = adaptiveCorner([kitchen, ...panelContentReservations(false, true)]);
  expect(chipPlacementVisible({ rect: { x: 1564, y: 55, width: 301, height: 89 } }, [kitchen])).toBe(false);
  const stale = { rect: { x: 1564, y: 55, width: 301, height: 89 }, corner: 'top-right' as const, compact: true, fallback: false };
  expect(chipPlacementVisible(candidate, [kitchen, ...panelContentReservations(false, true)])).toBe(true);
  const next = adaptiveCorner([kitchenFit(11, 6).bounds, ...panelContentReservations(false, true)]);
  const measured = reconcileChipPlacement(stale, next);
  expect(measured.rect).toEqual(roomSlot());
  expect(chipPlacementVisible(measured)).toBe(true);
  expect(chipClearsContent(next.rect, [kitchenFit(11, 6).bounds, ...panelContentReservations(false, true)])).toBe(true);
  expect(chipPlacementVisible({ fallback: false })).toBe(true);
});

it('PLAT-034 tutorial bounds select a visible bottom-left chip', () => {
  const source = kitchenDrawnBounds(8, 6);
  const boxes = [{ ...source, x: source.x - Math.round((1920 - 1187) / 2) },
    { x: 1208, y: 55, width: 657, height: 970 }, { x: 55, y: 34, width: 960, height: 21 }];
  const placed = adaptiveCorner(boxes);
  expect(placed).toMatchObject({ corner: 'bottom-left', compact: false });
  expect(chipPlacementVisible(placed)).toBe(true);
  // A stale placement effect must not hide the newly measured tutorial placement.
  expect(chipPlacementVisible(placed, [{ x: 0, y: 0, width: 1920, height: 1080 }])).toBe(false);
  expect(chipPlacementVisible(placed)).toBe(true);
});

it('PLAT-034 fully blocked content keeps the measured compact top-right fallback visible at rest', () => {
  const blocked = [{ x: 0, y: 0, width: 1920, height: 1080 }];
  const next = adaptiveCorner(blocked);
  expect(next).toMatchObject({ corner: 'top-right', compact: true, fallback: true });
  expect(chipPlacementVisible(reconcileChipPlacement(null, next))).toBe(true);
  const old = adaptiveCorner([]);
  expect(chipPlacementVisible(old, blocked)).toBe(false);
  const settled = reconcileChipPlacement(old, next);
  expect(settled).toBe(next);
  expect(chipPlacementVisible(settled)).toBe(true);
  expect(reconcileChipPlacement(settled, { ...next, rect: { ...next.rect } })).toBe(settled);
});
