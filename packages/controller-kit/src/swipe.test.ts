import { expect, it, vi } from 'vitest';
import { bindSwipe } from './swipe';
it('CTRL-003 swipe emits once on release, cancels hidden, lost and removed gestures', () => {
  const node = Object.assign(new EventTarget(), { dataset:{ held:'false' }, setPointerCapture:vi.fn() });
  const page = Object.assign(new EventTarget(), { hidden:false }), choose = vi.fn();
  const stop = bindSwipe(node as unknown as HTMLElement, page, choose);
  const pointer = (type:string,x:number,y:number,id=1) => { node.dispatchEvent(Object.assign(new Event(type,{ cancelable:true }), { button:0,pointerId:id,clientX:x,clientY:y })); };
  pointer('pointerdown',0,0); pointer('pointermove',80,0); expect(choose).not.toHaveBeenCalled();
  pointer('pointerup',80,0); pointer('pointerup',80,0); expect(choose).toHaveBeenCalledExactlyOnceWith('right');
  pointer('pointerdown',0,0); pointer('pointercancel',80,0); pointer('pointerup',80,0);
  pointer('pointerdown',0,0); pointer('lostpointercapture',80,0); pointer('pointerup',80,0);
  pointer('pointerdown',0,0); page.hidden = true; page.dispatchEvent(new Event('visibilitychange')); pointer('pointerup',80,0);
  page.hidden = false; pointer('pointerdown',0,0); stop(); pointer('pointerup',80,0);
  expect(choose).toHaveBeenCalledOnce(); expect(node.dataset.held).toBe('false');
});
