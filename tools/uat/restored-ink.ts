/** TR-021: native ink plus the two-pixel Chebyshev ring around opaque ink.
 * Callers restrict the resulting sets to the restoration band.
 */
export function restoredInkSet(alpha: ArrayLike<number>, width: number, height: number, x: number, y: number) {
  const at = (px: number, py: number) => alpha[(py * width + px) * 4 + 3] ?? 0;
  const ink = at(x, y);
  if (ink === 255) return 'ink';
  if (ink !== 0) return undefined;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < width && ny >= 0 && ny < height && at(nx, ny) === 255) return 'outline';
  }
  return undefined;
}
/** D-480/D-486: opaque native reference sets, never screenshot-grid cores. */
export function compareRestoredInk(samples:{ink:number[][];outline:number[][]},ink:number[],fill:number[],seats:number[][]) {
  const matches=(pixel:number[],colour:number[])=>colour.every((v,i)=>Math.abs((pixel[i]??-255)-v)<=25);
  const fraction=(pixels:number[][],colour:number[])=>pixels.length?pixels.filter(p=>matches(p,colour)).length/pixels.length:0;
  const inkFraction=fraction(samples.ink,ink),outlineFraction=fraction(samples.outline,fill);
  const seatPixels=samples.ink.filter(p=>seats.some(s=>matches(p,s))).length;
  const inkAgainstFillFraction=fraction(samples.ink,fill),outlineAgainstInkFraction=fraction(samples.outline,ink);
  return {inkSize:samples.ink.length,outlineSize:samples.outline.length,inkFraction,outlineFraction,seatPixels,inkAgainstFillFraction,outlineAgainstInkFraction,
    pass:samples.ink.length>=13&&samples.outline.length>=13&&inkFraction>=.95&&outlineFraction>=.95&&seatPixels===0};
}
