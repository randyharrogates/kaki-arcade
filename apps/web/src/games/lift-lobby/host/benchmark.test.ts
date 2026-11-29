import { afterEach, expect, it, vi } from 'vitest';
import type * as Scene from './scene';
import type { Arena } from '../src/types';
import { makeScene } from './scene';
import { benchmarkScene } from './benchmark';

const probes=vi.hoisted(()=>({draw:vi.fn<(arena:Arena,tick:number)=>void>(),dispose:vi.fn()}));
vi.mock('./scene',async importOriginal=>({
  ...await importOriginal<typeof Scene>(),
  makeScene:vi.fn(()=>Object.assign(probes.draw,{dispose:probes.dispose})),
}));
afterEach(()=>{vi.clearAllMocks();vi.unstubAllGlobals();});

it.each([1920,3840])('sizes a detached four-crew benchmark for a %i-pixel TV',width=>{
  vi.stubGlobal('document',{createElement:()=>({style:{},getContext:()=>null,remove:vi.fn()})});
  const target={append:vi.fn()} as unknown as HTMLElement;
  const scene=benchmarkScene(target,{width,height:width*9/16,assets:{images:{},detail:'full'}});
  const factory=vi.mocked(makeScene);
  expect(factory.mock.calls.map(call=>[call[4],call[6]])).toEqual(Array(4).fill(['quadrant',width/2]));
  scene.draw(0);
  expect(probes.draw.mock.calls.map(([a])=>a.team)).toEqual([0,1,2,3]);
  expect(probes.draw.mock.calls.map(([a])=>a.movers.length)).toEqual([2,2,2,2]);
  scene.destroy();
  expect(probes.dispose).toHaveBeenCalledTimes(4);
});
