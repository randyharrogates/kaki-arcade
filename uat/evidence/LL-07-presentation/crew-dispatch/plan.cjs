const fs=require('node:fs'),path=require('node:path');
const {start,step,frame,inside,overlaps,bodyOf,stage,FURNITURE}=require('./kernel.cjs');
const field={x:0,y:0,w:20,h:14},person={w:.54,h:.54,angle:0},fixed=stage.walls.map(bodyOf);
function makeRouter(arena,movers,item,goal){
 const obstacles=fixed.concat(arena.items.filter(i=>!i.delivered && i.id!==item?.id));
 const start=item??movers[0],stride=item ? (FURNITURE[item.kind].heavy?.8:.9)*.075 : .075;
 const chunk=item && FURNITURE[item.kind].heavy?2:3,delta=stride*chunk;
 const bodies=movers.map(m=>({...person,x:m.x-start.x,y:m.y-start.y}));
 if(item)bodies.push({...item,x:0,y:0});
 const queue=[[0,0,-1,0,0]],visit=new Set(['0,0']);
 const dirs=[[1,0],[0,-1],[0,1],[-1,0]];
 for(let n=0;n<queue.length;n++){
  const [xx,yy]=queue[n],x=start.x+xx*delta,y=start.y+yy*delta;
  if(goal(x,y)){
   const path=[];for(let k=n;k>0;k=queue[k][2]) for(let j=0;j<chunk;j++)path.push([queue[k][3],queue[k][4],0]);return path.reverse();
  }
  for(const [dx,dy] of dirs){
   const nx=xx+dx,ny=yy+dy,key=nx+','+ny;if(visit.has(key))continue;visit.add(key);
   const x=start.x+nx*delta,y=start.y+ny*delta;
   if(!bodies.every(b=>{const next={...b,x:x+b.x,y:y+b.y};return inside(next,field)&&!obstacles.some(o=>overlaps(next,o))}))continue;
   queue.push([nx,ny,n,dx,dy]);
  }
 }
 return null;
}
function plan(versus,serial=false){
 let state=start(versus);const groups=versus?[
  {id:0,workers:[0],signs:[-1]},{id:1,workers:[1],signs:[-1]},{id:2,workers:[2,3],signs:[-1,1]},
  {id:3,workers:[0],signs:[-1],after:0},{id:4,workers:[1],signs:[-1],after:1},
 ]:[
  {id:0,workers:[0],signs:[-1]}, {id:1,workers:[1],signs:[-1]}, {id:2,workers:[2,3],signs:[-1,1]},
  {id:3,workers:[4],signs:[-1]}, {id:4,workers:[5],signs:[-1]}, {id:5,workers:[6,7],signs:[-1,1]},
  {id:6,workers:[0],signs:[-1],after:0},
 ];
 const lanes=groups.map(g=>({paths:[],status:'approach',carry:[],...g}));const commands=[];
 const output=Array.from({length:8},()=>[]);let n=0;
 for(;n<4800 && !state.over;n++){
  const a=state.arenas[0],inputs=new Map;
  for(const g of lanes){
   const obj=a.items[g.id];if(serial && g.id!==a.items.find(i=>!i.delivered)?.id) continue;
   if(obj.delivered||g.after!==undefined&&!a.items[g.after].delivered)continue;
   const movers=g.workers.map(i=>a.movers[i]);
   if(g.status==='approach'){
    let all=true;
    for(let j=0;j<movers.length;j++){
     const m=movers[j];if(m.holding===obj.id)continue;
     if(m.holding!==null)throw Error('wrong grip '+g.id+':'+m.holding+' tick '+n);
     const goal={x:obj.x+g.signs[j]*(obj.w/2+.35),y:obj.y};
     const dx=goal.x-m.x,dy=goal.y-m.y,dist=Math.hypot(dx,dy);
     if(dist<.0095){inputs.set(m.id,[0,0,16]);continue;}
     if(dist<.22 && dist>.0105){inputs.set(m.id,[dx/Math.max(.075,dist),dy/Math.max(.075,dist),0]);all=false;continue;}
     if(dist<.0105){inputs.set(m.id,[0,0,16]);continue;}
     if(!g.paths[j]?.length||n%30===0)g.paths[j]=makeRouter(a,[m],null,(x,y)=>Math.hypot(x-goal.x,y-goal.y)<.18);
     const dir=g.paths[j]?.shift();if(dir)inputs.set(m.id,dir);all=false;
    }
    if(all && movers.every(m=>m.holding===obj.id))g.status='carry';
   }
   if(g.status==='carry'){
    if(inside(obj,stage.truck)){for(const m of movers)inputs.set(m.id,[0,0,16]);continue;}
    if(!g.carry?.length||n%22===0)g.carry=makeRouter(a,movers,obj,(x,y)=>inside({...obj,x,y},stage.truck));
    const d=g.carry?.shift();if(d)for(const m of movers)inputs.set(m.id,d);
   }
  }
  for(let j=0;j<4&&versus;j++){const d=inputs.get('p'+(j+1));if(d)inputs.set('p'+(j+5),d);}
  for(const [id,d] of inputs){const list=output[Number(id.slice(1))-1],last=list.at(-1);
   if(last&&last[0]+last[1]===n && d.every((v,i)=>v===last[i+2]))last[1]++;
   else list.push([n,1,...d]);}
  state=step(state,[...inputs].map(([id,d])=>[id,frame(...d)]));
  if(n%300===299)console.log(n+1,a.delivered,lanes.map(g=>[g.id,g.status,a.items[g.id].x.toFixed(1),a.items[g.id].y.toFixed(1),a.items[g.id].holders.join(''),g.carry?.length]));
 }
 console.log('result',versus,state.tick,state.arenas.map(a=>a.delivered));
 if(!state.over)throw Error('no finish');
 return output;
}
for(const [name,versus,serial] of [['sequential',false,true],['coop',false,false],['versus',true,false]])fs.writeFileSync(path.join(__dirname,name+'.json'),JSON.stringify(plan(versus,serial)));
