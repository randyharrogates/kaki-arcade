/** TR-006 / OQ-071: test-only counterfactual; production factors remain unchanged. */
export function proposedStars(score: number, cooks: number, bases: readonly number[], factors: readonly number[]): number {
  if (factors.length !== 8 || factors.some(f => !Number.isFinite(f) || f <= 0)) throw new Error('Eight positive factors required');
  const count = Math.max(1, Math.min(8, cooks)), low = Math.floor(count);
  const first = factors[low - 1] ?? 1;
  const factor = first + (count - low) * ((factors[Math.min(low, 7)] ?? first) - first);
  return bases.filter(base => score >= Math.round(base * factor / 10) * 10).length;
}

/** Proposal for Randy, OQ-071, NOT applied: anchor 1/2/4/8 crews at two level-1 stars;
 * interpolate 3/5/6/7 linearly. Threshold rounding is identical to production. */
export const PROPOSED_STAR_FACTORS = [1.5, 2.6, 2.8, 3, 3.05, 3.1, 3.15, 3.2] as const;
