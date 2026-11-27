import type { Page } from 'playwright';
import { summary, type Assessment } from './metrics.js';

/** PERF-030, NFR-REL: observation times use one calibrated monotonic clock. */
export interface HeapSample { elapsedMs: number; bytes: number; boundary?: 'baseline' | 'cycle-end' }
export interface InputObservation {
  hostReleaseEvidenceMs?: number | undefined;
  hostReleaseReceiptMs?: number | undefined;
  endedMs?: number | undefined;
  interrupted?: boolean;
  phoneReceipt?: { at: number; reason: string | null; accepted: boolean };
  refusal?: { reason: string; at: number; connectionId: string };
  uncertaintyMs?: number;
  hostPressedMs?: number | null;
  hostReleasedMs?: number | null;
  pressedMs: number;
  appliedMs: number | null;
  releasedMs: number;
  clearedMs: number | null;
}
export interface ViewObservation {
  sentMs: number;
  convergedMs: number | null;
  game?: string;
  kind?: 'layout' | 'view';
  revision?: number;
  superseded?: boolean;
  leftViewMs?: number;
  nullClass?: 'superseded' | 'left-view' | 'delivery-failure';
}
const valid = (value: number) => Number.isFinite(value) && value >= 0;

/** Missing/invalid samples never become zero growth. The 10% limit is strict. */
export function memoryGrowth(series: readonly HeapSample[]): number | null {
  if (series.length < 2 || series.some((s, i) => !valid(s.elapsedMs) || !Number.isFinite(s.bytes) || s.bytes <= 0 || (i > 0 && s.elapsedMs <= (series[i - 1]?.elapsedMs ?? Infinity)))) return null;
  const start = series[0], end = series.at(-1);
  return start && end ? end.bytes / start.bytes - 1 : null;
}

/** Only the picker AFTER a completed warm-up cycle may initialise the baseline. */
export function cycleHeapBoundary(completedCycles: number): HeapSample['boundary'] {
  return completedCycles === 1 ? 'baseline' : completedCycles > 1 ? 'cycle-end' : undefined;
}

/** D-390: timer samples measure gaps, only complete-cycle picker boundaries measure growth. */
export function cycleMemoryGrowth(series: readonly HeapSample[]): number | null {
  const baseline = series.find(s => s.boundary === 'baseline');
  const end = series.findLast(s => s.boundary === 'cycle-end' && s.elapsedMs > (baseline?.elapsedMs ?? Infinity));
  return baseline && end ? memoryGrowth([baseline, end]) : null;
}

/** Source revisions may be content hashes, so ordering is defined by sends, never magnitude. */
export function settleViewSends(sends: readonly ViewObservation[]): ViewObservation[] {
  return sends.map((send, i) => {
    if (send.convergedMs !== null) return send;
    const later = sends.slice(i + 1).find(s => s.kind === send.kind && s.game === send.game && s.sentMs >= send.sentMs &&
      s.sentMs <= send.sentMs + 1000 && s.convergedMs !== null && !desynchronised({ ...s, superseded: false }));
    const left = send.leftViewMs !== undefined && send.leftViewMs >= send.sentMs && send.leftViewMs <= send.sentMs + 1000;
    const nullClass = later ? 'superseded' : left ? 'left-view' : 'delivery-failure';
    return { ...send, superseded: !!later || left, nullClass };

  });
}

// D-388: PERF-030 detects stuck controls after 250 ms; PERF-010 has a separate budget.
const STUCK_INPUT_MS = 250;
// D-388 addendum: larger clock inversions invalidate the timing measurement.
const MAX_INPUT_INVERSION_MS = 50;

/** Copy trusted phone event epochs into the calibrated shared epoch. */
export function phoneInputTimes(times: { down: number | null; up: number | null }, offsetMs: number) {
  return { pressedMs: times.down === null ? NaN : times.down + offsetMs,
    releasedMs: times.up === null ? NaN : times.up + offsetMs };
}

function inputLatency(start: number, end: number | null, uncertaintyMs = 2): number | null {
  if (!valid(start) || end === null || !valid(end) || !valid(uncertaintyMs)) return null;
  const delta = end - start;
  return Math.max(0, delta);
}

/** Every press and release requires an authoritative host observation. */
export function stuckInput(sample: InputObservation, budgetMs = STUCK_INPUT_MS): boolean {
  if (sample.phoneReceipt?.reason && !sample.phoneReceipt.accepted) {
    const latency = inputLatency(sample.pressedMs, sample.phoneReceipt.at, sample.uncertaintyMs);
    return !gameRuleReason(sample.phoneReceipt.reason) || !valid(budgetMs) || latency === null || latency > budgetMs;
  }
  if (sample.refusal) return !valid(budgetMs) || !gameRuleReason(sample.refusal.reason) || !valid(sample.refusal.at) || sample.refusal.at - sample.pressedMs > budgetMs;
  if (releasedAtRoundEnd(sample)) return false;
  const { pressedMs, appliedMs, releasedMs, clearedMs } = sample;
  return !valid(budgetMs) || !valid(pressedMs) || !valid(releasedMs) || releasedMs < pressedMs ||
    appliedMs === null || clearedMs === null || !valid(appliedMs) || !valid(clearedMs) ||
    inputLatency(pressedMs, appliedMs, sample.uncertaintyMs) === null || appliedMs - pressedMs > budgetMs ||
    inputLatency(releasedMs, clearedMs, sample.uncertaintyMs) === null || clearedMs - releasedMs > budgetMs;
}

/** A timely applied press may outlive its round; no gameplay clear can follow completion.
 * Never forgive a release sent during play, a missing press receipt or an app refusal.
 */
export function releaseSkippedAtPhaseEnd(sample: InputObservation, endedMs: number | undefined): boolean {
  return endedMs !== undefined && valid(endedMs) && endedMs >= sample.pressedMs &&
    endedMs <= sample.releasedMs && sample.clearedMs === null && !sample.refusal &&
    !stuckInput({ ...sample, clearedMs: sample.releasedMs });
}

/** D-445: host completion for this arm prevents any later gameplay clear.
 * Use the trusted phone release epoch, never the later driver release marker.
 */
export function releasedAtRoundEnd(sample: InputObservation): boolean {
  const { endedMs, pressedMs, appliedMs, releasedMs } = sample;
  return endedMs !== undefined && valid(endedMs) && valid(pressedMs) && valid(releasedMs) &&
    [sample.hostReleaseEvidenceMs, sample.hostReleaseReceiptMs].some(at => at !== undefined && valid(at) && at >= releasedMs && at <= endedMs) &&
    releasedMs >= pressedMs && endedMs >= releasedMs && endedMs - releasedMs <= STUCK_INPUT_MS &&
    appliedMs !== null && valid(appliedMs) && appliedMs <= endedMs && appliedMs - pressedMs <= STUCK_INPUT_MS &&
    sample.clearedMs === null && !sample.refusal &&
    !(sample.phoneReceipt?.reason && !sample.phoneReceipt.accepted);
}

/** Keep every D-445 sample and its actual epochs independently reviewable. */
export function roundEndReleases(inputs: readonly (readonly InputObservation[])[]) {
  return inputs.flatMap((samples, phone) => samples.flatMap((sample, index) =>
    releasedAtRoundEnd(sample) ? [{ ...sample, hostReleaseEvidenceMs: sample.hostReleaseEvidenceMs ?? null, hostReleaseReceiptMs: sample.hostReleaseReceiptMs ?? null, phone: phone + 1, sample: index, classification: 'released at round end' }] : []));
}

/** A later revision supersedes the expected revision for the same phone. */
export function revisionReached(actual: string | null, expected: number | null | undefined): boolean {
  return actual !== null && actual.trim() !== '' && expected !== null && expected !== undefined && Number.isFinite(Number(actual)) && Number(actual) >= expected;
}

/** Pair only receipts in this game's source revision space and send-time window. */
export function pairViewReceipt(history: readonly SoakPhoneRevision[], kind: 'layout' | 'view', expected: number | null | undefined, sentMs: number, offsetMs: number, uncertaintyMs: number): number | null {
  if (!valid(sentMs) || !Number.isFinite(offsetMs) || !valid(uncertaintyMs)) return null;
  const received = (s: SoakPhoneRevision) => (kind === 'view' ? s.privateAt ?? s.at : s.layoutAt ?? s.at) + offsetMs;
  const entry = history.find(s => s.phase === 'playing' && s[kind] !== null && Number(s[kind]) === expected &&
    valid(received(s)) && received(s) >= sentMs - uncertaintyMs);
  return entry ? received(entry) : null;
}

export function viewTimingDiagnostics(views: readonly (readonly ViewObservation[])[]) {
  const inversions = views.flat().flatMap(s => valid(s.sentMs) && s.convergedMs !== null && valid(s.convergedMs) && s.convergedMs < s.sentMs ? [s.sentMs - s.convergedMs] : []);
  return { inversions: inversions.length, maxInversionMs: Math.max(0, ...inversions) };
}

/** Raw inversions are counted separately, with the D-388 50 ms cap. */
export function desynchronised(sample: ViewObservation): boolean {
  return !sample.superseded && (!valid(sample.sentMs) || sample.convergedMs === null || !valid(sample.convergedMs) ||
    sample.convergedMs - sample.sentMs > 1000);
}

export interface SoakResult {
  elapsedMs: number;
  warmupComplete?: boolean;
  cycleBoundaries?: boolean;
  allGames?: boolean;
  phones: number;
  completedGames: string[];
  heap: HeapSample[];
  crashes: string[];
  inputs: InputObservation[][];
  views: ViewObservation[][];
}

export function inputLatencyDiagnostics(inputs: readonly (readonly InputObservation[])[]) {
  const samples = inputs.flat();
  const latency = (start: number, end: number | null, uncertaintyMs?: number) => {
    const value = inputLatency(start, end, uncertaintyMs);
    return value === null ? [] : [value];
  };
  const clamped = (s: InputObservation, start: number, end: number | null) =>
    end !== null && end < start && start - end <= Math.max(2, s.uncertaintyMs ?? 2) && inputLatency(start, end, s.uncertaintyMs) === 0;
  const inversions = samples.flatMap(s => [[s.pressedMs, s.appliedMs], [s.pressedMs, s.phoneReceipt?.at], [s.releasedMs, s.clearedMs]].flatMap(([start, end]) =>
    start !== undefined && start !== null && valid(start) && end !== undefined && end !== null && valid(end) && end < start ? [start - end] : []));
  const stats = (values: number[]) => {
    const { count, median, p95, max } = summary(values);
    return { count, median, p95, max };
  };
  return {
    inversions: inversions.length,
    maxInversionMs: inversions.reduce((max, ms) => Math.max(max, ms), 0),
    label: 'diagnostic; PERF-010 is assessed on production builds (D-249, D-385)',
    clampedSamples: samples.filter(s => clamped(s, s.pressedMs, s.appliedMs) || clamped(s, s.releasedMs, s.clearedMs)).length,
    applyMs: stats(samples.flatMap(s => latency(s.pressedMs, s.appliedMs, s.uncertaintyMs))),
    receiptMs: stats(samples.flatMap(s => s.phoneReceipt ? latency(s.pressedMs, s.phoneReceipt.at, s.uncertaintyMs) : [])),
    clearMs: stats(samples.flatMap(s => latency(s.releasedMs, s.clearedMs, s.uncertaintyMs))),
  };
}

export function inputLatencyMarkdown(diagnostics: ReturnType<typeof inputLatencyDiagnostics>): string {
  return `Input latency in milliseconds (${diagnostics.label}):\n\n| Observation | Count | Median | p95 | Max |\n|---|---:|---:|---:|---:|\n${(['applyMs', 'receiptMs', 'clearMs'] as const).map(key => {
    const s = diagnostics[key];
    return `| ${key} | ${String(s.count)} | ${String(s.median ?? 'unknown')} | ${String(s.p95 ?? 'unknown')} | ${String(s.max ?? 'unknown')} |`;
  }).join('\n')}\n\nClamped input samples: ${String(diagnostics.clampedSamples)} (ordering inversions within calibrated uncertainty, minimum 2 ms). Inversions: ${String(diagnostics.inversions)}; max inversion: ${String(diagnostics.maxInversionMs)} ms (D-388).`;
}

/** A shortened dry run is diagnostic and cannot satisfy the 30-minute requirement. */
export function assessSoak(result: SoakResult): Assessment {
  const growth = result.cycleBoundaries ? cycleMemoryGrowth(result.heap) : memoryGrowth(result.heap);
  const failures: string[] = [];
  const { maxInversionMs } = inputLatencyDiagnostics(result.inputs);
  if (maxInversionMs > MAX_INPUT_INVERSION_MS) failures.push(`input timing measurement unreliable: inversion ${String(maxInversionMs)} ms > ${String(MAX_INPUT_INVERSION_MS)} ms`);
  const viewTiming = viewTimingDiagnostics(result.views);
  if (viewTiming.maxInversionMs > 50) failures.push(`view timing measurement unreliable: inversion ${String(viewTiming.maxInversionMs)} ms > 50 ms`);
  if (result.crashes.length) failures.push(`${String(result.crashes.length)} crash/error/disconnect events`);
  if (growth === null && result.heap.length >= 2 && !result.cycleBoundaries) failures.push('invalid heap series');
  else if (growth !== null && result.warmupComplete !== false && growth >= 0.1) failures.push(`heap growth ${String(growth * 100)}% is not under 10%`);
  if (!result.inputs.some(samples => samples.length > 0)) failures.push('no gameplay inputs recorded');
  if (result.inputs.some(samples => samples.some(s => stuckInput(s)))) failures.push('unacknowledged/late input or uncleared release');
  if (result.views.some(samples => samples.some(desynchronised))) failures.push('phone view failed to converge within 1 second');
  if (failures.length) return { id: 'PERF-030', status: 'fail', reason: failures.join('; ') };
  const coverage = result.phones === 8 && result.inputs.length === 8 && result.views.length === 8 &&
    result.inputs.every(samples => samples.length > 0) && result.views.every(samples => samples.length > 0) &&
    ['tabao-rush', 'peek-poker', 'rabakz'].every(game => result.completedGames.includes(game));
  const cadence = result.heap.every((sample, i) => i === 0 || sample.elapsedMs - (result.heap[i - 1]?.elapsedMs ?? 0) <= 61000);
  if (growth === null || result.warmupComplete === false || !valid(result.elapsedMs) || result.elapsedMs < 1800000 || (result.cycleBoundaries && result.heap.filter(s => s.boundary === 'cycle-end').length < 2) || !coverage || !cadence || result.heap[0]?.elapsedMs !== 0 || (result.heap.at(-1)?.elapsedMs ?? 0) < result.elapsedMs) {
    return { id: 'PERF-030', status: 'insufficient samples', reason: 'Requires a complete all-games warm-up cycle plus two measured complete cycles at the picker (D-390); PERF-030 requires 30 measured minutes; eight observed phones and timer heap samples with no gap over 61 seconds' };
  }
  return { id: 'PERF-030', status: 'pass', reason: `No crash; heap growth ${String(growth * 100)}% <10%; every observed press/release acknowledged or released at recorded round end within ${String(STUCK_INPUT_MS)} ms; all eight phone views converged within 1 second` };
}

/** Harness-injected browser state, never imported by the application. */
export interface SoakArm {
  buttonMask?: number;
  player: string; control: string; value: string | number; continuous: boolean;
  hostReleaseEvidenceMs?: number;
  hostReleaseReceiptMs?: number;
  heldReceiptSequence?: number;
  endedMs?: number;
  refusal?: { reason: string; at: number; connectionId: string };
  pressedMs: number | null; appliedMs: number | null; releasedMs: number | null; clearedMs: number | null;
}
export interface SoakBrowserState {
  arm: SoakArm | null;
  layouts: Record<string, number | null>; views: Record<string, number | null>;
  layoutTimes: Record<string, number>; viewTimes: Record<string, number>;
  sends: { kind: 'layout' | 'view'; seat: number; revision: number; sentMs: number }[];
  completed: string[]; disconnected: boolean; offsetMs: number;
}
export interface SoakPhoneRevision { layout: string | null; view: string | null; phase: string | null; at: number; privateAt?: number; layoutAt?: number }
declare global {
  interface Window {
    __kakiSoakReceipt: ((kind: 'layout' | 'view', revision: number, at: number) => void) | undefined;
    __kakiPerfPeers: WeakRef<RTCPeerConnection>[];
    __soak: SoakBrowserState;
    __soakPressState: { control: string; id: string; reason: string | null } | null;
    __soakTimes: { down: number | null; up: number | null };
    __soakHistory: SoakPhoneRevision[];
  }
}

/** D-389: use the game's declaration; D-349 enables Rabakz teams from five seats. */
export function needsTeamSetup(meta: { teams: 'none' | 'optional' | 'required'; teamsFromPlayers?: number }, players: number): boolean {
  return meta.teams === 'required' || (meta.teams === 'optional' && players >= (meta.teamsFromPlayers ?? Infinity));
}

/** PERF-030: an observation timeout is a stuck sample unless play has ended. */
export function inputObservationTimeout(playing: boolean): 'sample' | 'skip' {
  return playing ? 'sample' : 'skip';
}

/** D-390: all-games mode ignores the duration until its measured cycle ends. */
export function continueSoak(allGames: boolean, measuredCycles: number, expired: boolean, gameIndex: number): boolean {
  return allGames ? measuredCycles < 2 || !expired || gameIndex % 3 !== 0 : !(expired && gameIndex % 3 === 0);
}

/** PERF-030: self-contained so the identical predicate can guard trusted pointerdown. */
export function gameplayTargetRejection(state: { phase?: string | undefined; layout?: { controls: readonly { id: string; kind: string; cells?: readonly { state?: string }[] }[] } } | undefined, control: string, target: string, availability?: { visible: boolean; enabled: boolean; active: boolean; expected: boolean }): string | null {
  if (availability) {
    if (!availability.expected) return 'different target at dispatch';
    if (!availability.visible) return 'target not visible at dispatch';
    if (!availability.active) return 'controller inactive at dispatch';
    if (!availability.enabled) return 'control disabled at dispatch';
  }
  if (state?.phase !== 'playing') return 'non-play phase';
  if (/^(console-|session-|header-)/.test(control)) return 'shell or console control';
  const own = state.layout?.controls.find(item => item.id === control);
  if (!own || own.kind === 'text') return 'outside game layout';
  if (own.kind === 'grid') {
    const index = Number(target.slice(control.length + 1));
    const cell = target.startsWith(`${control}:`) && Number.isInteger(index) ? own.cells?.[index] : undefined;
    if (!cell || cell.state === 'disabled') return 'grid cell unavailable';
    if (control === 'grid' && cell.state !== 'selected' && (own.cells?.filter(item => item.state === 'selected').length ?? 0) >= 2) return 'PP-005: third pick ignored';
  }
  return null;
}

/** PERF-030: compact constructor totals; snapshot strings/edges never enter evidence. */
export interface ConstructorHeap { name: string; count: number; selfBytes: number }
export function summarizeHeapSnapshot(snapshot: { snapshot: { meta: { node_fields: string[]; node_types?: (string | string[])[] } }; nodes: number[]; strings: string[] }): ConstructorHeap[] {
  const fields = snapshot.snapshot.meta.node_fields, stride = fields.length;
  const name = fields.indexOf('name'), size = fields.indexOf('self_size'), type = fields.indexOf('type');
  const types = snapshot.snapshot.meta.node_types?.[type];
  if (!stride || name < 0 || size < 0 || snapshot.nodes.length % stride) throw Error('Invalid heap snapshot metadata');
  const totals = new Map<string, ConstructorHeap>();
  for (let i = 0; i < snapshot.nodes.length; i += stride) {
    const kind = Array.isArray(types) ? types[snapshot.nodes[i + type] ?? -1] : undefined;
    const label = kind && !['object', 'closure', 'native'].includes(kind) ? `(${kind})` : snapshot.strings[snapshot.nodes[i + name] ?? -1] ?? '(unknown)';
    const row = totals.get(label) ?? { name: label, count: 0, selfBytes: 0 };
    row.count++; row.selfBytes += snapshot.nodes[i + size] ?? 0; totals.set(label, row);
  }
  if (totals.size > 10000) throw Error('Heap constructor summary exceeded 10000 names');
  return [...totals.values()];
}
export function constructorGrowth(baseline: readonly ConstructorHeap[], end: readonly ConstructorHeap[]) {
  const before = new Map(baseline.map(row => [row.name, row]));
  return end.map(row => ({ name: row.name, count: row.count, selfBytes: row.selfBytes,
    countGrowth: row.count - (before.get(row.name)?.count ?? 0), selfBytesGrowth: row.selfBytes - (before.get(row.name)?.selfBytes ?? 0) }))
    .sort((a, b) => b.selfBytesGrowth - a.selfBytesGrowth || b.countGrowth - a.countGrowth || a.name.localeCompare(b.name)).slice(0, 30);
}
/** Least-squares slope across picker boundaries (bytes per cycle and per minute). */
export function cycleHeapDiagnostics(heap: readonly HeapSample[]) {
  const series = heap.filter(row => row.boundary);
  const slope = (xs: number[]) => {
    const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const meanY = series.reduce((a, b) => a + b.bytes, 0) / series.length;
    const denominator = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0);
    return denominator ? series.reduce((sum, row, i) => sum + ((xs[i] ?? 0) - meanX) * (row.bytes - meanY), 0) / denominator : null;
  };
  return { series, bytesPerCycle: slope(series.map((_, i) => i)), bytesPerMinute: slope(series.map(row => row.elapsedMs / 60000)) };
}

export function parseHeapSnapshotSummary(json: string): ConstructorHeap[] {
  return summarizeHeapSnapshot(JSON.parse(json) as Parameters<typeof summarizeHeapSnapshot>[0]);
}

/** Only explicit host evidence of an invalid target excuses a refused press. */
export function invalidTargetReason(reason: string): boolean {
  return /^(no control ".*" in the layout|option ".*" is disabled|cell \d+ is disabled|card ".*" is disabled|".*" has no (option|cell|card) .*)$/.test(reason);
}
/** Rabakz rules/flow.ts:7–20 and index.ts:20–24 are the game refusal sources.
 * Peek Poker and Tabao Rush expose no actionReason/actionOutcome refusals.
 * Layout target refusals: packages/platform/src/game/layout.ts:1119–1141.
 */
export function gameRuleReason(reason: string): boolean {
  return ['closed', 'wrong-cycle', 'wrong-question', 'disabled', 'invalid-answer'].includes(reason) || invalidTargetReason(reason);
}

export function inputOutcomes(inputs: readonly (readonly InputObservation[])[]) {
  const counts = { applied: 0, lost: 0, interrupted: 0, releasedAtRoundEnd: 0 };
  let refusedNamed = 0;
  const namedReasons: Record<string, number> = {};
  const reasons: Record<string, number> = {};
  for (const sample of inputs.flat()) {
    if (sample.phoneReceipt?.reason && !sample.phoneReceipt.accepted) {
      refusedNamed++; namedReasons[sample.phoneReceipt.reason] = (namedReasons[sample.phoneReceipt.reason] ?? 0) + 1;
    }
    else if (releasedAtRoundEnd(sample)) { counts.releasedAtRoundEnd++; }
    else if (sample.refusal) { refusedNamed++; namedReasons[sample.refusal.reason] = (namedReasons[sample.refusal.reason] ?? 0) + 1; }
    else if (sample.appliedMs !== null) counts.applied++;
    else if (sample.interrupted) counts.interrupted++;
    else counts.lost++;
  }
  return { ...counts, reasons, refusedNamed, namedReasons, unacknowledged: counts.lost };
}

/** Retry only pre-dispatch stale choices; sent presses must finish observation once. */
export async function retryGameplayChoice(attempt: () => Promise<boolean>, limit = 4): Promise<void> {
  for (let i = 0; i < limit; i++) if (!await attempt()) return;
}

/** PERF-030 / NFR-REL: raw DEV records retain each boundary without excusing drops. */
export interface PressReceipt {
  at: number; stage: string; reason?: string | null; controlId?: string; accepted?: boolean; target?: string | null;
  seat?: number; connectionId?: string;
  message?: { rev?: number; viewRev?: number | null; data?: { control?: string; value?: unknown } };
  output?: { control: string; value: unknown; revision: number };
  readyState?: string; bufferedAmount?: number | null;
}
export function correlatePress(receipts: readonly PressReceipt[], press: {
  control: string; target: string; value: unknown; revision: number;
  seat: number; start: number; end: number;
}, applied: boolean) {
  const matched = receipts.filter(r => {
    if (!Number.isFinite(r.at) || (r.stage === 'phone-receipt' && r.controlId !== press.control)) return false;
    if (r.at < press.start || r.at > press.end || (r.seat !== undefined && r.seat !== 0 && r.seat !== press.seat)) return false;
    const data = r.message?.data ?? r.output;
    if (data && (data.control !== press.control || data.value !== press.value)) return false;
    const revision = r.message?.rev ?? r.output?.revision;
    return (revision === undefined || revision === press.revision) && (!r.target || r.target === press.target);
  }).sort((a, b) => a.at - b.at);
  // Prefer the specific transport drop to the caller's generic send-failed record.
  const drop = matched.find(r => r.stage.endsWith('-drop') && r.reason !== 'send-failed') ?? matched.find(r => r.stage.endsWith('-drop'));
  const last = matched.at(-1);
  return { receipts: matched, stoppedAt: applied ? 'applied' : drop ? `${drop.stage}:${drop.reason ?? 'unknown'}` :
    last?.stage === 'phone-sent' ? 'transport-or-host-entry' : last?.stage === 'host-forward' ? 'after-host-forward' : last?.stage ?? 'before-phone-handler',
    failed: !applied };
}

/** Phone records belong to one page and the current press's bounded observation window. */
export function classifyPress(receipts: readonly PressReceipt[], press: Parameters<typeof correlatePress>[1], applied: boolean, refusal?: InputObservation['refusal']) {
  const matched = correlatePress(receipts, press, applied).receipts;
  const receipt = matched.find(r => r.stage === 'phone-receipt' &&
    ((r.accepted === false && typeof r.reason === 'string' && r.reason.trim().length > 0) || (r.accepted === true && r.reason === null)));
  return { outcome: refusal || receipt?.reason ? 'refused-named' : applied ? 'applied' : 'unacknowledged',
    ...(receipt ? { phoneReceipt: { at: receipt.at, reason: receipt.reason ?? null, accepted: receipt.accepted === true } } : {}) };
}

/** PERF-030: preserve lifecycle event identity and its position in the drive. */
export function watchSoakPage(page: Page, name: string,
  snapshot: () => { elapsedMs: number; step: string; game: string },
  record: (event: { page: string; kind: string; elapsedMs: number; step: string; game: string; detail?: string }, failure: string | null) => void,
): () => void {
  const context = page.context(), browser = context.browser();
  const emit = (kind: string, failure: string | null, detail?: string) => {
    record({ page: name, kind, ...snapshot(), ...(detail === undefined ? {} : { detail }) }, failure === null ? null : `${name}: ${failure}`);
  };
  const crash = () => { emit('renderer-crash', 'renderer crash'); };
  const close = () => { emit('page-close', 'closed'); };
  const contextClose = () => { emit('context-close', 'context closed'); };
  const disconnected = () => { emit('browser-disconnected', 'browser disconnected'); };
  const navigated = (frame: ReturnType<Page['mainFrame']>) => {
    if (frame === page.mainFrame()) emit('navigation', null, frame.url());
  };
  page.on('crash', crash); page.on('close', close); page.on('framenavigated', navigated);
  context.on('close', contextClose); browser?.on('disconnected', disconnected);
  return () => {
    page.off('crash', crash); page.off('close', close); page.off('framenavigated', navigated);
    context.off('close', contextClose); browser?.off('disconnected', disconnected);
  };
}
