import { PLAYER_COLOURS } from '@kaki/ui';
import { art, project, wallMasks } from './artwork';
import type { RoomArt } from './artwork';
import type { Arena } from '../src/types';
import { FURNITURE, STAGES } from '../src/stages';

const tau = Math.PI * 2;
interface Sprite {
  x: number; y: number; z: number; angle: number; row: number; sheet: HTMLImageElement; columns: number; depth: number;
}
export function makeScene(canvas: HTMLCanvasElement, images: RoomArt, stage: number, lower: boolean, split: boolean) {
  canvas.width = lower ? Math.ceil(art.width / 2) : art.width;
  canvas.height = lower ? Math.ceil(art.height / 2) : art.height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Cannot create Lift Lobby drawing surface');
  ctx.scale(canvas.width / art.width, canvas.height / art.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const walls = wallMasks(stage);
  const world = STAGES.find(job => job.id === stage);
  const css = getComputedStyle(canvas);
  const ink = css.getPropertyValue('--ka-ink').trim();
  const paper = css.getPropertyValue('--ka-panel-from').trim();
  const ring = css.getPropertyValue('--ka-target-ring').trim();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prior: Arena | undefined;
  let priorTick = 0;
  const movingUntil = new Map<string, number>();
  const arrivals = new Map<number, number>();
  const sprite = (x: number,y: number,z: number,angle: number,row: number,sheet: HTMLImageElement,columns: number): Sprite =>
    ({ x,y,z,angle,row,sheet,columns,depth:project(x,y).y });
  function drawSprite(s: Sprite) {
    if (!ctx) return;
    ctx.save();
    for (const wall of walls) {
      const x = Math.min(wall.x + wall.w, Math.max(wall.x, s.x));
      const y = Math.min(wall.y + wall.h, Math.max(wall.y, s.y));
      if (s.depth < project(x,y).y) ctx.clip(wall.mask, 'evenodd');
    }
    const ground = project(s.x,s.y);
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.16;
    ctx.beginPath();ctx.ellipse(ground.x,ground.y,art.cell.w * 0.115,art.cell.h * 0.045,0,0,tau);ctx.fill();
    ctx.globalAlpha = 1;
    const pos = project(s.x,s.y,s.z);
    const col = ((Math.round(s.angle / tau * s.columns) % s.columns) + s.columns) % s.columns;
    const sw = art.cell.w * (lower ? 0.5 : 1);
    const sh = art.cell.h * (lower ? 0.5 : 1);
    ctx.drawImage(s.sheet,col * sw,s.row * sh,sw,sh,
      pos.x - (art.cell.pivot[0] ?? 0),pos.y - (art.cell.pivot[1] ?? 0),art.cell.w,art.cell.h);
    ctx.restore();
  }
  return (arena: Arena, tick: number) => {
    if (prior === arena && priorTick === tick) return;
    ctx.drawImage(images.background,0,0,art.width,art.height);
    const sprites: Sprite[] = [];
    const directions = art.furnitureDirections ?? art.cell.directions;
    if (world?.fold && !arena.folded) {
      const { x,y,w,h } = world.fold;
      const row = art.furnitureRows.fold;
      if (row !== undefined) sprites.push(sprite(x + w/2,y + h/2,0,0,row,images.furniture,directions));
    }
    for (const item of arena.items) {
      if (item.delivered) {
        if (prior?.items.some(old => old.id === item.id && !old.delivered)) arrivals.set(item.id,tick);
        continue;
      }
      const row = art.furnitureRows[item.kind];
      if (row !== undefined) sprites.push(sprite(item.x,item.y,item.z,item.angle,row,images.furniture,directions));
    }
    for (const mover of arena.movers) {
      const prev = prior?.movers.find(p => p.id === mover.id);
      if (prev && Math.hypot(mover.x-prev.x,mover.y-prev.y)>0.001) movingUntil.set(mover.id,tick+5);
      const carrying = mover.holding !== null;
      const walk = !reduced && (movingUntil.get(mover.id) ?? 0) > tick && Math.floor(tick/10)%2 === 1;
      const pose = carrying ? 'carry' : 'idle';
      const rows = (walk ? art.moverRows[carrying ? 'carryWalk' : 'walk'] : undefined) ?? art.moverRows[pose];
      const row = rows?.[mover.seat-1];
      if (row !== undefined) sprites.push(sprite(mover.x,mover.y,0,mover.angle,row,images.movers,art.cell.directions));
    }
    sprites.sort((a,b) => a.depth - b.depth);
    for (const s of sprites) drawSprite(s);
    // Pair each handle with the physical end that the mover must stand beside.
    for (const item of arena.items) {
      if (item.delivered || !FURNITURE[item.kind].heavy) continue;
      for (const side of [-1,1]) {
        const dx = Math.cos(item.angle) * side;
        const dy = Math.sin(item.angle) * side;
        const handle = project(item.x + dx * item.w / 2, item.y + dy * item.w / 2,0.6);
        const holder = arena.movers.find(m => m.holding === item.id &&
          (m.x - item.x) * dx + (m.y - item.y) * dy >= 0);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.fillStyle = holder ? PLAYER_COLOURS[holder.seat - 1]?.colour ?? paper : paper;
        ctx.beginPath();
        ctx.arc(handle.x,handle.y,split ? 8 : 6,0,tau);
        ctx.fill();
        ctx.stroke();
      }
    }
    for (const mover of arena.movers) {
      const p = project(mover.x,mover.y,1.94);
      const r = split ? 22 : 16;
      ctx.globalAlpha = mover.connected ? 1 : 0.5;
      ctx.fillStyle = PLAYER_COLOURS[mover.seat-1]?.colour ?? paper;ctx.strokeStyle = ink;ctx.lineWidth = 2;
      ctx.beginPath();ctx.arc(p.x,p.y-r,r,0,tau);ctx.fill();ctx.stroke();
      ctx.fillStyle=ink;ctx.font='bold '+String(r * 1.6)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(mover.seat),p.x,p.y-r);
      ctx.globalAlpha=1;
    }
    for (const [id,at] of arrivals) {
      if (tick-at>48) { arrivals.delete(id);continue; }
      if (!world) continue;
      const p=project(world.truck.x+world.truck.w/2,world.truck.y+world.truck.h/2,1);
      ctx.fillStyle=paper;ctx.strokeStyle=ring;ctx.lineWidth=4;ctx.textAlign='center';
      ctx.font='bold 34px system-ui';const y=p.y-(reduced ? 0 : (tick-at)/3);
      ctx.strokeText('+1',p.x,y);ctx.fillText('+1',p.x,y);
    }
    prior=arena;priorTick=tick;
  };
}
