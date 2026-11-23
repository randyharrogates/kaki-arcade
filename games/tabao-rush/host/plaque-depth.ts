import { projectY } from './model';

/** Prepared row keys keep southward cooks and held items in front of plaques. */
export function plaqueDepth(row: number, height: number, shift = 0): number {
  return projectY(row + 1, height) * 10 + shift * 10 + 0.25;
}
