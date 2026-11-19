import { tv } from '@kaki/ui';
import { intersects } from './design-options-layout';
import type { DesignRect } from './design-options-layout';
export interface ContentRect extends DesignRect { selector: string }
/** PLAT-034: one measurement shared by placement and capture, in board coordinates.
 * Raster screens may answer this optional DOM event with their drawn content bounds.
 */
export function measureContent(game: string): ContentRect[] {
  const scale = Math.min(innerWidth / tv.width, innerHeight / tv.height);
  const offsetX = (innerWidth - tv.width * scale) / 2, offsetY = (innerHeight - tv.height * scale) / 2;
  const selectors = game === 'rabakz'
    ? '.rz-header > *, .rz-question, .rz-media, .rz-card-box, .rz-seat-row, .rz-outcome, .rz-final-panel, .rz-results-body, .rz-column-headings, .rz-team-totals'
    : game === 'peek-poker' ? '.pp-player, .pp-grid, .pp-side > *, .pp-best, .pp-results > *' : '.tr-cook-picker:not([hidden]) h1, .tr-cook-picker:not([hidden]) .tr-cook-card';
  const boxes = [...document.querySelectorAll(selectors)].flatMap(el => {
    if (el.closest('[inert], [hidden], .rz-old, .rz-block-old')) return [];
    const r = el.getBoundingClientRect();
    return r.width && r.height ? [{ selector: el.className, x: (r.x - offsetX) / scale, y: (r.y - offsetY) / scale, width: r.width / scale, height: r.height / scale }] : [];
  });
  if (game === 'tabao-rush' && !document.querySelector('.tr-cook-picker:not([hidden])')) {
    document.querySelector('.mounted-game-screen canvas')?.parentElement?.dispatchEvent(new CustomEvent('kaki-measure-content', { detail: (rects: DesignRect[]) => {
      boxes.push(...rects.map(rect => ({ ...rect, selector: 'raster content/HUD' })));
    } }));
  }
  return boxes;
}
export function measureCode(game: string, variant: string) {
  const chip = document.querySelector<HTMLElement>('.design-code:not([data-outgoing])');
  if (!chip) throw Error('Missing code');
  const rect = chip.getBoundingClientRect(), scale = Math.min(innerWidth / tv.width, innerHeight / tv.height);
  const codeRect = { x: (rect.x - (innerWidth - tv.width * scale) / 2) / scale, y: (rect.y - (innerHeight - tv.height * scale) / 2) / scale, width: rect.width / scale, height: rect.height / scale };
  const obstacles = measureContent(game), collisions = obstacles.filter(box => intersects(codeRect, box));
  const strong = chip.querySelector('strong'), address = chip.querySelector('span');
  const codeSize = strong ? parseFloat(getComputedStyle(strong).fontSize) : 0;
  const addressSize = address ? parseFloat(getComputedStyle(address).fontSize) : null;
  const overflow = chip.scrollWidth > chip.clientWidth || chip.scrollHeight > chip.clientHeight;
  const addressNoWrap = !address || getComputedStyle(address).whiteSpace === 'nowrap';
  const unsupported = variant === 'y' && game !== 'rabakz';
  return { codeRect, obstacles, collisions, codeSize, addressSize, addressNoWrap, overflow, corner: chip.dataset.corner, compact: chip.dataset.compact === 'true', unsupported, overlap: unsupported || collisions.length > 0 || chip.dataset.fit === 'failed' };
}
