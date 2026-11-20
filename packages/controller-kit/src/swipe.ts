/// <reference lib="dom" />
export function swipeDirection(x: number, y: number): 'up' | 'down' | 'left' | 'right' | null {
  const ax = Math.abs(x), ay = Math.abs(y);
  if (Math.max(ax, ay) < 34 || Math.max(ax, ay) < Math.min(ax, ay) * 1.5) return null;
  return ax > ay ? x < 0 ? 'left' : 'right' : y < 0 ? 'up' : 'down';
}
export function bindSwipe(node: HTMLElement, page: EventTarget & { hidden: boolean }, choose: (direction: string) => void) {
  let pointer: number | undefined, x = 0, y = 0;
  const cancel = () => { pointer = undefined; node.dataset.held = 'false'; };
  const down = (raw: Event) => {
    const e = raw as PointerEvent;
    if (pointer !== undefined || e.button !== 0) return;
    try { node.setPointerCapture(e.pointerId); } catch { return; }
    e.preventDefault(); pointer = e.pointerId; x = e.clientX; y = e.clientY; node.dataset.held = 'true';
  };
  const up = (raw: Event) => {
    const e = raw as PointerEvent;
    if (pointer !== e.pointerId) return;
    const direction = swipeDirection(e.clientX - x, e.clientY - y);
    cancel(); if (direction) choose(direction);
  };
  const lost = (raw: Event) => { if ((raw as PointerEvent).pointerId === pointer) cancel(); };
  const hidden = () => { if (page.hidden) cancel(); };
  node.addEventListener('pointerdown', down); node.addEventListener('pointerup', up);
  node.addEventListener('pointercancel', lost); node.addEventListener('lostpointercapture', lost); page.addEventListener('visibilitychange', hidden);
  return () => { cancel(); node.removeEventListener('pointerdown', down); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', lost); node.removeEventListener('lostpointercapture', lost); page.removeEventListener('visibilitychange', hidden); };
}
