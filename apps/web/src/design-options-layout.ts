import { PHI, space, tv } from '@kaki/ui';
export type CodeVariant = 'x' | 'y' | 'z';
export interface DesignRect { x: number; y: number; width: number; height: number }
/** PLAT-034 design board coordinates; scale uniformly with the game's artboard. */
export function codePlacement(variant: CodeVariant): DesignRect {
  const width = variant === 'z' ? space[377] : space[377] + space[89];
  const height = variant === 'z' ? space[233] : variant === 'y' ? space[55] : space[89] + space[21];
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
