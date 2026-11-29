import {brass,iron,porcelain,steel,type DistrictParts} from './district-art';
import type {Vector} from './transforms';

const timber:Vector=[.57,.37,.25], leaf:Vector=[.29,.53,.35], rose:Vector=[.86,.49,.57];
const bloom:Vector=[.95,.73,.62], cab:Vector=[.84,.46,.28], shade:Vector=[.34,.46,.53];
/** The adjacent street is outside the freight route. Each frontage frames a different trade
 * at its real scale, so a market stall and the print studio have different skylines on TV. */
export function frontage(p:DistrictParts,id:number,paint:Vector,variant:number) {
  const b=p.box,dot=(x:number,y:number,z:number,w:number,d:number,h:number,col:Vector)=> { p.shape('district-round',x,y,z,w,d,h,col); };
  const pipe=(x:number,y:number,z:number,tx:number,ty:number,tz:number,width:number,col:Vector)=> { p.shape('district-wheel',(x+tx)/2,(y+ty)/2,(z+tz)/2,width,width,Math.hypot(tx-x,ty-y,tz-z),col,
      Math.atan2(ty-y,tx-x),Math.atan2(Math.hypot(tx-x,ty-y),tz-z)); };
  const disc=(x:number,y:number,z:number,diam:number,h:number,col:Vector,roll=0)=> { p.shape('district-wheel',x,y,z,diam,diam,h,col,0,0,roll); };
  const ledge=(height:number)=>{
    b(0,.04,height/2,4.95,1.76,height,paint);b(0,.04,height+.035,5.07,1.84,.07,porcelain);
  };
  const post=(x:number,y:number,h:number,col:Vector)=> { b(x,y,h/2,.14,.14,h,col); };
  const roof=(h:number,col:Vector)=> { b(0,0,h,5.06,1.98,.15,col,0,0,-.08); };
  const feet=(h:number,col:Vector)=>{for(const x of [-2.21,2.21])post(x,-.58,h,col);};
  b(0,0,-.21,5.28,2.12,.20,steel);
  if(id===1) {
    feet(2.48,paint);
    for(const x of [-2.21,2.21])b(x,0,2.49,.13,1.72,.12,timber);
    for(const y of [-.48,.38]) {
      p.bar(-2.21,y,2.47,2.21,y,2.47,.038,iron);
      for(let i=0;i<4;i++) {
        const x=-1.63+i*1.06,drop=.93+.19*((i+variant)%3);
        b(x,y,2.45-drop/2,.83,.054,drop,[porcelain,paint,rose][(i+variant)%3]??porcelain,0,0,(i-1.5)*.035);
        b(x,y,2.45-drop*.83,.86,.067,.095,porcelain);
        for(const k of [-1,1]) b(x+k*.28,y,2.46,.067,.082,.14,timber);
      }
    }
    return;
  }
  if(id===2) {
    ledge(.59);feet(2.32,timber);roof(2.38,timber);
    for(let i=0;i<6;i++) {
      const x=(i-2.5)*.73;
      dot(x,0,1.06,.76,.81,.94,i%2?brass:creamSack);
      b(x,0,1.49,.28,.29,.16,timber,.08*i);
      b(x,.345,1.13,.34,.045,.20,paint);
    }
    return;
  }
  if(id===3) {
    // Compact delivery van, bonnet, driver's cab and slotted post emblem.
    for(const x of [-1.47,1.48])for(const y of [-.56,.56]) {
      disc(x,y,.32,.70,.26,iron,Math.PI/2);disc(x,y*1.24,.32,.28,.06,steel,Math.PI/2);
    }
    b(0,0,.50,4.34,1.22,.19,iron);b(-.45,0,1.03,2.98,1.41,1.22,paint);
    b(1.38,0,.85,1.18,1.28,.69,porcelain);b(1.28,-.02,1.27,.90,1.26,.57,shade);
    b(1.24,-.02,1.58,1.02,1.36,.11,porcelain);
    b(-.34,.712,1.04,1.08,.032,.54,porcelain);
    p.bar(-.82,.739,1.26,-.34,.739,.99,.057,paint);p.bar(-.34,.739,.99,.13,.739,1.26,.057,paint);
    return;
  }
  if(id===4) {
    ledge(.84);feet(2.3,timber);
    for(let i=0;i<9;i++) {
      const x=(i-4)*.57,col=i%2?paint:porcelain;
      b(x,0,2.3,.57,2.07,.13,col,0,0,-.13);b(x,.99,2.08,.57,.08,.23,col);
    }
    for(let i=0;i<15;i++) {
      const x=(i%5-2)*.79,y=(Math.floor(i/5)-1)*.35;
      dot(x,y,1.09,.70,.37,.40,[leaf,cab,brass][(i+variant)%3]??leaf);
    }
    return;
  }
  if(id===5) {
    b(0,0,.77,4.95,1.62,1.56,steel);
    for(let i=0;i<3;i++) {
      const x=(i-1)*1.58;
      b(x,-.03,1.78,1.58,1.81,.16,paint,0,-.25);
      b(x-.68,-.03,1.67,.14,1.69,.42,shade);
      disc(x,.82,.84,.91,.17,[paint,rose,brass][(i+variant)%3]??brass,Math.PI/2);
      disc(x,.94,.84,.24,.08,iron,Math.PI/2);
    }
    return;
  }
  if(id===6) {
    for(const side of [-1,1]) {
      b(side*1.95,-.06,.26,.72,.73,.61,porcelain);
      post(side*1.95,-.06,2.32,brass);
      p.bar(side*1.95,-.06,1.73,side*1.03,-.06,2.48,.19,porcelain);
      dot(side*1.97,-.04,1.25,.69,.65,1.70,leaf);
    }
    b(0,-.06,2.45,2.24,.27,.20,porcelain);
    for(let i=0;i<13;i++) {
      const x=(i-6)*.33,z=2.47-.45*(x*x/4);
      dot(x,-.065,z,.65,.61,.43,leaf);
      dot(x,.12,z+.09,.31,.25,.27,i%2?bloom:rose);
    }
    return;
  }
  if(id===7) {
    for(const x of [-1.19,1.19]) {
      for(const offset of [-.47,.47])post(x+offset,.07,.69,iron);
      disc(x,0,1.16,1.47,1.26,paint);dot(x,0,1.77,1.45,1.45,.48,steel);
      for(const z of [.68,1.58])disc(x,0,z,1.52,.095,brass);
      pipe(x,.04,1.86,x,.04,2.25,.16,steel);
      disc(x,.73,1.22,.35,.1,porcelain,Math.PI/2);
      p.bar(x,.80,1.22,x+.10,.80,1.31,.029,iron);
    }
    pipe(-1.19,.04,2.25,1.19,.04,2.25,.16,steel);return;
  }
  if(id===8) {
    for(const side of [-1,1])for(const y of [-.64,.58]) {
      const x=side*1.84;post(x,y,3.17,iron);post(x+side*.34,y,3.17,iron);
      for(let i=0;i<3;i++)p.bar(x,y,i+.09,x+side*.34,y,i+.95,.053,brass);
    }
    b(0,-.05,3.14,4.63,1.48,.19,iron);
    for(let i=0;i<5;i++) {
      const x=(i-2)*.74,z=2.98-.31*((i+variant)%3);
      p.bar(x,-.16,3.12,x,-.16,z-.07,.04,steel);
      b(x,-.16,z-.72,.70,.080,1.30,i%2?paint:rose);
      b(x,-.16,z-1.31,.70,.096,.075,brass);
    }
    return;
  }
  if(id===9) {
    ledge(.92);feet(1.97,iron);
    for(const x of [-1.53,0,1.53]) {
      for(let i=0;i<3;i++){disc(x,0,1.05+i*.20,.90,.18,timber);disc(x,0,1.12+i*.20,.94,.054,brass);}
      b(x,-.17,1.98,1.33,1.31,.21,steel);
      b(x,-.27,2.27,.52,.52,.45,steel);b(x,-.54,2.49,.64,1.01,.15,iron);
    }
    return;
  }
  feet(2.15,paint);roof(2.18,paint);
  b(0,-.64,1.48,3.78,.10,.78,porcelain);
  b(0,-.57,1.48,3.30,.04,.092,paint);
  for(const x of [-1.1,0,1.1]) disc(x,-.53,1.48,.20,.055,brass,Math.PI/2);
  for(const x of [-1.32,1.32]) post(x,.29,.43,iron);
  b(0,.30,.48,3.55,.57,.12,timber);
}
const creamSack:Vector=[.77,.65,.44];
