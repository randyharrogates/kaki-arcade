import { space } from '../../../packages/ui/src/scale';
import { THEMES } from '../../../packages/ui/src/themes';
import { fontStack } from '../../../packages/ui/src/type';
import type { Assets } from './assets';
import { paintTicketSymbol } from './ticket-symbol';

const panel = THEMES['tabao-rush'].panel;
const size = space[34];

/** A cabinet marker, centred at x. Recipe actions use the ticket atlas verbatim. */
export function paintStationSymbol(ctx: CanvasRenderingContext2D, assets: Assets, action: string, centre: number, top: number, stock = -1) {
  const width = stock < 0 ? size : 2*size;
  const left = centre-width/2;
  const fill = ctx.createLinearGradient(left,top,left,top+size);
  fill.addColorStop(0,panel.from); fill.addColorStop(1,panel.to);
  ctx.save();
  ctx.fillStyle=fill; ctx.strokeStyle=panel.edge.colour; ctx.lineWidth=panel.edge.width;
  ctx.beginPath(); ctx.roundRect(left,top,width,size,space[8]); ctx.fill(); ctx.stroke();
  const inset=space[5];
  const packed = stock >= 0 ? assets.frames.get(action==='plates'?'container-plate-clean':'item-'+action+'-raw') : undefined;
  const image = packed?.texture.source.resource as CanvasImageSource | undefined;
  if (packed && image) {
    const r=packed.texture.frame, scale=(size-2*inset)/Math.max(r.width,r.height);
    ctx.drawImage(image,r.x,r.y,r.width,r.height,left+(size-r.width*scale)/2,top+(size-r.height*scale)/2,r.width*scale,r.height*scale);
  } else {
    paintTicketSymbol(ctx,assets,stock<0?action:action==='plates'?'plating':'pantry',left+inset,top+inset,size-2*inset);
  }
  if (stock>=0) {
    ctx.fillStyle=panel.ink; ctx.font='bold '+String(size)+'px '+fontStack.body;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(String(stock),left+size*1.5,top+size/2);
  }
  ctx.restore();
}
