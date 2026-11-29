import { fallHazard } from '../src/fall-sites';
import { pointInside } from '../src/geometry';
import type { Stage } from '../src/stages';
import { forcePhase,venueForce } from '../src/venue-forces';
import { add,type Queue } from './gpu';
import { makeTransforms,type Vector } from './transforms';

const {pose,rod}=makeTransforms();
const steel:Vector=[.28,.38,.41], ink:Vector=[.095,.16,.18], cream:Vector=[.97,.92,.73];
const amber:Vector=[.96,.57,.12], sea:Vector=[.32,.75,.81], timber:Vector=[.59,.37,.20];
const red:Vector=[.78,.26,.19], purple:Vector=[.56,.39,.68], leaf:Vector=[.48,.68,.32];
const palettes:Vector[]=[timber,amber,steel,leaf,purple,red,sea,red,sea,steel];

export function makeVenueForce(scenery:Queue,moving:Queue,stage:Stage) {
  const site=venueForce(stage), angle=Math.atan2(site.dy,site.dx);
  const trim=palettes[stage.id-1]??steel;
  const hole=fallHazard(stage);
  const point=(along:number,across:number,z:number)=>({
    x:site.x+site.dx*along-site.dy*across,y:site.y+site.dy*along+site.dx*across,z,
  });
  const box=(q:Queue,l:number,a:number,z:number,w:number,d:number,h:number,c:Vector,yaw=0)=>{
    add(q,q===scenery?'route-block':'block',pose(point(l,a,z),angle+yaw,0,0,w/2,d/2,h/2),c);
  };
  const strut=(q:Queue,l:number,a:number,z:number,L:number,A:number,Z:number,r:number,c:Vector)=>{
    add(q,q===scenery?'route-block':'round',rod(point(l,a,z),point(L,A,Z),r),c);
  };
  const side=site.width/2+.17;
  const onDeck=(l:number,a:number)=>!hole || !pointInside(point(l,a,0),hole.rect);
  // Half-chevron marks read from either camera angle, even while the machine rests.
  for(let l=.18;l<site.length;l+=.66) {
    if(!onDeck(l+.26,0) || !onDeck(l,site.width*.32) || !onDeck(l,-site.width*.32)) continue;
    for(const s of [-1,1]) {
      strut(scenery,l,s*site.width*.32,.061,l+.24,0,.061,.048,ink);
      strut(scenery,l,s*site.width*.32,.093,l+.24,0,.093,.028,amber);
    }
  }
  // Mounts sit outside the working strip. The source and a bank of three
  // warning lamps remain visible from the ground floor in every detail mode.
  box(scenery,-.15,side,.37,.32,.28,.74,ink);
  box(scenery,-.15,side,.83,.74,.36,.21,trim);
  if(site.kind==='rollers') {
    for(let l=.08;l<site.length;l+=.24) {
      if(!onDeck(l,0)) continue;
      strut(scenery,l,-site.width*.43,.045,l,site.width*.43,.045,.045,steel);
    }
    for(const s of [-1,1]) box(scenery,-.06,s*side,.10,.20,.12,.20,trim);
    if(stage.id===9) for(let i=0;i<3;i++) add(scenery,'route-block',pose(point(-.34,-side,.13+i*.06),0,0,0,.22,.22,.034),cream);
    else box(scenery,-.27,-side,.23,.36,.34,.46,timber);
  } else if(site.kind==='sweep') {
    for(let l=0;l<site.length;l+=.34) if(onDeck(l,-site.width*.44)) box(scenery,l,-site.width*.44,.055,.31,.09,.065,steel);
  } else if(site.kind==='lightning') {
    strut(scenery,-.17,side,0,-.17,side,1.96,.055,steel);
    strut(scenery,-.17,side,1.55,-.25,side+.14,1.92,.03,amber);
  } else if(site.kind==='gust') {
    strut(scenery,-.15,side,.78,-.15,side,1.59,.055,steel);
    if(stage.id===1) {
      strut(scenery,-.15,-side,0,-.15,-side,1.44,.045,timber);
      strut(scenery,-.15,-side,1.44,-.15,side,1.49,.026,ink);
    }
  } else {
    box(scenery,-.09,-side,.18,.40,.31,.36,trim);
    strut(scenery,-.09,-side,.35,.07,-side,.53,.12,steel);
  }
  return (tick:number,reduced:boolean,muted:boolean)=>{
    const phase=muted ? {state:'idle',progress:1} : forcePhase(site,tick), warning=phase.state==='warning',active=phase.state==='active';
    const lamps=active?3:warning?1+Math.min(2,Math.floor(phase.progress*3)):0;
    for(let i=0;i<3;i++) box(moving,-.39+i*.24,side,1.10,.18,.25,i<lamps?.38:.14,i<lamps?(active?red:amber):steel);
    if(site.kind==='sweep') {
      // Lift the empty head before it returns, leaving both approaches clear.
      const along=active?phase.progress*site.length:warning?0:site.length*(1-Math.min(1,phase.progress*3));
      const z=active?.38:warning?1.75-phase.progress*1.07:1.75;
      box(moving,along,0,z,.16,site.width,.25,trim);
      for(const sign of [-1,1]) box(moving,along,sign*site.width*.43,z,.18,.12,.26,cream);
      if(stage.id===8) {
        box(moving,along,0,z+.36,.10,site.width*.80,.60,timber);
        box(moving,along,0,z+.56,.12,site.width*.82,.12,red);
      } else if(stage.id===5) {
        box(moving,along,-side,z+.44,.34,.24,.30,ink);
        box(moving,along+.20,-side,z+.44,.18,.17,.17,purple);
      } else for(let i=-3;i<=3;i++) box(moving,along+.05,i*.15,z-.16,.09,.10,.19,timber);
    }
    if(site.kind==='gust') {
      const extension=active?.56:warning?.30:.08;
      if(stage.id===1) for(const s of [-1,1]) {
        strut(moving,-.15,s*.25,1.45,-.15+extension,s*.25,1.20,.105,s===1?red:sea);
      } else {
        const spin=reduced?0:active?tick*.20:tick*.015;
        for(let i=0;i<4;i++) {
          const a=spin+i*Math.PI/2;
          strut(moving,-.15,side,1.39,-.15,side+.28*Math.cos(a),1.39+.28*Math.sin(a),.075,trim);
        }
      }
    }
    if(!active) return;
    if(site.kind==='lightning') {
      const bend=site.length*.20;
      strut(moving,-.17,side,1.96,bend,0,1.28,.053,cream);
      strut(moving,bend,0,1.28,bend-.17,.08,.93,.060,sea);
      strut(moving,bend-.17,.08,.93,bend+.39,0,.14,.065,cream);
    }
    if(site.kind==='sweep') return;
    // Short streaks travel down the lane. Reduced motion displays a steady direction cue.
    for(let i=0;i<4;i++) {
      const fraction=reduced?(i+.4)/4:(phase.progress*(site.kind==='surge'?1.7:1.25)+i/4)%1;
      const l=fraction*site.length,a=(i%2===0?-1:1)*site.width*.23;
      if(!onDeck(l,a)) continue;
      const z=site.kind==='rollers'?.105:site.kind==='gust'?.40+i*.085:.14;
      strut(moving,l-.17,a,z,l+.12,a,z,site.kind==='surge'?.056:.031,site.kind==='rollers'?amber:sea);
    }
  };
}
