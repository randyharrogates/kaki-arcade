import { space } from '../../../packages/ui/src/scale';
import { THEMES } from '../../../packages/ui/src/themes';
import { fontStack, tvType } from '../../../packages/ui/src/type';
import type { Assets } from './assets';
import { routeChips } from './text';
import { paintTicketSymbol } from './ticket-symbol';

const paper = THEMES.console.panel;
export { TIMBER_TICKET_HEIGHT } from './card-layout';
export const TIMBER_ROUTE_Y = space[55] + space[13];
export const TIMBER_BAR_Y = space[34] + space[13];

const tile = space[34] + 2 * space[5];
const inset = space[13];

/** Keep ingredient groups together and split station words above the food on dense tickets. */
function labelLines(word: string, compact: boolean) {
  const [first = '', ...rest] = word.split(', ');
  if (rest.length) {
    const last = rest.at(-1) ?? '';
    return [first + (rest.length > 1 ? ',' : ''), [...rest.slice(0, -1), '& ' + last].join(' ')];
  }
  if (!compact || !word.includes(' ')) return [word];
  const split = word.indexOf(' ');
  return [word.slice(0, split), word.slice(split + 1).replace(/^· /, '')];
}

export function ticketLayout(ctx: CanvasRenderingContext2D, dish: string, width: number) {
  ctx.font = 'bold ' + String(tvType.label) + 'px ' + fontStack.body;
  const stops = routeChips(dish);
  const arrowWidth = ctx.measureText('→').width;
  const available = width - 2 * inset;
  for (const compact of [false, true]) {
    const steps = stops.map(stop => {
      const lines = labelLines(stop.word, compact);
      const width = Math.max(tile, ...lines.map(line => ctx.measureText(line).width));
      return { ...stop, lines, width, centre: 0, arrow: undefined as number | undefined };
    });
    // The arrow sits between the tiles. It occupies a different band from the captions.
    const gaps = steps.map((step, i) => {
      const previous = steps[i - 1];
      if (!previous) return 0;
      const centres = (previous.width + step.width) / 2;
      return Math.max(space[8], tile + arrowWidth + 2 * space[5] - centres);
    });
    const used = steps.reduce((sum, step) => sum + step.width, 0) + gaps.reduce((a, b) => a + b, 0);
    if (used > available) continue;
    const extra = steps.length > 1 ? (available - used) / (steps.length - 1) : 0;
    let left: number = inset;
    for (const [i, step] of steps.entries()) {
      step.centre = left + step.width / 2;
      const previous = steps[i - 1];
      if (previous) previous.arrow = (previous.centre + step.centre) / 2;
      left += step.width + (gaps[i + 1] ?? 0) + extra;
    }
    return steps;
  }
  throw Error('Recipe ticket does not fit: ' + dish);
}

export function paintTimberRoute(ctx: CanvasRenderingContext2D, assets: Assets, dish: string, width: number) {
  const steps = ticketLayout(ctx, dish, width);
  ctx.save();
  ctx.textAlign = 'center';
  for (const step of steps) {
    const centre = step.centre;
    ctx.fillStyle = paper.edge.colour;
    ctx.beginPath();
    ctx.roundRect(centre - tile / 2, 0, tile, tile, space[8]);
    ctx.fill();
    ctx.strokeStyle = paper.ink;
    ctx.lineWidth = 2;
    paintTicketSymbol(ctx, assets, step.operation, centre - space[34] / 2, space[5], space[34]);
    ctx.fillStyle = paper.ink;
    step.lines.forEach((line, i) => { ctx.fillText(line, centre, tile + space[5] + (i + 1) * tvType.label); });
    if (step.arrow !== undefined) ctx.fillText('→', step.arrow, tile / 2 + space[8]);
  }
  ctx.restore();
}
