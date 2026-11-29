import type { Solid } from './volume';
import type { Stage } from './stages';

// Fixed, load-bearing components of the animated machines, measured from their
// mounting plate. Each row gives centre X/Y, width, depth, bottom and top.
type Component = readonly [x:number,y:number,w:number,h:number,bottom:number,top:number];
const structures:readonly (readonly Component[])[]=[
  // Bamboo laundry rack. Leave the space between the two posts open.
  [[-1.08,0,.094,.14,0,1.66],[1.08,0,.094,.14,0,1.66],[0,0,2.32,.104,1.578,1.682]],
  // Coffee roaster feet, barrel, cooling tray and feed hopper.
  [[-.68,0,.14,.50,0,.88],[.48,0,.14,.50,0,.88],[-.09,0,1.26,.70,.34,1.04],
    [.72,.01,.64,.64,.09,.40],[-.55,-.05,.22,.22,.91,1.21],[-.55,-.05,.50,.46,1.20,1.465]],
  // Conveyor frame, belt top and raised sorting hoods.
  [[0,-.03,2.24,.68,.02,.46],[0,0,2.04,.54,.435,.505],
    [-.99,-.03,.34,.70,.45,.82],[.99,-.03,.34,.70,.45,.82]],
  // Charcoal grill and cooking grate.
  [[0,0,2.18,.68,0,.40],[0,0,2.04,.58,.365,.435]],
  // Print press, roller housing and the two paper trays.
  [[0,0,2.06,.74,0,.48],[-.24,0,.84,.60,.40,.84],[-.84,0,.56,.64,.41,.53],[.70,0,.90,.62,.40,.50]],
  // Dressmaker's rotating stand and the solid centre of the dress form.
  [[0,-.03,.92,.70,0,.28],[0,-.03,.80,.62,.248,.352],
    [0,-.03,.52,.52,.31,1.19],[0,-.03,.30,.30,1.12,1.72]],
  // Wash-bay gantry. The brush travels underneath the fixed rail.
  [[-1.02,-.15,.134,.19,0,1.66],[1.02,-.15,.134,.19,0,1.66],[0,-.15,2.20,.24,1.55,1.73]],
  // Wayang stage uprights, lintel and painted backboard.
  [[-1.04,-.09,.148,.168,0,1.76],[1.04,-.09,.148,.168,0,1.76],
    [0,-.09,2.24,.20,1.695,1.805],[0,-.21,1.62,.074,.16,1.48]],
  // Dish return conveyor and its taller stainless wash hood.
  [[0,0,2.20,.70,0,.38],[0,0,1.04,.70,.38,1.08]],
  // Service-yard machine cabinet with a raised front porthole.
  [[0,0,1.36,.76,0,1.28],[0,.38,.58,.08,.31,.89]],
];
export function workshopSolids(stage:Stage):Solid[] {
  const anchor=stage.landmark;
  const c=Math.cos(anchor.angle),s=Math.sin(anchor.angle);
  return (structures[stage.id-1]??[]).map(([x,y,w,h,bottom,top])=>({
    x:anchor.x+c*x-s*(y-.21),y:anchor.y+s*x+c*(y-.21),w,h,
    angle:anchor.angle,z:.58+bottom,height:top-bottom,
  }));
}
