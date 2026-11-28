const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {start,step,frame}=require('./kernel.cjs');
const round=n=>+n.toFixed(3);
function replay(name){
 const routes=JSON.parse(fs.readFileSync(path.join(__dirname,name+'.json')));
 let state=start(name==='versus'),ticks=Math.max(...routes.flat().map(c=>c[0]+c[1]));
 assert.equal(state.tick,0);
 const stats={name,crew:state.arenas.map(a=>a.movers.length),manifest:state.arenas.map(a=>a.items.map(i=>i.kind)), deliveries:[],peakMovingHolders:0,peakDistinctMovingLoads:0,allMovingTicks:0,bothCrewsCarryTicks:0,bothDeliverTicks:0,example:null};
 const credits=new Set;const controllers=routes.map(()=>0);let lastDeliveries=[];
 for(let tick=0;tick<ticks;tick++){
   const before=state, inputs=[];
   for(let seat=0;seat<routes.length;seat++){
     const commands=routes[seat];let c=commands[controllers[seat]];
     if(c && c[0]+c[1]<=tick)c=commands[++controllers[seat]];
     if(c && c[0]<=tick) inputs.push(['p'+(seat+1),frame(c[2],c[3],c[4])]);
   }
   state=step(state,inputs);lastDeliveries=[];
   const active=[];
   for(const a of state.arenas){
     const prev=before.arenas.find(p=>p.team===a.team);
     const loads=[];
     for(const i of a.items){
       const prior=prev.items[i.id];
       if(Math.hypot(i.x-prior.x,i.y-prior.y)>.001 && i.holders.length){
         loads.push({id:i.id,kind:i.kind,seats:i.holders});
         i.holders.forEach(id=>credits.add(id));
       }
       if(i.delivered && !prior.delivered){stats.deliveries.push({tick:state.tick,team:a.team,item:i.kind,id:i.id,by:prior.holders});lastDeliveries.push(a.team);}
     }
     active.push(loads);
   }
   const count=active.flat().reduce((sum,i)=>sum+i.seats.length,0);
   if(count>stats.peakMovingHolders){stats.peakMovingHolders=count;stats.example={tick:state.tick,loads:active};}
   stats.peakDistinctMovingLoads=Math.max(stats.peakDistinctMovingLoads,active.flat().length);
   if(count===8)stats.allMovingTicks++;
   if(active.length===2 && active.every(xs=>xs.length))stats.bothCrewsCarryTicks++;
   if(new Set(lastDeliveries).size===2)stats.bothDeliverTicks++;
 }
 assert.equal(state.over,true);for(const a of state.arenas){assert.equal(a.delivered,a.total);assert.ok(a.movers.every(m=>m.connected));}
 assert.equal(credits.size,8);
 return {...stats,finish:state.tick,seconds:round(state.tick/60),medal:state.arenas.map(a=>a.medal),seatsCarrying:[...credits].sort()};
}
const summary=['sequential','coop','versus'].map(replay);
const a=summary[0],b=summary[1],c=summary[2];
assert.deepEqual(a.manifest,b.manifest);
assert.equal(b.peakMovingHolders,8);
assert.equal(c.peakMovingHolders,8);
assert.ok(c.bothDeliverTicks>0);
const result={runs:summary,timeSavedTicks:a.finish-b.finish,timeSavedSeconds:round((a.finish-b.finish)/60),percentSaved:round(100*(1-b.finish/a.finish))};
console.log(JSON.stringify(result,null,2));
