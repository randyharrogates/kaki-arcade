/** TR-006: independent threshold calculator for the T-16 calibration. */
export function proposedStars(score: number, cooks: number, bases: readonly number[], factors: readonly number[]): number {
  if (factors.length !== 8 || factors.some(f => !Number.isFinite(f) || f <= 0)) throw new Error('Eight positive factors required');
  const count = Math.max(1, Math.min(8, cooks)), low = Math.floor(count);
  const first = factors[low - 1] ?? 1;
  const factor = first + (count - low) * ((factors[Math.min(low, 7)] ?? first) - first);
  return bases.filter(base => score >= Math.round(base * factor / 10) * 10).length;
}

/** The T-16 calibration approved in D-552. */
export const CALIBRATED_STAR_FACTORS = [1.5, 2.6, 2.8, 3, 3.05, 3.1, 3.15, 3.2] as const;
