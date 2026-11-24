import { space, tvType } from '@kaki/ui';

/** PLAT-006 NFR-A11Y: choose the narrowest complete two-line name.
 * Word boundaries take precedence; only a single word can split internally. */
export function pickerNameLines(name: string, measure: (text: string) => number): string[] {
  // Short names retain one line; longer names use their narrowest two-line form.
  if (measure(name) <= space[144]) return [name];
  const words = name.split(' ');
  const units = words.length > 1 ? words : Array.from(name);
  const separator = words.length > 1 ? ' ' : '';
  let result = [name], width = measure(name);
  for (let i = 1; i < units.length; i++) {
    const parts = [units.slice(0, i).join(separator), units.slice(i).join(separator)];
    const candidate = Math.max(...parts.map(measure));
    if (candidate < width) { result = parts; width = candidate; }
  }
  return result;
}

let context: CanvasRenderingContext2D | null = null;
const cache = new Map<string, string[]>();
export function measuredPickerName(name: string): string[] {
  const font = getComputedStyle(document.body).fontFamily;
  const key = `${font}:${name}`;
  const cached = cache.get(key);
  if (cached) return cached;
  context ??= document.createElement('canvas').getContext('2d');
  if (!context) return [name];
  context.font = `${String(tvType.body)}px ${font}`;
  const canvas = context;
  const lines = pickerNameLines(name, text => canvas.measureText(text).width);
  cache.set(key, lines);
  return lines;
}

/** PLAT-006 D-494: border-box chip widths plus the inter-chip gaps.
 * Measure with shrink disabled and compare against the constrained row, never
 * against scrollWidth (which can include overflowing name ink).
 */
export function pickerRosterWidth(widths: readonly number[], gap: number): number {
  return widths.reduce((sum, width) => sum + width, 0) + Math.max(0, widths.length - 1) * gap;
}
