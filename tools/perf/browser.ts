import { assessLiveSoak, type LiveChecks } from './live-soak.js';
import { writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
/// <reference lib="dom" />
import { roundEndReleases, inputOutcomes, assessSoak, viewTimingDiagnostics, inputLatencyDiagnostics, inputLatencyMarkdown, cycleHeapDiagnostics } from './soak.js';
import type { SoakResult } from './soak.js';
import { clockInstalled } from '../uat/helpers.js';
import { osRefresh } from './display.js';
import type { Page } from 'playwright';
import type { Harness } from '../uat/harness.js';
import { clockTick, resolution, evaluate, machine, summary, timing, refreshGuard } from './metrics.js';
import { correlate, feedbackMilliseconds } from './timing.js';
import type { PerfTimingEvent } from '../../packages/platform/src/harness/perf-timing';
import type { Timing } from './metrics.js';
import { writeReport } from './report.js';
export interface Scenario {
  name: string;
  /** Development page on the harness origin; skips room creation and phone pairing. */
  hostPage?: string;
  frameReason?: string;
  busiestRound?: boolean;
  inputReason?: string;
  feedbackReason?: string;
  afterCapture?(harness: Harness): Promise<void>;
  run(harness: Harness, capture: Capture): Promise<void>;
}
export interface Capture {
  readonly build: string;
  soak?: SoakResult & { liveChecks?: LiveChecks };
  quiesceFrames?(boundary?: string): Promise<void>;
  roundStart(): Promise<void>;
  roundEnd(): Promise<void>;
  inputs: Timing[];
  /** Call only at the host's real simulation apply point, correlated by input sequence. */
  applied(sample: Timing): void;
  events: PerfTimingEvent[];
  /** Expose before installing the opt-in timing hook on a host/phone. Hook record calls
   * globalThis.__kakiPerfRecord(event); it never sends timing on the gameplay channel. */
  observe(page: Page): Promise<void>;
}
/** Browser-side observer; injected by the harness, absent from the product bundle. */
interface FrameBatch { clockTickMs: number; frames: number[]; slowFrames: { startTime: number; duration: number }[]; longTasks: number[]; longTaskEntries: { startTime: number; duration: number }[]; longTasksSupported: boolean; hidden: boolean; cycles?: { boundary: string; framesMs: ReturnType<typeof summary>; longTasksMs: ReturnType<typeof summary> }[] }
const collectors = new WeakMap<Page, { batches: FrameBatch[]; timer: ReturnType<typeof setInterval>; pending: Promise<void>; cycleStart: number; cycles: NonNullable<FrameBatch['cycles']>; error?: unknown }>();
export async function quiesceFrames(page: Page, boundary?: string) {
  const collector = collectors.get(page);
  if (!collector) return;
  await collector.pending;
  if (collector.error) throw collector.error instanceof Error ? collector.error : new Error('Frame observer drain failed', { cause: collector.error });
  const batch = await page.evaluate(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 0));
    return (globalThis as unknown as { __kakiPerfDrain(): FrameBatch }).__kakiPerfDrain();
  });
  collector.batches.push(batch);
  if (boundary) {
    const batches = collector.batches.slice(collector.cycleStart);
    collector.cycles.push({ boundary, framesMs: summary(batches.flatMap(b => b.frames)), longTasksMs: summary(batches.flatMap(b => b.longTasks)) });
    collector.cycleStart = collector.batches.length;
  }
}
export async function startFrames(page: Page) {
  await page.evaluate(() => {
    let clockTickMs = Infinity, clockPrevious = performance.now();
    for (let i = 0; i < 10000; i++) { const now = performance.now(); if (now > clockPrevious) clockTickMs = Math.min(clockTickMs, now - clockPrevious); clockPrevious = now; }
    const frames: number[] = [], longTasks: number[] = [];
    const slowFrames: { startTime: number; duration: number }[] = [], longTaskEntries: { startTime: number; duration: number }[] = [];
    const recordTask = (entry: PerformanceEntry) => { longTasks.push(entry.duration); longTaskEntries.push({ startTime: entry.startTime, duration: entry.duration }); };
    let previous: number | undefined, stopped = false, hidden = document.hidden, raf = 0;
    const visibility = () => { hidden ||= document.hidden; };
    document.addEventListener('visibilitychange', visibility);
    const tick = (now: number) => { if (stopped) return; if (previous !== undefined) { const duration = now - previous; frames.push(duration); if (duration > 50) slowFrames.push({ startTime: previous, duration }); } previous = now; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const supported = PerformanceObserver.supportedEntryTypes.includes('longtask');
    const observer = supported ? new PerformanceObserver(list => { for (const entry of list.getEntries()) recordTask(entry); }) : null;
    observer?.observe({ type: 'longtask' });
    const drain = () => { for (const entry of observer?.takeRecords() ?? []) recordTask(entry); return { clockTickMs, frames: frames.splice(0), slowFrames: slowFrames.splice(0), longTasks: longTasks.splice(0), longTaskEntries: longTaskEntries.splice(0), longTasksSupported: supported, hidden }; };
    Object.assign(globalThis, { __kakiPerfDrain: drain, __kakiPerfStop() { stopped = true; cancelAnimationFrame(raf); const batch = drain(); observer?.disconnect(); document.removeEventListener('visibilitychange', visibility); Reflect.deleteProperty(globalThis, '__kakiPerfStop'); Reflect.deleteProperty(globalThis, '__kakiPerfDrain'); return batch; } });
  });
  const collector = { cycleStart: 0, cycles: [] as NonNullable<FrameBatch['cycles']>, batches: [] as FrameBatch[], pending: Promise.resolve(), timer: undefined as unknown as ReturnType<typeof setInterval>, error: undefined as unknown };
  collector.timer = setInterval(() => {
    collector.pending = collector.pending.then(async () => {
      const batch = await page.evaluate(() => (globalThis as unknown as { __kakiPerfDrain(): FrameBatch }).__kakiPerfDrain());
      collector.batches.push(batch);
    }).catch((error: unknown) => { collector.error = error; });
  }, 1000);
  collectors.set(page, collector);
}
export async function browserScenario(h: Harness, scenario: Scenario, headed: boolean, command = '', build = 'development', memoryGate?: object) {
  h.nativeHostClock = scenario.busiestRound === true;
  function assertFrameClock() {
    if (h.nativeHostClock && clockInstalled(h.host)) throw new Error('PERF-001 requires native animation frames throughout the measured round');
  }
  assertFrameClock();
  const environment = machine(), tick = clockTick();
  await h.host.addInitScript(() => {
    const peers: WeakRef<RTCPeerConnection>[] = [];
    const Original = RTCPeerConnection;
    Object.assign(globalThis, { RTCPeerConnection: class extends Original { constructor(config?: RTCConfiguration) { super(config); peers.push(new WeakRef(this)); } }, __kakiPerfPeers: peers, __kakiPerfPeersStop() { peers.splice(0); Object.assign(globalThis, { RTCPeerConnection: Original }); Reflect.deleteProperty(globalThis, '__kakiPerfPeers'); Reflect.deleteProperty(globalThis, '__kakiPerfPeersStop'); } });
  });
  await openHost(h, scenario);
  const refresh = await h.host.evaluate(async () => {
    const intervals: number[] = [];
    let previous = await new Promise<number>(resolve => requestAnimationFrame(resolve));
    for (let i = 0; i < 60; i++) { const now = await new Promise<number>(resolve => requestAnimationFrame(resolve)); intervals.push(now - previous); previous = now; }
    intervals.sort((a, b) => a - b);
    const medianMs = intervals[29] ?? 0;
    return { samples: intervals.length, medianMs, measuredHz: 1000 / medianMs };
  }).catch(() => null);
  const osRefreshHz = osRefresh();
  let guard = refreshGuard(osRefreshHz);
  await startFrames(h.host);
  const steps: { name: string; startTime: number; endTime: number }[] = [];
  const originalStep = h.step.bind(h);
  const hostNow = () => h.host.evaluate(() => performance.now());
  h.step = async <T>(name: string, action: () => Promise<T>, timeout?: number): Promise<T> => {
    if (build !== 'production') await h.host.evaluate(name => { window.__perfStep = name; }, name);
    const startTime = await hostNow();
    try { return await originalStep(name, action, timeout); }
    finally { steps.push({ name, startTime, endTime: await hostNow() }); }
  };
  const inputs: Timing[] = [];
  const events: PerfTimingEvent[] = [];
  let roundStart: number | undefined, roundSeconds = 0, roundRaw: Awaited<ReturnType<typeof stopFrames>> | undefined;
  let osRefreshHzEnd: number | null = null;
  const clocks: { offsetMs: number; uncertaintyMs: number; clockTickMs: number }[] = [];
  const capture: Capture = { build, inputs, events, quiesceFrames: boundary => quiesceFrames(h.host, boundary),
    async roundStart() { assertFrameClock(); if (roundStart !== undefined) throw new Error('Round already started'); await stopFrames(h.host); await startFrames(h.host); roundStart = performance.now(); },
    async roundEnd() { assertFrameClock(); if (roundStart === undefined || roundRaw) throw new Error('Round not active'); roundSeconds = (performance.now() - roundStart) / 1000; roundRaw = await stopFrames(h.host); osRefreshHzEnd = osRefresh(); },
    async observe(page) {
    let best = { offsetMs: 0, uncertaintyMs: Infinity };
    for (let i = 0; i < 5; i++) {
      const before = performance.timeOrigin + performance.now();
      const remote = await page.evaluate(() => performance.timeOrigin + performance.now());
      const after = performance.timeOrigin + performance.now();
      const uncertaintyMs = (after - before) / 2;
      if (uncertaintyMs < best.uncertaintyMs) best = { offsetMs: (before + after) / 2 - remote, uncertaintyMs };
    }
    const contextTick = await page.evaluate(() => {
      let tick = Infinity, previous = performance.now();
      for (let i = 0; i < 10000; i++) { const now = performance.now(); if (now > previous) tick = Math.min(tick, now - previous); previous = now; }
      return tick;
    });
    clocks.push({ ...best, clockTickMs: contextTick });
    await page.exposeFunction('__kakiPerfRecord', (event: PerfTimingEvent) => { events.push({ ...event, epochMs: event.epochMs + best.offsetMs }); });
  }, applied(sample) { timing(sample); inputs.push(sample); } };
  const start = performance.now();
  try { await scenario.run(h, capture); } catch (error) { if (collectors.has(h.host)) await stopFrames(h.host); await h.host.evaluate(() => { (globalThis as unknown as { __kakiPerfPeersStop(): void }).__kakiPerfPeersStop(); }); throw error; } finally { h.step = originalStep; }
  const endEnvironment = machine();
  const seconds = (performance.now() - start) / 1000;
  const raw = roundRaw ?? await stopFrames(h.host);
  await scenario.afterCapture?.(h);
  const direct = await h.host.evaluate(async () => {
    const peers = (globalThis as unknown as { __kakiPerfPeers: WeakRef<RTCPeerConnection>[] }).__kakiPerfPeers.flatMap(ref => { const peer = ref.deref(); return peer ? [peer] : []; });
    (globalThis as unknown as { __kakiPerfPeersStop(): void }).__kakiPerfPeersStop();
    const paths: string[] = [];
    for (const peer of peers.filter(p => p.connectionState === 'connected')) {
      const stats = await peer.getStats();
      for (const value of stats.values()) {
        const transport = value as { type: string; selectedCandidatePairId?: string };
        if (transport.type !== 'transport' || !transport.selectedCandidatePairId) continue;
        const pair = stats.get(transport.selectedCandidatePairId) as { localCandidateId: string; remoteCandidateId: string } | undefined;
        if (!pair) continue;
        const local = stats.get(pair.localCandidateId) as { candidateType?: string } | undefined, remote = stats.get(pair.remoteCandidateId) as { candidateType?: string } | undefined;
        paths.push([local?.candidateType, remote?.candidateType].every(type => type === 'host' || type === 'srflx') ? 'direct' : 'unverified');
      }
    }
    return { verified: paths.length >= peers.filter(p => p.connectionState === 'connected').length && paths.length > 0 && paths.every(p => p === 'direct'), paths };
  });
  const correlated = correlate(events); inputs.push(...correlated.samples);
  const parsed = inputs.map(timing);
  const manualMissingFeedback = parsed.slice(0, inputs.length - correlated.samples.length).filter(t => t.feedbackFrames === null).length;
  const delays = parsed.map(t => t.inputMs), feedback = [...correlated.feedback, ...parsed.slice(0, inputs.length - correlated.samples.length).flatMap(t => t.feedbackFrames === null ? [] : [t.feedbackFrames])];
  if (!roundRaw) osRefreshHzEnd = osRefresh();
  if (osRefreshHzEnd !== osRefreshHz) guard = { passed: false, reason: 'OS-reported display refresh rate changed during round' };
  const assessments = [
    evaluate('PERF-001', raw.frames, { minimum: 600, headed, seconds: roundRaw ? roundSeconds : 0, reason: nonempty(scenario.frameReason) ?? (build !== 'production' ? 'PERF-001 requires a production build' : guard.reason) ?? (h.maxPhones !== 8 ? 'PERF-001 specifies eight players' : !scenario.busiestRound ? 'Scenario has not declared the busiest full game round' : raw.hidden ? 'Host was hidden; rAF may be throttled' : undefined) }),
    evaluate('PERF-010', delays, { minimum: 100, reason: nonempty(scenario.inputReason) ?? (build === 'production' ? 'Production builds assess frames only; timing hooks are development-only' : undefined) ?? (correlated.incomplete ? 'Incomplete timing traces; input coverage not established' : undefined) ?? (direct.verified ? undefined : 'Direct path not verified') }),
    evaluate('PERF-012', feedback, { minimum: 100, reason: nonempty(scenario.feedbackReason) ?? (build === 'production' ? 'Production builds assess frames only; timing hooks are development-only' : undefined) ?? (correlated.missingFeedback || manualMissingFeedback || feedback.length < inputs.length ? 'Touch without feedback: coverage unknown; not assessed rather than silently passing' : undefined) }),
    scenario.name === 'X-08-soak' ? capture.soak ? assessSoak(capture.soak) : { id: 'PERF-030', status: 'fail' as const, reason: 'Soak scenario returned no observations' } : { id: 'PERF-030', status: 'not assessed' as const, reason: 'Not a 30-minute session; no memory/stuck-input coverage' },
  ];
  if (scenario.name === 'X-08-soak') assessments.push(...(capture.soak ? assessLiveSoak(capture.soak) : ['NFR-REL', 'NET-005', 'PLAT-032'].map(id => ({ id, status: 'fail' as const, reason: 'Soak scenario returned no observations' }))));
  const feedbackAssessment = assessments.find(a => a.id === 'PERF-012');
  if (feedbackAssessment?.status === 'pass') feedbackAssessment.reason = `pressed visual present at the next frame, ${String(feedback.length)} of ${String(inputs.length)}`;
  const contention = environment.contention.startsWith('detected') || endEnvironment.contention.startsWith('detected');
  if (contention) for (const assessment of assessments) if (assessment.status === 'pass') { assessment.status = 'not assessed'; assessment.reason = 'contention'; }
  if (assessments[0]?.status === 'pass' && h.engines?.host.engine !== 'chrome') assessments[0].reason += '; slice gate only; milestone needs --host-browser chrome';
  const requiredAssessments = build === 'production' || nonempty(scenario.feedbackReason) ? [] : ['PERF-012'];
  let soakViewTimingNote: string | undefined;
  let soakSkipsNote: string | undefined;
  if (capture.soak) {
    const outcomes = inputOutcomes(capture.soak.inputs);
    const diagnostics = capture.soak as SoakResult & { inputsSkippedAtPhaseEnd?: { reason?: string }[]; inputsRejectedByRule?: { reason?: string }[] };
    const reasons = (rows: { reason?: string }[] = []) => ({ count: rows.length, reasons: rows.reduce<Record<string, number>>((counts, row) => { const reason = row.reason ?? 'phase ended'; counts[reason] = (counts[reason] ?? 0) + 1; return counts; }, {}) });
    soakSkipsNote = `Phase-end/dispatch skips: ${JSON.stringify(reasons(diagnostics.inputsSkippedAtPhaseEnd))}; rule rejections: ${JSON.stringify(reasons(diagnostics.inputsRejectedByRule))}; named refusals: ${JSON.stringify(outcomes.namedReasons)}`;
    h.coverage = [h.coverage, soakSkipsNote].filter(Boolean).join('\n\n');
    Object.assign(capture.soak, { inputOutcomes: outcomes, inputsReleasedAtRoundEnd: roundEndReleases(capture.soak.inputs) });
    h.coverage = [h.coverage, `Host input outcomes: ${JSON.stringify(outcomes)}`].filter(Boolean).join('\n\n');
    const timing = viewTimingDiagnostics(capture.soak.views);
    soakViewTimingNote = `D-390: heap growth uses forced-GC picker boundaries after the complete all-games warm-up and last complete measured cycle; 30-second timer samples only assess gaps. All-games runs require two measured complete cycles; short runs remain diagnostic until 30 measured minutes. View timing inversions: ${String(timing.inversions)}; max inversion: ${String(timing.maxInversionMs)} ms (invalid above 50 ms).`;
    h.coverage = [h.coverage, soakViewTimingNote].filter(Boolean).join('\n\n');
    const cycles = cycleHeapDiagnostics(capture.soak.heap);
    Object.assign(capture.soak, { viewTiming: timing, cycleHeap: cycles });
    const constructors = (capture.soak as SoakResult & { constructorGrowth?: unknown }).constructorGrowth;
    h.coverage = [h.coverage, `Picker cycle heap series and least-squares slope: ${JSON.stringify(cycles)}\n\nTop 30 host constructors by self-size growth (baseline to last cycle): ${JSON.stringify(constructors ?? [])}`].join('\n\n');
  }
  const soakInputLatency = capture.soak ? inputLatencyDiagnostics(capture.soak.inputs) : undefined;
  if (soakInputLatency) h.coverage = [h.coverage, inputLatencyMarkdown(soakInputLatency)].filter(Boolean).join('\n\n');
  let soakExport: unknown = capture.soak;
  let rawExport: unknown = raw;
  const rawNotes: string[] = [];
  if (capture.soak) {
    const folder = await mkdtemp(join(tmpdir(), 'kaki-soak-frames-'));
    const path = join(folder, 'raw.json.gz');
    await writeFile(path, gzipSync(JSON.stringify({ raw, soak: capture.soak })));
    const diagnostics = new Set(['inputs', 'views', 'pressLog', 'phoneReceipts', 'hostReceipts', 'interruptedPressReceipts']);
    const compactSoak = Object.fromEntries(Object.entries(capture.soak).map(([key, value]) => [key, diagnostics.has(key) ? { sidecar: path, key: `soak.${key}`, count: Array.isArray(value) ? value.length : undefined } : value]));
    if (capture.soak.liveChecks) {
      const { agreement, ...checks } = capture.soak.liveChecks;
      const agreementFile = 'private-view-agreement.json.gz';
      await writeFile(join(h.evidence, agreementFile), gzipSync(JSON.stringify(agreement)));
      compactSoak.liveChecks = { ...checks, agreement: {
        file: agreementFile, count: agreement.length,
        mismatches: agreement.filter(sample => !sample.matches).length,
      } };
    }
    soakExport = compactSoak;
    rawExport = { cycles: raw.cycles, clockTickMs: raw.clockTickMs, longTasksSupported: raw.longTasksSupported, hidden: raw.hidden, sidecar: path, frameHistogramMs: Object.fromEntries([...new Set(raw.frames.map(Math.floor))].sort((a, b) => a - b).map(bin => [bin, raw.frames.filter(value => Math.floor(value) === bin).length])), frames: summary(raw.frames), longTasks: summary(raw.longTasks), slowFrameCount: raw.slowFrames.length, longTaskEntryCount: raw.longTaskEntries.length };
    rawNotes.push(`Complete raw frame/slow-frame/long-task samples and soak observations/receipts/press logs: ${path} (gzip JSON, outside evidence budget). Preact debug mode: ${process.env.KAKI_SOAK_PREACT_DEBUG === 'off' ? 'off' : 'default (enabled in development)'}.`);
  }
  const exit = await writeReport(process.cwd(), scenario.name, { schemaVersion: 1, layer: 'browser', scenario: scenario.name, machine: { ...environment, memoryGate, loadAverageEnd: endEnvironment.loadAverageStart, contentionEnd: endEnvironment.contention }, assessments, requiredAssessments,
    notes: [...rawNotes, ...(soakSkipsNote ? [soakSkipsNote] : []), ...(capture.soak ? [`Host input outcomes: ${JSON.stringify(inputOutcomes(capture.soak.inputs))}; released at round end (press/apply/release/end epochs): ${JSON.stringify(roundEndReleases(capture.soak.inputs))}`] : []), ...(soakViewTimingNote ? [soakViewTimingNote] : []), ...(soakInputLatency ? [inputLatencyMarkdown(soakInputLatency)] : []), ...(capture.soak ? [`Picker cycle heap series and slope: ${JSON.stringify(cycleHeapDiagnostics(capture.soak.heap))}; top 30 constructor growth: ${JSON.stringify((capture.soak as SoakResult & { constructorGrowth?: unknown }).constructorGrowth ?? [])}; snapshot diagnostics: ${JSON.stringify((capture.soak as SoakResult & { diagnosticNotes?: string[] }).diagnosticNotes ?? [])}`] : []), `Command: ${command}`, `Build: ${build}`, 'Each observed context is calibrated by the lowest of five Node round trips; uncertainty is half that round trip plus clock precision. Observed negative input deltas clamp to zero latency; inversions above 50 ms invalidate input timing (D-388). This measures local browser scheduling and WebRTC, not real Wi-Fi, phone hardware or display scan-out.', 'Headless rAF representativeness is unproven. Headed run required for PERF-001. Long tasks are not GC attribution; real-round GC tracing remains required when game screens exist.'],
    measurements: [{ ...(capture.soak ? { soak: soakExport, soakInputLatency } : {}), browser: h.engines?.host.engine === 'chrome' ? 'Google Chrome' : 'Playwright Chromium (not branded Chrome)', browserChannel: h.engines?.host.engine ?? 'chromium', refresh: { ...refresh, osRefreshHz, osRefreshHzEnd, guardPassed: guard.passed, guardReason: guard.reason }, steps, hostClock: 'performance.now() milliseconds relative to host page timeOrigin', hostWebglRenderer: h.hostWebglRenderer, browserVersion: h.browser.version(), headed, viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, phoneViewport: { width: 844, height: 390 }, phoneDeviceScaleFactor: 3, phones: scenario.hostPage ? 0 : h.maxPhones, build, command, clocks, direct, seconds, roundSeconds, nodeClockTickMs: tick, clockTickMs: raw.clockTickMs, timingResolution: { framesMs: resolution(summary(raw.frames), raw.clockTickMs), inputMs: resolution(summary(delays), Math.max(tick, ...clocks.map(c => c.clockTickMs))), longTasksMs: resolution(summary(raw.longTasks), raw.clockTickMs) }, minimumFrames: 600, minimumInputs: 100, frameSampleStatus: raw.frames.length < 600 || !roundRaw || roundSeconds < 180 ? 'insufficient samples' : 'sufficient samples', framesMs: summary(raw.frames), longTasksMs: summary(raw.longTasks), longTasksSupported: raw.longTasksSupported, inputMs: summary(delays), feedbackFrames: summary(feedback), feedbackMs: summary(feedbackMilliseconds(events)), pressedVisual: `pressed visual present at the next frame, ${String(feedback.filter(f => f <= 1).length)} of ${String(events.filter(e => e.stage === 'touch').length)}`, raw: rawExport, inputs, timingEvents: events, incompleteInputs: correlated.incomplete }],
  }, h.evidence);
  if (exit || contention || assessments.some(a => a.status === 'not assessed' && (a.reason === 'contention' || requiredAssessments.includes(a.id)))) throw new Error(assessments.some(a => a.status === 'fail') ? 'Performance budget exceeded; see perf.json' : assessments.some(a => a.status === 'insufficient samples') ? 'Performance: insufficient samples; see perf.json' : 'Performance not assessed; see perf.json');
}

export async function stopFrames(page: Page): Promise<FrameBatch> {
  const collector = collectors.get(page);
  if (collector) { clearInterval(collector.timer); await collector.pending; collectors.delete(page); }
  const last = await page.evaluate(() => (globalThis as unknown as { __kakiPerfStop(): FrameBatch }).__kakiPerfStop());
  if (collector?.error) throw collector.error instanceof Error ? collector.error : new Error('Frame observer drain failed', { cause: collector.error });
  const batches = [...(collector?.batches ?? []), last];
  return { ...last, cycles: collector?.cycles ?? [], frames: batches.flatMap(b => b.frames), slowFrames: batches.flatMap(b => b.slowFrames), longTasks: batches.flatMap(b => b.longTasks), longTaskEntries: batches.flatMap(b => b.longTaskEntries), hidden: batches.some(b => b.hidden) };
}

function nonempty(reason: string | undefined) { return reason?.trim() ? reason : undefined; }

/** Keep custom pages on the local stack; external URLs are not scenario pages. */
export async function openHost(h: Harness, scenario: Scenario) {
  if (!scenario.hostPage) { await h.createRoom(); return; }
  const url = new URL(scenario.hostPage, h.origin);
  if (url.origin !== h.origin || !scenario.hostPage.startsWith('/') || scenario.hostPage.startsWith('//')) throw new Error('Scenario hostPage must be a local absolute path');
  await h.host.goto(url.href);
}
