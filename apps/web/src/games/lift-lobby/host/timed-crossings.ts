import {crossingBody,crossingFor,crossingPhase} from '../src/timed-crossings';
import type {Stage} from '../src/stages';
import {add,type Queue} from './gpu';
import {makeTransforms,type Vector} from './transforms';

const {pose}=makeTransforms();
const dark:Vector=[.16,.22,.23], bamboo:Vector=[.68,.50,.28], cream:Vector=[.96,.84,.59];
const steel:Vector=[.55,.69,.71], amber:Vector=[.97,.62,.13], mint:Vector=[.32,.78,.53];

export function makeTimedCrossing(scenery:Queue,solid:Queue,stage:Stage) {
  const gate=crossingFor(stage);
  if(!gate) return;
  const grille=gate.kind==='grille',height=grille?1.67:2.4;
  const box=(q:Queue,across:number,along:number,z:number,w:number,d:number,h:number,colour:Vector)=>{
    const point={x:gate.x+(grille?along:across),y:gate.y+(grille?across:along),z};
    add(q,q===scenery?'route-block':'block',pose(point,0,0,0,(grille?d:w)/2,(grille?w:d)/2,h/2),colour);
  };
  const end=gate.width/2+.06;
  for(const sign of [-1,1]) {
    box(scenery,sign*end,0,height/2,.11,.22,height,dark);
    // The dotted threshold stays visible from both approaches, including lower-detail panes.
    for(let i=-2;i<=2;i++) box(scenery,i*.36,sign*.27,.075,.22,.12,.035,amber);
  }
  box(scenery,0,0,height+.115,gate.width+.23,.26,.23,grille?bamboo:steel);
  return (clock:number,reduced:boolean)=>{
    const body=crossingBody(gate,clock);
    const {lamps,open}=crossingPhase(gate,clock);
    if(grille) {
      const edge=-gate.width/2;
      for(let i=0;i<8;i++) box(solid,edge+(i+.5)*body.h/8,0,height/2,body.h/12,.13,height,bamboo);
      for(const z of [.36,1.19]) box(solid,edge+body.h/2,0,z,body.h,.16,.073,dark);
      box(solid,edge+body.h-.016,0,height/2,.032,.17,height,cream);
    } else {
      const z=body.z??0,h=body.height??0;
      box(solid,0,0,z+h/2,body.w,.12,h,steel);
      for(let offset=.22;offset<h;offset+=.26) box(solid,0,0,z+offset,body.w,.16,.035,cream);
      box(solid,0,0,z+.04,body.w,.18,.08,dark);
    }
    // Count down by extinguishing individual bulbs. The cue has no flashes or particles.
    for(let i=0;i<3;i++) {
      const lit=i<lamps;
      box(solid,(i-1)*.32,0,height+.13,.21,.28,lit?.14:.07,lit?(lamps===3?mint:amber):dark);
    }
    if(open>.995) {
      // Floor lights flow toward dispatch. Reduced motion holds all three lit;
      // the overhead lamp count and narrow threshold remain readable in either view.
      const sweep=(clock%90)/90;
      for(let i=0;i<3;i++) {
        const glow=reduced ? 1 : .5+.5*Math.cos(2*Math.PI*(sweep-i/3));
        box(solid,0,-.56+i*.56,.072,.44,.15,.028,[.20+glow*.20,.48+glow*.35,.38+glow*.22]);
      }
    }
  };
}
