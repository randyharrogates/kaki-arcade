import type { Assets } from './assets';
import { drawStationIcon } from './text';
import { space } from '../../../packages/ui/src/scale';

const operations = ['bowl','cup','chop','rice','grill','wok','pot','drinks','plating','plate','serving','sink','bin','mix','spread'] as const;
const stepFrames = new Map<string,string>(operations.map(operation => [operation, 'step-' + (operation === 'plating' ? 'plate' : operation)]));

/** Shared by Timber station badges and tickets. Atlas frames are trimmed in a 34 px square. */
export function paintTicketSymbol(ctx: CanvasRenderingContext2D, assets: Assets, operation: string, x: number, y: number, size: number) {
  const packed = assets.frames.get(stepFrames.get(operation) ?? '');
  if (packed?.texture.source.resource) {
    const { frame, texture } = packed;
    const source = texture.frame;
    const scale = size / Math.max(...frame.sourceSize);
    ctx.drawImage(texture.source.resource as CanvasImageSource, source.x, source.y, source.width, source.height,
      x + frame.trim[0] * scale, y + frame.trim[1] * scale, frame.rect[2] * scale, frame.rect[3] * scale);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / space[34], size / space[34]);
  drawStationIcon(ctx, operation, 0, 0);
  ctx.restore();
}
