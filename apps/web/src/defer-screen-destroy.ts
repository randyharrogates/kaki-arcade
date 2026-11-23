/** PERF-001: allow a visible results paint, including when reduced motion removes overlap. */
export function deferScreenDestroy(destroy: () => void): void {
  requestAnimationFrame(() => { requestAnimationFrame(() => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(destroy, { timeout: 1000 });
    else setTimeout(destroy, 0);
  }); });
}
