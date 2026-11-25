/// <reference lib="dom" />
import type { Page } from 'playwright';
/** PLAT-034: browser-side check shared by DOM regressions and TV stills.
 * `uncovered` cannot see a cover that itself has pointer-events: none.
 * Callers temporarily enable chip pointer events only around visibility probes. */
export function roomCodeVisibility() {
  const node = document.querySelector<HTMLElement>('.room-code-chip:not([data-outgoing])');
  if (!node) return { present: false, visible: false, uncovered: false, readable: false };
  const box = node.getBoundingClientRect();
  const visible = box.width > 0 && box.height > 0 && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight
    && !node.closest('[hidden], [inert]') && [node, ...ancestors(node)].every(element => {
      const style = getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0;
    });
  const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  const readable = [...node.children].every(child => {
    const range = document.createRange(); range.selectNodeContents(child);
    const ink = range.getBoundingClientRect();
    return !!child.textContent.trim() && ink.left >= box.left && ink.right <= box.right && ink.top >= box.top && ink.bottom <= box.bottom;
  });
  return { present: true, visible, uncovered: !!hit && (hit === node || node.contains(hit)), readable };
  function ancestors(element: Element) {
    const parents: Element[] = [];
    for (let parent = element.parentElement; parent; parent = parent.parentElement) parents.push(parent);
    return parents;
  }
}

/** Arm before a real resize: sample in-page RAFs from the resize event, never after a wait.
 * Require at least three checks before 300 ms (before the settled pass).
 * Two frames allow the sibling screen commit; every later check through 377 ms must pass.
 * After those two frames, a 16 ms timer also checks between frames: each check forces layout,
 * so it reads the committed DOM even when a loaded machine paints rarely (verify at load 13 drew
 * only two frames before 300 ms). Timer checks add strength; the frame checks are unchanged.
 * Self-contained for Playwright serialisation. A missing resize fails by timeout in the caller.
 */
export function armRoomCodeResizeFrames() {
  Reflect.set(window, 'roomCodeResizeFrames', new Promise(resolve => {
    window.addEventListener('resize', () => {
      const start = performance.now();
      let frames = 0, checkedBefore300 = 0;
      const failures: { frame: number; ms: number; visible: boolean; uncovered: boolean }[] = [];
      let done = false, timer: ReturnType<typeof setTimeout> | undefined;
      const check = (frame: number) => {
        const node = document.querySelector<HTMLElement>('.room-code-chip:not([data-outgoing])');
        const box = node?.getBoundingClientRect();
        let visible = !!node && !!box && box.width > 0 && box.height > 0 && box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
        for (let element = node; element; element = element.parentElement) {
          const style = getComputedStyle(element);
          visible &&= !element.hidden && !element.inert && style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0;
        }
        const hit = box && document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        // Every foreign hit covers the live chip, including an outgoing clone.
        const uncovered = !!node && !!hit && (hit === node || node.contains(hit));
        const ms = performance.now() - start;
        if (ms < 300) checkedBefore300++;
        if (!visible || !uncovered) failures.push({frame, ms, visible, uncovered});
        return ms;
      };
      const finish = (ms: number) => {
        done = true; clearTimeout(timer);
        const passed = checkedBefore300 >= 3 && ms >= 377 && failures.length === 0;
        const outcome = failures.length ? 'fail' : passed ? 'pass' : 'inconclusive';
        resolve({frames, elapsed: ms, checkedBefore300, failures, passed, outcome});
      };
      // Timer checks report frame 0; they start only after the two exempt frames.
      const tick = () => {
        if (done) return;
        const ms = check(0);
        if (ms < 377) timer = setTimeout(tick, 16);
      };
      const sample = () => {
        if (done) return;
        frames++;
        if (frames <= 2) { requestAnimationFrame(sample); return; }
        const ms = check(frames);
        if (frames === 3) timer = setTimeout(tick, 16);
        if (ms < 377) requestAnimationFrame(sample);
        else finish(ms);
      };
      requestAnimationFrame(sample);
    }, {once: true});
  }));
}
export interface RoomCodeResizeSample {
  frames: number; elapsed: number; checkedBefore300: number; passed: boolean;
  outcome: 'fail' | 'pass' | 'inconclusive'; failures: unknown[];
}
export function roomCodeResizeFrames(): Promise<RoomCodeResizeSample> {
  return Reflect.get(window, 'roomCodeResizeFrames') as ReturnType<typeof roomCodeResizeFrames>;
}

/** PLAT-034: best of up to three samples, like PERF-040. Retry only when no
 * failure was observed and load left the sample inconclusive; never retry a fail. */
export async function sampleRoomCodeResize(
  page: Page,
  from: {width: number; height: number},
  to: {width: number; height: number},
  attempts = 3,
  // UAT hosts resize the real window (tools/uat/viewport resizeViewport); DOM tests
  // use Playwright viewport emulation. Callers pass the one their page already uses,
  // so the helper never switches a headed host into emulation.
  resize: (page: Page, size: {width: number; height: number}) => Promise<void> = (page, size) => page.setViewportSize(size),
) {
  if (!Number.isInteger(attempts) || attempts < 1) throw new Error('Resize attempts must be a positive integer');
  const attemptLog: RoomCodeResizeSample[] = [];
  for (let attempt = 0; attempt < attempts; attempt++) {
    await page.evaluate(armRoomCodeResizeFrames);
    await resize(page, to);
    const sample = await page.evaluate(roomCodeResizeFrames);
    attemptLog.push(sample);
    if (sample.outcome !== 'inconclusive' || attempt === attempts - 1) return {...sample, attemptLog};
    // Allow RoomCode's settled pass before checking that its crossfade has finished.
    await resize(page, from);
    await page.waitForTimeout(377);
    await page.waitForFunction(() => {
      const chip = document.querySelector<HTMLElement>('.room-code-chip:not([data-outgoing])');
      if (!chip || document.querySelector('.room-code-chip[data-outgoing]')) return false;
      if (chip.getAnimations({subtree: true}).some(animation => animation.playState !== 'finished')) return false;
      for (let element: HTMLElement | null = chip; element; element = element.parentElement) {
        const style = getComputedStyle(element);
        if (element.hidden || element.inert || style.display === 'none' || style.visibility !== 'visible' || Number(style.opacity) !== 1) return false;
      }
      return true;
    });
  }
  throw new Error('Unreachable resize sample');
}
