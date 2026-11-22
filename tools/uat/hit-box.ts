import type { Locator } from 'playwright';
import type * as Geometry from './hit-box';
/** CTRL-001/005, D-407: geometry in viewport pixels, including transparent targets. */
export interface Box { left: number; top: number; right: number; bottom: number }
export function unionBox(a: Box, b: Box = a) {
  const left = Math.min(a.left, b.left), top = Math.min(a.top, b.top);
  const right = Math.max(a.right, b.right), bottom = Math.max(a.bottom, b.bottom);
  return { x: left, y: top, left, top, right, bottom, width: right - left, height: bottom - top };
}
/** Current absolute ::after targets use the button padding box as containing block. */
export function hitBox(element: Element): ReturnType<typeof unionBox> {
  const rect = element.getBoundingClientRect(), after = getComputedStyle(element, '::after');
  if (after.content === 'none' || after.content === 'normal' || after.display === 'none' || after.position !== 'absolute' || after.pointerEvents === 'none') return unionBox(rect);
  const style = getComputedStyle(element);
  if (style.position === 'static' || after.transform !== 'none') throw new Error('Unsupported ::after target containing block or transform');
  const sx = rect.width / (element as HTMLElement).offsetWidth, sy = rect.height / (element as HTMLElement).offsetHeight;
  const width = parseFloat(after.width), height = parseFloat(after.height);
  const left = rect.left + (element.clientLeft + parseFloat(after.left) + (parseFloat(after.marginLeft) || 0)) * sx;
  const top = rect.top + (element.clientTop + parseFloat(after.top) + (parseFloat(after.marginTop) || 0)) * sy;
  const extraX = after.boxSizing === 'border-box' ? 0 : parseFloat(after.paddingLeft) + parseFloat(after.paddingRight) + parseFloat(after.borderLeftWidth) + parseFloat(after.borderRightWidth);
  const extraY = after.boxSizing === 'border-box' ? 0 : parseFloat(after.paddingTop) + parseFloat(after.paddingBottom) + parseFloat(after.borderTopWidth) + parseFloat(after.borderBottomWidth);
  const target = { left, top, right: left + (width + extraX) * sx, bottom: top + (height + extraY) * sy };
  if (!Object.values(target).every(Number.isFinite)) throw new Error('Unresolved ::after target geometry');
  return unionBox(rect, target);
}
/** Text may exceed its line box vertically without being clipped (font glyph metrics).
 * Keep horizontal containment and inspect every actual clipping ancestor. */
export function labelClipped(element: Element, tolerance = 1) {
  const box = element.getBoundingClientRect();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const range = document.createRange(); range.selectNodeContents(text);
    for (const r of range.getClientRects()) {
      if (!r.width || !r.height) continue;
      if (r.left < box.left - tolerance || r.right > box.right + tolerance) return true;
      for (let ancestor: Element | null = text.parentElement; ancestor; ancestor = ancestor.parentElement) {
        const style = getComputedStyle(ancestor), clip = /^(hidden|clip|auto|scroll)$/;
        const bounds = ancestor.getBoundingClientRect();
        const line = (text.parentElement ?? element).getBoundingClientRect();
        const fontOvershoot = Math.max(0, line.top - r.top) + Math.max(0, r.bottom - line.bottom);
        const x = clip.test(style.overflowX), y = clip.test(style.overflowY);
        if ((x && (ancestor.scrollWidth > ancestor.clientWidth + tolerance || r.left < bounds.left - tolerance || r.right > bounds.right + tolerance)) ||
            (y && (ancestor.scrollHeight > ancestor.clientHeight + fontOvershoot + tolerance || line.top < bounds.top - tolerance || line.bottom > bounds.bottom + tolerance)) ||
            (style.textOverflow === 'ellipsis' && ancestor.scrollWidth > ancestor.clientWidth + tolerance)) return true;
      }
    }
  }
  return false;
}

/** Load the source helper in the inspected page, including isolated dev fixtures. */
export async function measureHitBox(locator: Locator): Promise<ReturnType<typeof unionBox>> {
  return locator.evaluate(async (element, path) => {
    const { hitBox } = await import(path) as typeof Geometry;
    return hitBox(element);
  }, `/@fs${new URL('./hit-box.ts', import.meta.url).pathname}`);
}
