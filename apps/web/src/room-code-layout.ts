import { PHI, space, tv, tvType, lineHeight } from '@kaki/ui';
export interface DesignRect { x: number; y: number; width: number; height: number }
/** PLAT-034 design board coordinates; scale uniformly with the game's artboard. */
export function codePlacement(): DesignRect {
  return { x: tv.width - tv.safeMargin - (space[377] + space[89]), y: tv.safeMargin, width: space[377] + space[89], height: space[144] };
}
export function intersects(a: DesignRect, b: DesignRect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
export const codeTypeRatio = PHI;

export const corners = ['top-right', 'bottom-right', 'bottom-left', 'top-left'] as const;
export type Corner = typeof corners[number];
/** First free safe corner, or an explicit no-fit result (never silently approved). */
export function freeCorner(obstacles: readonly DesignRect[], size = codePlacement()) {
  for (const corner of corners) {
    const rect = { ...size, x: corner.endsWith('right') ? tv.width - tv.safeMargin - size.width : tv.safeMargin,
      y: corner.startsWith('top') ? tv.safeMargin : tv.height - tv.safeMargin - size.height };
    if (!obstacles.some(box => intersects(rect, box))) return { corner, rect };
  }
  return null;
}

/** PLAT-034: exhaust full corners before trying the code-only footprint. */
export function adaptiveCorner(obstacles: readonly DesignRect[]) {
  const full = freeCorner(obstacles);
  if (full) return { ...full, compact: false };
  const compact = freeCorner(obstacles, { x: 0, y: 0, width: space[233] + space[55] + space[13], height: space[89] });
  if (compact) return { ...compact, compact: true, fallback: false };
  // Keep corner priority, then let the compact chip yield beside occupied content.
  const width = space[233] + space[55] + space[13], height = space[89];
  const xs = [tv.width - tv.safeMargin - width, tv.safeMargin,
    ...obstacles.flatMap(box => [box.x - space[21] - width, box.x + box.width + space[21]])];
  const ys = [tv.safeMargin, tv.height - tv.safeMargin - height,
    ...obstacles.flatMap(box => [box.y - space[21] - height, box.y + box.height + space[21]])];
  for (const y of ys) for (const x of xs) {
    const rect = { x, y, width, height };
    if (x < tv.safeMargin || y < tv.safeMargin || x + width > tv.width - tv.safeMargin || y + height > tv.height - tv.safeMargin) continue;
    if (!obstacles.some(box => intersects(rect, box))) return { corner: 'top-right' as const, rect, compact: true, fallback: false };
  }
  return compactFallback();
}

/** PLAT-034: settled placement when content cannot supply a free corner. */
export function compactFallback() {
  return {
    corner: 'top-right' as const, compact: true, fallback: true,
    rect: { x: tv.width - tv.safeMargin - (space[233] + space[55] + space[13]), y: tv.safeMargin, width: space[233] + space[55] + space[13], height: space[89] },
  };
}


/** PLAT-034: measure the join address's full footprint against registered screen content. */
export function joinCorner(obstacles: readonly DesignRect[], height = Math.ceil(2*space[13]+space[8]+tvType.body*(lineHeight.display+lineHeight.body))) {
  const size = { ...codePlacement(), height };
  const free = freeCorner(obstacles, size);
  return free ? { ...free, compact: false, fallback: false } : {
    corner: 'top-right' as const, rect: size, compact: false, fallback: true,
  };
}
