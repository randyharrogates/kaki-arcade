/** NFR-A11Y: retain the current action and facing, freeze decorative frame motion. */
export function cookFrame(sample: number, count: number, loop: boolean, reduced: boolean): number {
  if (reduced) return 0;
  return loop ? Math.floor(sample) % count : Math.min(count - 1, Math.floor(sample));
}
