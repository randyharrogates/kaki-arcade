import { space } from '../../../packages/ui/src/scale';
import { THEMES } from '../../../packages/ui/src/themes';
import { fontStack, tvType } from '../../../packages/ui/src/type';
import type { Assets } from './assets';
import { routeChips } from './text';
import { paintTicketSymbol } from './ticket-symbol';

const paper = THEMES.console.panel;
export const TIMBER_TICKET_HEIGHT = 2 * space[89];
export const TIMBER_ROUTE_Y = space[55] + space[13];
export const TIMBER_BAR_Y = space[34] + space[13];

/** The first shift has one recipe. Group consecutive chops, as the station-word route does. */
export function paintTimberRoute(ctx: CanvasRenderingContext2D, assets: Assets, dish: string, width: number) {
  ctx.font = 'bold ' + String(tvType.label) + 'px ' + fontStack.body;
  const steps = routeChips(dish).map(stop => {
    const lines = stop.word.split(', ').map((part, i) => i === 0 ? part : '& ' + part);
    const labelWidth = Math.max(space[34] + 2 * space[5], ...lines.map(line => ctx.measureText(line).width));
    return { operation: stop.operation, lines, width: labelWidth };
  });
  const inset = space[13];
  const gap = (width - 2 * inset - steps.reduce((sum, step) => sum + step.width, 0)) / (steps.length - 1);
  const tile = space[34] + 2 * space[5];
  let left: number = inset;
  ctx.save();
  ctx.textAlign = 'center';
  for (const [index, step] of steps.entries()) {
    const centre = left + step.width / 2;
    ctx.fillStyle = paper.edge.colour;
    ctx.beginPath();
    ctx.roundRect(centre - tile / 2, 0, tile, tile, space[8]);
    ctx.fill();
    ctx.strokeStyle = paper.ink;
    ctx.lineWidth = 2;
    paintTicketSymbol(ctx, assets, step.operation, centre - space[34] / 2, space[5], space[34]);
    ctx.fillStyle = paper.ink;
    step.lines.forEach((line, i) => { ctx.fillText(line, centre, tile + space[5] + (i + 1) * tvType.label); });
    left += step.width;
    if (index + 1 < steps.length) ctx.fillText('→', left + gap / 2, tile / 2 + space[8]);
    left += gap;
  }
  ctx.restore();
}
