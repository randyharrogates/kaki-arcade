import { useLayoutEffect, useRef } from 'preact/hooks';
import { focusSurfaceOpacity } from './focus-surface-opacity';
import { duration, easing, reducedMotion } from '@kaki/ui';

/** One visual follower of DOM focus; it never owns selection or input. */
export function MenuFocus() {
  const ring = useRef<HTMLDivElement>(null);
  const refresh = useRef(() => { /* Installed with the focus listener. */ });
  useLayoutEffect(() => {
    let previous: DOMRect | undefined;
    let animation: Animation | undefined;
    let followingEntrance = false;
    let lastTarget: HTMLElement | undefined;
    const move = () => {
      const active = document.activeElement;
      // Browsers may clear DOM focus as soon as an exiting surface becomes inert.
      const target = active === document.body && lastTarget?.isConnected && lastTarget.closest('[inert]')
        ? lastTarget : active;
      const element = ring.current;
      if (!element || !(target instanceof HTMLElement) || target.closest('.outgoing') || !target.matches('.host-pause button, .pause-level, .host-shell button, .settings-screen button, .settings-screen select, .host-shell [role="button"]')) {
        if (element) element.hidden = true;
        previous = undefined;
        return;
      }
      lastTarget = target;
      // reduced-motion: direct layout visibility follows the target; the animated move below checks reducedMotion().
      element.style.opacity = String(focusSurfaceOpacity(target, element));
      element.toggleAttribute('data-inset', target.hasAttribute('data-focus-inset'));
      let entering = followingEntrance;
      for (let node = target.parentElement; node; node = node.parentElement) entering ||= node.getAnimations().some(a => a.playState === 'running');
      const next = target.getBoundingClientRect();
      if (!element.hidden && previous?.left === next.left && previous.top === next.top && previous.width === next.width && previous.height === next.height) return;
      element.hidden = false;
      Object.assign(element.style, { left: `${String(next.left)}px`, top: `${String(next.top)}px`, width: `${String(next.width)}px`, height: `${String(next.height)}px` });
      animation?.cancel();
      if (previous && next.width && next.height && !entering && !reducedMotion()) animation = element.animate([
        { left: `${String(previous.left)}px`, top: `${String(previous.top)}px`, width: `${String(previous.width)}px`, height: `${String(previous.height)}px` },
        { left: `${String(next.left)}px`, top: `${String(next.top)}px`, width: `${String(next.width)}px`, height: `${String(next.height)}px` },
      ], { duration: duration.base, easing: easing.inOut });
      previous = next;
    };
    let frame = 0;
    const resize = new ResizeObserver(move);
    const follow = () => {
      move();
      resize.disconnect();
      if (document.activeElement instanceof HTMLElement) resize.observe(document.activeElement);
      cancelAnimationFrame(frame);
      const track = () => {
        const animations: Animation[] = [];
        for (let node = lastTarget?.parentElement; node; node = node.parentElement) animations.push(...node.getAnimations().filter(a => a.playState === 'running'));
        const running = animations.length > 0;
        // Include the final unscaled measurement before allowing focus moves again.
        followingEntrance = followingEntrance || running;
        move();
        followingEntrance = running;
        if (running) frame = requestAnimationFrame(track);
      };
      frame = requestAnimationFrame(track);
    };
    // WAAPI exits do not emit animationstart; inert marks the surface's exit commit.
    const surfaces = new MutationObserver(follow);
    surfaces.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['inert'] });
    refresh.current = follow;
    follow();
    document.addEventListener('focusin', follow);
    window.addEventListener('resize', move);
    return () => { surfaces.disconnect(); resize.disconnect(); cancelAnimationFrame(frame); animation?.cancel(); document.removeEventListener('focusin', follow); window.removeEventListener('resize', move); };
  }, []);
  useLayoutEffect(() => { refresh.current(); });
  return <div ref={ring} hidden class="console-menu-focus" aria-hidden="true"/>;
}
