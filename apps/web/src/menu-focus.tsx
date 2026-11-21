import { useLayoutEffect, useRef } from 'preact/hooks';
import { duration, easing, reducedMotion } from '@kaki/ui';

/** One visual follower of DOM focus; it never owns selection or input. */
export function MenuFocus() {
  const ring = useRef<HTMLDivElement>(null);
  const refresh = useRef(() => { /* Installed with the focus listener. */ });
  useLayoutEffect(() => {
    let previous: DOMRect | undefined;
    let animation: Animation | undefined;
    const move = () => {
      const target = document.activeElement;
      const element = ring.current;
      if (!element || !(target instanceof HTMLElement) || target.closest('[inert], .outgoing') || !target.matches('.host-pause button, .pause-level, .host-shell button, .settings-screen button, .settings-screen select, [role="button"]')) {
        if (element) element.hidden = true;
        previous = undefined;
        return;
      }
      const next = target.getBoundingClientRect();
      if (!element.hidden && previous?.left === next.left && previous.top === next.top && previous.width === next.width && previous.height === next.height) return;
      element.hidden = false;
      Object.assign(element.style, { left: `${String(next.left)}px`, top: `${String(next.top)}px`, width: `${String(next.width)}px`, height: `${String(next.height)}px` });
      animation?.cancel();
      if (previous && next.width && next.height && !reducedMotion()) animation = element.animate([
        { left: `${String(previous.left)}px`, top: `${String(previous.top)}px`, width: `${String(previous.width)}px`, height: `${String(previous.height)}px` },
        { left: `${String(next.left)}px`, top: `${String(next.top)}px`, width: `${String(next.width)}px`, height: `${String(next.height)}px` },
      ], { duration: duration.base, easing: easing.inOut });
      previous = next;
    };
    let frame = 0;
    let alive = true;
    const resize = new ResizeObserver(move);
    const follow = () => {
      move();
      resize.disconnect();
      if (document.activeElement instanceof HTMLElement) resize.observe(document.activeElement);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Focus can precede the parent's WAAPI entrance installation.
        const animations: Animation[] = [];
        for (let node = document.activeElement; node; node = node.parentElement) animations.push(...node.getAnimations());
        void Promise.allSettled(animations.map(animation => animation.finished)).then(() => { if (alive) move(); });
        move();
      });
    };
    refresh.current = move;
    follow();
    document.addEventListener('focusin', follow);
    window.addEventListener('resize', move);
    return () => { alive = false; resize.disconnect(); cancelAnimationFrame(frame); animation?.cancel(); document.removeEventListener('focusin', follow); window.removeEventListener('resize', move); };
  }, []);
  useLayoutEffect(() => { refresh.current(); });
  return <div ref={ring} hidden class="console-menu-focus" aria-hidden="true"/>;
}
