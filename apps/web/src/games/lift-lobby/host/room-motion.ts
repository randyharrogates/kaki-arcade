import { FURNITURE, getStage } from '../src/stages';
import type { Arena } from '../src/types';
import type { Point, Rect } from '../src/stages';
import { art, project } from './artwork';
import { carryMode, eventsOf } from '../src/feedback';

const circle = Math.PI * 2;
const center = (area: Rect): Point => ({ x: area.x + area.w / 2, y: area.y + area.h / 2 });

/** The hinge stays on the same jamb as the stall collider changes to its open state. */
export function foldRow(arena: Arena, tick: number, reduced: boolean): number | undefined {
  if (!arena.folded) return art.furnitureRows.fold;
  const event = eventsOf(arena).findLast(e => e.kind === 'fold');
  const phase = reduced || !event ? 4 : Math.min(4,1 + Math.floor(Math.max(0,tick-event.tick) / 4));
  return art.furnitureRows['fold' + String(phase)];
}

export function makeRoomMotion(ctx: CanvasRenderingContext2D, stage: number, split: boolean) {
  const job = getStage(stage);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palette = getComputedStyle(ctx.canvas);
  const ink = palette.getPropertyValue('--ka-ink').trim();
  const paper = palette.getPropertyValue('--ka-panel-from').trim();
  const brass = palette.getPropertyValue('--ka-target-ring').trim();
  const alert = palette.getPropertyValue('--ka-team-red').trim();

  // Project the stroke onto the floor so marks foreshorten exactly like the baked tiles.
  function outline(points: readonly Point[], colour: string, width: number, closed = false) {
    ctx.beginPath();
    points.forEach((p,i) => {
      const pos = project(p.x,p.y,.04);
      if (i === 0) ctx.moveTo(pos.x,pos.y);
      else ctx.lineTo(pos.x,pos.y);
    });
    if (closed) ctx.closePath();
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function sill(rect: Rect, arriving: boolean, blocked: boolean, age: number) {
    const c = center(rect);
    const width = rect.w * .36;
    // A cross identifies a rejected transfer even when team colours are indistinguishable.
    if (blocked) {
      for (const d of [-1,1]) outline([{x:c.x-width,y:c.y-d*.55},{x:c.x+width,y:c.y+d*.55}],alert,6);
      return;
    }
    const direction = arriving ? -1 : 1;
    const offset = reduced ? 0 : direction * Math.min(.40,age / 55);
    for (const y of [-.32,.32]) {
      const cy = c.y + y + offset;
      const points = [{x:c.x-width,y:cy-direction*.28},{x:c.x,y:cy+direction*.18},{x:c.x+width,y:cy-direction*.28}];
      outline(points,ink,split ? 9 : 7);
      outline(points,paper,split ? 5 : 3);
    }
  }

  function floor(arena: Arena, tick: number) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (job.wet && !reduced) {
      const wet = job.wet;
      for (const item of arena.items) {
        const speed = Math.hypot(item.vx,item.vy);
        if (item.delivered || !FURNITURE[item.kind].rolls || speed < .012 || item.z > 0 || carryMode(arena,item) === 'carried') continue;
        if (item.x < wet.x || item.x > wet.x+wet.w || item.y < wet.y || item.y > wet.y+wet.h) continue;
        const dir = { x:item.vx/speed, y:item.vy/speed };
        const track = Math.min(1.05,speed * 12);
        ctx.globalAlpha = .64;
        for (const sign of [-1,1]) {
          const x = item.x - dir.y * sign * item.h * .34;
          const y = item.y + dir.x * sign * item.h * .34;
          outline([{x,y},{x:x-dir.x*track,y:y-dir.y*track}],paper,3);
        }
      }
    }
    const transfer = eventsOf(arena).findLast(e => e.kind === 'blocked' || e.kind === 'transfer');
    if (job.lift && transfer && tick-transfer.tick < 54) {
      ctx.globalAlpha = Math.min(1, (54-tick+transfer.tick) / 12);
      const entryCenter = center(job.lift.entry);
      const exitCenter = center(job.lift.exit);
      const fromEntry = Math.hypot(transfer.x-entryCenter.x,transfer.y-entryCenter.y) <=
        Math.hypot(transfer.x-exitCenter.x,transfer.y-exitCenter.y);
      const source = fromEntry ? job.lift.entry : job.lift.exit;
      const destination = fromEntry ? job.lift.exit : job.lift.entry;
      sill(source,false,false,tick-transfer.tick);
      sill(destination,true,transfer.kind === 'blocked',tick-transfer.tick);
    }
    ctx.restore();
  }

  function front(arena: Arena, tick: number) {
    ctx.save();
    ctx.lineCap = 'round';
    // Mark the exact corner that made contact. Repeated pushing does not move the mark.
    const impact = eventsOf(arena).findLast(e => e.kind === 'impact');
    if (impact && tick-impact.tick < 21) {
      const p = project(impact.x,impact.y,.45);
      const age = Math.max(0,tick-impact.tick);
      const length = reduced ? 11 : 7 + age * .44;
      ctx.globalAlpha = Math.min(1,(21-age)/8);
      ctx.strokeStyle = brass;
      ctx.lineWidth = split ? 5 : 4;
      for (const angle of [-2.5,-1.6,-.7]) {
        ctx.beginPath();
        ctx.moveTo(p.x+Math.cos(angle)*7,p.y+Math.sin(angle)*7);
        ctx.lineTo(p.x+Math.cos(angle)*(7+length),p.y+Math.sin(angle)*(7+length));
        ctx.stroke();
      }
    }
    if (stage === 6) {
      const piano = arena.items.find(item => item.kind === 'piano' && !item.delivered);
      const unlock = eventsOf(arena).findLast(e => e.kind === 'unlock');
      const miss = eventsOf(arena).findLast(e => e.kind === 'miss');
      const blocked = piano && miss && tick-miss.tick < 48 &&
        Math.hypot(piano.x-miss.x,piano.y-miss.y) < piano.w + 1;
      const target = blocked ? arena.items.find(item => item.kind === 'table' && !item.delivered) :
        unlock && tick-unlock.tick < 48 ? piano : undefined;
      if (target) {
        const pos = project(target.x,target.y,1);
        ctx.globalAlpha = 1;
        ctx.lineWidth = 4;
        ctx.strokeStyle = brass;
        ctx.beginPath();
        ctx.arc(pos.x,pos.y,split ? 25 : 18,0,circle);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  return { floor, front };
}
