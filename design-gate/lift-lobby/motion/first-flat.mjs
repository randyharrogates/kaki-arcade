// Drives the production simulation from its normal First Flat spawns using only controller frames.
export function rehearsal({initLift,advanceLift},split=false) {
  const count=split ? 8 : 2;
  const players=Array.from({length:count},(_,i)=>({id:'p'+(i+1),seat:i+1,name:'Mover '+(i+1),colour:'seat-'+(i+1),team:i%2}));
  let state=initLift(players,{stage:1},split,null);
  const snapshots=[],events=[],seen=new Map();
  const press={grip:16,turn:32,toss:128};
  function record(label,controls) {
    const frames=new Map();
    for (const arena of state.arenas) controls.forEach((v,i)=>{
      if (!v) return;
      const mover=arena.movers[i];
      frames.set(mover.id,{axes:[v[0]||0,v[1]||0,0,0],pressed:v[2]||0,held:v[3]||0,released:0,age:0,seq:state.tick+1});
    });
    state=advanceLift(state,{frames,connected:[],disconnected:[],actions:[]});
    for(const arena of state.arenas) for(const e of arena.events) {
      if (e.seq<=(seen.get(arena.team)??0)) continue;
      seen.set(arena.team,e.seq);events.push({...e,team:arena.team});
    }
    snapshots.push({state,label,input:Array.from(frames,([id,f])=>({id,axes:f.axes.slice(0,2),pressed:f.pressed,held:f.held}))});
  }
  const wait=(n,label)=>{for(let i=0;i<n;i++) record(label,[])};
  const hold=(n,controls,label)=>{for(let i=0;i<n;i++)record(label,controls)};
  function walk(targets,label) {
    for(let i=0;i<240;i++) {
      let active=false;
      const controls=targets.map((target,idx)=>{
        if(!target) return null;
        const p=state.arenas[0].movers[idx],dx=target[0]-p.x,dy=target[1]-p.y;
        const d=Math.hypot(dx,dy);
        if(d<.065)return null;
        active=true;return [dx/d,dy/d];
      });
      if(!active)return;
      record(label,controls);
    }
    throw Error('Path blocked: '+label+' '+JSON.stringify(state.arenas[0].movers.map(m=>[m.x,m.y])));
  }
  function button(idx,which,label) {
    const controls=[];controls[idx]=[0,0,press[which]];record(label,controls);
  }
  function check(kind,id) {
    if(!events.some(e=>e.team===0 && e.kind===kind && e.item===id))
      throw Error('Missing '+kind+' for '+id+' at '+state.tick+' events '+JSON.stringify(events.slice(-7)));
  }
  const a=state.arenas[0],box=a.items.find(i=>i.kind==='box').id,sofa=a.items.find(i=>i.kind==='sofa').id;
  wait(16,'First Flat');
  walk([[2.4,6.10],[2.1,7.10]],'Walk');
  walk([[3.13,6.10],[5.65,7.1]],'Turn beside the carton');
  walk([null,[5.67,6.12]],'Catch position');
  button(0,'grip','Grip carton');wait(20,'Take the weight');
  hold(5,[[-1,0]],'Step back with carton');hold(6,[[1,0]],'Face the catcher');
  button(0,'toss','Throw carton');hold(4,[],'Carton in flight');
  button(1,'grip','Catch carton');check('catch',box);wait(20,'Absorb catch');
  hold(52,[null,[0,1]],'Carry carton clear');
  button(1,'grip','Place carton');wait(18,'Open hands');
  walk([[3.25,4.25],[7.25,9.65]],'Approach the sofa');
  walk([[3.44,4.25],[7.14,6.1]],'Reach first handle');
  button(0,'grip','Hold the first end');
  walk([null,[7.08,4.25]],'Approach the opposite handle');
  button(1,'grip','Take opposite ends');wait(19,'Lift together');
  hold(59,[[1,0],[1,0]],'Back the sofa toward the jamb');
  check('impact',sofa);wait(10,'Brace at the jamb');
  hold(15,[[-1,0],[-1,0]],'Back away');
  hold(49,[[0,1],[0,1]],'Line up the doorway');
  hold(9,[[0,0,0,press.turn],[0,0,0,press.turn]],'Pivot through the doorway');
  hold(111,[[1,0],[1,0]],'Carry through the doorway');
  const load=state.arenas[0].items.find(i=>i.id===sofa);
  if(load.x<10.5)throw Error('Sofa did not clear doorway: '+JSON.stringify([load.x,load.y,load.angle]));
  button(0,'grip','Lower the sofa');wait(9,'Weight reaches floor');
  button(1,'grip','Release the second handle');wait(24,'Open hands and stand');
  check('land',sofa);
  return {snapshots,events};
}
