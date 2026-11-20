import type { Scenario } from '@kaki/platform/kit';
import * as fs from 'node:fs';
import { expect, it } from 'vitest';
import { createTick, driveStep, STEP_MS } from '@kaki/platform';
import { runConformance, formatReport, conformanceTimeout, readSources } from '@kaki/platform/kit';
import { FirstShift, cooks } from '../dev/one-level.fixture';
import { tabaoRush } from './rules/game';
import { FIRST_KITCHEN } from './levels/catalogue';
import { validateLevel } from './levels/validator';
import { ROUND_LEVEL } from './rules/level';

it.each([1,4,8])('TR-051 completes chicken rice on level 1 with %i cooks', count=>{
  expect(validateLevel(FIRST_KITCHEN)).toEqual([]);
  const run=new FirstShift(count);
  expect(run.state.level).toBe(ROUND_LEVEL);
  expect(run.state.level.allowedDishes).toEqual(['chicken-rice']);
  run.dish();
  expect(run.state.serviceEvents?.[0]).toMatchObject({type:'served',dish:'chicken-rice'});
  expect(run.state.kitchens?.[0]?.score).toBeGreaterThanOrEqual(100);
  const score=run.state.kitchens?.[0]?.score ?? 0;
  const thresholds=run.state.kitchens?.[0]?.thresholds ?? [];
  expect(tabaoRush.results(run.state)).toMatchObject({extras:{stars:thresholds.filter(t=>score>=t).length}});
  // Open orders incur no penalty at the endpoint; results retain the final team score.
  while(!tabaoRush.isOver(run.state))run.tick();
  expect(tabaoRush.results(run.state).players).toHaveLength(count);
  expect(tabaoRush.results(run.state).score).toBe(run.state.kitchens?.[0]?.score);
});
it.each([0,1])('TR-056 late joiner at tick %i watches until the next round starts',tick=>{
  const run=new FirstShift(3);if(tick)run.tick();
  const joiner=cooks[3];if(!joiner)throw new Error('Missing fourth cook');
  run.state=tabaoRush.join(run.state,joiner);
  expect(run.state.cooks).toHaveLength(3);
  expect(tabaoRush.controllerLayout(run.state,'p4').controls).toEqual([{kind:'text',id:'watch',text:'Watch until the next round'}]);
  const next=tabaoRush.init(18,cooks.slice(0,4),{}, {firstInRoom:false,data:{},saved:null,teams:false});
  const playing=tabaoRush.step(next,createTick({actions:cooks.slice(0,4).map(p=>({player:p.id,control:'ready',value:'ready',revision:0}))}),STEP_MS);
  expect(playing.cooks.some(c=>c.id==='p4')).toBe(true);
  expect(tabaoRush.controllerLayout(playing,'p4').controls.some(c=>c.kind==='stick')).toBe(true);
});
it('TR-051 level 1 conforms at 1, 4 and 8 cooks', {timeout:conformanceTimeout(60000)},()=>{
  const scenarios:Scenario[]=[1,4,8].map((players):Scenario=>{
    const run=new FirstShift(players);run.dish();const pads=run.pads;
    return {name:`Level 1, ${String(players)} cooks`,players,seed:17,steps:12602,script:context=>({
      // Membership replay can leave or rejoin while the picker is still open.
      // Acknowledge the current seats rather than only the original first tick.
      actions:context.players.filter(p=>context.layout(p.id).controls.some(control=>
        control.kind==='options'&&control.id==='ready'&&control.options.some(option=>option.state!=='selected')
      )).map(p=>({player:p.id,control:'ready',value:'ready',revision:0})),
      pads:{p1:pads[context.step-1] ?? {buttons:[],stick:[0,0]}},
    })};
  });
  const report=runConformance(tabaoRush,scenarios, {sources:readSources(fs,new URL('./',import.meta.url).pathname)});
  expect(report.ok,formatReport(report)).toBe(true);
});

it.each([0, 1])('TR-051 membership changes still finish on the timer with %i cooks', count => {
  let state = tabaoRush.init(17, cooks.slice(0, 4), {}, { firstInRoom: false, data: {}, saved: null, teams: false });
  // Ready was sent against the layout before three other seats left this tick.
  state = driveStep(tabaoRush, state, createTick({ departed: cooks.slice(1, 4).map(p => p.id),
    actions: [{ player: 'p1', control: 'ready', value: 'ready', revision: 0 }] }), STEP_MS);
  expect(state.phase).toBe('play');
  state = tabaoRush.step(state, createTick(), STEP_MS);
  const endpoint = state.endTick;
  if (count === 0) state = tabaoRush.leave(state, 'p1');
  const joiner = cooks[3];
  if (!joiner) throw new Error('Missing fourth cook');
  state = tabaoRush.join(state, joiner);
  expect(state.players.find(p => p.id === joiner.id)?.spectating).toBe(true);
  expect(state.cooks).toHaveLength(count);
  while (state.tick < endpoint - 1) state = tabaoRush.step(state, createTick(), STEP_MS);
  expect(tabaoRush.isOver(state)).toBe(false);
  state = tabaoRush.step(state, createTick(), STEP_MS);
  expect(state.tick).toBe(endpoint);
  expect(tabaoRush.isOver(state)).toBe(true);
});
