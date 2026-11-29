import { add } from './gpu';
import type { Queue } from './gpu';
import { makeTransforms } from './transforms';
import type { Vector } from './transforms';
import type { Arena } from '../src/types';

export interface Landmark {x:number;y:number;angle:number}
const ink:Vector=[.16,.21,.23],brass:Vector=[.89,.65,.27],ivory:Vector=[.98,.91,.74];
const jade:Vector=[.21,.56,.48],teal:Vector=[.15,.40,.46],red:Vector=[.75,.24,.19];
const clay:Vector=[.72,.38,.21],rose:Vector=[.91,.57,.64],plum:Vector=[.37,.19,.33];
const steel:Vector=[.64,.71,.70],indigo:Vector=[.20,.34,.57],paper:Vector=[.95,.95,.88];
const tau=Math.PI*2,across=Math.PI/2;

/** Landmark coordinates are metres above the collidable built-in, with its front to local +Y. */
function mount(q:Queue,anchor:Landmark) {
  const {pose}=makeTransforms(),c=Math.cos(anchor.angle),s=Math.sin(anchor.angle);
  return (key:string,x:number,y:number,z:number,w:number,d:number,h:number,
    tint:Vector,yaw=0,pitch=0,roll=0)=>{
    const point={x:anchor.x+c*x-s*(y-.21),y:anchor.y+s*x+c*(y-.21),z:.58+z};
    add(q,key,pose(point,anchor.angle+yaw,pitch,roll,w,d,h),tint);
  };
}
type Part=ReturnType<typeof mount>;
const block='block',round='round',drum='machined-drum',cloth='hanging-linen';

function laundry(part:Part,t:number) {
  for(const x of [-1.08,1.08]) part(block,x,0,.83,.047,.07,.83,teal);
  part(round,0,0,1.63,1.16,.052,.052,brass);
  for(const [i,x] of [-.68,0,.68].entries()) {
    const swing=.17*Math.sin(t*.021+i*1.17)+.04*Math.sin(t*.047-i);
    part(cloth,x,.02,1.60,.28,.46,i===1?.57:.41,i===0?ivory:i===1?jade:rose,0,0,swing);
    for(const side of [-1,1]) part(block,x+side*.19,.02,1.63,.031,.046,.084,clay,0,0,.10*side);
  }
}
function roastery(part:Part,t:number) {
  const spin=t*.036;
  for(const x of [-.68,.48]) part(block,x,0,.44,.07,.25,.44,teal);
  part(drum,-.09,0,.69,.35,.35,.63,clay,0,across);
  for(const x of [-.63,.45]) part(drum,x,0,.69,.37,.37,.035,brass,0,across);
  for(let i=0;i<6;i++){
    const a=spin+i*tau/6;
    part(block,-.09,.35*Math.cos(a),.69+.35*Math.sin(a),.45,.024,.027,ink,0,0,a);
  }
  part(drum,.72,.01,.23,.32,.32,.14,steel);
  part(drum,.72,.01,.38,.26,.26,.02,clay);
  part(block,.72,.01,.43,.26,.032,.025,brass,-spin*.55);
  part(drum,-.55,-.05,1.06,.11,.11,.15,ink);
  part(round,-.55,-.05,1.28,.26,.24,.19,brass);
  part(drum,-.55,-.05,1.43,.25,.23,.035,clay);
  part(drum,-.55,-.05,1.47,.207,.192,.013,ink);
  part(drum,.31,.353,.86,.092,.092,.034,ivory,0,0,across);
  part(block,.31,.393,.87,.047,.008,.009,ink,0,-.5);
}
function mailroom(part:Part,t:number) {
  part(block,0,-.03,.24,1.12,.34,.22,teal);
  part(block,0,0,.47,1.02,.27,.035,ink);
  const phase=t/153;
  for(let i=0;i<3;i++) {
    const fraction=(phase+i/3)%1,x=-1+2*fraction;
    // A parcel rises from a feed hopper and descends behind the sorting hood.
    const reveal=Math.min(1,fraction*11,(1-fraction)*11),z=.45+.12*reveal;
    part(block,x,.01,z,.15,.16,.13,ivory);
    part(block,x,.01,z+.13,.035,.16,.01,clay);
  }
  for(const side of [-1,1]) {
    part(block,side*.99,-.03,.61,.16,.34,.16,steel);
    part(block,side*.99,-.03,.79,.17,.35,.03,jade);
  }
  const paddle=Math.sin(t/153*tau*3);
  part(block,.40,.17,.62,.055,.17,.065,brass,.50*paddle);
}
function satay(part:Part,t:number) {
  part(block,0,0,.20,1.09,.34,.20,ink);
  part(block,0,0,.40,1.02,.29,.035,clay);
  for(let i=0;i<6;i++) {
    const x=-.81+i*.325,twist=t*.026+i*.58;
    part(round,x,.064,.58,.023,.43,.023,brass);
    part(round,x,.37,.58,.042,.13,.041,ivory);
    for(const y of [-.19,-.035,.12]) {
      const offset=i%2?.018:-.016;
      part(round,x+offset*Math.cos(twist),y,.58-offset*Math.sin(twist),.105,.092,.068,clay,0,twist);
      part(round,x+.085*Math.cos(twist),y,.58-.085*Math.sin(twist),.024,.065,.045,red,0,twist);
      part(block,x+.10*Math.cos(twist),y-.014,.58-.10*Math.sin(twist),.006,.024,.030,ink,0,twist);
    }
  }
}
function printShop(part:Part,t:number) {
  part(block,0,0,.24,1.03,.37,.24,indigo);
  part(block,-.24,0,.62,.42,.30,.22,teal);
  for(const x of [-.66,.18]) part(drum,x,0,.61,.20,.20,.29,steel,0,0,across);
  part(block,-.84,0,.47,.28,.32,.037,brass,0,-.12);
  part(block,.70,0,.45,.45,.31,.028,steel,0,.085);
  const progress=(t/128)%1;
  const leaf=.25+.60*progress;
  part(block,leaf,0,.51+.067*Math.sin(progress*Math.PI),.27,.25,.012,paper,0,.09*progress);
  for(let n=0;n<3;n++) part(block,leaf+n*.10-.1,0,.526+.067*Math.sin(progress*Math.PI)-n*.009*progress,.026,.14,.008,[jade,rose,indigo][n]??ink,0,.09*progress);
  part(drum,-.25,.326,.61,.141,.141,.025,ink,0,0,across);
  part(block,-.25+.087*Math.cos(t*.037),.361,.61+.087*Math.sin(t*.037),.03,.02,.03,brass);
}
function bridal(part:Part,t:number) {
  const yaw=t*.009;
  part(drum,0,-.03,.14,.46,.35,.14,brass);
  part(drum,0,-.03,.30,.40,.31,.052,plum);
  part('pleated-skirt',0,-.03,.75,.39,.32,.44,rose,yaw);
  part(round,0,-.03,1.42,.24,.15,.30,ivory,yaw);
  for(const side of [-1,1]) part(round,side*.19*Math.cos(yaw),-.03+side*.19*Math.sin(yaw),
    1.47,.14,.12,.19,rose,yaw,.33*side);
  part(round,0,-.03,1.69,.11,.10,.13,brass);
  // A diagonal embroidered sash and front brooch make the rotation visible from above.
  part(block,-.137*Math.sin(yaw),-.03+.137*Math.cos(yaw),1.41,.045,.019,.22,plum,yaw,.45);
  part(round,-.16*Math.sin(yaw),-.03+.16*Math.cos(yaw),1.53,.057,.036,.057,brass,yaw);
}
function washBay(part:Part,t:number) {
  for(const x of [-1.02,1.02]) part(block,x,-.15,.83,.067,.095,.83,teal);
  part(block,0,-.15,1.64,1.1,.12,.09,brass);
  const x=.73*Math.sin(t*.020);
  part(block,x,-.15,1.50,.19,.16,.075,ink);
  part(drum,x,-.07,.91,.075,.075,.50,steel);
  for(let row=0;row<5;row++) {
    const z=.48+row*.165,colour=row%2===0?indigo:jade;
    part(drum,x,-.07,z,.225,.225,.095,colour);
    for(let strand=0;strand<4;strand++) {
      const yaw=t*.065+row*.48+strand*across;
      part(round,x+.20*Math.cos(yaw),-.07+.20*Math.sin(yaw),z-.018,.13,.07,.075,colour,yaw,.28);
    }
  }
}
function opera(part:Part,t:number,delivered:number,total:number) {
  for(const side of [-1,1]) {
    part(block,side*1.04,-.09,.88,.074,.084,.88,clay);
    part(block,side*1.04,-.09,1.82,.12,.12,.065,brass);
  }
  part(block,0,-.09,1.75,1.12,.10,.055,red);
  part(drum,.96,-.09,1.63,.13,.13,.075,brass,0,0,across);
  const open=.29+.35*(.5-.5*Math.cos(t*.018))+.12*delivered/Math.max(total,1);
  for(const side of [-1,1]) {
    const inner=side*open,outer=side*.97;
    part(cloth,(inner+outer)/2,0,1.65,Math.abs(outer-inner)/2,.56,.70,red);
    part(block,outer*.86,.03,.54,.082,.047,.075,brass);
  }
  // Painted sun flies upward against the blue scenery as the drapes part.
  part(block,0,-.21,.82,.81,.037,.66,indigo);
  part(drum,0,-.15,.75+.66*open,.23,.23,.027,brass,0,0,across);
}

function dishReturn(part:Part,t:number) {
  part(block,0,0,.20,1.1,.35,.18,steel);
  part(block,0,0,.40,1.09,.32,.022,ink);
  for(const side of [-1,1]) {
    part(block,side*.48,0,.72,.045,.35,.31,jade);
    part(block,side*.49,.31,.72,.047,.031,.24,teal);
  }
  part(block,0,0,1.02,.52,.35,.06,steel);
  part(block,0,.31,.86,.49,.033,.13,teal);
  // The loaded plate rack enters the spray hood, disappears and re-emerges at the exit.
  for(let i=0;i<8;i++) {
    const position=((t/168+i/8)%1)*2-.99;
    const exposed=Math.min(1,(1-Math.abs(position))*13);
    part(drum,position,0,.45,.19,.19,.023,paper,0,across*exposed);
  }
  part(round,.33,.354,.91,.032,.013,.031,Math.sin(t*.04)>.4?brass:jade);
}

function washer(part:Part,t:number) {
  part(block,0,0,.64,.68,.38,.64,paper);
  part(block,0,.377,1.12,.63,.014,.106,steel);
  part(block,-.34,.395,1.13,.18,.010,.055,teal);
  part(drum,.36,.391,1.13,.064,.064,.014,ink,0,0,across);
  const yaw=t*.036+.55*Math.sin(t*.014);
  part(drum,0,.372,.57,.398,.398,.027,ink,0,0,across);
  part(drum,0,.399,.57,.332,.332,.009,teal,0,0,across);
  for(let j=0;j<3;j++) {
    const angle=yaw+j*tau/3;
    part(round,.19*Math.cos(angle),.406,.57+.19*Math.sin(angle),.116,.009,.081,
      j===0?ivory:j===1?jade:rose,0,-angle);
  }
}

const workshops=[laundry,roastery,mailroom,satay,printShop,bridal,washBay,opera,dishReturn,washer] as const;
export function makeLandmark(q:Queue,id:number,anchor:Landmark) {
  const workshop=workshops[id-1],part=mount(q,anchor);
  return (arena:Arena,tick:number,reduced:boolean)=>{
    // Use the authoritative visual tick. Pauses, replay seeks and team views remain independent.
    const t=reduced ? 32 : Math.max(0,Math.min(tick,arena.finishTick??tick));
    workshop?.(part,t,arena.delivered,arena.total);
  };
}
