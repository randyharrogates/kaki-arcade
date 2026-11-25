import type { Page } from 'playwright';
import { afterEach, expect, it, vi } from 'vitest';
import { armRoomCodeResizeFrames, roomCodeResizeFrames, roomCodeVisibility, sampleRoomCodeResize } from './room-code-visibility';
afterEach(() => vi.unstubAllGlobals());
it('PLAT-034 rejects a missing real chip', () => {
  vi.stubGlobal('document', { querySelector: () => null });
  expect(roomCodeVisibility()).toEqual({ present:false,visible:false,uncovered:false,readable:false });
});
it('PLAT-034 detects clipping, hidden ancestors and a covering element', () => {
  const parent = { parentElement: null, closest: () => null };
  const code = { textContent: 'ABCD EFGH' }, url = { textContent: '127.0.0.1:6740/play' };
  const box = { left: 932, top: 37, right: 1243, bottom: 116, width: 311, height: 79 };
  const node = { parentElement: parent, children: [code,url], getBoundingClientRect: () => box, closest: () => null, contains: (hit: unknown) => hit === code || hit === url };
  let hit: unknown = code, hidden = false;
  vi.stubGlobal('innerWidth',1280); vi.stubGlobal('innerHeight',720);
  vi.stubGlobal('getComputedStyle',(element: unknown)=>({display:'block',visibility:'visible',opacity:element===parent && hidden ? '0' : '1'}));
  vi.stubGlobal('document',{querySelector:()=>node,elementFromPoint:()=>hit,createRange:()=>({selectNodeContents:()=>undefined,getBoundingClientRect:()=>({left:945,top:45,right:1230,bottom:105})})});
  expect(roomCodeVisibility()).toEqual({present:true,visible:true,uncovered:true,readable:true});
  hidden=true; expect(roomCodeVisibility().visible).toBe(false);
  hidden=false; box.right=1281; expect(roomCodeVisibility().visible).toBe(false);
  box.right=1243; hit=parent; expect(roomCodeVisibility().uncovered).toBe(false);
  hit={closest:()=>({})}; expect(roomCodeVisibility().uncovered).toBe(false);
});


it.each(['clear', 'hidden', 'covered', 'outgoing', 'slow', 'too-slow'])('PLAT-034 frame sampler rejects the resize gap: %s', async fault => {
  let now = 0, frame = 0;
  let resized = () => undefined;
  let raf = () => undefined;
  const node = {parentElement:null, hidden:false, inert:false, contains:()=>false,
    getBoundingClientRect:()=>({left:10,top:10,right:100,bottom:50,width:90,height:40})};
  vi.stubGlobal('window', {addEventListener: (_: string, callback: () => undefined) => { resized=callback; }});
  vi.stubGlobal('performance', {now:()=>now});
  vi.stubGlobal('requestAnimationFrame', (callback: () => undefined) => {raf=callback;});
  vi.stubGlobal('innerWidth',1280); vi.stubGlobal('innerHeight',720);
  vi.stubGlobal('document', {querySelector:()=>node, elementFromPoint:()=>fault === 'covered' && frame > 2 && now < 377 ? {closest:()=>null} : fault === 'outgoing' ? {closest:()=>({})} : node});
  vi.stubGlobal('getComputedStyle', ()=>({display:'block',visibility:fault === 'hidden' && frame > 2 && now < 377 ? 'hidden' : 'visible',opacity:'1'}));
  armRoomCodeResizeFrames();
  resized();
  while(now < 377) { now += fault === 'slow' ? 40 : fault === 'too-slow' ? 80 : 16; frame++; raf(); }
  const result = await roomCodeResizeFrames();
  expect(result.frames).toBe(fault === 'slow' ? 10 : fault === 'too-slow' ? 5 : 24);
  expect(result.elapsed).toBe(fault === 'slow' || fault === 'too-slow' ? 400 : 384);
  expect(result.checkedBefore300).toBe(fault === 'slow' ? 5 : fault === 'too-slow' ? 1 : 16);
  expect(result.passed).toBe(['clear', 'slow'].includes(fault));
  expect(result.outcome).toBe(['hidden', 'covered', 'outgoing'].includes(fault) ? 'fail' : fault === 'too-slow' ? 'inconclusive' : 'pass');
  if(!['hidden', 'covered', 'outgoing'].includes(fault)) expect(result.failures).toEqual([]);
  else {expect(result.failures).toHaveLength(fault === 'outgoing' ? 22 : 21); expect(result.failures[0]).toMatchObject({frame:3,ms:48});}
});


it.each([
  {outcomes: ['fail'], expected: 'fail', resets: 0},
  {outcomes: ['inconclusive', 'pass'], expected: 'pass', resets: 1},
  {outcomes: ['inconclusive', 'inconclusive', 'inconclusive'], expected: 'inconclusive', resets: 2},
] as const)('PLAT-034 retries only inconclusive samples: $outcomes', async ({outcomes, expected, resets}) => {
  const samples = outcomes.map(outcome => ({frames:5, elapsed:400,
    checkedBefore300:outcome === 'inconclusive' ? 1 : 3,
    outcome, passed:outcome === 'pass', failures:outcome === 'fail' ? [{visible:false}] : []}));
  let index = 0;
  const evaluate = vi.fn((fn: unknown) => fn === roomCodeResizeFrames ? Promise.resolve(samples[index++]) : Promise.resolve());
  const setViewportSize = vi.fn(() => Promise.resolve());
  const waitForFunction = vi.fn(() => Promise.resolve());
  const waitForTimeout = vi.fn(() => Promise.resolve());
  const page = {evaluate, setViewportSize, waitForFunction, waitForTimeout} as unknown as Page;
  const from = {width:1920,height:1080}, to = {width:1280,height:720};
  const result = await sampleRoomCodeResize(page, from, to);
  expect(result.outcome).toBe(expected);
  expect(result.passed).toBe(expected === 'pass');
  expect(result.attemptLog).toEqual(samples);
  expect(index).toBe(outcomes.length);
  expect(evaluate.mock.calls.map(([fn]) => fn)).toEqual(outcomes.flatMap(() => [armRoomCodeResizeFrames, roomCodeResizeFrames]));
  expect(setViewportSize.mock.calls).toEqual(outcomes.flatMap((_, attempt) => attempt < resets ? [[to], [from]] : [[to]]));
  expect(waitForFunction).toHaveBeenCalledTimes(resets);
  expect(waitForTimeout.mock.calls).toEqual(Array.from({length:resets}, () => [377]));
});
