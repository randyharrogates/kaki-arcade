import { expect, it, vi } from 'vitest';
import { makePlayers } from '@kaki/platform/kit';
import { FIRST_KITCHEN, FULL_KITCHEN, LEVELS, ARENAS } from '../src/levels/catalogue';
import { compileLevel, loadLevel } from '../src/levels/loader';
import { tabaoRush } from '../src';
import { inventory, type Item } from '../src/rules/state';
import { stationAcceptsHeld } from '../src/rules/route-acceptance';
import { acceptanceState, meaningfulGlow, reachableGlow, createStationGlows } from './station-glow';
import type { View } from './model';

it('TR-033 includes Bin and suppresses plain counters while retaining every teaching station and ingredient crate',()=>{
  for(const definition of [FIRST_KITCHEN,FULL_KITCHEN,...LEVELS,...ARENAS]) {
    const view={level:compileLevel(definition)} as View;
    for(let tile=0;tile<view.level.tiles.length;tile++) {
      const target=view.level.tiles[tile];
      expect(meaningfulGlow(view,tile),`${definition.id} ${String(tile)}`).toBe(target?.kind==='station');
    }
  }
});

it('TR-033 shows accepted disposal and filters storage without changing simulation acceptance or meaningful refusals',()=>{
  const initial=loadLevel(FIRST_KITCHEN,707,makePlayers(1,false)).state;if(!initial)throw new Error('Kitchen');
  const cook=initial.cooks[0];if(!cook)throw new Error('Cook');
  const held:Item={id:999,kind:'raw',ingredient:'chicken',processes:[],place:{kind:'held',cook:cook.id}};
  const state={...initial,inventory:inventory([held])},view=tabaoRush.publicView(state) as View;
  const reconstructed=acceptanceState(view);
  const bin=Object.values(state.stations ?? {}).find(s=>s.type==='bin');
  const counter=state.level.tiles.findIndex(tile=>tile.kind==='counter');
  const chop=Object.values(state.stations ?? {}).find(s=>s.type==='chop');
  const grill=Object.values(state.stations ?? {}).find(s=>s.type==='rice');
  if(!bin||!chop||!grill||counter<0)throw new Error('Fixture');
  expect(meaningfulGlow(view,counter)).toBe(false);
  for(const tile of [bin.tile]) {
    expect(stationAcceptsHeld(reconstructed,cook,tile)).toBe(true);
    expect(meaningfulGlow(view,tile)).toBe(true);
  }
  expect(meaningfulGlow(view,chop.tile)&&stationAcceptsHeld(reconstructed,cook,chop.tile)).toBe(true);
  expect(meaningfulGlow(view,grill.tile)).toBe(true);
  expect(stationAcceptsHeld(reconstructed,cook,grill.tile)).toBe(false);
});

it('TR-033 versus reconstructed acceptance matches the real mode for every held cook and station',()=>{
  for(const arena of ARENAS){
    const initial=loadLevel(arena,707,makePlayers(8,false).map((player,index)=>({...player,team:index<4?0:1}))).state;if(!initial)throw new Error('Arena');
    for(const plated of [false,true]){
    const items=initial.cooks.map((cook,index):Item=>({id:900+index,kind:plated?'plate':'raw',...(plated?{container:'plate',contents:[{id:1000+index*2,kind:'cooked' as const,ingredient:'satay',processes:['chop' as const,'grill' as const]},{id:1001+index*2,kind:'chopped' as const,ingredient:'cucumber',processes:['chop' as const]}]}:{ingredient:'chicken'}),processes:[],place:{kind:'held',cook:cook.id}}));
    const returnTile=Object.values(initial.stations ?? {}).find(station=>station.type==='return-counter')?.tile;if(returnTile===undefined)throw new Error('Return station');
    const queued:Item={id:3000,kind:'dirty-plate',container:'plate',place:{kind:'counter',tile:returnTile}};
    const state={...initial,versus:true,pantry:{ingredient:1,plates:2,refillAt:1000,plateRefillAt:1500},gold:{dish:'satay',nextAt:2000},returns:[{due:600,tile:returnTile,item:queued}],kitchens:(initial.kitchens ?? []).map(kitchen=>({...kitchen,orders:kitchen.orders.map(order=>({...order,dish:'satay'}))})),inventory:inventory(items)},view=tabaoRush.publicView(state) as View,reconstructed=acceptanceState(view);
    expect(reconstructed.versus).toBe(true);expect(reconstructed.gold).toEqual(state.gold);
    expect(reconstructed.pantry).toEqual(state.pantry);
    for(const cook of state.cooks)for(const station of view.stations)expect(stationAcceptsHeld(reconstructed,cook,station.tile),arena.id+String(station.tile)).toBe(stationAcceptsHeld(state,cook,station.tile));
  }
  }
});

it('TR-033 versus glows retain own kitchen acceptance and unlit centre counters, excluding the opposite kitchen; co-op is unchanged',()=>{
  for(const arena of ARENAS){
    const state=loadLevel(arena,707,makePlayers(2,false).map((p,i)=>({...p,team:i as 0|1}))).state;
    if(!state)throw Error('Arena');
    const held=state.cooks.map((cook,i):Item=>({id:900+i,kind:'raw',ingredient:'chicken',processes:[],place:{kind:'held',cook:cook.id}}));
    const view=tabaoRush.publicView({...state,versus:true,inventory:inventory(held)}) as View;
    const reconstructed=acceptanceState(view);
    for(const cook of view.cooks){
      let own=0,other=0;
      for(let tile=0;tile<view.level.tiles.length;tile++){
        const target=view.level.tiles[tile];if(target?.kind!=='station'&&target?.kind!=='counter')continue;
        const kitchen=target.kind==='station'?target.kitchen:undefined;
        const allowed=!kitchen||kitchen===cook.kitchen;
        expect(reachableGlow(view,cook,tile)).toBe(allowed);
        if(target.kind==='station'&&['chop','bin'].includes(reconstructed.stations?.[tile]?.type ?? '')) {
          expect(stationAcceptsHeld(reconstructed,cook,tile)).toBe(true);
          expect(meaningfulGlow(view,tile)&&reachableGlow(view,cook,tile)&&stationAcceptsHeld(reconstructed,cook,tile)).toBe(allowed);
        }
        expect(reachableGlow({...view,versus:false},cook,tile)).toBe(true);
        if(target.kind==='counter')expect(meaningfulGlow(view,tile)).toBe(false);
        if(kitchen){if(allowed)own++;else other++;}
      }
      expect(own).toBeGreaterThan(0);expect(other).toBeGreaterThan(0);
    }
  }
});

it('TR-033 update wires team reachability into both bracket and holder lane visibility',async()=>{
  const ctx=new Proxy({measureText:(value:string)=>({width:value.length*8})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>undefined});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const {Container,Texture,TextureSource}=await import('pixi.js');
  vi.spyOn(Texture,'from').mockImplementation(()=>new Texture({source:new TextureSource({width:162,height:146})}));
  try {
    for(const arena of ARENAS){
      const state=loadLevel(arena,707,makePlayers(2,false).map((p,i)=>({...p,team:i as 0|1}))).state;
      if(!state)throw Error('Arena');
      const cook=state.cooks[0];if(!cook)throw Error('Holder');
      const item:Item={id:900,kind:'raw',ingredient:'chicken',place:{kind:'held',cook:cook.id}};
      const view=tabaoRush.publicView({...state,versus:true,inventory:inventory([item])}) as View;
      const stage=new Container(),glows=createStationGlows(stage,view.stations.length);
      try {
        glows.update(view);
        let ownChop=0,ownBin=0,other=0;
        for(const [si,station] of view.stations.entries()){
          const tile=view.level.tiles[station.tile];if(tile?.kind!=='station')throw Error('Station');
          if(tile.kitchen!==cook.kitchen){
            expect(glows.brackets[si]?.visible).toBe(false);
            expect(glows.sprites[si]?.[0]?.visible).toBe(false);other++;
          } else if(station.type==='chop'||station.type==='bin'){
            expect(glows.brackets[si]?.visible).toBe(true);
            expect(glows.sprites[si]?.[0]?.visible).toBe(true);
            if(station.type==='chop')ownChop++;else ownBin++;
          }
        }
        expect(ownChop).toBeGreaterThan(0);expect(ownBin).toBeGreaterThan(0);expect(other).toBeGreaterThan(0);
      } finally {glows.destroy();stage.destroy({children:true});}
    }
  } finally {vi.restoreAllMocks();vi.unstubAllGlobals();}
});
