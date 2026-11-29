import type {Arena,Load,Mover} from './rules';
import {overlaps} from './geometry';
import {heightOf} from './volume';
import {signal} from './feedback';
import {stockFeed,stockBay} from './stock-hoist-site';

const liftZ=4.35, raiseTicks=30,rollTicks=84,lowerTicks=64;
export const hoistTicks=raiseTicks+rollTicks+lowerTicks;
export interface StockHoist {
  item:number;
  step:number;
  offsetX:number;
  offsetY:number;
  reversing?:boolean;
  returning?:boolean;
  blocked?:boolean;
}
export function hoistPosition(step:number) {
  if(step>=hoistTicks) return stockBay;
  const phase=(start:number,span:number)=>Math.max(0,Math.min(1,(step-start)/span));
  const raised=phase(0,raiseTicks),travel=phase(raiseTicks,rollTicks),down=phase(raiseTicks+rollTicks,lowerTicks);
  return {x:stockFeed.x+(stockBay.x-stockFeed.x)*travel,y:stockFeed.y+(stockBay.y-stockFeed.y)*travel,
    z:stockFeed.z+(liftZ-stockFeed.z)*raised-liftZ*down};
}
function atControl(mover:Mover) {
  return [stockFeed,stockBay].some(p=>Math.hypot(mover.x-p.x,mover.y-p.y)<1.5 && Math.abs((mover.z??0)-p.z)<.18);
}
function stockAtFeed(item:Load) {
  return !item.delivered && !item.fall && (item.kind==='crate'||item.kind==='box') &&
    Math.hypot(item.x-stockFeed.x,item.y-stockFeed.y)<=.52;
}
function readyStock(arena:Arena) {
  return arena.items.find(item=>stockAtFeed(item) && !item.holders.length && !item.lowering &&
    !item.vx&&!item.vy&&!item.vz&&!item.pitch&&!item.roll && Math.abs(item.z-stockFeed.z)<.025 &&
    !arena.items.some(other=>other.id!==item.id&&!other.delivered && other.z>item.z+.05 && other.z<=item.z+heightOf(item)+.08 && overlaps(item,other)));
}
export function stockHint(stageId:number,arena:Arena,mover:Mover,held:Load|undefined) {
  if(stageId!==2 || !atControl(mover)) return;
  if(held) return stockAtFeed(held) ? 'Drop the stock on the striped hoist mark' : undefined;
  if(arena.stockHoist?.returning) {
    if(Math.hypot(mover.x-stockBay.x,mover.y-stockBay.y)<1.5) return undefined;
    return 'Hoist hook returning upstairs';
  }
  if(arena.stockHoist?.blocked) return 'Hoist blocked · clear the path or Use to reverse';
  if(arena.stockHoist?.reversing) return 'Stock returning to the roastery';
  if(arena.stockHoist) return 'Stock in transit · collect at the bay';
  if(readyStock(arena)) return 'Use to send stock to the loading bay';
  if(Math.hypot(mover.x-stockFeed.x,mover.y-stockFeed.y)<1.5) return 'Place a crate or carton on the hoist mark';
  return undefined;
}
export function startStock(stageId:number,arena:Arena,mover:Mover,tick:number) {
  if(stageId!==2 || !atControl(mover)) return false;
  const trip=arena.stockHoist;
  if(trip){
    if(!trip.blocked || trip.returning) return false;
    arena.stockHoist={...trip,reversing:!trip.reversing,blocked:false};
    return true;
  }
  const item=readyStock(arena);
  if(!item) return false;
  arena.stockHoist={item:item.id,step:0,offsetX:item.x-stockFeed.x,offsetY:item.y-stockFeed.y};
  signal(arena,tick,'lift',item,null,item.id,0,undefined,item.z);
  return true;
}
/** Advance the same hook and freight one tick. A blocked hook holds its last safe pose. */
export function advanceStock(arena:Arena,tick:number,clearance:(load:Load)=>boolean) {
  const active=arena.stockHoist;
  if(!active) return;
  if(active.returning) {
    if(active.step<=3) delete arena.stockHoist;
    else arena.stockHoist={...active,step:active.step-3};
    return;
  }
  const cargo=arena.items[active.item];
  if(!cargo) return;
  const step=Math.max(0,active.step+(active.reversing?-1:1)),p=hoistPosition(step);
  const candidate={...cargo,x:p.x+active.offsetX,y:p.y+active.offsetY,z:p.z};
  if(!clearance(candidate)) {arena.stockHoist={...active,blocked:true};return;}
  cargo.x=candidate.x; cargo.y=candidate.y; cargo.z=candidate.z;
  arena.stockHoist={...active,step,blocked:false,returning:step===hoistTicks};
  if(step===0) delete arena.stockHoist;
  if(step===0 || step===hoistTicks)signal(arena,tick,'land',cargo,null,cargo.id,0,undefined,cargo.z);
}
