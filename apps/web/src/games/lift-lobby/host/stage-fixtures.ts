import {makeWeddingWing} from './wedding-wing';
import { makeStockHoist } from './stock-hoist';
import { trafficBody, trafficClock, trafficRoutes, type TrafficRoute } from '../src/traffic';
import { fallHazard } from '../src/falls';
import { secretDoor } from '../src/secret-rooms';
import { upperStorey } from '../src/upper-storey';
import { roofControl, roofFlight, staircase } from '../src/stairs';
import { balconyMouth, laundryStairs, receivingMat } from '../src/balcony';
import type { Stage } from '../src/stages';
import type { Arena } from '../src/types';
import { add, type Queue } from './gpu';
import { lowerYard } from './floor-opening';
import { makeTimedCrossing } from './timed-crossings';
import { makeServiceEquipment } from './service-equipment';
import { makeTransforms, type Vector } from './transforms';

const {basis,rod}=makeTransforms();
const ink:Vector=[.12,.18,.20], zinc:Vector=[.57,.68,.69], paint:Vector=[.15,.43,.42];
const amber:Vector=[.93,.64,.19], cream:Vector=[.97,.89,.70], wood:Vector=[.59,.35,.19];
const rust:Vector=[.70,.25,.16], green:Vector=[.24,.50,.26], plum:Vector=[.45,.24,.41];

// Static scenery has a separate GPU instance buffer from the moving cart bodies.
const fixed='route-block';
function frame(q:Queue,mesh:string,x:number,y:number,dx:number,dy:number,base=0) {
  const point=(along:number,across:number,z:number)=>({x:x+dx*along-dy*across,y:y+dy*along+dx*across,z:base+z});
  return {
    box(a:number,b:number,z:number,l:number,w:number,h:number,colour:Vector) {
      add(q,mesh,basis([dx*l,dy*l,0],[-dy*w,dx*w,0],[0,0,h],point(a,b,z)),colour);
    },
    bar(a:number,b:number,z:number,c:number,d:number,top:number,r:number,colour:Vector) {
      add(q,mesh,rod(point(a,b,z),point(c,d,top),r),colour);
    }
  };
}

function addLane(q:Queue,route:TrafficRoute) {
  const x=route.end.x-route.start.x,y=route.end.y-route.start.y,length=Math.hypot(x,y);
  const f=frame(q,fixed,route.start.x,route.start.y,x/length,y/length);
  const margin=route.h/2+.08, start=-route.w/2, end=length+route.w/2;
  const paintZ=route.theme==='freight'?.17:.094;
  // Open dashed sides show the sweep. Chevron pairs point inward at the stops.
  const count=Math.max(3,Math.round((end-start)/.95)),pitch=(end-start)/count;
  for(const side of [-1,1]) for(let i=0;i<count;i++) {
    const a=start+(i+.5)*pitch;
    f.box(a,side*margin,paintZ,pitch*.28,.069,.008,ink);
    f.box(a,side*margin,paintZ+.012,pitch*.24,.045,.006,amber);
  }
  for(const [tip,sign] of [[start,1],[end,-1]] as const) for(const side of [-1,1])
    f.bar(tip,side*margin*.70,paintZ+.011,tip+.28*sign,0,paintZ+.011,.049,cream);
}

function addDrop(q:Queue,job:Stage) {
  const hazard=fallHazard(job);
  if(!hazard) return;
  const {rect,depth}=hazard,hx=rect.w/2,hy=rect.h/2,pit=hazard.kind==='pit';
  const surface=frame(q,fixed,rect.x+hx,rect.y+hy,1,0);
  const shadow:Vector=[.075,.10,.13],concrete:Vector=[.33,.40,.43],timber:Vector=[.39,.23,.17];
  if(!pit && hazard.openCorner) {
    const world=frame(q,fixed,0,0,1,0),cx=rect.x+hx,cy=rect.y+hy,corner=hazard.openCorner;
    const bed:Vector=[.30,.37,.35],beam:Vector=[.32,.22,.17];
    // Picture a loading platform with the near corner torn away. The lower work yard runs
    // out through that corner; it has no front or side wall across its open mouth.
    const areas=lowerYard(job);
    for(const area of [rect,...areas]) {
      const x=area.x+area.w/2, y=area.y+area.h/2;
      world.box(x,y,-depth-.04,area.w/2,area.h/2,.04,bed);
    }
    function deckEdge(ax:number,ay:number,bx:number,by:number) {
      const length=Math.hypot(bx-ax,by-ay);
      if(length<=0) return;
      const edge=frame(q,fixed,ax,ay,(bx-ax)/length,(by-ay)/length);
      edge.box(length/2,0,-.13,length/2,.085,.21,timber);
      edge.box(length/2,0,.095,length/2,.12,.034,cream);
      const spans=Math.max(1,Math.round(length/1.35));
      for(let i=0;i<=spans;i++){
        const x=i*length/spans;
        edge.box(x,0,-depth/2,.072,.10,depth/2,beam);
        if(i<spans) edge.bar(x,0,-.44,x+length/spans,0,-depth+.18,.064,wood);
      }
      edge.box(length/2,0,-depth*.66,length/2,.057,.055,wood);
    }
    const right=cx+hx,bottom=cy+hy;
    deckEdge(rect.x,rect.y,right,rect.y);
    deckEdge(right,rect.y,right,bottom);
    deckEdge(rect.x,rect.y,rect.x,corner.y);
    deckEdge(right,bottom,corner.x,bottom);
    // Thin ends of the surviving platform continue along the building's outdoor walls.
    const apron=areas[0];
    if(apron) deckEdge(apron.x,corner.y,rect.x,corner.y);
    const boulevard=areas[1];
    if(boulevard) deckEdge(corner.x,bottom,corner.x,Math.min(job.field.y+job.field.h,boulevard.y+boulevard.h));
    // Low sleepers cast shadows on the yard floor below the overhanging timbers.
    for(const x of [-.9,.2,1.3]) surface.box(x,-.14,-depth+.074,.083,hy*.58,.072,beam);
    return;
  }
  surface.box(0,0,-depth-.04,hx,hy,.04,shadow);
  for(const sign of [-1,1]) {
    surface.box(sign*(hx+.028),0,-depth/2,.028,hy,depth/2,concrete);
    surface.box(0,sign*(hy+.028),-depth/2,hx+.056,.028,depth/2,concrete);
    surface.box(sign*(hx+.035),0,.047,.10,hy+.13,.063,ink);
    surface.box(0,sign*(hy+.035),.047,hx-.066,.10,.063,ink);
    for(let i=0;i<5;i++){
      surface.box(sign*(hx+.035),(i-2)*hy*.41,.118,.09,hy*.102,.012,amber);
      surface.box((i-2)*hx*.40,sign*(hy+.035),.118,hx*.095,.09,.012,amber);
    }
    for(const level of [.40,.72]) {
      surface.box(sign*(hx-.025),0,-depth*level,.045,hy,.042,ink);
      surface.box(0,sign*(hy-.025),-depth*level,hx-.065,.045,.042,ink);
    }
  }
  if(job.id===2) {
    // Copper-lined bean hopper narrows toward its discharge throat.
    for(const side of [-1,1]) for(const y of [-hy*.62,0,hy*.62])
      surface.bar(side*hx,y,-.35,side*hx*.24,y*.55,-depth+.12,.072,rust);
    surface.box(0,0,-depth+.06,hx*.3,hy*.4,.05,ink);
  } else if(job.id===5) {
    // Cable bundles run down both sides to the service trough.
    for(const sign of [-1,1]) for(const y of [-hy*.55,hy*.55])
      surface.bar(sign*(hx-.11),y,-.18,sign*(hx-.11),y,-depth+.15,.074,plum);
    surface.box(0,0,-depth+.08,hx*.8,hy*.23,.08,ink);
  } else if(job.id===9) {
    for(let i=0;i<5;i++) surface.bar(-hx*.78,hy*(i-2)*.33,-depth+.30,hx*.78,hy*(i-2)*.33,-depth+.30,.060,zinc);
    surface.box(0,hy-.08,-depth*.5,hx*.58,.06,.18,paint);
  } else for(let i=0;i<7;i++) surface.box((i-3)*hx*.24,0,-depth+.03,.031,hy*.66,.035,zinc);
  surface.bar(-hx+.12,-hy+.12,-.32,-hx+.12,-hy+.12,-depth+.18,.083,rust);
}

function addStaircase(q:Queue,job:Stage,s=staircase(job)) {
  if(!s) return;
  const f=frame(q,fixed,s.x,s.y,s.dx,s.dy),depth=s.run/s.steps,height=s.rise/s.steps,half=s.width/2;
  for(let i=0;i<s.steps;i++) {
    const top=height*(i+1),a=(i+.5)*depth;
    f.box(a,0,top/2,depth/2,half,top/2,i%2?zinc:paint);
    f.box(i*depth+.035,0,top+.006,.037,half,.009,cream);
  }
  f.box(s.run+s.landing/2,0,s.rise/2,s.landing/2,half,s.rise/2,paint);
  f.box(s.run+s.landing/2,0,s.rise-.025,s.landing/2,half+.013,.028,zinc);
  const rear=s.run+s.landing,edge=half-.042,roof=s===laundryStairs ? undefined : roofFlight(job);
  for(const sign of [-1,1]) {
    const b=edge*sign;
    // One continuous banister over the flight and landing. Leave the low entrance clear.
    f.bar(depth,b,height+.72,s.run,b,s.rise+.72,.032,wood);
    const handoffSide=job.id===10 && s!==laundryStairs && sign===1;
    if (!handoffSide && s.dx*sign!==roof?.dy) f.bar(s.run,b,s.rise+.72,rear,b,s.rise+.72,.032,wood);
    for(const [a,z] of [[depth,height],[s.run/2,s.rise/2],[s.run,s.rise],[rear,s.rise]] as const)
      f.box(a,b,z+.355,.026,.026,.355,ink);
  }
  f.bar(rear,-edge,s.rise+.72,rear,edge,s.rise+.72,.032,wood);
}

function addRoofFlight(scenery:Queue,solid:Queue,job:Stage) {
  const s=roofFlight(job);
  if(!s) return;
  const f=frame(scenery,fixed,s.x,s.y,s.dx,s.dy,s.base);
  const half=s.width/2,step=s.run/s.steps,end=s.run+s.landing;
  const colour=job.id===2?rust:paint, deck=job.id===2?wood:zinc;
  for(let i=0;i<s.steps;i++){
    const top=s.rise*(i+1)/s.steps;
    f.box(step*(i+.5),0,top-.035,step/2,half,.035,deck);
    if(i%3===0) f.box(step*i+.012,0,top+.013,.018,half,.012,cream);
  }
  for(let i=0;i<5;i++)
    f.box(s.run+s.landing*(i+.5)/5,0,s.rise-.055,s.landing*.093,half,.055,deck);
  for(const side of [-1,1]){
    const b=side*half;
    f.bar(0,b,-.03,s.run,b,s.rise-.03,.061,colour);
    f.bar(0,b,.79,s.run,b,s.rise+.79,.043,colour);
    f.bar(s.run,b,s.rise+.79,end,b,s.rise+.79,.043,colour);
    for(const fraction of [0,.5,1])
      f.box(fraction*s.run,b,fraction*s.rise+.37,.032,.032,.39,ink);
    f.box(end,b,s.rise+.36,.035,.035,.42,ink);
  }
  f.bar(end,-half,s.rise+.79,end,half,s.rise+.79,.043,colour);
  const pad=roofControl(s);
  const panel=frame(scenery,fixed,pad.x,pad.y,s.dx,s.dy,pad.z);
  panel.box(.15,.64,.45,.095,.16,.45,colour);
  if(job.id===2) {
    // Exhaust hood and copper flue behind the inspection switch.
    panel.box(.22,-.42,.33,.16,.19,.31,ink);
    panel.box(.22,-.42,.84,.095,.11,.23,zinc);
    panel.box(.22,-.42,1.11,.18,.18,.044,wood);
  } else {
    // Pipework and pressure dial on the roof water pump.
    panel.box(.22,-.35,.23,.17,.22,.20,paint);
    panel.bar(.22,-.34,.40,.22,-.34,.81,.078,zinc);
    panel.bar(.22,-.34,.81,.22,-.03,.81,.078,zinc);
  }
  return (arena:Arena,tick:number)=>{
    const light=frame(solid,'block',pad.x,pad.y,s.dx,s.dy,pad.z);
    light.box(.04,.64,.76,.026,.095,.093,tick<(arena.forceReliefUntil??0)?green:amber);
  };
}

/** Open-grate upper working floors above the sorting hall and rehearsal stage.
    The occupied corner cuts away separately in each crew's camera. */
function gallery(scenery:Queue,solid:Queue,stage:Stage) {
  const storey=upperStorey(stage);
  if (!storey) return;
  const {room,rise,stairs}=storey;
  const g=frame(scenery,fixed,room.x,room.y,1,0),post=stage.id===3?paint:plum;
  const slats=Math.ceil(room.w/.34),pitch=room.w/slats;
  for(const s of stairs) {
    const f=frame(scenery,fixed,s.x,s.y,s.dx,s.dy);
    const steps=Math.ceil(rise/.18),run=s.run/steps;
    for(let i=0;i<steps;i++) {
      const top=rise*(i+1)/steps;
      f.box((i+.5)*run,0,top-.045,run/2,s.width/2,.045,stage.id===3?zinc:wood);
      if(i%3===0) f.box(i*run+.015,0,top+.002,.022,s.width/2,.009,cream);
    }
    for (const side of [-1,1]) {
      const b=side*(s.width/2+.02);
      if(s.width<1) {
        // The narrow prompt stair leaves both sides open for the wider gong.
        f.bar(0,b,.026,s.run,b,rise+.026,.026,amber);
        continue;
      }
      f.bar(0,b,.09,s.run,b,rise+.09,.065,post);
      f.bar(0,b,.72,s.run,b,rise+.72,.035,post);
      for(const fraction of [.02,.5,.98])
        f.box(fraction*s.run,b,fraction*rise+.39,.025,.025,.34,ink);
    }
  }
  for(const x of [.12,room.w-.12]) for(const y of [.12,room.h-.12]) {
    g.box(x,y,rise/2,.069,.069,rise/2,post);
    g.box(x,y,.11,.14,.14,.11,zinc);
  }
  // Bolt the far edge into the building. A low fascia keeps the open loading edge visible.
  for(const y of [0,room.h]) g.box(room.w/2,y,rise-.12,room.w/2,.068,.11,post);
  for(const x of [0,room.w]) g.box(x,room.h/2,rise-.12,.068,room.h/2,.11,post);
  // The two back rails keep cargo on the gallery. Leave the near edge as
  // a loading lip so a throw has a clear run to the receiver's floor.
  for(const height of [.32,.72]) {
    g.bar(.09,.09,rise+height,room.w-.09,.09,rise+height,.034,post);
    g.bar(.09,.09,rise+height,.09,room.h-.09,rise+height,.034,post);
  }
  for(const x of [.09,room.w/2,room.w-.09]) g.box(x,.09,rise+.36,.032,.032,.36,zinc);
  for(const y of [room.h/2,room.h-.09]) g.box(.09,y,rise+.36,.032,.032,.36,zinc);
  const lane=stage.id===3?room.w*.32:room.w*.88;
  for(const distance of [.70,1.30]) for(const side of [-1,1])
    g.bar(lane+side*.22,room.h-distance-.17,rise+.025,lane,room.h-distance+.12,rise+.025,.037,amber);
  const background=frame(scenery,fixed,room.x+.4,room.y+.18,1,0,rise);
  if(stage.id===3) {
    // Bank of sorting pigeonholes behind the parcel crew.
    background.box(1.55,0,.54,1.56,.14,.54,paint);
    for(let column=0;column<6;column++) for(let row=0;row<2;row++)
      background.box(.26+column*.51,.145,.31+row*.49,.19,.015,.13,ink);
  } else {
    // Rows of stage-light lenses hang from the prompt-side fly rail.
    background.box(1.85,0,.69,1.9,.06,.06,wood);
    for(let i=0;i<5;i++) {
      background.box(.3+i*.71,0,.48,.16,.18,.16,ink);
      background.box(.3+i*.71,.185,.47,.115,.015,.11,amber);
    }
  }
  return (arena:Arena)=>{
    // Open the deck above the crew on the lower storey. An orthographic ray
    // intersects the gallery slightly in front of the mover on the TV.
    const below=arena.movers.filter(m=>(m.z??0)<rise-1.6);
    const f=frame(solid,'block',room.x,room.y,1,0);
    for(let i=0;i<slats;i++) {
      const x=(i+.5)*pitch;
      for(let section=0;section<3;section++) {
        const depth=room.h/3, y=(section+.5)*depth;
        if(below.some(m=>Math.abs(m.x+.83-room.x-x)<1.30 && Math.abs(m.y+2.05-room.y-y)<depth/2+1.65)) continue;
        f.box(x,y,rise-.045,pitch*.39,depth/2-.012,.045,i%4===0?post:(stage.id===3?zinc:wood));
      }
    }
  };
}
function cart(q:Queue,route:TrafficRoute,clock:number) {
  const body=trafficBody(route,clock), x=body.x,y=body.y,dx=Math.cos(body.angle),dy=Math.sin(body.angle);
  const f=frame(q,'block',x,y,dx,dy,body.z), r=frame(q,'round',x,y,dx,dy,body.z);
  const l=body.w/2,w=body.h/2,h=route.height,deck=h*.24;
  for(const a of [-1,1]) for(const b of [-1,1])
    r.box(a*l*.72,b*w*.79,deck*.48,deck*.50,w*.13,deck*.49,ink);
  f.box(0,0,deck,l,w,h*.048,ink);
  f.box(0,0,deck+.037,l*.95,w*.96,.036,amber);
  const base=deck+.073, available=h-base;
  for(const b of [-1,1]) f.bar(-l*.88,b*w*.80,deck,-l*.88,b*w*.80,h*.94,.032,zinc);
  f.bar(-l*.88,-w*.80,h*.94,-l*.88,w*.80,h*.94,.041,ink);
  const load=(z:number)=>base+available*z;
  switch(route.theme) {
    case 'flowers':
    case 'produce': {
      f.box(.04*l,0,load(.22),l*.76,w*.89,available*.22,wood);
      for(const side of [-1,1]) f.box(.04*l,side*w*.91,load(.37),l*.78,.028,.041,cream);
      for(const a of [-.36,.35]) for(const b of [-.44,.44]) {
        if(route.theme==='flowers') {
          f.bar(a*l,b*w,load(.4),a*l,b*w,load(.83),.026,green);
          r.box(a*l,b*w,load(.82),l*.22,w*.32,available*.18,plum);
        } else r.box(a*l,b*w,load(.58),l*.27,w*.38,available*.24,a*b>0?green:rust);
      }
      break;
    }
    case 'coffee':
    case 'dishes':
      for(const side of [-1,1]) {
        const a=side*l*.34;
        if(route.theme==='coffee') {
          r.box(a,0,load(.44),l*.28,w*.71,available*.46,zinc);
          r.box(a,0,load(.91),l*.11,w*.22,available*.075,ink);
        } else for(let i=0;i<4;i++) r.box(a,0,load(.13+i*.21),l*.31,w*.76,available*.093,i%2?cream:zinc);
      }
      break;
    case 'files':
    case 'scenery':
      for(let i=0;i<4;i++) {
        const a=(i-1.5)*l*.39,tall=available*(.77+i*.07);
        f.box(a,0,base+tall/2,l*.14,w*.78,tall/2,route.theme==='scenery'?(i%2?plum:rust):(i%2?paint:wood));
        f.box(a,w*.79,base+tall*.67,l*.085,.012,tall*.10,cream);
      }
      break;
    case 'laundry':
    case 'linen':
      f.box(0,0,load(.40),l*.79,w*.86,available*.40,route.theme==='linen'?paint:plum);
      for(const b of [-1,1]) f.box(0,b*w*.875,load(.72),l*.81,.028,.038,zinc);
      for(const a of [-.46,0,.46]) r.box(a*l,0,load(.81),l*.25,w*.78,available*.18,cream);
      break;
    case 'parcel':
    case 'freight':
      for(const a of [-.35,.39]) {
        const tall=available*(a<0?1:.65);
        f.box(a*l,0,base+tall/2,l*.32,w*.84,tall/2,route.theme==='freight'?paint:wood);
        f.box(a*l,0,base+tall+.008,.034,w*.85,.011,cream);
        f.box(a*l,w*.85,base+tall/2,.034,.014,tall/2,cream);
      }
  }
}

/** Job 3 hides an archive behind a tambour. The backlot has a bolted stage-flat portcullis. */
function secretPassage(job:Stage,solid:Queue) {
  const secret=secretDoor(job);
  if(!secret) return;
  const {gate,room,exit,relic}=secret,archive=job.id===3;
  const x=gate.x+gate.w/2,y=gate.y+gate.h/2,w=gate.w/2,thick=gate.h/2;
  const door=frame(solid,'block',x,y,1,0);
  const back=frame(solid,'block',room.x,room.y,1,0);
  const palette=archive?paint:plum,edge=archive?zinc:wood;
  return (arena:Arena,tick:number,reduced:boolean)=>{
    const discovered=arena.secretOpenedAt!==undefined;
    const slide=discovered?(reduced?1:Math.min(1,Math.max(0,(tick-(arena.secretOpenedAt??tick))/18))):0;
    const lintel=1.97,base=slide*(lintel-.12);
    for(const sign of [-1,1]) door.box(sign*w,0,1.0,.047,thick+.05,1,edge);
    door.box(0,0,lintel+.075,w+.082,thick+.085,.085,ink);
    const panel=(lintel-base)/2;
    door.box(0,0,base+panel,w-.035,thick,panel,palette);
    if(archive) {
      for(let i=1;i<=5;i++) {
        const z=base+i*.32;
        if(z<lintel) door.box(0,0,z,w-.036,thick+.022,.018,zinc);
      }
    } else {
      for(const a of [-.7,-.3,.3,.7]) door.box(a*w,0,base+panel,.028,thick+.025,panel,ink);
      if(base+.45<lintel) door.box(0,0,base+.45,w-.037,thick+.04,.04,wood);
    }
    if(base+.9<lintel) {
      door.box(0,0,base+.90,w*.17,thick+.08,.12,amber);
      door.box(0,0,base+.91,.025,thick+.09,.06,ink);
    }
    if(!discovered) return;
    const middle=room.w/2,half=room.h/2;
    back.box(middle,half,-.055,middle,half,.08,archive?paint:ink);
    // Flush tiles preserve the entire collision footprint and leave the collection pad accessible.
    const tiles=4;
    for(let i=0;i<tiles;i++) for(let j=0;j<tiles;j++) {
      const a=room.w*(i+.5)/tiles,b=room.h*(j+.5)/tiles;
      back.box(a,b,.025,middle/tiles-.021,half/tiles-.021,.008,
        archive?((i+j)%2?zinc:cream):((i+j)%2?plum:wood));
    }
    for(const side of [0,room.h]) {
      const height=side===0?.65:.16;
      back.box(middle,side,height/2,middle,.054,height/2,edge);
      back.box(middle,side,height,middle,.07,.026,amber);
    }
    for(const side of [0,room.w]) back.box(side,half,.10,.052,half,.10,edge);
    if(archive) {
      // A bank of recessed letter slots runs along the low back wall.
      for(let i=0;i<6;i++) {
        const x=(i+.5)*room.w/6,span=room.w/12-.05;
        back.box(x,.05,.40,span,.055,.19,paint);
        back.box(x,.112,.44,span*.68,.018,.023,ink);
        back.box(x,.116,.32,.068,.021,.032,amber);
      }
    } else {
      for(let i=0;i<7;i++) back.box((i+.5)*room.w/7,0,.83,.22,.075,.16,plum);
      // A painted opera dragon mask hangs above the backlot vault seal.
      const mask=frame(solid,'round',room.x+middle,room.y,1,0);
      mask.box(0,.08,1.11,.40,.13,.40,rust);
      for(const side of [-1,1]) {
        back.bar(middle+side*.21,.10,1.33,middle+side*.37,.10,1.63,.045,amber);
        mask.box(side*.15,.20,1.16,.075,.032,.065,cream);
        mask.box(side*.15,.228,1.16,.034,.018,.041,ink);
      }
      mask.box(0,.21,.99,.16,.06,.10,amber);
    }
    // Two floor chevrons identify the return pad. The seal's silhouette survives small split views.
    const pad=frame(solid,'block',exit.x,exit.y,1,0);
    pad.box(0,0,.048,.47,.43,.014,ink);
    for(const offset of [-.18,.12]) for(const side of [-1,1])
      pad.bar(-.20*side,offset+.12,.082,0,offset-.10,.082,.044,cream);
    if(!arena.secretFound) {
      const token=frame(solid,'block',relic.x,relic.y,1,0);
      token.box(0,0,.067,.39,.39,.036,edge);
      token.box(0,0,.22,.24,.24,.14,palette);
      token.box(0,0,.38,.27,.27,.038,amber);
      token.bar(-.17,0,.58,0,0,.81,.047,amber);
      token.bar(0,0,.81,.17,0,.58,.047,amber);
      token.bar(.17,0,.58,0,0,.43,.047,amber);
      token.bar(0,0,.43,-.17,0,.58,.047,amber);
    }
  };
}

/** Static floor markings and rails are uploaded once. The obstacle always shows its collision position. */
export function makeStageFixtures(scenery:Queue,solid:Queue,job:Stage) {
  const routes=trafficRoutes(job);
  for(const route of routes) addLane(scenery,route);
  addStaircase(scenery,job);
  const roof=addRoofFlight(scenery,solid,job);
  if(job.id===10) {
    addStaircase(scenery,job,laundryStairs);
    const mark=frame(scenery,fixed,0,0,1,0);
    for(const [cx,cy,z] of [[balconyMouth.x,balconyMouth.y,balconyMouth.z+.08],[receivingMat.x,receivingMat.y,.083]] as const) {
      mark.box(cx,cy,z,.64,.48,.014,paint);
      for(const side of [-1,1]) {
        mark.box(cx+side*.60,cy,z+.022,.033,.48,.012,cream);
        mark.bar(cx,cy-.19,z+.044,cx+side*.27,cy+.08,z+.044,.045,amber);
      }
    }
  }
  addDrop(scenery,job);
  const stock=makeStockHoist(scenery,solid,job.id);
  const reveal=secretPassage(job,solid);
  const crossing=makeTimedCrossing(scenery,solid,job);
  const wing=job.id===6 ? makeWeddingWing(scenery,solid) : undefined;
  const upper=gallery(scenery,solid,job);
  const equipment=makeServiceEquipment(scenery,solid,job);
  return (arena:Arena,tick:number,reduced=false)=>{
    for(const [index,route] of routes.entries()) cart(solid,route,trafficClock(arena,index,arena.finishTick??tick));
    crossing?.(trafficClock(arena,routes.length,arena.finishTick??tick),reduced);
    stock?.(arena);
    reveal?.(arena,tick,reduced);
    upper?.(arena);
    roof?.(arena,tick);
    wing?.(arena,arena.finishTick??tick);
    equipment(arena,tick,reduced);
  };
}
