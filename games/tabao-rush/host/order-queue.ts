import type { Order } from '../src/rules/orders';
import { space } from '../../../packages/ui/src/scale';
import { fontStack } from '../../../packages/ui/src/type';
import { THEMES } from '../../../packages/ui/src/themes';
import type { Assets } from './assets';
import { cardLayout } from './card-layout';
import { paintTicketSymbol } from './ticket-symbol';
import { ticketLayout } from './timber-ticket';
import { stationLabel } from '../src/rules/route';
import { routeChips } from './text';
import { condensedText } from './type-layout';

export const QUEUE_TICKET_HEIGHT = space[89] + space[21] + space[8];
export const QUEUE_ROUTE_HEIGHT = space[55];
export const QUEUE_GAP = space[5];

export function queueGeometry(versus: boolean) {
  const lane = cardLayout(versus);
  const laneWidth = lane.count * lane.width + (lane.count - 1) * lane.gap;
  const count = versus ? 3 : 6;
  return { count, width: Math.floor((laneWidth - (count - 1) * QUEUE_GAP) / count),
    routeWidth: Math.min(laneWidth, 2 * space[377]), laneWidth };
}

/** Reuse the lane buffer. The first order is due first, with arrival order breaking ties. */
export function orderByDeadline(orders: readonly Order[], sorted: Order[]) {
  sorted.length = 0;
  // The render loop avoids iterator allocation.
  // eslint-disable-next-line @typescript-eslint/prefer-for-of
  for (let index = 0; index < orders.length; index++) {
    const order = orders[index];
    if (!order) continue;
    let at = sorted.length;
    while (at > 0) {
      const previous = sorted[at - 1];
      if (!previous || previous.remaining <= order.remaining) break;
      sorted[at] = previous;
      at--;
    }
    sorted[at] = order;
  }
}

/** Precompute the short station route for each pending ticket, wrapping at station boundaries. */
export function compactStationRoute(ctx: CanvasRenderingContext2D, dish: string, width: number) {
  ctx.font = String(space[21]) + 'px ' + fontStack.body;
  const labels = routeChips(dish).map(stop => stop.operation === 'mix' ? 'Mix'
    : stop.operation === 'spread' ? 'Spread'
    : stop.operation === 'drinks' ? 'Brew'
    : stop.operation === 'pot' ? stop.word
    : stop.word === 'Fill cup' ? 'Fill cup'
    : stop.word === 'Plate · bowl' ? 'Bowl' : stationLabel(stop.operation));
  const full = labels.join(' → ');
  if (ctx.measureText(full).width <= width) return [full];
  let best = [full], narrowest = Infinity;
  for (let at = 1; at < labels.length; at++) {
    const lines = [labels.slice(0, at).join(' → ') + ' →', labels.slice(at).join(' → ')];
    const widest = Math.max(...lines.map(line => ctx.measureText(line).width));
    if (widest < narrowest) { best = lines; narrowest = widest; }
  }
  return best;
}

export function paintQueueRoute(ctx: CanvasRenderingContext2D, assets: Assets, dish: string, width: number) {
  const steps = ticketLayout(ctx, dish, width);
  const panel = THEMES.console.panel;
  ctx.fillStyle = panel.from;
  ctx.fillRect(0, 0, width, QUEUE_ROUTE_HEIGHT);
  ctx.font = 'bold ' + String(space[21]) + 'px ' + fontStack.body;
  const icon = space[21] + space[5], gap = space[8] - space[5], arrow = space[21];
  const labelWidths = steps.map(step => Math.max(...step.lines.map(line => ctx.measureText(line).width)));
  const fixed = 2 * space[8] + steps.length * (icon + gap) + (steps.length - 1) * (arrow + 2 * gap);
  const available = width - fixed;
  const total = labelWidths.reduce((a, b) => a + b, 0);
  let x: number = space[8];
  for (const [i, step] of steps.entries()) {
    const label = (labelWidths[i] ?? 0) / Math.max(1, total) * available;
    ctx.fillStyle = panel.ink;
    paintTicketSymbol(ctx, assets, step.operation, x, (QUEUE_ROUTE_HEIGHT - icon) / 2, icon);
    x += icon + gap;
    const first = QUEUE_ROUTE_HEIGHT / 2 + space[8] - (step.lines.length - 1) * space[21] / 2;
    for (const [j, line] of step.lines.entries()) condensedText(ctx, line, x, first + j * space[21], label);
    x += label;
    if (i + 1 < steps.length) {
      ctx.fillText('→', x + gap, QUEUE_ROUTE_HEIGHT / 2 + space[8]);
      x += arrow + 2 * gap;
    }
  }
}
