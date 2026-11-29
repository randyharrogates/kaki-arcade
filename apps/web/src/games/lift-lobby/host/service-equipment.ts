import { drainControl, equipmentActive, printBelt, printControl } from '../src/service-equipment';
import type { Arena } from '../src/rules';
import type { Stage } from '../src/stages';
import { add, type Queue } from './gpu';
import { makeTransforms, type Vector } from './transforms';

const {pose}=makeTransforms();
const dark:Vector=[.14,.19,.20], metal:Vector=[.57,.65,.64], yellow:Vector=[.92,.64,.19];
const dry:Vector=[.67,.62,.52], green:Vector=[.22,.72,.38], red:Vector=[.74,.23,.12];

export function makeServiceEquipment(scenery:Queue,solid:Queue,job:Stage) {
  if(job.id!==5 && job.id!==7) return () => undefined;
  const box=(q:Queue,x:number,y:number,z:number,w:number,h:number,depth:number,c:Vector,yaw=0)=>{
    add(q,q===scenery?'route-block':'block',pose({x,y,z},yaw,0,0,w/2,h/2,depth/2),c);
  };
  const print=job.id===5,control=print ? printControl : drainControl;
  if(print) {
    const belt=printBelt;
    const cy=belt.y+belt.h/2;
    box(scenery,belt.x+belt.w/2,cy,.035,belt.w,belt.h,.058,dark);
    for(let x=belt.x+.14;x<belt.x+belt.w;x+=.29)box(scenery,x,cy,.071,.13,belt.h-.12,.06,metal);
    for(const y of [belt.y,belt.y+belt.h])box(scenery,belt.x+belt.w/2,y,.074,belt.w,.052,.085,yellow);
  } else {
    box(scenery,control.x,control.y,.035,.95,.72,.06,dark);
    for(let x=-.36;x<=.37;x+=.12)box(scenery,control.x+x,control.y,.072,.047,.65,.065,metal);
  }
  // A foot switch and an illuminated stem mark the interaction point at TV scale.
  box(scenery,control.x,control.y+.46,.065,.49,.36,.13,yellow);
  box(scenery,control.x,control.y+.52,.23,.24,.15,.34,dark);
  return (arena:Arena,tick:number,reduced:boolean)=>{
    const now=arena.finishTick ?? tick,active=equipmentActive(arena,now);
    box(solid,control.x,control.y+.52,active ? .38 : .44,.34,.26,.12,active?green:red);
    if(print) {
      const phase=active&&!reduced?(now%60)/60:0;
      for(let i=0;i<5;i++) {
        const x=printBelt.x+.15+(i+phase)*1.49, y=printBelt.y+printBelt.h/2;
        for(const sign of [-1,1])box(solid,x,y+sign*.13,.112,.40,.053,.023,yellow,-sign*.60);
      }
    } else if(active && job.wet) {
      // The exported puddle highlights rise to .14 m. Cover them while the pump holds the apron dry.
      const apron=job.wet;
      box(solid,apron.x+apron.w/2,apron.y+apron.h/2,.143,apron.w,apron.h,.008,dry);
      for(let i=1;i<=3;i++) {
        const y=apron.y+i*apron.h/4;
        box(solid,apron.x+apron.w/2,y,.152,apron.w,.055,.008,metal);
        box(solid,apron.x+.28,y,.157,.40,.26,.018,green);
      }
    }
  };
}
