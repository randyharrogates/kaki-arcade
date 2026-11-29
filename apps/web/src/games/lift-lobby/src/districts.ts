import type { Point, Rect, Stage } from './stages';

type Edge = 'north' | 'south' | 'east';
type Position = readonly [across:number, outward:number];
type RoomPlan = readonly [name:string, across:number, outward:number, width:number, depth:number];
type FixturePlan = readonly [kind:string, across:number, outward:number, width:number, depth:number, height:number];
interface Plan {
  name:string;
  edge:Edge;
  start:number;
  rooms:readonly RoomPlan[];
  fixtures:readonly FixturePlan[];
  control:Position;
  work:Position;
  exit:Position;
}

// Local metres. The depth axis always points away from the old loading floor.
// A room starting at depth zero joins that floor across its full shared edge.
const plans:readonly Plan[] = [
  {
    name:'Washhouse courts', edge:'north', start:8,
    rooms:[['Laundry alley',-2,0,5,17],['Drying yard',-8,17,24,9],['Linen return',7,0,5,17]],
    fixtures:[['wash-trough',-7,21,5,1.2,.85],['linen-locker',11,21,3,1.6,1.5]],
    control:[-1,16],work:[.5,20],exit:[.5,3],
  },
  {
    name:'Coffee drying terraces', edge:'south', start:5,
    rooms:[['Sack passage',-2,0,5,7],['Bean exchange',-2,7,23,7],['Cooling gallery',10,14,11,12],['Roast dispatch',3,21,7,5]],
    fixtures:[['bean-bin',4,7.7,4.2,1.4,.95],['roast-hopper',16.8,19,2.3,3,1.5]],
    control:[11,17],work:[13.5,22],exit:[13.5,9],
  },
  {
    name:'Postal marshalling yard', edge:'east', start:3.5,
    rooms:[['North infeed',-2,0,4.5,9],['Mail van return',7,0,3.5,9],['Sorting concourse',-2,9,12.5,8],['West sorting spur',-10,17,13,12],['East sorting spur',5.5,17,12,10]],
    fixtures:[['pigeonholes',-8.8,20,3,1.4,1.45],['parcel-rack',12.7,20,3.4,1.4,1.2]],
    control:[-1.5,15],work:[.3,23],exit:[.3,6],
  },
  {
    name:'Wholesale auction hall', edge:'north', start:7,
    rooms:[['Weighbridge approach',-2.5,0,6,6],['Auction floor',-11,6,26,17],['Buyers’ gallery',-7,23,18,5]],
    fixtures:[['produce-island',-7.8,10,4.4,2.1,1.05],['produce-island',6.5,10,4.4,2.1,1.05],['auction-rostrum',-7,20,3.6,1.2,.82],['market-barrier',5,19,6,.75,.8]],
    control:[2.5,17],work:[0,21],exit:[0,4],
  },
  {
    name:'Bindery and proofing rooms', edge:'south', start:6.5,
    rooms:[['Delivery throat',-2.5,0,5,7],['Proofing suite',-12,7,14.5,8],['Press room',-12,15,22,9],['Bindery return',6,5,4,10],['Paper store',2.5,5,3.5,4]],
    fixtures:[['paper-reel',-9.5,9,2.4,1.7,1.12],['binding-table',-8,19,4.2,1.2,.9],['proof-table',4,21,3.5,.9,.85]],
    control:[-3,16.5],work:[0,20],exit:[0,8],
  },
  {
    name:'Procession gardens', edge:'north', start:5,
    rooms:[['Bridal walk',-2,0,4,18],['Arrival court',2,0,8,5],['Procession aisle',10,0,5,18],['Ceremony lawn',-5,18,23,10]],
    fixtures:[['flower-bed',-3.5,22,3,2,.72],['flower-bed',3,21,5,2,.72],['floral-plinth',15,23,1.5,1.5,1.1]],
    control:[10.6,16.8],work:[12.5,23],exit:[12.5,3],
  },
  {
    name:'Flood-control works', edge:'north', start:15.6,
    rooms:[['Pump walk',-2.6,0,5.2,7],['Intake apron',-12,7,14.6,9],['Sump passage',-12,16,5,9],['Pump chamber',-12,25,23,8],['Service bypass',4,12,7,13],['Valve bridge',2.6,12,1.4,4]],
    fixtures:[['pressure-vessel',-8,9,2.4,2,1.45],['pipe-bank',-3,30.3,7.5,1.1,.9]],
    control:[-8.2,24],work:[-9.4,28],exit:[-9.4,12],
  },
  {
    name:'Scenery fly tower', edge:'east', start:3.5,
    rooms:[['Scene dock',-2,0,5,7],['Flying stage',-8,7,20,11],['Prompt wing',-8,18,6,12],['Counterweight wing',5,18,7,12],['Fly crossover',-2,25,7,5]],
    fixtures:[['scenery-rack',-6,9,3.4,1.5,1.65],['counterweights',8,21,2.5,2,1.6]],
    control:[-5,24],work:[7,26],exit:[7,10],
  },
  {
    name:'Steamer production line', edge:'south', start:7,
    rooms:[['Kitchen pass',-2.5,0,5.5,7],['Prep line',-13,7,16,7],['Steam line',-13,14,8,14],['Plating floor',-5,21,16,7],['Return aisle',7,0,4,21]],
    fixtures:[['prep-bench',-7,8.3,4.2,1.3,.86],['bamboo-stack',-11.5,17,1.3,2.4,1.1],['service-counter',-1,25,4.6,1,.95]],
    control:[-7.1,17.2],work:[-8.6,24],exit:[-8.6,10],
  },
  {
    name:'Estate tramway', edge:'north', start:5,
    rooms:[['Resident platform',-2,0,5,8],['Tram depot',-7,8,16,7],['Track bed',-5,15,6,17],['Terminal platform',-10,32,18,8],['Garden walk',5,15,4,17]],
    fixtures:[['platform-seat',-5.5,9,2.5,.85,.78],['ticket-booth',3.2,35,2.8,2.4,1.65],['parcel-bin',-8.5,36,2,1.2,1.05]],
    control:[-3.8,31.5],work:[-2,35],exit:[-2,11],
  },
];

export interface FreightDistrict {
  name:string;
  directions:string;
  entrance:Point;
  doorways:Rect[];
  rooms:Stage['rooms'];
  fixtures:(Rect & {height:number})[];
  control:Point;
  work:Point;
  exit:Point;
}

function buildDistrict(plan:Plan):FreightDistrict {
  const point=([u,v]:Position):Point=>plan.edge==='east' ? {x:20+v,y:plan.start+u}
    : {x:plan.start+u,y:plan.edge==='north' ? -v : 14+v};
  function rect(u:number,v:number,w:number,h:number,tag:string):Rect {
    const a=point([u,v]), b=point([u+w,v+h]);
    return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y),tag};
  }
  return {
    name:plan.name,directions:'At the '+plan.edge+' edge of the loading floor',entrance:point([0,0]),
    rooms:plan.rooms.map(([name,u,v,w,h])=>({...rect(u,v,w,h,'freight-district'),name})),
    doorways:plan.rooms.filter(([, ,v])=>v===0).map(([,u,,w])=>rect(u,-.5,w,2,'district-doorway')),
    fixtures:plan.fixtures.map(([kind,u,v,w,h,height])=>({...rect(u,v,w,h,'district-'+kind),height})),
    control:point(plan.control),work:point(plan.work),exit:point(plan.exit),
  };
}
const districts=plans.map(buildDistrict);
export function districtFor(stage:Pick<Stage,'id'>):FreightDistrict {
  const district=districts[stage.id-1];
  if(!district) throw Error('Unknown freight district for job '+String(stage.id));
  return district;
}
