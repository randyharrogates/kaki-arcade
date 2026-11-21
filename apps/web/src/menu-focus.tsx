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
      if (!element || !(target instanceof HTMLElement) || target.closest('[inert], .outgoing') || !target.matches('.host-pause button, .pause-level, .host-shell button, .settings-screen button, .settings-screen select')) {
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
        { transform: `translate(${String(previous.left - next.left)}px, ${String(previous.top - next.top)}px) scale(${String(previous.width / next.width)}, ${String(previous.height / next.height)})` },
        { transform: 'none' },
      ], { duration: duration.base, easing: easing.inOut });
      previous = next;
    };
    refresh.current = move;
    document.addEventListener('focusin', move);
    window.addEventListener('resize', move);
    return () => { animation?.cancel(); document.removeEventListener('focusin', move); window.removeEventListener('resize', move); };
  }, []);
  useLayoutEffect(() => { refresh.current(); });
  return <div ref={ring} hidden class="console-menu-focus" aria-hidden="true"/>;
}
