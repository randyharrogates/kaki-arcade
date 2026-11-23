import { expect, it } from 'vitest';
import { makePlayers } from '@kaki/platform/kit';
import { FIRST_KITCHEN, FULL_KITCHEN, LEVELS, ARENAS } from '../src/levels/catalogue';
import { compileLevel, loadLevel } from '../src/levels/loader';
import { tabaoRush } from '../src';
import { inventory, type Item } from '../src/rules/state';
import { stationAcceptsHeld } from '../src/rules/route-acceptance';
import { acceptanceState, meaningfulGlow } from './station-glow';
import type { View } from './model';

it('TR-033 suppresses Bin and plain counters while retaining every teaching station and ingredient crate',()=>{
  for(const definition of [FIRST_KITCHEN,FULL_KITCHEN,...LEVELS,...ARENAS]) {
    const view={level:compileLevel(definition)} as View;
    for(let tile=0;tile<view.level.tiles.length;tile++) {
      const target=view.level.tiles[tile];
      expect(meaningfulGlow(view,tile),`${definition.id} ${String(tile)}`).toBe(target?.kind==='station'&&target.stationType!=='bin');
    }
  }
});

it('TR-033 filters accepted disposal/storage without changing simulation acceptance or meaningful refusals',()=>{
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
    expect(meaningfulGlow(view,tile)).toBe(false);
  }
  expect(meaningfulGlow(view,chop.tile)&&stationAcceptsHeld(reconstructed,cook,chop.tile)).toBe(true);
  expect(meaningfulGlow(view,grill.tile)).toBe(true);
  expect(stationAcceptsHeld(reconstructed,cook,grill.tile)).toBe(false);
});
