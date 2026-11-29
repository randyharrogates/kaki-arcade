import {districtActionPoint,districtPose} from '../src/district-machines';
import {districtFor} from '../src/districts';
import type {Arena} from '../src/rules';
import type {Stage} from '../src/stages';
import {brass,districtPalette,districtParts,iron,mint,porcelain,steel,type DistrictParts} from './district-art';
import {addDistrictFloor} from './district-floor';
import type {Queue} from './gpu';
import type {Vector} from './transforms';

const wood:Vector=[.61,.40,.23],rose:Vector=[.81,.38,.45], leaf:Vector=[.23,.49,.34];
const terracotta:Vector=[.75,.36,.18],cream:Vector=[.93,.82,.60];

/** Physical mounting for each route. Cables hang over the cargo; sleepers, pipe flanges
 * and receiving mats stay at floor level, leaving the mover's usable aisle visible. */
function layTrack(p:DistrictParts,id:number,length:number,paint:Vector) {
  if(id===1||id===8) {
    const top=id===8?2.75:2.05;
    for(const x of [0,length]) {
      for(const y of [-.9,.9]) p.box(x,y,top/2,.12,.12,top,paint);
      p.box(x,0,top,.24,2.03,.17,wood);
    }
    for(const y of [-.55,.55]) p.box(length/2,y,top,length,.047,.052,iron);
  } else if(id===7) {
    p.box(length/2,0,.039,length,.55,.075,steel);
    for(let x=.8;x<length;x+=1.45) {
      p.box(x,0,.097,.15,.70,.07,iron);
      p.box(x,0,.14,.06,.53,.045,brass);
    }
  } else if(id===3 || id===10) {
    for(let x=0;x<=length;x+=.85) p.box(x,0,.023,.17,1.45,.047,id===10?wood:steel);
    for(const y of [-.54,.54]) p.box(length/2,y,.068,length+.45,.073,.09,iron);
    if(id===3) for(let x=.35;x<length;x+=.47) p.box(x,0,.065,.12,.95,.07,steel);
  } else if(id===6) {
    p.box(length/2,0,.013,length,1.55,.025,rose);
    for(const y of [-.65,.65]) p.box(length/2,y,.032,length,.068,.028,cream);
    for(const x of [0,length]) {
      for(const side of [-1,1]) {
        p.box(x,side*1.34,.79,.13,.13,1.58,paint);
        p.bar(x,side*1.34,1.57,x,side*.70,2.10,.13,leaf);
      }
      p.box(x,0,2.11,.15,1.47,.12,cream);
    }
  } else {
    const marks=Math.ceil(length/1.5);
    for(let i=0;i<marks;i++) for(const y of [-.64,.64])
      p.box((i+.5)*length/marks,y,.025,.68,.087,.049,paint);
  }
  for(const x of [0,length]) {
    // Four inset corners keep the floor colour visible in the pickup bay.
    for(const sx of [-1,1]) for(const sy of [-1,1]) {
      p.box(x+sx*.78,sy*.79,.09,.40,.10,.05,brass);
      p.box(x+sx*.93,sy*.63,.09,.10,.41,.05,brass);
    }
  }
}

function equipment(p:DistrictParts,id:number,paint:Vector,progress:number,cycle:number,freight:boolean,claimed:boolean) {
  const drum=(x:number,y:number,z:number,d:number,h:number,tint:Vector,roll=0)=>{
    p.shape('machined-drum',x,y,z,d,d,h,tint,0,0,roll);
  };
  switch(id) {
    case 1: {
      // A canvas sling descends from the overhead trolley to the ground-loading cradle.
      // The real carton is carried at floor height between the two straps.
      p.box(0,0,2.02,1.20,1.17,.09,wood);
      for(const side of [-1,1]) {
        p.bar(0,side*.55,2.04,-.52,side*.67,.09,.052,iron);
        p.bar(0,side*.55,2.04,.52,side*.67,.09,.052,iron);
        p.box(0,side*.67,.10,1.29,.12,.15,wood);
      }
      p.box(0,0,.025,1.28,1.34,.05,paint);
      if(freight||claimed)break;
      p.box(0,0,1.32,.92,.91,.085,wood);
      for(const x of [-.32,0,.32])
        p.shape('hanging-linen',x,0,1.35,.30,.32,.70,x===0?paint:porcelain,Math.PI/2+Math.sin(cycle)*.10,0,.05);
      break;
    }
    case 2:
      drum(0,0,.19,1.56,.30,paint);drum(0,0,.42,1.39,.19,terracotta);
      for(let j=0;j<6;j++) {
        const angle=cycle+j*Math.PI/3;
        p.box(.32*Math.cos(angle),.32*Math.sin(angle),.54,.65,.09,.08,cream,angle);
      }
      drum(0,0,.56,.27,.12,steel);
      break;
    case 3:
      p.box(0,0,freight?.026:.19,1.35,1.15,freight?.052:.23,paint);
      if(freight||claimed)break;
      p.shape('round',0,0,.59,.89,.72,.79,cream,0,.18);
      p.box(.09,0,.89,.46,.39,.13,terracotta,.24);
      p.box(-.13,.26,.67,.36,.15,.24,porcelain,0,-.19);
      break;
    case 4:
      p.box(0,0,.14,1.67,1.30,.25,wood);
      if(claimed)break;
      for(const y of [-.31,.31]) {
        p.box(0,y,.45,1.34,.56,.45,paint);
        for(const x of [-.42,0,.42])
          p.shape('round',x,y,.65,.37,.34,.31,y<0?brass:terracotta);
      }
      break;
    case 5:
      p.box(0,0,.18,1.46,1.16,.32,paint);
      if(!claimed)for(let i=0;i<4;i++) p.box(0,0,.36+i*.065,1.12,.89,.055,i%2===0?steel:porcelain);
      for(const y of [-.49,.49]) p.box(0,y,.75,.13,.11,.80,iron);
      p.box(0,0,1.16,.21,1.17,.13,paint);
      p.box(0,0,.75+.20*Math.cos(cycle),.79,.82,.12,brass);
      break;
    case 6:
      p.box(0,0,freight?.026:.33,1.85,1.48,freight?.052:.27,paint);
      for(const x of [-.62,.62]) for(const y of [-.49,.49]) {
        drum(x,y,.18,.34,.15,iron,Math.PI/2);
        p.shape('round',x,y,.57,.67,.53,.35,leaf);
        p.shape('round',x,y,.76,.39,.39,.31,rose);
      }
      if(!freight&&!claimed)p.box(0,0,.65,.88,.83,.46,cream);
      for(const y of [-.39,.39]) p.bar(-.49,y,.9,.49,y,.9,.08,brass);
      break;
    case 7:
      p.shape('round',0,0,.16,1.1,.69,.27,paint);
      for(const x of [-.35,0,.35]) p.box(x,0,.26,.13,.75,.10,mint);
      break;
    case 8: {
      const rise=progress*.32;
      for(const y of [-.55,.55]) p.bar(0,y,2.74,0,y,1.68+rise,.052,iron);
      p.box(0,0,1.71+rise,.14,1.68,.11,brass);
      if(claimed)break;
      p.shape('hanging-linen',0,0,1.69+rise,1.56,.85,.99,paint,Math.PI/2);
      p.shape('round',.085,0,1.21+rise,.11,.55,.44,brass);
      break;
    }
    case 9:
      drum(0,0,.19,1.32,.24,paint);
      if(claimed)break;
      for(let i=0;i<3;i++) {
        drum(0,0,.38+i*.18,1.04,.16,wood);
        drum(0,0,.45+i*.18,1.09,.034,brass);
      }
      drum(0,0,.84,1.03,.081,cream);drum(0,0,.91,.21,.105,iron);
      for(let i=0;i<3;i++) {
        const steam=(cycle/(2*Math.PI)+i/3)%1,r=.17+.22*steam;
        p.shape('round',.19*Math.sin(cycle+i),.05,1.02+.85*steam,r,r,r*.76,porcelain);
      }
      break;
    case 10:
      // The tram deck is flush so riders' feet remain visible at the real simulated height.
      p.box(0,0,.035,1.97,1.64,.07,paint);
      for(const y of [-.72,.72]) {
        p.box(0,y,.17,1.82,.105,.065,brass);
        for(const x of [-.66,.66]) drum(x,y,.089,.24,.13,iron,Math.PI/2);
      }
      p.box(-.76,0,.30,.14,1.44,.32,paint);
      p.box(-.76,0,.50,.19,1.49,.09,wood);
      break;
  }
}

export function makeDistrictMachinery(scenery:Queue,solid:Queue,stage:Stage) {
  const district=districtFor(stage),{work,exit,control}=district;
  const dx=exit.x-work.x,dy=exit.y-work.y,angle=Math.atan2(dy,dx);
  const {paint}=districtPalette(stage.id);
  addDistrictFloor(scenery,stage,district);
  const fixed=districtParts(scenery,work,angle,true);
  layTrack(fixed,stage.id,Math.hypot(dx,dy),paint);
  const pedestal=districtParts(scenery,control,angle,true);
  pedestal.box(0,0,.055,1.45,1.15,.11,iron);
  pedestal.box(0,0,.13,1.29,1.01,.05,brass);
  pedestal.box(.12,0,.18,.50,.60,.10,paint);
  return (arena:Arena,tick:number,reduced:boolean)=>{
    const pose=districtPose(stage,arena,tick);
    const p=districtParts(solid,control,angle);
    const tilt=pose.step%2===1?.30:-.30;
    p.bar(.13,0,.19,.13+tilt,0,.80,.12,steel);
    p.box(.13+tilt,0,.82,.17,.55,.18,pose.phase==='claimed'?iron:terracotta);
    // Place a steady lamp and contrasting pair of floor chevrons at the actual action
    // location, including the sorter's halfway diversion and the remote release controls.
    if(pose.phase!=='claimed') {
      const cue=districtParts(solid,districtActionPoint(stage,arena),angle);
      const tint=pose.phase==='idle'||pose.target?mint:brass;
      for(const side of [-1,1]) {
        cue.bar(-.43,side*.98,.105,.02,side*.69,.105,.14,tint);
        cue.bar(.02,side*.69,.105,.46,side*.98,.105,.14,tint);
      }
      cue.shape('round',-.62,0,.23,.34,.34,.30,tint);
    }

    const moving=districtParts(solid,{x:work.x+dx*pose.progress,y:work.y+dy*pose.progress},angle);
    // Pilot instruments continue to idle while awaiting the first operator; an empty
    // drum turns slowly, laundry stirs and steam vents. Reduced motion freezes those details.
    const cycle=reduced || pose.phase==='ready'||pose.phase==='claimed' ? 0 :
      pose.active?(tick%120)*Math.PI/60:(tick%260)*Math.PI/130;
    const hasLoad=!!arena.districtMachine?.startedWithFreight || arena.districtMachine?.freight!==undefined;
    equipment(moving,stage.id,paint,pose.progress,cycle,hasLoad,pose.phase==='claimed');
    if(stage.id===4||stage.id===7) {
      p.shape('machined-drum',-.25,-.35,.58,.72,.72,.12,porcelain,0,0,-Math.PI/3.5);
      const needle=-.8+pose.progress*1.6+.12*Math.sin(cycle);
      p.bar(-.25,-.31,.59,-.25+.25*Math.sin(needle),-.22,.59+.21*Math.cos(needle),.048,iron);
    }
  };
}
