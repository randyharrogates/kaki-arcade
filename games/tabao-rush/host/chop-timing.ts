/** Eight complete blade strokes per portion. Contact begins at the bottom of each downstroke. */
export const chopsPerPortion = 8;
export const boardContactPhase = 0.73;

export function chopCycles(progress: number, total: number): number {
  return chopsPerPortion * progress / Math.max(1, total);
}
