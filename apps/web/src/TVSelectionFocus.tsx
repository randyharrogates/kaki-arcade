import './tv-selection.css';
import { focusSurfaceOpacity } from './focus-surface-opacity';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { duration, easing, reducedMotion, space } from '@kaki/ui';
interface FocusBox { left: number; top: number; width: number; height: number }
interface FocusPosition extends FocusBox { parentWidth: number; parentHeight: number; container: Element }
/** Convert viewport rectangles to parent-relative stage units, including non-uniform scaling. */
export function focusPosition(target: FocusBox, parent: FocusBox, width: number, height: number, container: Element): FocusPosition | null {
  if (parent.width <= 0 || parent.height <= 0 || width <= 0 || height <= 0) return null;
  return { left: (target.left - parent.left) * width / parent.width, top: (target.top - parent.top) * height / parent.height,
    width: target.width * width / parent.width, height: target.height * height / parent.height,
    parentWidth: width, parentHeight: height, container };
}
export function focusMove(before: FocusPosition | null, next: FocusPosition): { x: number; y: number } | null {
  if (before?.container !== next.container || before.parentWidth !== next.parentWidth || before.parentHeight !== next.parentHeight) return null;
  return { x: before.left - next.left, y: before.top - next.top };
}
/** PLAT-025: offset coordinates ignore a marker's in-flight FLIP transform. */
export function layoutFocusPosition(target: HTMLElement, parent: HTMLElement): FocusPosition | null {
  let left = 0, top = 0;
  let node: HTMLElement | null = target;
  while (node && node !== parent) {
    left += node.offsetLeft; top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
    if (node && node !== parent) { left += node.clientLeft; top += node.clientTop; }
  }
  return node === parent ? { left: left - space[5], top: top - space[5], width: target.offsetWidth + 2 * space[5], height: target.offsetHeight + 2 * space[5],
    parentWidth: parent.offsetWidth, parentHeight: parent.offsetHeight, container: parent } : null;
}
/** PLAT-020 / PLAT-025: input-driven focus follower; held sticks track immediately. */
export function TVSelectionFocus({ revision, direct = false, layout = false }: { revision: number; direct?: boolean | undefined; layout?: boolean }) {
  const ring = useRef<HTMLDivElement>(null);
  const previous = useRef<FocusPosition | null>(null);
  const animation = useRef<Animation | undefined>(undefined);
  useLayoutEffect(() => () => { animation.current?.cancel(); }, []);
  useLayoutEffect(() => {
    const node = ring.current;
    const parent = node?.parentElement;
    const target = parent?.querySelector<HTMLElement>('.tv-setting-choices [data-focused="true"]') ?? parent?.querySelector<HTMLElement>('[data-focused="true"]');
    if (!node || !parent || !target) { if (node) node.hidden = true; return; }
    const move = () => {
      // reduced-motion: direct layout visibility follows the target; the animated move below checks reducedMotion().
      node.style.opacity = String(focusSurfaceOpacity(target, node));
      const tile = parent.closest('.game-tile');
      if (tile && (tile.getAttribute('data-expanded') !== 'true' || !tile.contains(target))) {
        node.hidden = true; previous.current = null; return;
      }
      const next = layout ? layoutFocusPosition(target, parent) : focusPosition(target.getBoundingClientRect(), parent.getBoundingClientRect(), parent.offsetWidth, parent.offsetHeight, parent);
      if (!next) { node.hidden = true; previous.current = null; return; }
      const before = previous.current;
      if (before && Object.keys(next).every(key => next[key as keyof FocusPosition] === before[key as keyof FocusPosition])) return;
      animation.current?.cancel();
      node.hidden = false;
      Object.assign(node.style, { left: `${String(next.left)}px`, top: `${String(next.top)}px`, width: `${String(next.width)}px`, height: `${String(next.height)}px` });
      const delta = focusMove(previous.current, next); previous.current = next;
      if (!delta || direct || reducedMotion() || delta.x === 0 && delta.y === 0) return;
      animation.current = node.animate([{ transform: `translate(${String(delta.x)}px, ${String(delta.y)}px)` }, { transform: 'translate(0, 0)' }], { duration: duration.base, easing: easing.inOut });
    };
    move();
    let frame = 0;
    const track = () => {
      move();
      let running = false;
      for (let ancestor: HTMLElement | null = target; ancestor; ancestor = ancestor.parentElement) {
        running ||= ancestor.getAnimations().some(a => a.playState === 'running');
      }
      if (running) frame = requestAnimationFrame(track);
    };
    frame = requestAnimationFrame(track);
    const observer = new ResizeObserver(move); observer.observe(target); observer.observe(parent);
    window.addEventListener('resize', move);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('resize', move); };
  }, [revision, direct, layout]);
  return <div class="tv-selection-focus" ref={ring} hidden aria-hidden="true"/>;
}
