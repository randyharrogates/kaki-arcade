import { space } from '../../../packages/ui/src/scale';

/** NFR-A11Y: eight independent lane boxes on the top face, above the word band.
 * Coordinates are relative to the existing glow raster (tile origin + 21).
 * A 21px disc is intentional: 34px discs cannot fit eight across this 120px tile.
 * D-483/X-25 owns the resulting required-reading typography decision. */
export function acceptanceLane(lane: number) {
  const width = space[21] + space[5], height = space[21] + space[5];
  const x = space[21] + space[5] + lane % 4 * (width + 3);
  const y = space[21] + space[8] + Math.floor(lane / 4) * (height + 3);
  return { x, y, width, height, arm: space[5], badge: { x: x + width / 2, y: y + height / 2, radius: space[21] / 2, fontSize: space[21] } };
}

/** TR-033: station-wide cue surrounds the numbered grid, inside tile bounds. */
export const acceptanceBracket = { x: 24, y: 28, width: 114, height: 57, arm: 8 };
