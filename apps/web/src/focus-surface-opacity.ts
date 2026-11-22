/** PLAT-024: inherit only opacity that the separate focus overlay does not already share.
 * Sampling computed values follows the surface's own timing, easing and reduced-motion state.
 */
export function focusSurfaceOpacity(target: HTMLElement, ring: HTMLElement,
  opacity: (node: HTMLElement) => number = node => Number(getComputedStyle(node).opacity)): number {
  let result = 1;
  for (let node: HTMLElement | null = target; node && !node.contains(ring); node = node.parentElement) {
    result *= opacity(node);
  }
  return result;
}
