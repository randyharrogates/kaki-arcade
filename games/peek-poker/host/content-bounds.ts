import { clientRectToBoard } from '../../../packages/ui/src/board';
import type { ContentBox } from '../../../packages/platform/src/game/presentation';
/** PLAT-034: this game's visible DOM content, excluding outgoing surfaces. */
export const contentSelectors = '.pp-player, .pp-grid, .pp-side > *, .pp-best, .pp-results > *';
export function measureContentBounds(root: ParentNode, width: number, height: number): ContentBox[] {
  return [...root.querySelectorAll(contentSelectors)].flatMap(element => {
    if (element.closest('[inert], [hidden], .rz-old, .rz-block-old')) return [];
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? [clientRectToBoard(rect, width, height)] : [];
  });
}
