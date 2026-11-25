import { expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { createTick, STEP_MS } from '@kaki/platform';
import { initialLevelState } from './initial';
import { tabaoRush } from './game';
import { roundLevel } from '../levels/round';
import { floorRoute } from '../../../../tools/uat/walk';
import { coverageObstacles } from '../../../../tools/uat/wok-coverage';
// Node-only diagnostic: the batch snapshot has four humans and no bots.
it('TR-020/TR-022 level 5 boot parking reaches and retains its waypoints', () => {
 const records: unknown[] = [];
 for(const count of [4, 8]) for(const lag of [0, 60]) {
 let s=initialLevelState(roundLevel({levelId:'pasar-laksa-lane'}),42,Array.from({length:count},(_,i)=>({id:`seat-${String(i+1)}`,seat:i+1,name:'Cook',colour:'seat-1' as const})));
 if(count===8)s={...s,players:s.players.map(p=>({...p,bot:p.seat>4}))};
 const w=s.level.width;
 const occupied=coverageObstacles(s,'');
 const candidates=s.level.tiles.flatMap((t,at)=>t.kind==='floor'?[at]:[]).filter(at=>!occupied.has(at)).filter(at=>[at-1,at+1,at-w,at+w].every(t=>s.level.tiles[t]?.kind==='floor'));
 for(let seat=4;seat>=2;seat--){
 const id=`seat-${String(seat)}`; const read=()=>{const cook=s.cooks.find(c=>c.id===id);if(!cook)throw Error('Missing cook');return cook;};
 const c=read(); occupied.delete(Math.floor(c.y)*w+Math.floor(c.x));
 const at=candidates.find(t=>{if(occupied.has(t))return false;try{floorRoute(s.level,c,t,occupied);return true;}catch{return false;}});
 if(at===undefined)continue;
 const route=floorRoute(s.level,c,at,occupied); const goal={x:at%w+0.5,y:Math.floor(at/w)+0.5};
 const step=(x:number,y:number,n:number)=>{for(let k=0;k<n;k++)s=tabaoRush.step(s,createTick({frames:new Map([[id,{axes:[x,y,0,0],held:0,pressed:0,released:0,age:0,seq:0}]])}), STEP_MS);};
 const results=[];
 for(let correction=0;correction<3;correction++){
 let ax=0,ay=0;
 for(const [index,t] of (correction?[at]:route).entries()){
 const p={x:t%w+0.5,y:Math.floor(t/w)+0.5}; const final=correction>0||index===route.length-1;
 for(let attempt=0;Math.hypot(read().x-p.x,read().y-p.y)>(final?0.1:0.35)&&attempt<160;attempt++){
 const dx=p.x-read().x,dy=p.y-read().y,d=Math.hypot(dx,dy),m=Math.min(1,d*1.5); ax=dx/d*m;ay=dy/d*m;step(ax,ay,4);
 }
 }
 const before={x:read().x,y:read().y}; step(ax,ay,lag); step(0,0,12);
 results.push({before,after:{x:read().x,y:read().y},drift:Math.hypot(read().x-goal.x,read().y-goal.y)});
 const result=results.at(-1);if(!result)throw Error('Missing result');
 if(lag===0&&count===4){expect(result.drift).toBeLessThanOrEqual(0.2);expect(result.after).toEqual(result.before);}
 if(result.drift<=0.2)break;
 }
 records.push({count,lag,seat,route,goal,results});occupied.add(at);
 }
 }
 writeFileSync(new URL('../../../../uat/evidence/T-41/round1/waypoint-reproduction.json', import.meta.url), JSON.stringify(records,null,2));
});
