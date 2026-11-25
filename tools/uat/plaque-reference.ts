import type { View } from '../../games/tabao-rush/host/model';
import { TILE } from '../../games/tabao-rush/host/model';
import { kitchenFit } from '../../games/tabao-rush/host/content-bounds';
import { plaqueNameLayout } from '../../games/tabao-rush/host/text';
import { PLAQUE_Y } from '../../games/tabao-rush/host/plaque-layout';
/** TR-021: source raster geometry for the fixture's production plaque text. */
export function fixturePlaqueReference(level: View['level'], tile: number, word: string, versus = false) {
  const fit = kitchenFit(level.width, level.height, versus).scale;
  const layout = plaqueNameLayout(level, tile, word, fit);
  const plaque = { top: PLAQUE_Y + layout.top, height: layout.height };
  return { fit, plaque, width: TILE, height: plaque.height, textTop: PLAQUE_Y - plaque.top };
}

