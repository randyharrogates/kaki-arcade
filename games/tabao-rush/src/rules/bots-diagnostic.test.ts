import { it } from 'vitest';
import { createTick, STEP_MS, EMPTY_SETUP } from '@kaki/platform';
import { tabaoRush } from './game';
import { pickStep } from './cook-picker';
import { stars } from './orders';

// TR-006 / T-16 diagnostic only: deliberately makes no monotonic-star assertion.
it.each([808,809,810,811,812,813,814,815])('TR-006 records dishes, score and stars for seed %i', seed => {
  for (let size=2;size<=8;size++) {
    const human={id:'human',name:'Human',seat:1,colour:'seat-1' as const};
    let s=tabaoRush.init(seed,[human],{},EMPTY_SETUP);
    s=pickStep(s,createTick({leader:human.id,actions:[{player:human.id,control:'header-action',value:String(size),revision:0}]}));
    s={...s,phase:'play',cooks:s.cooks.map((c,i)=>({...c,...s.level.spawns[(i+seed)%8],targetTile:null}))};
    for(let tick=0;tick<s.endTick;tick++)s=tabaoRush.step(s,createTick(),STEP_MS);
    const k=s.kitchens?.[0];if(!k)throw new Error('Missing kitchen');
    // eslint-disable-next-line no-console -- T-16 diagnostic, never a threshold assertion.
    console.log('STARS',seed,size,k.completed,k.score,stars(k));
  }
},60000);
