import { readFileSync } from 'node:fs';
import { targetTile } from './target';
import { chooseSize, takeCooks } from './picker.fixture';
import { expect, it } from 'vitest';
import { cloneState, deepFreeze, hashState } from '@kaki/sim-core';
import { BUTTON, createTick, EMPTY_SETUP, STEP_MS } from '@kaki/platform';
import type { StepInputs } from '@kaki/platform';
import { makePlayers } from '@kaki/platform/kit';
import { tabaoRush } from './game';
import { TUTORIAL_LEVEL, TUTORIAL_SERVING_TILE, TUTORIAL_STEPS } from './tutorial';
import { inventory, type Item, type TabaoState, type Tile } from './state';
import { COOK_STEPS, WORK_STEPS } from './stations';
import { checkRecipe } from './recipes';
function begin(count: number, firstInRoom = true) {
  return takeCooks(tabaoRush.init(41, makePlayers(count, false), {}, { ...EMPTY_SETUP, firstInRoom }));
}
function step(state: TabaoState, inputs: StepInputs = createTick()) { return tabaoRush.step(deepFreeze(state), inputs, STEP_MS); }
function aim(state: TabaoState, id: string, tile: number): TabaoState {
  const south=tile>=40;
  return { ...state, cooks: state.cooks.map((cook,index) => cook.id===id ? {...cook,x:tile%8+0.5,y:Math.floor(tile/8)+(south?-0.5:1.5),facing:south?2:6,targetTile:tile} : {...cook,x:2.5+index%4,y:3.5,targetTile:null}) };
}
function press(state: TabaoState, id: string, bit:number=BUTTON.FACE_BOTTOM, hold=false, disconnected: string[] = []) {
  return step(state,createTick({disconnected,frames:new Map([[id,{axes:[0,0,0,0],held:hold?1<<bit:0,pressed:hold?0:1<<bit,released:0,seq:0,age:0}]])}));
}
function chop(state: TabaoState,id:string,tile=11){
  state=press(aim(state,id,tile),id);
  for(let tick=0;tick<WORK_STEPS;tick++)state=press(state,id,BUTTON.FACE_RIGHT,true);
  return state;
}
it.each([1,4,8])('TR-055 any one of %i cooks completes a real satay, with cucumber, plate and serve',count=>{
  let state=begin(count);const id=state.cooks.at(-1)?.id ?? '';
  expect(state.phase).toBe('tutorial');expect(state.level).toBe(TUTORIAL_LEVEL);
  expect(TUTORIAL_LEVEL.tiles[TUTORIAL_SERVING_TILE]).toMatchObject({stationType:'serving'});
  expect((tabaoRush.publicView(step(state)) as {stations:{fire:boolean}[]}).stations.every(s=>!s.fire)).toBe(true);
  state=step(state);expect(state.tutorial?.step).toBe(0); // Waiting never advances a lesson.
  state=press(aim(state,id,9),id);expect(state.tutorial?.step).toBe(1);
  state=chop(state,id);expect(state.tutorial?.step).toBe(2);
  state=press(state,id);state=press(aim(state,id,43),id);
  for(let tick=0;tick<COOK_STEPS;tick++)state=step(state);
  expect(state.tutorial?.step).toBe(2);expect(state.stations?.[43]?.turned).toBe(false);
  expect(state.stations?.[43]?.content?.kind).toBe('chopped');
  state=press(state,id,BUTTON.FACE_RIGHT,true);
  for(let tick=0;tick<COOK_STEPS/2;tick++)state=step(state);
  expect(state.stations?.[43]?.turned).toBe(true);expect(state.tutorial?.step).toBe(3);
  // Completed food survives an arbitrarily slow learner.
  for(let tick=0;tick<1000;tick++)state=step(state);
  expect(state.stations?.[43]?.content?.kind).toBe('cooked');expect(state.stations?.[43]?.fire).toBe(false);
  state=press(aim(state,id,30),id);expect(state.tutorial?.step).toBe(4);
  state=chop(state,id);expect(state.tutorial?.step).toBe(5);
  state=press(aim(state,id,42),id);state=press(aim(state,id,41),id);expect(state.tutorial?.step).toBe(6);
  state=press(aim(state,id,43),id);state=press(aim(state,id,41),id);expect(state.tutorial?.step).toBe(7);
  state=press(aim(state,id,11),id);state=press(aim(state,id,41),id);expect(state.tutorial?.step).toBe(8);
  state=press(state,id);const dish=state.inventory.held[id];if(!dish)throw new Error('Missing practice dish');
  expect(checkRecipe(dish)).toEqual({dish:'satay'});
  state=press(aim(state,id,TUTORIAL_SERVING_TILE),id);
  expect(state.phase).toBe('play');expect(state.tick).toBe(0);expect(state.tutorial).toBeUndefined();
  expect(state.inventory.held).toEqual({});expect(state.cooks).toHaveLength(count);
});
it('TR-055 starts only in the first room',()=>{
  expect(begin(1,false).phase).toBe('play');expect(begin(1,true).phase).toBe('tutorial');
});
it('TR-055 any connected seated player can skip every prompt',()=>{
  for(let lesson=0;lesson<TUTORIAL_STEPS.length;lesson++){
    const state={...begin(4),tutorial:{step:lesson}};
    const leader=state.players[0]?.id ?? '',other=state.players[1]?.id ?? '';
    const skip=(id:string,disconnected:string[]=[])=>step(state,createTick({leader,disconnected,actions:[{player:id,control:'header-action',value:'skip-tutorial',revision:tabaoRush.controllerLayout(state,id).revision}]}));
    expect(skip(other).phase).toBe('play'); expect(skip('stranger').phase).toBe('tutorial');expect(skip(leader,[leader]).phase).toBe('tutorial');expect(skip(leader).phase).toBe('play');
  }
});
it('TR-055 all eight disconnected cooks with no frames stay at step zero',()=>{
  const state=begin(8);
  expect(step(state,createTick({disconnected:state.cooks.map(c=>c.id)})).tutorial?.step).toBe(0);
});
// Bots are never tutorial cooks: resetKitchen filters !p.bot.
it('TR-055 a disconnected or bot cook cannot complete an idle prompt',()=>{
  let state=chooseSize(tabaoRush.init(41,makePlayers(1,false),{}, {...EMPTY_SETUP,firstInRoom:true}),8);
  state=step(state,createTick({frames:new Map([['p1',{axes:[0,-1,0,0],held:0,pressed:0,released:0,seq:0,age:0}]])}));
  state=takeCooks(state);
  const id=state.cooks[0]?.id ?? '';
  expect(state.players.filter(p=>p.bot)).toHaveLength(7);
  expect(state.cooks.map(c=>c.id)).toEqual([id]);
  const frames=new Map(state.players.map(p=>[p.id,{axes:[0,0,0,0],held:0,pressed:1<<BUTTON.FACE_BOTTOM,released:0,seq:0,age:0}]));
  expect(step(aim(state,id,9),createTick({frames,disconnected:[id]})).tutorial?.step).toBe(0);
  expect(step(state,createTick({frames:new Map([...frames].filter(([player])=>player!==id))})).tutorial?.step).toBe(0);
});
it('TR-055 has no deadline and remains deterministic after restore',()=>{
  const base=begin(1);let a={...base,tick:base.endTick+100},b=cloneState(a);
  for(let tick=0;tick<600;tick++){a=step(a);b=step(b);}
  expect(hashState(a)).toBe(hashState(b));expect(tabaoRush.isOver(a)).toBe(false);
  expect((tabaoRush.publicView(a) as {kitchens:unknown[]}).kitchens).toEqual([]);expect(tabaoRush.results(a).score).toBe(0);
});
it('TR-055 TR-056 a tutorial joiner participates and starts round one',()=>{
  let state=step(begin(1));const joiner=makePlayers(2,false)[1];if(!joiner)throw new Error('Joiner');
  state=tabaoRush.join(state,joiner);expect(state.cooks.some(c=>c.id===joiner.id)).toBe(true);
  const leader=state.players[0]?.id ?? '';
  state=step(state,createTick({leader,actions:[{player:leader,control:'header-action',value:'skip-tutorial',revision:tabaoRush.controllerLayout(state,leader).revision}]}));
  expect(state.phase).toBe('play');expect(state.players.find(p=>p.id===joiner.id)?.spectating).toBe(false);
});
it.each([3,8])('TR-055 Serve never consumes the old loose-cucumber practice item at step %i',lesson=>{
  const base=begin(1),id=base.cooks[0]?.id ?? '';
  const cucumber={id:99,kind:'chopped' as const,ingredient:'cucumber',processes:['chop' as const],place:{kind:'held' as const,cook:id}};
  const state={...base,tutorial:{step:lesson},inventory:{...base.inventory,held:{[id]:cucumber}}};
  const next=press(aim(state,id,TUTORIAL_SERVING_TILE),id);
  expect(next.phase).toBe('tutorial');expect(next.tutorial?.step).toBe(lesson);
  expect(next.inventory.held[id]).toEqual(cucumber);expect(next.serviceEvents ?? []).toEqual([]);
});

// Synthetic regression: seeds step 7 and a bad plate, then rebuilds the final dish by hand.
// The real-input recovery below covers the complete preparation path.
it.each([4,8])('TR-055 %i cooks can recover a full incorrect plate using Bin',count=>{
  let state=step(begin(count));const id=state.cooks.at(-1)?.id ?? '';
  const contents=Array.from({length:4},(_,n)=>({id:100+n,kind:'cooked' as const,ingredient:'satay',processes:['chop' as const,'grill' as const]}));
  const plate:Item={id:99,kind:'plate',container:'plate',contents,place:{kind:'held',cook:id}};
  state={...state,tutorial:{step:7},inventory:inventory([plate])};
  expect(checkRecipe(plate)).toHaveProperty('reason');
  state=press(aim(state,id,44),id);
  expect(state.inventory.held[id]?.contents).toEqual([]);
  expect(state.inventory.held[id]?.container).toBe('plate');
  const empty=state.inventory.held[id],satay=contents[0];if(!empty||!satay)throw new Error('Recovered plate');
  state=press(aim(state,id,41),id); // Leave the recovered plate while preparing the side.
  state=press(aim(state,id,30),id);
  expect(state.inventory.held[id]).toMatchObject({ingredient:'cucumber',kind:'raw'});
  state=chop(state,id);state=press(state,id);
  const side=state.inventory.held[id];expect(side).toMatchObject({ingredient:'cucumber',kind:'chopped',processes:['chop']});
  if(!side)throw new Error('Recovered side');
  state=press(aim(state,id,41),id);state=press(state,id);
  expect(state.inventory.held[id]?.contents).toEqual([expect.objectContaining({ingredient:'cucumber',kind:'chopped'})]);
  const recovered={...empty,contents:[satay,side]};
  state={...state,inventory:inventory([recovered])};
  state=press(aim(state,id,41),id);expect(state.tutorial?.step).toBe(8);
  state=press(state,id);state=press(aim(state,id,TUTORIAL_SERVING_TILE),id);expect(state.phase).toBe('play');
});


it('TR-055 TR-041 tutorial crates have unobstructed south floor and reachable matching approaches',()=>{
  const source=JSON.parse(readFileSync(new URL('../../../../assets/src/tabao-rush/levels/tutorial.json',import.meta.url),'utf8')) as {
    collision:string[];stations:{id:string;tile:number;facing:number}[];
  };
  function crateFaults(tiles: readonly Tile[], collision: readonly string[]): string[] {
    const faults:string[]=[];
    const level={...TUTORIAL_LEVEL,tiles};
    const reached=new Set<number>(),queue=level.spawns.map(p=>Math.floor(p.y)*8+Math.floor(p.x));
    for(const tile of queue){
      if(reached.has(tile)||tiles[tile]?.kind!=='floor')continue;
      reached.add(tile);
      for(const next of [tile-8,tile+8,tile-1,tile+1]){
        if(next>=0&&next<48&&Math.abs(next%8-tile%8)<=1&&!reached.has(next))queue.push(next);
      }
    }
    for(const [tile,entry] of tiles.entries()){
      if(entry.kind!=='station'||!entry.ingredient)continue;
      if(tiles[tile+8]?.kind!=='floor')faults.push(`${String(tile)}: runtime south tile must be floor`);
      if(collision[tile+8]!=='floor')faults.push(`${String(tile)}: source south tile must be floor`);
      if(!source.stations.some(station=>station.id===entry.stationId&&station.tile===tile&&station.facing===2)){
        faults.push(`${String(tile)}: source facing must point south`);
      }
      if((entry.facing ?? 2)!==2)faults.push(`${String(tile)}: runtime facing must point south`);
      if(!reached.has(tile+8))faults.push(`${String(tile)}: south approach must be reachable`);
      if(targetTile(level,tile%8+0.5,Math.floor(tile/8)+1.5,6)!==tile){
        faults.push(`${String(tile)}: approach must target the crate`);
      }
    }
    return faults;
  }
  expect(crateFaults(TUTORIAL_LEVEL.tiles,source.collision)).toEqual([]);
  for(const [tile,entry] of TUTORIAL_LEVEL.tiles.entries()){
    if(entry.kind!=='station'||!entry.ingredient)continue;
    for(const kind of ['counter','wall'] as const){
      const blocked=TUTORIAL_LEVEL.tiles.map((value,index)=>index===tile+8?{kind}:value);
      expect(crateFaults(blocked,source.collision)).not.toEqual([]);
    }
  }
  for(const kind of ['counter','wall'] as const){
    const tiles=TUTORIAL_LEVEL.tiles.map((value,index)=>index===38?{kind}:value);
    expect(crateFaults(tiles,source.collision)).not.toEqual([]);
    const collision=source.collision.map((value,index)=>index===38?kind:value);
    expect(crateFaults(TUTORIAL_LEVEL.tiles,collision)).not.toEqual([]);
  }
  expect(TUTORIAL_LEVEL.tiles[24]?.kind).toBe('wall');
  expect(TUTORIAL_LEVEL.tiles[30]).toMatchObject({ingredient:'cucumber',facing:2});
});

it('TR-053 TR-055 one human walks every lesson with seven bot seats reserved for play', () => {
  let state = chooseSize(tabaoRush.init(41, makePlayers(1, false), {}, { ...EMPTY_SETUP, firstInRoom: true }), 8);
  state = step(state, createTick({ frames: new Map([['p1', { axes: [0, -1, 0, 0], held: 0, pressed: 0, released: 0, seq: 0, age: 0 }]]) }));
  state = takeCooks(state);
  const id = state.cooks[0]?.id ?? '';
  expect(state.phase).toBe('tutorial');
  expect(state.players.filter(p => p.bot)).toHaveLength(7);
  expect(state.cooks.map(c => c.id)).toEqual([id]);
  function human() {
    const cook = state.cooks.find(c => c.id === id);
    if (!cook) throw new Error('Missing human cook');
    return cook;
  }
  function walk(x: number, y: number) {
    for (let tick = 0; tick < 300; tick++) {
      const cook = human();
      const dx = x - cook.x, dy = y - cook.y;
      if (Math.hypot(dx, dy) < 0.06) return;
      state = step(state, createTick({ frames: new Map([[id, { axes: [Math.abs(dx) < 0.04 ? 0 : Math.sign(dx), Math.abs(dy) < 0.04 ? 0 : Math.sign(dy), 0, 0], held: 0, pressed: 0, released: 0, seq: tick, age: 0 }]]) }));
    }
    throw new Error('Human could not reach station approach');
  }
  function approach(tile: number) {
    // Cross the free middle lane before approaching either counter edge.
    const cook = human();
    if (cook.x > 6 && cook.y > 4) walk(5.5, cook.y);
    walk(human().x, 3.5);
    if (tile === 30) { walk(5.5, 3.5); walk(5.5, 4.5); walk(6.5, 4.5); }
    else walk(tile % 8 + 0.5, 3.5);
    const south = tile >= 40;
    walk(tile % 8 + 0.5, Math.floor(tile / 8) + (south ? -0.5 : 1.5));
    state = step(state, createTick({ frames: new Map([[id, { axes: [0, south ? 1 : -1, 0, 0], held: 0, pressed: 0, released: 0, seq: 0, age: 0 }]]) }));
    expect(state.cooks[0]?.targetTile).toBe(tile);
  }
  const lesson = (n: number) => { expect(state.tutorial?.step).toBe(n); };
  // Also walk the spare Chop approaches and Bin, which an idle bot could block.
  for (const tile of [12, 13, 44]) approach(tile);
  lesson(0);
  approach(9); state = press(state, id); lesson(1);
  approach(11); state = press(state, id);
  for (let i = 0; i < WORK_STEPS; i++) state = press(state, id, BUTTON.FACE_RIGHT, true);
  lesson(2); state = press(state, id); approach(43); state = press(state, id);
  for (let i = 0; i < COOK_STEPS; i++) state = step(state);
  state = press(state, id, BUTTON.FACE_RIGHT, true);
  for (let i = 0; i < COOK_STEPS / 2; i++) state = step(state);
  lesson(3); approach(30); state = press(state, id); lesson(4);
  approach(11); state = press(state, id);
  for (let i = 0; i < WORK_STEPS; i++) state = press(state, id, BUTTON.FACE_RIGHT, true);
  lesson(5); approach(42); state = press(state, id); approach(41); state = press(state, id); lesson(6);
  approach(43); state = press(state, id); approach(41); state = press(state, id); lesson(7);
  approach(11); state = press(state, id); approach(41); state = press(state, id); lesson(8);
  state = press(state, id); approach(TUTORIAL_SERVING_TILE); state = press(state, id);
  expect(state.phase).toBe('play'); expect(state.cooks).toHaveLength(8);
  expect(state.players.filter(p => p.bot)).toHaveLength(7);
});

/** Real interactions after setup; aim only positions cooks, never changes food/stations. */
function finishFromCrates(state: TabaoState, id: string, disconnected: string[] = []) {
  const hit=(s:TabaoState, player:string, bit:number=BUTTON.FACE_BOTTOM, hold=false)=>press(s,player,bit,hold,disconnected);
  const wait=(s:TabaoState)=>step(s,createTick({disconnected}));
  function cut(s:TabaoState, player:string) {
    s=hit(aim(s,player,11),player);
    for(let i=0;i<WORK_STEPS;i++)s=hit(s,player,BUTTON.FACE_RIGHT,true);
    return s;
  }
  state=hit(aim(state,id,9),id);
  state=cut(state,id); state=hit(state,id);
  state=hit(aim(state,id,43),id);
  for(let i=0;i<COOK_STEPS;i++)state=wait(state);
  state=hit(state,id,BUTTON.FACE_RIGHT,true);
  for(let i=0;i<COOK_STEPS/2;i++)state=wait(state);
  state=hit(aim(state,id,30),id); state=cut(state,id);
  state=hit(aim(state,id,42),id); state=hit(aim(state,id,41),id);
  state=hit(aim(state,id,43),id); state=hit(aim(state,id,41),id);
  state=hit(aim(state,id,11),id); state=hit(aim(state,id,41),id);
  expect(state.tutorial?.step).toBe(8);
  state=hit(state,id); state=hit(aim(state,id,TUTORIAL_SERVING_TILE),id);
  expect(state.phase).toBe('play');
  return state;
}
it.each(['leave','disconnect'] as const)('TR-055 a food holder can %s mid-lesson without locking the remaining cook', mode=>{
  let state=begin(2); const lost=state.cooks[0]?.id ?? '', remaining=state.cooks[1]?.id ?? '';
  state=press(aim(state,lost,9),lost);
  expect(state.tutorial?.step).toBe(1);
  expect(state.inventory.held[lost]?.ingredient).toBe('satay');
  state=mode==='leave' ? tabaoRush.leave(deepFreeze(state),lost) : step(state,createTick({disconnected:[lost]}));
  finishFromCrates(state,remaining,mode==='disconnect'?[lost]:[]);
});
it('TR-055 recovers a bad plate through crate, chop, grill, plate and serve inputs',()=>{
  let state=step(begin(1)); const id=state.cooks[0]?.id ?? '';
  const plate:Item={id:99,kind:'plate',container:'plate',contents:[{id:100,kind:'raw',ingredient:'satay',processes:[]}],place:{kind:'held',cook:id}};
  state={...state,tutorial:{step:7},inventory:inventory([plate]),nextItemId:101};
  state=press(aim(state,id,TUTORIAL_SERVING_TILE),id);
  expect(state.phase).toBe('tutorial');
  const rejected=state.inventory.held[id];
  expect(rejected).toEqual(plate);
  if(!rejected)throw new Error('Bad plate must remain held');
  expect(checkRecipe(rejected)).toHaveProperty('reason');
  state=press(aim(state,id,44),id);
  expect(state.inventory.held[id]?.contents).toEqual([]);
  // Return the emptied plate to its rack before preparing both fresh ingredients.
  state=press(aim(state,id,42),id);
  expect(state.inventory.held[id]).toBeUndefined();
  expect(state.stations?.[42]?.type).toBe('dish-rack');
  expect(state.stations?.[42]?.supply).toContainEqual({...plate,contents:[],processes:[],place:{kind:'counter',tile:42}});
  finishFromCrates(state,id);
});
