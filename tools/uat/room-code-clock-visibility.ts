/// <reference lib="dom" />
/** PLAT-034: only the paused-clock resize test may accept a frame-zero crossfade.
 * Self-contained for page.evaluate; shared UAT visibility remains unchanged. */
export function clockRoomCodeVisibility() {
  const live = document.querySelector<HTMLElement>('.room-code-chip:not([data-outgoing])');
  const missing = {present: !!live, visible: false, uncovered: false};
  if (!live) return missing;
  function inspect(node: HTMLElement, allowFade = false) {
    const box = node.getBoundingClientRect();
    let visible = box.width > 0 && box.height > 0 && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
    for (let element: HTMLElement | null = node; element; element = element.parentElement) {
      const style = getComputedStyle(element);
      visible &&= !element.hidden && !element.inert && style.display !== 'none' && style.visibility === 'visible'
        && (Number(style.opacity) > 0 || element === node && allowFade);
    }
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {visible, uncovered: !!hit && (hit === node || node.contains(hit))};
  }
  const ordinary = inspect(live);
  if (ordinary.visible) return {present: true, ...ordinary};
  // Only the live node's zero opacity may be exempted, and only for its own
  // running 0→1 opacity animation. Hidden state and ancestor opacity still fail.
  const fading = Number(getComputedStyle(live).opacity) === 0 && live.getAnimations().some(animation => {
    if (animation.playState !== 'running') return false;
    const effect = animation.effect as KeyframeEffect | null;
    const frames = effect?.getKeyframes();
    return effect?.target === live && !!frames && frames.length >= 2
      && Number(frames[0]?.opacity) === 0 && Number(frames.at(-1)?.opacity) === 1;
  });
  if (!fading || !inspect(live, true).visible) return missing;
  for (const clone of document.querySelectorAll<HTMLElement>('.room-code-chip[data-outgoing]')) {
    if (clone.textContent !== live.textContent || Number(getComputedStyle(clone).opacity) !== 1) continue;
    // Outgoing clones ignore pointer hits (the probe style enables only the live chip),
    // so enable this clone just for its own hit tests and restore it afterwards.
    const previous = clone.style.pointerEvents;
    clone.style.pointerEvents = 'auto';
    try {
      const outgoing = inspect(clone);
      if (!outgoing.visible || !outgoing.uncovered) continue;
      // Do not use the clone to excuse foreign content covering the live position.
      const box = live.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      if (hit && (hit === live || live.contains(hit) || hit === clone || clone.contains(hit))) return {present: true, ...outgoing};
    } finally {
      clone.style.pointerEvents = previous;
    }
  }
  return missing;
}
