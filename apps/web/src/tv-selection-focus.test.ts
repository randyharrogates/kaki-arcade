import { afterEach, expect, it, vi } from 'vitest';
import { duration, space } from '@kaki/ui';
import type * as UI from '@kaki/ui';
import { focusMove, focusPosition, layoutFocusPosition, TVSelectionFocus } from './TVSelectionFocus';
const hooks = vi.hoisted(() => ({ index:0, refs:[] as {current:unknown}[], effect:undefined as undefined | (()=>(()=>void)|undefined), unmount:undefined as undefined | (()=>(()=>void)|undefined), reduced:false }));
vi.mock('preact/hooks',()=>({
  useRef:(initial:unknown)=>{const index=hooks.index++; return hooks.refs[index] ??= {current:initial};},
  useLayoutEffect:(effect:()=>undefined|(()=>void),deps:unknown[])=>{if (deps.length === 0) hooks.unmount=effect; else hooks.effect=effect;},
}));
vi.mock('@kaki/ui',async importOriginal=>({...await importOriginal<typeof UI>(),reducedMotion:()=>hooks.reduced}));
afterEach(()=>{vi.unstubAllGlobals();hooks.refs=[];hooks.reduced=false;});
it('PLAT-020 focus follows scaled TV coordinates, eases taps and tracks held input immediately',()=>{
  let left=100;
  const cancel=vi.fn();
  const animate=vi.fn(()=>({cancel}));
  vi.stubGlobal('getComputedStyle',()=>({opacity:'1'}));
  vi.stubGlobal('requestAnimationFrame',vi.fn(()=>1));
  vi.stubGlobal('cancelAnimationFrame',vi.fn());
  const target={contains:()=>false,parentElement:null,getBoundingClientRect:()=>({left,top:100,width:150,height:40})};
  const parent={offsetWidth:1000,offsetHeight:600,closest:()=>null,getBoundingClientRect:()=>({left:50,top:50,width:500,height:300}),querySelector:()=>target};
  const ring={parentElement:parent,style:{},hidden:true,animate};
  vi.stubGlobal('ResizeObserver',class {constructor(private callback: () => void) {} observe(){this.callback();} disconnect(){/* Cleanup. */}});
  vi.stubGlobal('window',{addEventListener:vi.fn(),removeEventListener:vi.fn()});
  let cleanup:(()=>void)|undefined;
  const draw=(revision:number,direct=false)=>{
    cleanup?.();hooks.index=0;
    TVSelectionFocus({revision,direct});
    const ref=hooks.refs[0]; if (!ref) throw new Error('Missing focus ref');
    ref.current=ring;cleanup=hooks.effect?.();
  };
  const px=(value:number)=>`${String(value)}px`;
  draw(1);expect(ring.style).toMatchObject({left:px(100),top:px(100),width:px(300),height:px(80)});
  expect(animate).not.toHaveBeenCalled();
  left=150;draw(2);
  expect(animate).toHaveBeenCalledWith(expect.any(Array),expect.objectContaining({duration:duration.base}));
  expect(duration.base).toBeGreaterThan(0); expect(cancel).not.toHaveBeenCalled();
  draw(3); expect(cancel).not.toHaveBeenCalled();
  animate.mockClear();left=200;draw(3,true);expect(animate).not.toHaveBeenCalled();
  hooks.reduced=true;left=250;draw(4);expect(animate).not.toHaveBeenCalled();
  expect(ring.style).toMatchObject({left:px(400)});cleanup?.();
  cancel.mockClear(); hooks.unmount?.()?.(); expect(cancel).toHaveBeenCalledOnce();
});

it('PLAT-025 stores stage coordinates across viewport scales and skips resized or different containers', () => {
  const container = {} as Element;
  const target = {left:150,top:100,width:100,height:40};
  const box = {left:50,top:50,width:500,height:300};
  const first = focusPosition(target, box, 1000, 600, container);
  expect(first).toMatchObject({left:200,top:100,width:200,height:80});
  const scaled = focusPosition({left:300,top:200,width:200,height:80}, {left:100,top:100,width:1000,height:600}, 1000, 600, container);
  if (!scaled) throw new Error('Missing position');
  expect(focusMove(first, scaled)).toEqual({x:0,y:0});
  expect(focusMove(first, {...scaled,left:250})).toEqual({x:-50,y:0});
  expect(focusMove(first, {...scaled,parentWidth:900})).toBeNull();
  expect(focusMove(first, {...scaled,parentHeight:500})).toBeNull();
  expect(focusMove(first, {...scaled,container:{} as Element})).toBeNull();
  expect(focusPosition(target, {...box,width:0}, 1000, 600, container)).toBeNull();
});

it('PLAT-025 measures the final marker layout despite in-flight transformed rectangles', () => {
  const parent = {offsetWidth:1000,offsetHeight:600};
  const field = {offsetLeft:55,offsetTop:89,clientLeft:3,clientTop:3,offsetParent:parent};
  const target = {offsetLeft:144,offsetTop:34,offsetWidth:233,offsetHeight:55,offsetParent:field,
    getBoundingClientRect:()=>({left:999,top:999,width:1,height:1})};
  expect(layoutFocusPosition(target as unknown as HTMLElement, parent as HTMLElement)).toMatchObject({left:202-space[5],top:126-space[5],width:233+2*space[5],height:55+2*space[5]});
});
