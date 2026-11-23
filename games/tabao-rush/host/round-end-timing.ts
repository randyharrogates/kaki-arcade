/** PERF-001: harness opt-in uses only standard User Timing, never diagnostic globals. */
export function roundEndTiming(name: string): () => void {
  if (!(import.meta as ImportMeta & { env?: { DEV: boolean } }).env?.DEV && performance.getEntriesByName('kaki:round-end:enabled', 'mark').length === 0) return noop;
  const start = performance.now();
  return () => { performance.measure(`kaki:round-end:${name}`, { start, end: performance.now() }); };
}
function noop(): void { /* Production without a capture is inert. */ }
