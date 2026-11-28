import { Sprite, Texture, type Container } from 'pixi.js';
import { duration } from '../../../packages/ui/src/motion-tokens';
import { space } from '../../../packages/ui/src/scale';
import { THEMES } from '../../../packages/ui/src/themes';

/** Fixed TV effects. A streak covers only the displacement the simulation accepted. */
export function prepareDashStreaks(stage: Container) {
  const canvas = document.createElement('canvas');
  canvas.width = space[55];
  canvas.height = space[21];
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Dash canvas unavailable');
  ctx.fillStyle = THEMES['tabao-rush'].panel.ink;
  for (const [x,y] of [[13, 3], [0, 10], [21, 17]] as const) {
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(canvas.width,y-2);
    ctx.lineTo(canvas.width,y+2);
    ctx.closePath();
    ctx.fill();
  }
  const texture = Texture.from(canvas);
  const slots = Array.from({ length: 8 }, () => {
    const sprite = new Sprite(texture);
    sprite.visible = false;
    sprite.pivot.set(canvas.width,canvas.height/2);
    stage.addChild(sprite);
    return { sprite, started: -Infinity, length: 0, horizontal: 0 };
  });
  const lean = new Float64Array(slots.length);
  const stretch = new Float64Array(slots.length).fill(1);
  return {
    texture, slots, lean, stretch,
    start(index:number, x:number, y:number, endX:number, endY:number, now:number) {
      const slot = slots[index];
      if (!slot) return;
      const dx = endX-x, dy = endY-y;
      const travelled = Math.hypot(dx,dy);
      if (travelled < space[5]) return;
      slot.horizontal=dx/travelled;
      slot.started = now;
      const heel = Math.min(travelled,space[21]);
      slot.sprite.position.set(endX-dx/travelled*heel,endY-space[21]-dy/travelled*heel);
      slot.length=Math.min(travelled-heel,space[89]);
      slot.sprite.rotation = Math.atan2(dy,dx);
      slot.sprite.zIndex = endY*10-1;
    },
    render(now:number,reduced:boolean) {
      for (let i=0;i<slots.length;i++) {
        const slot=slots[i];
        if (!slot || slot.started === -Infinity) continue;
        // reduced-motion: suppress the trail immediately when the preference changes.
        const left = reduced ? 0 : Math.max(0,1-Math.max(0,now-slot.started)/duration.fast);
        lean[i]=left*slot.horizontal*0.20;
        stretch[i]=1-left*(1-Math.abs(slot.horizontal))*0.08;
        slot.sprite.visible=left>0;
        if (left===0) slot.started=-Infinity;
        else {
          slot.sprite.scale.set(slot.length/canvas.width*(0.5+0.5*left),1);
          slot.sprite.alpha=Math.sqrt(left);
        }
      }
    },
    clear() {
      for (let i=0;i<slots.length;i++) {
        const slot=slots[i];
        if (!slot) continue;
        slot.started=-Infinity;
        slot.sprite.visible=false;
        lean[i]=0;
        stretch[i]=1;
      }
    },
  };
}
