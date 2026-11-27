import type { LiveRecording } from './replay.js';
import type { Assessment } from './metrics.js';
import { assessSoak, type SoakResult } from './soak.js';
export interface LiveChecks {
  agreement: { seat: number; phase: string; matches: boolean; scoreChecked: boolean; hostCompletedDuringSample?: boolean; gamePhase: string | null }[];
  loss: { burstDropped: number; frames: number; dropped: number; releaseDrops: number; advances: number; invalid: number }[];
  releases: { seat: number; latencyMs: number | null; limitMs: number; hostSequenceAdvanced: boolean }[];
  replay: { seed: number; steps: number; hostHash: string; nodeHash: string; file: string } | null;
}
/** Independent fail-closed assessments supplement every existing PERF-030 assertion. */
export function assessLiveSoak(result: SoakResult & { liveChecks?: LiveChecks }): Assessment[] {
  const live = result.liveChecks;
  const stability = assessSoak(result);
  const seatsCovered = (rows: { seat: number }[], seats: number[]) => seats.every(seat => rows.some(row => row.seat === seat));
  const agreement = !!live && seatsCovered(live.agreement.filter(s => s.phase === 'playing' && s.scoreChecked && s.gamePhase !== null), [1, 2, 3, 4, 5, 6, 7, 8]) && live.agreement.every(s => s.matches && (s.phase === 'playing' || (s.phase === 'results' && s.hostCompletedDuringSample === true)));
  const loss = !!live && live.loss.length === 3 && live.loss.every(s => s.burstDropped === 5 && s.frames >= 8 && s.dropped > 0 && s.releaseDrops > 0 && s.advances > 0 && s.invalid === 0) &&
    seatsCovered(live.releases, [1, 2, 3]) && live.releases.every(s => s.hostSequenceAdvanced && s.latencyMs !== null && Number.isFinite(s.latencyMs) && s.latencyMs >= -2 && s.latencyMs <= s.limitMs && s.limitMs === 8 * 1000 / 60);
  const replay = live?.replay;
  return [
    { id: 'NFR-REL', status: !agreement ? 'fail' : stability.status, reason: !agreement ? 'Missing or mismatched seat/score/phase private-view samples for eight phones' : `30-minute eight-player crash/release/convergence checks: ${stability.reason}; all sampled private payloads agree with authoritative host projections` },
    { id: 'NET-005', status: loss ? 'pass' : 'fail', reason: loss ? 'Seeded quarter loss plus a five-frame release burst on three phones; sequences advance; host releases within eight 60 Hz history ticks' : 'Missing loss/release/sequence coverage or host held beyond history window; see liveChecks' },
    { id: 'PLAT-032', status: replay && replay.steps > 0 && !!replay.hostHash && replay.hostHash === replay.nodeHash ? 'pass' : 'fail', reason: replay ? `Live seed ${String(replay.seed)}, ${String(replay.steps)} pure Node steps; host ${replay.hostHash}, Node ${replay.nodeHash}; ${replay.file}` : 'Missing completed live recording and Node replay' },
  ];
}

export interface LossState {
  burstRemaining: number; burstDropped: number; burstStarted: boolean;
  active: boolean; seed: number; frames: number; dropped: number; releaseDrops: number;
  lastSeq: number | null; advances: number; invalid: number; lastHeld: boolean;
}
export interface LiveBrowserState {
  recording: LiveRecording | null;
  recordingActive: boolean;
  playing: boolean;
  expected: Record<string, { view: unknown; gamePhase: string | null; score: number | undefined; at: number }[]>;
  frames: Record<string, { held: number; seq: number }>;
}
