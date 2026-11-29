import type {Arena} from './rules';
import type {Point, Stage} from './stages';
import type {Solid} from './volume';

// The screen gathers toward the north end. Opening only shrinks its occupied
// footprint, so the switch is safe to use with a load against either face.
const track={x:10.6, north:2.4, travel:3.25, gathered:.34, depth:.80, height:1.40};
export const wingLatch={x:10.6,y:5.40};
export const wingOpeningTicks=48;

export function wingBody(openedAt:number|undefined,tick:number):Solid {
  const phase=openedAt===undefined ? 0 : Math.min(1,Math.max(0,(tick-openedAt)/wingOpeningTicks));
  const eased=phase*phase*(3-2*phase);
  const h=track.travel-(track.travel-track.gathered)*eased;
  return {x:track.x,y:track.north+h/2,w:track.depth,h,angle:0,height:track.height,z:0};
}

function atLatch(stage:Stage,arena:Arena,mover:Point) {
  return stage.id===6 && arena.wingOpenedAt===undefined && Math.hypot(mover.x-wingLatch.x,mover.y-wingLatch.y)<=1.25;
}

export function tablesCleared(arena:Arena) {
  return !arena.items.some(item=>item.kind==='table'&&!item.delivered);
}

export function wingHint(stage:Stage,arena:Arena,mover:Point) {
  if(!atLatch(stage,arena,mover)) return;
  return tablesCleared(arena) ? 'Use to open the piano passage' : 'Load the banquet tables to release the stage wing';
}

export function openWing(stage:Stage,arena:Arena,mover:Point,tick:number) {
  if(!atLatch(stage,arena,mover) || !tablesCleared(arena)) return false;
  arena.wingOpenedAt=tick;
  return true;
}
