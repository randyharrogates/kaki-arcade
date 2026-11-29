import { bodyOf, bounds, inside, overlaps, pointInside } from './geometry';
import type { Body } from './geometry';
import type { Arena, Load, Mover } from './rules';
import { fallHazard, type FallHazard } from './fall-sites';
import type { Point, Stage } from './stages';
import { verticalSpan } from './volume';

export const FALL_TICKS=75;
export { fallHazard, type FallHazard } from './fall-sites';
export interface Fall {
  since:number;
  fromZ:number;
  origin:Point;
  lip:Point;
}
type Entity=Mover|Load;
type Clear=(body:Body & {z:number},except:number)=>boolean;
function footprint(entity:Entity):Body {
  return 'kind' in entity ? entity : {x:entity.x,y:entity.y,w:.54,h:.54,angle:0};
}

function startFall(entity:Entity,previous:Point,hazard:FallHazard,tick:number) {
  const {x,y,w,h}=hazard.rect, body=bounds(footprint(entity));
  // Rescue to the approach side of the cutout. Use the preceding simulation
  // position to disambiguate corner entries and the load extents to clear the lip.
  const sides=[
    {gap:Math.abs(previous.x-x),x:x-body.dx-.30,y:entity.y},
    {gap:Math.abs(previous.x-(x+w)),x:x+w+body.dx+.30,y:entity.y},
    {gap:Math.abs(previous.y-y),x:entity.x,y:y-body.dy-.30},
    {gap:Math.abs(previous.y-(y+h)),x:entity.x,y:y+h+body.dy+.30},
  ];
  const side=sides.reduce((a,b)=>a.gap<=b.gap?a:b);
  entity.fall={since:tick,fromZ:entity.z??0,origin:{x:entity.x,y:entity.y},lip:{x:side.x,y:side.y}};
}

function releaseLoad(arena:Arena,load:Load) {
  for (const mover of arena.movers) if(mover.holding===load.id) mover.holding=null;
  load.holders=[];load.vx=load.vy=load.vz=0;
  delete load.pass;
  delete load.snag;
  delete load.lowering;
}

function rescue(entity:Entity,fall:Fall,hazard:FallHazard,arena:Arena,stage:Stage,clear:Clear) {
  const shape=footprint(entity), hole=bodyOf(hazard.rect);
  const room=stage.rooms.find(r=>pointInside(fall.lip,r)) ?? stage.rooms.find(r=>pointInside(hole,r));
  if(!room) return;
  const place=(p:Point)=>{
    const body={...shape,x:p.x,y:p.y,z:0,pitch:0,roll:0};
    if (!inside(body,room) || overlaps(body,hole) || !clear(body,'kind' in entity?entity.id:-1)) return false;
    if (arena.movers.some(m=>m!==entity && !m.fall && overlaps(body,footprint(m)))) return false;
    entity.x=p.x;entity.y=p.y;entity.z=0;
    if ('kind' in entity) {entity.pitch=0;entity.roll=0;}
    delete entity.fall;
    return true;
  };
  // A second rescue or parked sofa may occupy the first spot. Search the same
  // room, admitting only sites that contain the entire oriented load.
  if(place(fall.lip))return;
  for(let ring=1;ring<=5;ring++)for(let i=-ring;i<=ring;i++){
    if(place({x:fall.lip.x+i*.60,y:fall.lip.y-ring*.60}) || place({x:fall.lip.x+i*.60,y:fall.lip.y+ring*.60})) return;
    if(Math.abs(i)<ring && (place({x:fall.lip.x-ring*.60,y:fall.lip.y+i*.60}) || place({x:fall.lip.x+ring*.60,y:fall.lip.y+i*.60})))return;
  }
  if(place(hazard.recovery))return;
  for(let y=room.y+.35;y<room.y+room.h;y+=.55)for(let x=room.x+.35;x<room.x+room.w;x+=.55)
    if(place({x,y}))return;
}

function updateFall(entity:Entity,hazard:FallHazard,arena:Arena,stage:Stage,tick:number,clear:Clear) {
  const fall=entity.fall;
  if(!fall)return;
  const age=tick-fall.since;
  if(age>=FALL_TICKS) {rescue(entity,fall,hazard,arena,stage,clear);return;}
  const cx=hazard.rect.x+hazard.rect.w/2,cy=hazard.rect.y+hazard.rect.h/2;
  const dx=cx-fall.origin.x,dy=cy-fall.origin.y,len=Math.hypot(dx,dy);
  const drift=Math.min(1,len===0?0:Math.min(.55,age*.035)/len);
  entity.x=fall.origin.x+dx*drift;entity.y=fall.origin.y+dy*drift;
  entity.z=Math.max(-hazard.depth,fall.fromZ-.0045*(age+1)*(age+1));
}

export function stepFalls(old:Arena,arena:Arena,stage:Stage,tick:number,clear:Clear) {
  const hazard=fallHazard(stage);
  if(!hazard) return;
  for(const [i,mover] of arena.movers.entries()) {
    if(!mover.fall && pointInside(mover,hazard.rect)) {
      startFall(mover,old.movers[i]??mover,hazard,tick);
      const load=mover.holding===null?undefined:arena.items[mover.holding];
      if(load)releaseLoad(arena,load);
    }
  }
  for(const load of arena.items) {
    if(load.delivered) continue;
    if(!load.fall && pointInside(load,hazard.rect) && (load.holders.length || verticalSpan(load).lo<=.04 && load.vz<=0)) {
      startFall(load,old.items[load.id]??load,hazard,tick);
      releaseLoad(arena,load);
    }
    updateFall(load,hazard,arena,stage,tick,clear);
  }
  for(const mover of arena.movers) updateFall(mover,hazard,arena,stage,tick,clear);
}
