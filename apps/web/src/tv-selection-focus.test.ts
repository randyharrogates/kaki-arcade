import { afterEach, expect, it, vi } from 'vitest';
import { duration } from '@kaki/ui';
import type * as UI from '@kaki/ui';
import { TVSelectionFocus } from './TVSelectionFocus';
const hooks = vi.hoisted(() => ({ index:0, refs:[] as {current:unknown}[], effect:undefined as undefined | (()=>(()=>void)|undefined), reduced:false }));
vi.mock('preact/hooks',()=>({
  useRef:(initial:unknown)=>{const index=hooks.index++; return hooks.refs[index] ??= {current:initial};},
  useLayoutEffect:(effect:()=>undefined|(()=>void))=>{hooks.effect=effect;},
}));
vi.mock('@kaki/ui',async importOriginal=>({...await importOriginal<typeof UI>(),reducedMotion:()=>hooks.reduced}));
afterEach(()=>{vi.unstubAllGlobals();hooks.refs=[];hooks.reduced=false;});
it('PLAT-020 focus follows scaled TV coordinates, eases taps and tracks held input immediately',()=>{
  let left=100;
  const animate=vi.fn(()=>({cancel:vi.fn()}));
  const target={getBoundingClientRect:()=>({left,top:100,width:150,height:40})};
  const parent={offsetWidth:1000,getBoundingClientRect:()=>({left:50,top:50,width:500}),querySelector:()=>target};
  const ring={parentElement:parent,style:{},hidden:true,animate};
  vi.stubGlobal('ResizeObserver',class {observe(){/* Input-driven observation only. */} disconnect(){/* Cleanup. */}});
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
  animate.mockClear();left=200;draw(3,true);expect(animate).not.toHaveBeenCalled();
  hooks.reduced=true;left=250;draw(4);expect(animate).not.toHaveBeenCalled();
  expect(ring.style).toMatchObject({left:px(400)});cleanup?.();
});
