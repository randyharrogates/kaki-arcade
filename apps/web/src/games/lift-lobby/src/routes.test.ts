import { expect, it } from 'vitest';
import { createTick } from '@kaki/platform/kit';
import { advanceLift, initLift } from './rules';
import recordings from './crew-routes.fixture.json' with { type:'json' };
import { recordedFrames } from '../../../../../../tools/lift-lobby/replay';

it.each(recordings.filter(r=>r.crew===1))('finishes job $stage before the deadline with solo controller input alone', route=>{
  let state=initLift([{id:'p1',seat:1,name:'Solo',colour:'seat-1'}],{stage:route.stage},false,{});
  for(const frames of recordedFrames(route))state=advanceLift(state,createTick({frames}));
  const arena=state.arenas[0];
  expect(state.over).toBe(true);
  expect(state.remaining).toBeGreaterThan(0);
  expect(arena?.delivered).toBe(arena?.total);
  expect(arena?.medal).toBe('gold');
  expect(arena?.finishTick).toBe(route.ticks);
});
