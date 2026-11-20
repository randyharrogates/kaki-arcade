import { tv } from '@kaki/ui';
import type { DesignRect } from './room-code-layout';
export interface ContentRect extends DesignRect { selector: string }
/** PLAT-034: one measurement shared by placement and capture, in board coordinates.
 * Raster screens may answer this optional DOM event with their drawn content bounds.
 */
export function measureContent(game: string): ContentRect[] {
  const scale = Math.min(innerWidth / tv.width, innerHeight / tv.height);
  const offsetX = (innerWidth - tv.width * scale) / 2, offsetY = (innerHeight - tv.height * scale) / 2;
  const selectors = game === 'rabakz'
    ? '.rz-header > *, .rz-question, .rz-media, .rz-card-box, .rz-seat-row, .rz-outcome, .rz-final-panel, .rz-results-body, .rz-column-headings, .rz-team-totals'
    : game === 'peek-poker' ? '.pp-player, .pp-grid, .pp-side > *, .pp-best, .pp-results > *' : '.tr-tutorial:not([hidden]) .tr-tutorial-rail, .tr-tutorial:not([hidden]) .tr-tutorial-ring, .tr-cook-picker:not([hidden]) h1, .tr-cook-picker:not([hidden]) .tr-cook-card';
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
