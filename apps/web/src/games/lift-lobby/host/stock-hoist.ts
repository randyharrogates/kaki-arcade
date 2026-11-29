import {add,type Queue} from './gpu';
import {makeTransforms,type Vector} from './transforms';
import {hoistPosition} from '../src/stock-hoist';
import {stockFeed,stockBay,stockHardware,stockRailZ} from '../src/stock-hoist-site';
import type {Arena} from '../src/rules';

const {pose,rod}=makeTransforms();
const hatch:Vector=[.91,.64,.18], iron:Vector=[.19,.24,.25], enamel:Vector=[.22,.47,.43];
export function makeStockHoist(scenery:Queue,motion:Queue,stageId:number) {
  if(stageId!==2)return;
  const beam=(q:Queue,a:{x:number;y:number;z:number},b:typeof a,r:number,colour:Vector)=> { add(q,q===scenery?'route-block':'block',rod(a,b,r),colour); };
  const box=(q:Queue,p:{x:number;y:number;z:number},w:number,d:number,h:number,colour:Vector)=> { add(q,q===scenery?'route-block':'block',pose(p,0,0,0,w/2,d/2,h/2),colour); };
  for(const fixture of stockHardware){
    const h=fixture.height??0;
    add(scenery,'route-block',pose({...fixture,z:(fixture.z??0)+h/2},fixture.angle,0,0,fixture.w/2,fixture.h/2,h/2),iron);
  }
  for(const pad of [stockFeed,stockBay]){
    // Painted corner brackets keep the passage clear for ordinary stair carries.
    for(const dx of [-1,1])for(const dy of [-1,1]){
      const z=pad.z+.06,x=pad.x+dx*.70,y=pad.y+dy*.63;
      box(scenery,{x:x-dx*.16,y,z},.37,.09,.025,hatch);
      box(scenery,{x,y:y-dy*.15,z},.09,.35,.025,hatch);
    }
  }
  return (arena:Arena)=>{
    const stock=arena.stockHoist;
    const p=hoistPosition(stock?.step??0);
    const x=p.x+(stock?.offsetX??0), y=p.y+(stock?.offsetY??0),hookZ=p.z+.96;
    box(motion,{x:p.x,y:p.y,z:stockRailZ-.11},.40,.41,.27,hatch);
    for(const sign of [-1,1]){
      beam(motion,{x:p.x+sign*.13,y:p.y,z:stockRailZ-.15},{x:x+sign*.32,y,z:hookZ},.024,iron);
      box(motion,{x:x+sign*.32,y,z:hookZ-.08},.09,.16,.22,hatch);
    }
    box(motion,{x,y,z:hookZ},.73,.15,.11,stock?.blocked?hatch:enamel);
  };
}
