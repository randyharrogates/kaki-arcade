import './tv-selection.css';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { duration, easing, reducedMotion } from '@kaki/ui';
/** PLAT-020 / PLAT-025: input-driven focus follower; held sticks track immediately. */
export function TVSelectionFocus({ revision, direct = false }: { revision: number; direct?: boolean | undefined }) {
  const ring = useRef<HTMLDivElement>(null);
  const previous = useRef<DOMRect | null>(null);
  useLayoutEffect(() => {
    const node = ring.current;
    const parent = node?.parentElement;
    const target = parent?.querySelector<HTMLElement>('.tv-setting-choices [data-focused="true"]') ?? parent?.querySelector<HTMLElement>('[data-focused="true"]');
    if (!node || !parent || !target) { if (node) node.hidden = true; return; }
    let animation: Animation | undefined;
    const move = () => {
      const next = target.getBoundingClientRect(), box = parent.getBoundingClientRect();
      const scale = box.width / parent.offsetWidth;
      if (!scale) return;
      node.hidden = false;
      Object.assign(node.style, { left: `${String((next.left - box.left) / scale)}px`, top: `${String((next.top - box.top) / scale)}px`, width: `${String(next.width / scale)}px`, height: `${String(next.height / scale)}px` });
      const before = previous.current; previous.current = next;
      animation?.cancel();
      if (!before || direct || reducedMotion() || before.left === next.left && before.top === next.top) return;
      animation = node.animate([{ transform: `translate(${String((before.left - next.left) / scale)}px, ${String((before.top - next.top) / scale)}px)` }, { transform: 'translate(0, 0)' }], { duration: duration.base, easing: easing.inOut });
    };
    move();
    const observer = new ResizeObserver(move); observer.observe(target);
    window.addEventListener('resize', move);
    return () => { observer.disconnect(); window.removeEventListener('resize', move); animation?.cancel(); };
  }, [revision, direct]);
  return <div class="tv-selection-focus" ref={ring} hidden aria-hidden="true"/>;
}
