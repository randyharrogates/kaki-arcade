import { PHI, space, tv } from '@kaki/ui';
export type CodeVariant = 'x' | 'y' | 'z' | 'w';
export interface DesignRect { x: number; y: number; width: number; height: number }
/** PLAT-034 design board coordinates; scale uniformly with the game's artboard. */
export function codePlacement(variant: CodeVariant): DesignRect {
  const width = space[377] + space[89];
  const height = variant === 'y' ? space[89] : space[144];
  return { x: variant === 'y' ? (tv.width - width) / 2 : tv.width - tv.safeMargin - width, y: variant === 'z' ? tv.height - tv.safeMargin - height : tv.safeMargin, width, height };
}
export function scaledPlacement(variant: CodeVariant, width: number, height: number): DesignRect {
  const scale = Math.min(width / tv.width, height / tv.height);
  const rect = codePlacement(variant);
  return { x: (width - tv.width * scale) / 2 + rect.x * scale, y: (height - tv.height * scale) / 2 + rect.y * scale, width: rect.width * scale, height: rect.height * scale };
}
export function intersects(a: DesignRect, b: DesignRect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
export const codeTypeRatio = PHI;

export const corners = ['top-right', 'bottom-right', 'bottom-left', 'top-left'] as const;
export type Corner = typeof corners[number];
/** First free safe corner, or an explicit no-fit result (never silently approved). */
export function freeCorner(obstacles: readonly DesignRect[], size = codePlacement('w')) {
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
  return compact ? { ...compact, compact: true } : null;
}
