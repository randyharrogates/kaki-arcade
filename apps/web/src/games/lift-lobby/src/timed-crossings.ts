import type { Stage } from './stages';
import type { Solid } from './volume';

interface Crossing {
  kind:'grille'|'hatch';
  x:number;
  y:number;
  width:number;
  period:number;
}
const laundry:Crossing={kind:'grille',x:10.225,y:2.65,width:2.20,period:480};
const cookline:Crossing={kind:'hatch',x:18.15,y:0,width:2.10,period:360};

export function crossingFor(stage:Pick<Stage,'id'>) {
  if(stage.id===1) return laundry;
  if(stage.id===9) return cookline;
  return undefined;
}

/** Long dwells give a loaded crew time to clear. Three disappearing lamps warn before closing. */
export function crossingPhase(gate:Crossing,clock:number) {
  const phase=clock%gate.period/gate.period;
  const leg=phase<.30 ? (phase-.14)/.16 : (.86-phase)/.16;
  const travel=Math.min(1,Math.max(0,leg));
  const open=travel*travel*(3-2*travel);
  const lamps=phase<.30||phase>=.70 ? 0 : Math.ceil(3*Math.min(1,(.70-phase)/.23));
  return {open,lamps};
}

/** Overhead track and drum remain solid when the moving leaf retracts. */
export function crossingLintel(gate:Crossing):Solid {
  const grille=gate.kind==='grille';
  return {x:gate.x,y:gate.y,w:grille?.26:gate.width+.23,h:grille?gate.width+.23:.26,
    angle:0,z:grille?1.67:2.4,height:.23};
}

export function crossingBody(gate:Crossing,clock:number):Solid {
  const {open}=crossingPhase(gate,clock);
  if(gate.kind==='grille') {
    // Slats nest into the north jamb; an almost-open grille still has a solid leading edge.
    const extent=.06+(gate.width-.06)*(1-open);
    return {x:gate.x,y:gate.y-gate.width/2+extent/2,w:.16,h:extent,angle:0,z:0,height:1.67};
  }
  // All but the bottom bar rolls onto the overhead drum. Tall thrown loads may strike the soffit.
  const z=2.29*open;
  return {x:gate.x,y:gate.y,w:gate.width,h:.16,angle:0,z,height:2.4-z};
}
