import { afterEach, expect, it, vi } from 'vitest';
import { clockRoomCodeVisibility } from './room-code-clock-visibility';

afterEach(() => vi.unstubAllGlobals());
it.each(['clear', 'hidden', 'display', 'no-clone', 'covered-clone', 'covered-live', 'ancestor-opacity', 'no-fade', 'wrong-text', 'partial-clone', 'offscreen', 'live', 'paused', 'reversed', 'other-target'])('PLAT-034 clock crossfade decision: %s', fault => {
  const parent = {parentElement:null};
  const live = {parentElement:parent, textContent:'ABCD EFGH /play', hidden:false, inert:false,
    contains:()=>false, getBoundingClientRect:()=>({left:10,top:10,right:100,bottom:50,width:90,height:40}),
    getAnimations:()=>fault === 'no-fade' ? [] : [{playState:fault === 'paused' ? 'paused' : 'running',effect:{target:fault === 'other-target' ? parent : live,getKeyframes:()=>fault === 'reversed' ? [{opacity:1},{opacity:0}] : [{opacity:0},{opacity:1}]}}]};
  const clone = {...live, style:{pointerEvents:''}, textContent:fault === 'wrong-text' ? 'OTHER' : live.textContent,
    getBoundingClientRect:()=>({left:200,top:10,right:fault === 'offscreen' ? 1300 : 290,bottom:50,width:90,height:40})};
  vi.stubGlobal('innerWidth',1280); vi.stubGlobal('innerHeight',720);
  vi.stubGlobal('getComputedStyle',(node: unknown)=>({
    display:node === live && fault === 'display' ? 'none' : 'flex',
    visibility:node === live && fault === 'hidden' ? 'hidden' : 'visible',
    opacity:node === live ? fault === 'live' ? '1' : '0' : node === parent && fault === 'ancestor-opacity' ? '0' : node === clone && fault === 'partial-clone' ? '0.5' : '1',
  }));
  vi.stubGlobal('document',{
    querySelector:()=>live,
    querySelectorAll:()=>fault === 'no-clone' ? [] : [clone],
    elementFromPoint:(x: number)=>{
      // The clone is hit-tested only while the helper has enabled its pointer events.
      if (x >= 100) expect(clone.style.pointerEvents).toBe('auto');
      return x < 100 ? fault === 'covered-live' ? {} : live : fault === 'covered-clone' ? {} : clone;
    },
  });
  const passes = fault === 'clear' || fault === 'live';
  expect(clockRoomCodeVisibility()).toEqual({present:true,visible:passes,uncovered:passes});
  // Pointer events are restored on every path, including rejected clones.
  expect(clone.style.pointerEvents).toBe('');
});
