import { intersects } from './room-code-layout';
import type { DesignRect } from './room-code-layout';
import { duration, exitDuration, easing } from '@kaki/ui';
/** D-472: snapshots may overlap the old screen, never its replacement. */
export function chipClearsContent(rect: DesignRect, boxes: readonly DesignRect[] | null) {
  return boxes !== null && !boxes.some(box => intersects(rect, box));
}
export function discardUnsafeChip(chip: HTMLElement | null, boxes: readonly DesignRect[] | null) {
  if (!chip) return null;
  const rect = { x: parseFloat(chip.style.left), y: parseFloat(chip.style.top), width: parseFloat(chip.style.width), height: parseFloat(chip.style.height) };
  if (chipClearsContent(rect, boxes)) return chip;
  chip.remove();
  return null;
}
/** PLAT-034: own both animations and remove the outgoing snapshot even on a stalled timeline. */
export function fadeChip(old: HTMLElement | null, current: HTMLElement | null) {
  if (old) {
    old.dataset.outgoing = 'true'; old.setAttribute('aria-hidden', 'true');
    (current?.parentElement ?? document.querySelector('.room-code-chip-layer'))?.append(old);
  }
  // DESIGN §3: an entrance eases out; an exit is about 20% shorter. A corner move overlaps both.
  // reduced-motion: room-code.tsx checks reducedMotion() before calling fadeChip.
  const outgoing = old?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: exitDuration('base'), easing: easing.inOut });
  // reduced-motion: room-code.tsx checks reducedMotion() before calling fadeChip.
  const incoming = current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration.base, easing: old ? easing.inOut : easing.out });
  const remove = () => { old?.remove(); outgoing?.cancel(); incoming?.cancel(); clearTimeout(timer); };
  const timer = setTimeout(remove, duration.base + 1000 / 60);
  void outgoing?.finished.then(() => { old?.remove(); }, () => { old?.remove(); });
  void (incoming ?? outgoing)?.finished.then(remove, remove);
  return remove;
}

/** PLAT-034: a measurement with unchanged geometry must not restart a fade. */
export function reconcileChipPlacement<T extends { rect: DesignRect; corner: string; compact: boolean; fallback?: boolean }>(previous: T | null, next: T): T {
  return previous && previous.corner === next.corner && previous.compact === next.compact && previous.fallback === next.fallback
    && previous.rect.x === next.rect.x && previous.rect.y === next.rect.y
    && previous.rect.width === next.rect.width && previous.rect.height === next.rect.height ? previous : next;
}
/** PLAT-034: settled placements include the ranked fallback; only stale switch footprints need clearance. */
export function chipPlacementVisible(placement: { fallback?: boolean; rect?: DesignRect } | null, boxes?: readonly DesignRect[] | null): boolean {
  return placement !== null && (boxes === undefined || !!placement.rect && chipClearsContent(placement.rect, boxes));
}


/** PLAT-034: keep a settled fallback on same-screen remeasurement (including resize).
 * Unknown bounds and new screen footprints still use the existing clearance gate. */
export function retainFallbackPlacement<T extends { rect: DesignRect; corner: string; compact: boolean; fallback?: boolean }>(previous: T | null, next: T, sameScreen: boolean): boolean {
  return sameScreen && previous?.fallback === true && next.fallback === true;
}

/** PLAT-034: move the same visible fallback; never animate its opacity to zero. */
export function moveFallbackChip(old: HTMLElement | null, current: HTMLElement) {
  if (!old) return;
  const x = parseFloat(old.style.left) - parseFloat(current.style.left);
  const y = parseFloat(old.style.top) - parseFloat(current.style.top);
  // reduced-motion: the caller skips animation and commits the new position.
  const animation = current.animate([
    { transform: `translate(${String(x)}px, ${String(y)}px)` },
    { transform: 'translate(0px, 0px)' },
  ], { duration: duration.base, easing: easing.inOut });
  return () => { animation.cancel(); };
}
