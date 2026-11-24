export interface RequestPhaseSample {
  hostTimeMs: number;
  phase: string;
}

/** PERF-023: attach rejection handling at receipt, before the report awaits samples.
 * Once play has been observed, an outgoing picker can never reopen the exemption. */
export function createRequestPhaseTracker() {
  let playPhase: string | undefined;
  return (sample: Promise<RequestPhaseSample>): Promise<RequestPhaseSample> => sample
    .catch(() => ({ hostTimeMs: NaN, phase: 'unknown' }))
    .then(state => {
      if (state.phase === 'picker' && playPhase !== undefined) return { ...state, phase: playPhase };
      if (state.phase === 'tutorial' || state.phase === 'kitchen' || state.phase === 'results') playPhase = state.phase;
      return state;
    });
}

/** Unknown samples fail closed, including requests to otherwise exempt endpoints. */
export function isUnexpectedRequest(phase: string, exemptEndpoint: boolean): boolean {
  return phase === 'unknown' || (phase !== 'picker' && !exemptEndpoint);
}
