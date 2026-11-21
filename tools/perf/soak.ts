import type { Assessment } from './metrics.js';

/** PERF-030, NFR-REL: observation times use one calibrated monotonic clock. */
export interface HeapSample { elapsedMs: number; bytes: number }
export interface InputObservation {
  pressedMs: number;
  appliedMs: number | null;
  releasedMs: number;
  clearedMs: number | null;
}
export interface ViewObservation {
  sentMs: number;
  convergedMs: number | null;
}
const valid = (value: number) => Number.isFinite(value) && value >= 0;

/** Missing/invalid samples never become zero growth. The 10% limit is strict. */
export function memoryGrowth(series: readonly HeapSample[]): number | null {
  if (series.length < 2 || series.some((s, i) => !valid(s.elapsedMs) || !Number.isFinite(s.bytes) || s.bytes <= 0 || (i > 0 && s.elapsedMs <= (series[i - 1]?.elapsedMs ?? Infinity)))) return null;
  const start = series[0], end = series.at(-1);
  return start && end ? end.bytes / start.bytes - 1 : null;
}

/** Every press and release requires an authoritative host observation. */
export function stuckInput(sample: InputObservation, budgetMs = 50): boolean {
  const { pressedMs, appliedMs, releasedMs, clearedMs } = sample;
  return !valid(budgetMs) || !valid(pressedMs) || !valid(releasedMs) || releasedMs < pressedMs ||
    appliedMs === null || clearedMs === null || !valid(appliedMs) || !valid(clearedMs) ||
    appliedMs < pressedMs || appliedMs - pressedMs > budgetMs ||
    clearedMs < releasedMs || clearedMs - releasedMs > budgetMs;
}

/** Match the exact per-phone revision/phase sent by the host, not another phone. */
export function desynchronised(sample: ViewObservation): boolean {
  return !valid(sample.sentMs) || sample.convergedMs === null || !valid(sample.convergedMs) ||
    sample.convergedMs < sample.sentMs || sample.convergedMs - sample.sentMs > 1000;
}

export interface SoakResult {
  elapsedMs: number;
  warmupComplete?: boolean;
  phones: number;
  completedGames: string[];
  heap: HeapSample[];
  crashes: string[];
  inputs: InputObservation[][];
  views: ViewObservation[][];
}

/** A shortened dry run is diagnostic and cannot satisfy the 30-minute requirement. */
export function assessSoak(result: SoakResult): Assessment {
  const growth = memoryGrowth(result.heap);
  const failures: string[] = [];
  if (result.crashes.length) failures.push(`${String(result.crashes.length)} crash/error/disconnect events`);
  if (growth === null && result.heap.length >= 2) failures.push('invalid heap series');
  else if (growth !== null && result.warmupComplete !== false && growth >= 0.1) failures.push(`heap growth ${String(growth * 100)}% is not under 10%`);
  if (result.inputs.some(samples => samples.some(s => stuckInput(s)))) failures.push('unacknowledged/late input or uncleared release');
  if (result.views.some(samples => samples.some(desynchronised))) failures.push('phone view failed to converge within 1 second');
  if (failures.length) return { id: 'PERF-030', status: 'fail', reason: failures.join('; ') };
  const coverage = result.phones === 8 && result.inputs.length === 8 && result.views.length === 8 &&
    result.inputs.every(samples => samples.length > 0) && result.views.every(samples => samples.length > 0) &&
    ['tabao-rush', 'peek-poker', 'rabakz'].every(game => result.completedGames.includes(game));
  const cadence = result.heap.every((sample, i) => i === 0 || sample.elapsedMs - (result.heap[i - 1]?.elapsedMs ?? 0) <= 61000);
  if (growth === null || result.warmupComplete === false || !valid(result.elapsedMs) || result.elapsedMs < 1800000 || !coverage || !cadence || result.heap[0]?.elapsedMs !== 0 || (result.heap.at(-1)?.elapsedMs ?? 0) < result.elapsedMs) {
    return { id: 'PERF-030', status: 'insufficient samples', reason: 'Requires 30 measured minutes after warm-up, all three complete games, eight observed phones and heap samples every 60 seconds' };
  }
  return { id: 'PERF-030', status: 'pass', reason: `No crash; heap growth ${String(growth * 100)}% <10%; every observed press/release acknowledged within 50 ms; all eight phone views converged within 1 second` };
}

/** Harness-injected browser state, never imported by the application. */
export interface SoakArm {
  player: string; control: string; value: string | number; continuous: boolean;
  pressedMs: number | null; appliedMs: number | null; releasedMs: number | null; clearedMs: number | null;
}
export interface SoakBrowserState {
  arm: SoakArm | null;
  layouts: Record<string, number | null>; views: Record<string, number | null>;
  layoutTimes: Record<string, number>; viewTimes: Record<string, number>;
  completed: string[]; disconnected: boolean; offsetMs: number;
}
export interface SoakPhoneRevision { layout: string | null; view: string | null; phase: string | null; at: number }
declare global {
  interface Window {
    __kakiPerfPeers: RTCPeerConnection[];
    __soak: SoakBrowserState;
    __soakTimes: { down: number | null; up: number | null };
    __soakHistory: SoakPhoneRevision[];
  }
}
