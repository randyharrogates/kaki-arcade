/** TR-021: pure opaque sets; partial ink coverage belongs to neither set. */
export function restoredInkSet(inkAlpha: number, outlineAlpha: number) {
  return inkAlpha === 255 ? 'ink' : inkAlpha === 0 && outlineAlpha === 255 ? 'outline' : undefined;
}
/** D-480/D-486: opaque native reference sets, never screenshot-grid cores. */
export function compareRestoredInk(samples:{ink:number[][];outline:number[][]},ink:number[],fill:number[],seats:number[][]) {
  const matches=(pixel:number[],colour:number[])=>colour.every((v,i)=>Math.abs((pixel[i]??-255)-v)<=25);
  const fraction=(pixels:number[][],colour:number[])=>pixels.length?pixels.filter(p=>matches(p,colour)).length/pixels.length:0;
  const inkFraction=fraction(samples.ink,ink),outlineFraction=fraction(samples.outline,fill);
  const seatPixels=samples.ink.filter(p=>seats.some(s=>matches(p,s))).length;
  const inkAgainstFillFraction=fraction(samples.ink,fill),outlineAgainstInkFraction=fraction(samples.outline,ink);
  return {inkSize:samples.ink.length,outlineSize:samples.outline.length,inkFraction,outlineFraction,seatPixels,inkAgainstFillFraction,outlineAgainstInkFraction,
    pass:samples.ink.length>=13&&inkFraction>=.95&&outlineFraction>=.95&&seatPixels===0};
}
