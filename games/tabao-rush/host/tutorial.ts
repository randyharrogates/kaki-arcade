import { arc, easing, crossfade, pulse, reducedMotion, duration, exitDuration, space, PULSE_SCALE, TV_PRIMARY_WIDTH, TV_PRIMARY_OFFSET } from '../../../packages/ui/src/index';
import { kitchenDrawnBounds, tutorialKitchenFit } from './content-bounds';
import { TUTORIAL_LEVEL, TUTORIAL_CHECKLIST, TUTORIAL_STEPS, TUTORIAL_TARGETS } from '../src/rules/tutorial';
import { projectX, projectY, TILE, DEPTH } from './model';
import type { View } from './model';
import { dishRoute } from '../src/rules/route';
import { isolatedTutorialCrate } from './crate-label';
import tutorialCss from './tutorial.css?inline';
export const TUTORIAL_OFFSET = TV_PRIMARY_OFFSET;
/** One perimeter; the Act lesson encloses all three adjacent boards (TR-055). */
export function tutorialOutline(step: number, level: View['level']) {
  const target = TUTORIAL_TARGETS[step] ?? TUTORIAL_TARGETS[0];
  const tiles = (step === 1 || step === 4)
    ? level.tiles.flatMap((tile, index) => tile.kind === 'station' && tile.stationType === 'chop' ? [index] : [])
    : [target];
  const left = Math.min(...tiles.map(tile => projectX(tile % level.width, level.width)));
  const top = Math.min(...tiles.map(tile => projectY(Math.floor(tile / level.width), level.height)));
  const right = Math.max(...tiles.map(tile => projectX(tile % level.width, level.width) + TILE));
  const bottom = Math.max(...tiles.map(tile => projectY(Math.floor(tile / level.width), level.height) + TILE * DEPTH));
  // Border-box: the 8 px stroke sits outside the tile. Chop labels sit at
  // baseline 100, only 3.92 px above its bottom; reserve 13 px for descenders.
  const labelClearance = tiles.some(tile=>{const entry=level.tiles[tile];return entry?.kind==='station'&&!entry.ingredient;}) ? space[13] : 0;
  // Isolated crates use ordinary labels; their own ring reserves the ink gap.
  const outset = isolatedTutorialCrate(level,target) ? space[21] : space[8];
  return {
    x: left - TUTORIAL_OFFSET - outset,
    y: top - outset,
    width: right - left + 2 * outset,
    height: bottom - top + labelClearance + 2 * outset,
  };
}
/** Translation is in kitchen coordinates, independent of the outer viewport scale. */
export function tutorialRingPoint(base: { x: number; y: number }, transform: { m41: number; m42: number }) {
  return { x: base.x + transform.m41, y: base.y + transform.m42 };
}
/** DOM text sits over the same sprite renderer; only a step change creates motion. */
export function createTutorial(root: HTMLElement, onHidden: () => void = () => undefined, route?: HTMLCanvasElement) {
  const styles = document.createElement('style'); styles.textContent = tutorialCss; root.append(styles);
  const layer = document.createElement('section'); layer.className = 'tr-tutorial';
  layer.style.setProperty('--tr-tutorial-kitchen-width', `${String(TV_PRIMARY_WIDTH)}px`);
  layer.dataset.theme = 'tabao-rush'; layer.setAttribute('aria-label', 'Tutorial'); layer.hidden = true;

  const rail = document.createElement('div'); rail.className = 'tr-tutorial-rail';
  const count = document.createElement('span'); count.className = 'tr-tutorial-count'; count.textContent = 'Tutorial · make one satay dish';
  const titles = document.createElement('div'); titles.className = 'tr-tutorial-titles';
  const instruction = document.createElement('p'); instruction.className = 'tr-tutorial-instruction';
  const list = document.createElement('ol'); list.className = 'tr-tutorial-steps';
  const rows = TUTORIAL_CHECKLIST.map((rowText, index) => {
    const row = document.createElement('li');
    const number = document.createElement('span'); number.className = 'tr-tutorial-number'; number.textContent = String(index + 1);
    row.append(number, document.createTextNode(rowText)); list.append(row); return row;
  });
  const hint = document.createElement('p'); hint.className = 'tr-tutorial-hint'; hint.textContent = 'Leader: Skip at the top of your phone';
  rail.append(count, titles, instruction, list, hint);
  if (route) {
    route.className = 'tr-tutorial-route';
    route.setAttribute('role', 'img');
    route.setAttribute('aria-label', dishRoute('satay'));
  }
  const ring = document.createElement('div'); ring.className = 'tr-tutorial-ring'; ring.setAttribute('aria-hidden', 'true');
  ring.classList.add('tr-tutorial-main');
  const field=document.createElement('div');
  const camera=tutorialKitchenFit(kitchenDrawnBounds(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height));
  // Outline coordinates already include the practice column offset.
  field.style.transformOrigin='0 0';
  field.style.transform=`translate(${String(camera.x+TUTORIAL_OFFSET*camera.scale)}px, ${String(camera.y)}px) scale(${String(camera.scale)})`;
  field.append(ring);
  layer.append(field, rail); root.append(layer);
  let lastLeader: boolean | undefined;
  let cachedWidth = -1, cachedHeight = -1, wasVisible = false;
  let previous = -1, point = { x: 0, y: 0 };
  const animations = new Map<Animation, HTMLElement>();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const stopMotion = () => { if (media.matches) { animations.forEach((_, a) => { a.cancel(); }); animations.clear(); layer.hidden = !wasVisible; if (layer.hidden) onHidden(); titles.querySelectorAll('h1').forEach((node, index, nodes) => { if (index < nodes.length - 1) node.remove(); }); } };
  media.addEventListener('change', stopMotion);
  function animate(node: HTMLElement, motion: ReturnType<typeof pulse>, finish?: () => void) {
    if (!motion.options.duration) { finish?.(); return; }
    // reduced-motion: callers arrival/heading use shared pulse/enter/exit builders with the local media preference.
    const animation = node.animate(motion.keyframes, motion.options); animations.set(animation, node);
    void animation.finished.then(() => { animations.delete(animation); finish?.(); animation.cancel(); }, () => { animations.delete(animation); });
  }
  function arrival(node: HTMLElement) {
    const motion = pulse(); motion.options.easing = easing.out;
    // Even the widest target may expand by only 4 px per side, preserving clearance at the pulse peak.
    const peak = Math.min(PULSE_SCALE, 1 + space[8] / Math.max(parseFloat(node.style.width), parseFloat(node.style.height)));
    motion.keyframes = motion.keyframes.map(frame => frame.offset === undefined ? frame : { ...frame, transform: `scale(${String(peak)})` });
    animate(node, motion);
  }
  return {
    update(view: View, width: number, height: number, localLeader = false) {
      const visible = view.phase === 'tutorial' && view.tutorial !== undefined;
      if (lastLeader !== localLeader) { lastLeader = localLeader; hint.textContent = localLeader ? 'Leader: press K or Back to skip' : 'Leader: Skip at the top of your phone'; }
      if (visible !== wasVisible) {
        wasVisible = visible;
        if (visible) {
          layer.hidden = false;
          if (route) rail.insertBefore(route, list);
        } else route?.remove();
        const distance = space[34];
        animate(rail, { keyframes: visible ? [{ opacity: 0, transform: `translateX(${String(distance)}px)` }, { opacity: 1, transform: 'translateX(0)' }] : [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${String(distance)}px)` }], options: { duration: reducedMotion() ? 0 : visible ? duration.base : exitDuration('base'), delay: 0, easing: easing.out, fill: 'both' }, style: {} }, () => { if (!wasVisible) { layer.hidden = true; onHidden(); } });
      }
      if (!visible) { previous = -1; return; }
      const scale = Math.min(width / 1920, height / 1080);
      if (width !== cachedWidth || height !== cachedHeight) {
        cachedWidth = width; cachedHeight = height;
        layer.style.top = `${String((height - 1080 * scale) / 2)}px`;
        layer.style.transform = `translateX(-50%) scale(${String(scale)})`;
      }
      const step = view.tutorial.step;
      if (previous === step) return;
      if (previous >= 0) {
        const transform = getComputedStyle(ring).transform;
        point = tutorialRingPoint(point, new DOMMatrixReadOnly(transform === 'none' ? undefined : transform));
      }
      animations.forEach((node, animation) => { if (node !== rail) { animation.cancel(); animations.delete(animation); } });
      const copy = TUTORIAL_STEPS[step]; if (!copy) return;
      layer.dataset.step = String(step + 1);
      const old = titles.querySelector<HTMLHeadingElement>('h1:last-child');
      titles.querySelectorAll('h1').forEach(node => { if (node !== old) node.remove(); });
      const title = document.createElement('h1'); title.textContent = copy.title; titles.append(title);
      instruction.textContent = copy.instruction;
      const outline = tutorialOutline(step, view.level);
      const destination = { x: outline.x, y: outline.y };
      ring.style.width = `${String(outline.width)}px`; ring.style.height = `${String(outline.height)}px`;
      ring.style.left = `${String(outline.x)}px`; ring.style.top = `${String(outline.y)}px`;
      if (previous >= 0 && !reducedMotion()) {
        const move = arc(point, destination); move.options.easing = easing.inOut;
        // The element's base is already at its destination; offset the whole sampled arc.
        move.keyframes = move.keyframes.map(frame => ({ ...frame, transform: `translate(${String(point.x - destination.x)}px, ${String(point.y - destination.y)}px) ${String(frame.transform)}` }));
        animate(ring, move, () => { arrival(ring); });
        const fade = crossfade(); animate(title, fade.incoming);
        if (old) animate(old, crossfade({ exitOnly: true }).outgoing, () => { old.remove(); });
      } else { old?.remove(); if (!reducedMotion()) arrival(ring); }
      const group = copy.group;
      count.textContent = `Satay · step ${String(step + 1)} of ${String(TUTORIAL_STEPS.length)}`;
      rows.forEach((row, index) => {
        row.dataset.state = index < group ? 'done' : index === group ? 'current' : 'next';
        const number = row.querySelector('span');
        if (number) { number.textContent = index < group ? '✓' : String(index + 1); if (index === group - 1 && previous >= 0) animate(number, pulse()); }
      });
      point = destination; previous = step;
    },
    destroy() { media.removeEventListener('change', stopMotion); animations.forEach((_, a) => { a.cancel(); }); layer.remove(); styles.remove(); },
  };
}
