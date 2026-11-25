import type { DesignRect } from './room-code-layout';
import { panelContentReservations } from '../../../games/tabao-rush/host/panels';
import { adaptiveCorner, joinCorner, codePlacement } from './room-code-layout';
import { tv } from '@kaki/ui';
import { roomSlot, cardLayout } from '../../../games/tabao-rush/host/card-layout';
import { kitchenFit, kitchenDrawnBounds } from '../../../games/tabao-rush/host/content-bounds';
import { expect, it, vi } from 'vitest';
import { duration, exitDuration, easing } from '@kaki/ui';
import { fadeChip, chipClearsContent, discardUnsafeChip, reconcileChipPlacement, chipPlacementVisible, retainFallbackPlacement, moveFallbackChip } from './room-code-fade';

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

it('PLAT-034 resize retains a settled fallback including changed geometry on the same screen', () => {
  const fallback = adaptiveCorner([{ x: 0, y: 0, width: 1920, height: 1080 }]);
  const resized = { ...fallback, rect: { ...fallback.rect } };
  expect(retainFallbackPlacement(fallback, resized, true)).toBe(true);
  expect(reconcileChipPlacement(fallback, resized)).toBe(fallback); // No entrance fade restarts.
  expect(retainFallbackPlacement(fallback, resized, false)).toBe(false);
  expect(retainFallbackPlacement(null, resized, true)).toBe(false);
  expect(retainFallbackPlacement(fallback, { ...resized, rect: { ...resized.rect, x: 55 } }, true)).toBe(true);
  expect(retainFallbackPlacement(adaptiveCorner([]), resized, true)).toBe(false);
  expect(retainFallbackPlacement(fallback, adaptiveCorner([]), true)).toBe(false);
});


it('PLAT-034 fallback moves stay opaque with the design move easing', () => {
  const animate = vi.fn(() => ({ cancel: vi.fn() }));
  const stop = moveFallbackChip({ style: { left: '89px', top: '55px' } } as HTMLElement,
    { style: { left: '55px', top: '55px' }, animate } as unknown as HTMLElement);
  expect(animate).toHaveBeenCalledWith([{ transform: 'translate(34px, 0px)' }, { transform: 'translate(0px, 0px)' }],
    { duration: duration.base, easing: easing.inOut });
  stop?.();
});


it('PLAT-034 reproduces the final-panel old-scale resize before the fresh bounds', async () => {
  const { finalCardModel, screenScale } = await import('../../../games/rabakz/host/view-model');
  const { scenario } = await import('../../../games/rabakz/host/scenarios');
  const { rabakz } = await import('../../../games/rabakz/src/index');
  const { clientRectToBoard } = await import('../../../packages/ui/src/board');
  const card = finalCardModel({ ...rabakz.publicView(scenario('open')), length: 10 });
  const panel = { x: (1920-card.width)/2, y: (1080-card.height)/2, width: card.width, height: card.height };
  const bounds = (drawWidth: number, viewportWidth: number) => {
    const scale = screenScale(drawWidth, drawWidth*1080/1920);
    return [clientRectToBoard(Object.fromEntries(Object.entries(panel).map(([key, value]) => [key, value*scale])) as typeof panel,
      viewportWidth, viewportWidth*1080/1920)];
  };
  for (const place of [adaptiveCorner, joinCorner]) {
    const previous = place(bounds(1920,1920));
    const provisional = place(bounds(1920,1280));
    const next = place(bounds(1280,1280));
    expect('fallback' in previous && previous.fallback).toBe(true);
    expect('fallback' in provisional && provisional.fallback).toBe(place === joinCorner);
    expect('fallback' in next && next.fallback).toBe(true);
    expect(reconcileChipPlacement(previous,next)).toBe(previous);
    expect(retainFallbackPlacement(previous,next,true)).toBe(true);
    expect(retainFallbackPlacement(provisional,next,true)).toBe(place === joinCorner);
    expect(panel).toEqual({ x: 264.26, y: 110, width: 1391.48, height: 860 });
    expect(bounds(1920,1280)[0]).toMatchObject({ x: 396.39, y: 165, height: 1290 });
    expect(previous.rect).toEqual(next.rect);
    expect(previous.compact).toBe(next.compact);
  }
});
