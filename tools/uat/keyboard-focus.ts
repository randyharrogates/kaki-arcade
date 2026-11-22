import type { Locator, Page } from 'playwright';

/** PLAT-024 / CTRL-009: follow the visible navigation contract, never a control name. */
export function focusAxis(hint: string, orientation: string | null, layout: string, hasSliders = false): 'vertical' | 'horizontal' {
  if (/↑\s*↓\s*focus|Up\s*\/\s*Down:\s*focus/i.test(hint)) return 'vertical';
  if (hasSliders) return 'vertical';
  if (/Left and Right:\s*choose|←\s*→\s*(?:choose|focus)/i.test(hint)) return 'horizontal';
  if (orientation === 'vertical' || orientation === 'horizontal') return orientation;
  if (layout === 'column' || layout === 'grid-row') return 'vertical';
  if (layout === 'row' || layout === 'grid-column') return 'horizontal';
  throw new Error('Keyboard focus orientation is not exposed by hints or container layout');
}

export function focusKey(axis: 'vertical' | 'horizontal', current: number, target: number, sliderFocused = false): string {
  return axis === 'vertical' || sliderFocused ? target < current ? 'ArrowUp' : 'ArrowDown' : target < current ? 'ArrowLeft' : 'ArrowRight';
}

/** Reach a real DOM control by keys; preserve slider values before activation/stills. */
export async function focusByKeyboard(page: Page, target: Locator): Promise<void> {
  await target.waitFor({ state: 'visible' });
  for (let attempt = 0; attempt < 20; attempt++) {
    const state = await target.evaluate(node => {
      const active = document.activeElement;
      let container = node.parentElement;
      while (container && active && !container.contains(active)) container = container.parentElement;
      if (!container) throw new Error('Keyboard target and focus have no shared container');
      const controls = [...container.querySelectorAll('button:not(:disabled):not([tabindex="-1"]), a[href], [role="slider"]')];
      const style = getComputedStyle(container);
      const screen = node.closest('[role="dialog"], main, .screen') ?? container;
      return {
        reached: active === node,
        container: `${container.tagName}.${container.className}`,
        screen: `${screen.tagName}.${screen.className}`,
        hasSliders: controls.some(control => control.getAttribute('role') === 'slider'),
        sliderFocused: active?.getAttribute('role') === 'slider',
        current: active ? controls.indexOf(active) : -1, target: controls.indexOf(node),
        hint: [...screen.querySelectorAll('.host-hints, [role="status"]')].map(el => el.textContent).join(' '),
        orientation: container.getAttribute('aria-orientation'),
        layout: style.display === 'grid' ? style.gridAutoFlow.startsWith('column') ? 'grid-column' : 'grid-row' : style.display === 'flex' ? style.flexDirection : '',
      };
    });
    if (state.reached) return;
    const axis = focusAxis(state.hint, state.orientation, state.layout, state.hasSliders);
    // Pin the slider that had focus before the press: `:focus` would re-resolve to the next
    // control, and two sliders side by side (Music, Effects) have different values (rerun 8 C-12).
    const focusedSlider = page.locator('[role="slider"]:focus');
    const label = await focusedSlider.count() ? await focusedSlider.getAttribute('aria-label') : null;
    const slider = label === null ? focusedSlider : page.locator(`[role="slider"][aria-label="${label}"]`);
    const before = await focusedSlider.count() ? await slider.getAttribute('aria-valuenow') : null;
    const key = focusKey(axis, state.current, state.target, state.sliderFocused);
    console.info('Keyboard focus move', { ...state, axis, key });
    await page.keyboard.press(key);
    await page.waitForFunction(() => new Promise(resolve => requestAnimationFrame(() => { resolve(true); })));
    if (before !== null && await slider.count() && await slider.getAttribute('aria-valuenow') !== before) {
      // A navigation press must not change a setting. Restore via real input, then report it.
      if (!await slider.evaluate(node => node === document.activeElement)) throw new Error(`App fault: focus navigation changed slider ${String(label)} and moved focus away; value not restored`);
      for (let restore = 0; restore < 20 && await slider.getAttribute('aria-valuenow') !== before; restore++) {
        const value = Number(await slider.getAttribute('aria-valuenow'));
        await page.keyboard.press(value > Number(before) ? 'ArrowLeft' : 'ArrowRight');
        await page.waitForFunction(previous => {
          const focused = document.querySelector('[role="slider"]:focus');
          return focused !== null && Number(focused.getAttribute('aria-valuenow')) !== previous;
        }, value);
      }
      if (await slider.getAttribute('aria-valuenow') !== before) throw new Error('Could not restore slider after keyboard stepping');
      throw new Error('App fault: focus navigation changed a slider; starting value restored');
    }
  }
  throw new Error('Keyboard could not reach target after 20 focus moves');
}
