/** PERF-001: allow a results paint; hidden tabs cannot provide animation frames. */
export function deferScreenDestroy(destroy: () => void): void {
  let disposed = false;
  const finish = () => { if (disposed) return; disposed = true; clearTimeout(fallback); destroy(); };
  const fallback = setTimeout(finish, 1000);
  if (typeof document !== 'undefined' && document.hidden) return;
  requestAnimationFrame(() => { requestAnimationFrame(() => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(finish, { timeout: 1000 });
    else setTimeout(finish, 0);
  }); });
}
