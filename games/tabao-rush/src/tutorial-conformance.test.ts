import * as fs from 'node:fs';
import { expect, it } from 'vitest';
import { conformanceTimeout, formatReport, readSources, runConformance } from '@kaki/platform/kit';
import { tabaoRush } from './rules/game';
it('TR-055 first-run tutorial conforms for 1, 4 and 8 cooks with disconnect and leader skip', { timeout: conformanceTimeout(15000) }, () => {
  // The run crosses endTick to prove the tutorial ignores the deadline.
  const game: typeof tabaoRush = { ...tabaoRush, init(...args) { return { ...tabaoRush.init(...args), endTick: 300 }; } };
  const report = runConformance(game, [1, 4, 8].map(players => ({
    name: `tutorial-${String(players)}`, players, firstInRoom: true, steps: 2000,
    // Membership replay can disconnect everyone before Ready or replace the leader.
    // Respond to the current phase instead of assuming picker/tutorial tick numbers.
    script: ({ step, players: seated, leader, layout }) => ({
      ...(step === 2 ? { disconnected: seated.slice(1).map(p => p.id) } : {}),
      pads: Object.fromEntries(seated.filter(p => layout(p.id).controls.some(c => c.id === 'circle' && c.kind === 'button' && c.label === 'Choose')).map(p => [p.id, { buttons: ['FACE_RIGHT'] as const }])),
      actions: seated.flatMap(p => {
        const controls = layout(p.id).controls;
        return p.id === leader && controls.some(control => control.id === 'header-action')
          ? [{ player: p.id, control: 'header-action', value: 'skip-tutorial' }] : [];
      }),
    }),
  })), { sources: readSources(fs, new URL('./', import.meta.url).pathname) });
  expect(report.ok, formatReport(report)).toBe(true);
});

import type { Item } from './rules/state';
import type { Script } from '@kaki/platform/kit';
const guided: Script = ({ step, players, leader, layout, publicView }) => {
  const view = publicView as { phase: string; tutorial?: {step:number}; cooks: {id:string;x:number;y:number;targetTile:number|null}[]; items: Item[]; stations:{tile:number;contents:Item|null}[] };
  const choosing = Object.fromEntries(players.filter(p=>layout(p.id).controls.some(c=>c.kind==='button'&&c.label==='Choose')).map(p=>[p.id,{buttons:['FACE_RIGHT'] as const}]));
  if(view.phase!=='tutorial')return {pads:choosing};
  const cook=view.cooks.find(c=>c.id===players[0]?.id);
  if(!cook)return {};
  const lesson=view.tutorial?.step ?? 0;
  // The kit's membership replay can replace every cook repeatedly, losing held
  // food near the end. Require all lessons on intact crews; churn still skips
  // only at the end and receives every invariant/replay check.
  if(step===2600&&players.every(p=>/^p[1-8]$/.test(p.id)))expect(lesson,`lesson at skip: ${JSON.stringify(view.cooks)}`).toBe(8);
  const held=view.items.find(i=>i.place.kind==='held'&&i.place.cook===cook.id);
  const at=(tile:number)=>view.stations.find(s=>s.tile===tile)?.contents;
  function prepare(ingredient: string, cooked: boolean): {tile:number;work:boolean} {
    const board=[11,12,13].find(t=>at(t)?.ingredient===ingredient) ?? [11,12,13].find(t=>!at(t)) ?? 11;
    if(held?.ingredient===ingredient)return {tile:held.kind==='raw'?board:cooked&&held.kind==='chopped'?43:41,work:false};
    if(cooked&&at(43)?.ingredient===ingredient)return {tile:43,work:at(43)?.kind!=='cooked'};
    if(at(board)?.ingredient===ingredient)return {tile:board,work:at(board)?.kind==='raw'};
    return {tile:ingredient==='satay'?9:30,work:false};
  }
  const plate=at(41);
  const needsSatay=lesson===6||lesson>=7&&!plate?.contents?.some(p=>p.ingredient==='satay'&&p.kind==='cooked');
  const plan=lesson<=2?prepare('satay',true)
    :lesson<=4?prepare('cucumber',false)
    :!plate?{tile:held?.container==='plate'?41:42,work:false}
    :needsSatay?prepare('satay',true)
    :lesson===5?{tile:41,work:false}
    :lesson===7&&!plate.contents?.some(p=>p.ingredient==='cucumber')?prepare('cucumber',false)
    :{tile:41,work:false};
  const {tile}=plan;
  const x=tile%8+0.5,y=Math.floor(tile/8)+(tile>=40?-0.5:1.5);
  let tx=x,ty=y;
  // Travel in the clear middle lane; the isolated east crate has a south approach.
  if(x>6){
    if(cook.x<5.34){ty=3.85;tx=Math.abs(cook.y-3.85)>0.08?cook.x:5.5;}
    else if(cook.x<5.66&&Math.abs(cook.y-y)>0.08){tx=5.5;ty=y;}
  } else if(cook.x>5.66&&Math.abs(cook.y-3.85)>0.08){tx=5.5;ty=cook.y;}
  else if(Math.abs(cook.x-x)>0.16){ty=3.85;tx=Math.abs(cook.y-3.85)>0.08?cook.x:x;}
  const dx=tx-cook.x,dy=ty-cook.y;
  const close=Math.abs(cook.x-x)<0.16&&Math.abs(cook.y-y)<0.16;
  const stick:readonly [number,number]=close?[0,cook.targetTile===tile?0:tile>=40?1:-1]:[Math.abs(dx)<0.04?0:Math.sign(dx),Math.abs(dy)<0.04?0:Math.sign(dy)];
  const buttons=close&&cook.targetTile===tile?(plan.work?['FACE_RIGHT'] as const:step%2===0?['FACE_BOTTOM'] as const:[]):[];
  return {
    pads:{[cook.id]:{stick,buttons}},
    // Keep Serve visible for hundreds of ticks too; only then exercise leader skip.
    actions:step>=2600&&leader?[{player:leader,control:'header-action',value:'skip-tutorial'}]:[],
  };
};
it('TR-055 real-input lessons retain churn, replay, determinism and layout conformance', {timeout:conformanceTimeout(15000)},()=>{
  // The run crosses endTick to prove the tutorial ignores the deadline.
  const game: typeof tabaoRush = { ...tabaoRush, init(...args) { return { ...tabaoRush.init(...args), endTick: 100 }; } };
  const report=runConformance(game,[1,4,8].map(players=>({name:`guided-${String(players)}`,players,firstInRoom:true,steps:2800,script: context => ({...guided(context),
    ...(players===4&&context.step===300?{join:1}:{}),
    ...(players===4&&context.step===600?{leave:context.players.slice(-1).map(p=>p.id)}:{}),
  })})),{sources:readSources(fs,new URL('./',import.meta.url).pathname)});
  expect(report.ok,formatReport(report)).toBe(true);
});

import { BUTTON, createTick, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { takeCooks } from './rules/picker.fixture';
it.each([1,8])('TR-055 guided driver reaches every lesson with %i cooks and public information',count=>{
  let state=takeCooks(tabaoRush.init(41,makePlayers(count,false),{}, {...EMPTY_SETUP,firstInRoom:true}));
  const seen=new Set<number>(); let previous=0;
  for(let step=0;step<=2600;step++){
    seen.add(state.tutorial?.step ?? -1);
    const tick=guided({step,players:state.players,leader:'p1',over:false,publicView:tabaoRush.publicView(state),layout:id=>tabaoRush.controllerLayout(state,id),privateView:()=>null,rng:state.rng});
    const pad=tick?.pads?.p1,held=(pad?.buttons ?? []).reduce((mask,b)=>mask|1<<BUTTON[b],0);
    state=tabaoRush.step(state,createTick({leader:'p1',frames:new Map([['p1',{axes:[...(pad?.stick ?? [0,0]),0,0],held,pressed:held&~previous,released:previous&~held,age:0,seq:step}]])}),STEP_MS);
    previous=held;
  }
  expect([...seen].filter(n=>n>=0)).toEqual([0,1,2,3,4,5,6,7,8]);
});
