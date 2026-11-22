import { space, tv } from '../../../packages/ui/src/scale';
import { clientRectToBoard } from '../../../packages/ui/src/board';
import { GOLD_BOX, orderX, hudPlacement, VERSUS_CARD_WIDTH } from './versus-model';
import type { ContentBox } from '../../../packages/platform/src/game/presentation';
/** PLAT-034: this game's visible DOM content, excluding outgoing surfaces. */
export const contentSelectors = '.tr-level-select:not([hidden]) header, .tr-level-select:not([hidden]) .tr-level-card, .tr-level-select:not([hidden]) footer, .tr-tutorial:not([hidden]) .tr-tutorial-rail, .tr-tutorial:not([hidden]) .tr-tutorial-ring, .tr-cook-picker:not([hidden]) h1, .tr-cook-picker:not([hidden]) .tr-cook-hint, .tr-cook-picker:not([hidden]) .tr-cook-card, .tr-cook-picker:not([hidden]) .tr-cook-rail, .tr-cook-picker:not([hidden]) .tr-cook-team';
export function measureContentBounds(root: ParentNode, width: number, height: number): ContentBox[] {
  return [...root.querySelectorAll(contentSelectors)].flatMap(element => {
    if (element.closest('[inert], [hidden]')) return [];
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? [clientRectToBoard(rect, width, height)] : [];
  });
}

/** Picker content replaces raster bounds; tutorial content accompanies the kitchen. */
export function wokContentBounds(root: ParentNode, width: number, height: number, raster: () => ContentBox[]): ContentBox[] {
  const dom = measureContentBounds(root, width, height);
  return root.querySelector('.tr-cook-picker:not([hidden]), .tr-level-select:not([hidden])') ? dom : [...dom, ...raster()];
}

/** Raster bounds remain in board coordinates, including the full floor and diagnostic line. */
export function rasterContentBounds<T extends { visible: boolean; alpha: number; getBounds(): ContentBox; children?: readonly T[] }>(children: readonly T[], background: T, floor: ContentBox, plaques: readonly T[] = []): ContentBox[] {
  const boxes: ContentBox[] = [];
  const visit = (child: T) => {
    if (child === background || plaques.includes(child) || !child.visible || child.alpha <= 0) return;
    // A HUD container spans empty space between its chips, clock and order rows.
    // Publish the visible leaves so that space remains available to the room code.
    if (child.children?.length) { child.children.forEach(visit); return; }
    const b = child.getBounds();
    if (b.width > 0 && b.height > 0) boxes.push({ x: b.x, y: b.y, width: b.width, height: b.height });
  };
  children.forEach(visit);
  boxes.push(floor);
  boxes.push({ x: tv.safeMargin, y: space[34], width: tv.width / 2, height: space[21] });
  return boxes;
}

/** PLAT-034: reserve future orders and full HUD surfaces before the round starts. */
export function hudContentBounds(versus: boolean, card: ContentBox, widths: ArrayLike<number>, offersGold = false): ContentBox[] {
  const slots = versus ? 5 : 6, width = versus ? VERSUS_CARD_WIDTH : card.width;
  const boxes: ContentBox[] = Array.from({ length: versus ? 2 : 1 }, (_, kitchen) => ({
    x: orderX(versus, kitchen, 0), y: card.y,
    width: orderX(versus, kitchen, slots - 1) + width - orderX(versus, kitchen, 0), height: card.height,
  }));
  for (let index = 0; index < (versus ? 1 : 3); index++) {
    const box = hudPlacement(versus, index, widths, { x: 0, y: 0, width: 0, height: 0, visible: true });
    boxes.push({ x: box.x, y: box.y, width: box.width, height: box.height });
  }
  if (versus) for (const x of [tv.safeMargin, tv.width - tv.safeMargin - space[377]]) {
    boxes.push({ x, y: tv.safeMargin, width: space[377], height: space[89] });
  }
  // Reserve the complete raster, including its 21px clearance, while it is still hidden.
  // GOLD_BOX is shared with the renderer and is independent of dish text and detail level.
  if (versus && offersGold) boxes.push({
    x: GOLD_BOX.x - space[21], y: GOLD_BOX.y - space[21],
    width: GOLD_BOX.width + 2 * space[21], height: GOLD_BOX.height + 2 * space[21],
  });
  return boxes;
}
