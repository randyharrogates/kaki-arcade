import {wingBody,wingLatch,tablesCleared} from '../src/wedding-wing';
import type {Arena} from '../src/rules';
import {add,type Queue} from './gpu';
import {makeTransforms,type Vector} from './transforms';

const {pose}=makeTransforms();
const wine:Vector=[.53,.16,.23], rose:Vector=[.77,.36,.41], gold:Vector=[.94,.67,.32], sage:Vector=[.43,.82,.58];
export function makeWeddingWing(scenery:Queue,solid:Queue) {
  const block=(queue:Queue,x:number,y:number,z:number,w:number,h:number,depth:number,colour:Vector)=>{
    add(queue,queue===scenery?'route-block':'block',pose({x,y,z},0,0,0,w/2,h/2,depth/2),colour);
  };
  const closed=wingBody(undefined,0);
  for(let i=0;i<4;i++) block(scenery,closed.x,closed.y-1.15+i*.72,.055,1.0,.13,.028,gold);
  return (arena:Arena,tick:number)=>{
    const body=wingBody(arena.wingOpenedAt,tick);
    const near=body.y-body.h/2;
    for(let i=0;i<6;i++) {
      const position=near+(i+.5)*body.h/6;
      block(solid,body.x,position,.70,body.w*(i%2?.83:1),body.h/6,1.40,i%2?wine:rose);
      block(solid,body.x,position,1.31,body.w*.99,body.h/6,.09,gold);
    }
    if(arena.wingOpenedAt===undefined) {
      block(solid,wingLatch.x,wingLatch.y,1.44,.62,.20,.08,tablesCleared(arena)?sage:gold);
    }
  };
}
