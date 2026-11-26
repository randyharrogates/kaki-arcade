import { tvType } from '../../../packages/ui/src/type';
import { TV_TEXT_MIN_WIDTH } from '../../../packages/ui/src/tv-text';
import { space } from '../../../packages/ui/src/scale';
import { TILE } from './model';
/** Preparation-time compensation, independent of outer viewport scaling. */
export function worldTypeSize(fit: number): number {
  if (!Number.isFinite(fit) || fit <= 0) throw new Error('Invalid kitchen fit');
  return Math.ceil(tvType.body / Math.min(1, fit));
}
/** Whole words only; an oversized word retains its own line for follow-up review. */
export function wordLines(value: string, width: number, measure: (word: string) => number): string[] {
  const lines: string[] = [];
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last && measure(`${last} ${word}`) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
export function plaqueTypeLayout(fit: number) {
  return { size: worldTypeSize(fit), inset: space[5], gap: space[0], width: TILE, height: space[34], artGap: space[0] };
}
export function horizontalTextScale(measured: number, width: number): number {
  const scale=measured > width ? Math.max(TV_TEXT_MIN_WIDTH, width / measured) : 1;
  // The canvas transformation matrix stores the horizontal scale as a float32.
  // Between the width floor (0.8) and 1, its adjacent values are 2^-24 apart.
  const paintedScale = Math.fround(scale);
  return paintedScale * measured > width
    ? Math.max(TV_TEXT_MIN_WIDTH, paintedScale - 2 ** -24)
    : scale;
}
/** Full-height ink; words still too wide at 0.8 deliberately remain oversized. */
export function condensedText(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,width:number) {
  const scale=horizontalTextScale(ctx.measureText(value).width,width);
  if(scale===1){ctx.fillText(value,x,y);return;}
  ctx.save();ctx.translate(x,y);ctx.scale(scale,1);ctx.fillText(value,0,0);ctx.restore();
}

/** NFR-A11Y / TR-030: authored syllables, never an automatic character split. */
export const NAME_BREAKS: Readonly<Record<string, readonly [string,string]>> = {
  Chicken: ['Chick-', 'en'], Cucumber: ['Cu-', 'cumber'],
  Extinguisher: ['Extin-', 'guisher'], Noodles: ['Noo-', 'dles'],
  Pineapple: ['Pine-', 'apple'],
};
export function nameLines(value:string,width:number,measure:(value:string)=>number):readonly string[] {
  if(value.includes(' ')&&measure(value)>width)return wordLines(value,width,measure);
  if (measure(value)*TV_TEXT_MIN_WIDTH<=width) return [value];
  return NAME_BREAKS[value] ?? wordLines(value,width,measure);
}

/** NFR-A11Y: sizes consumed by rejection and seat paint, without hot-path allocation. */
export function rejectionTypeSize(fit: number) { return worldTypeSize(fit); }
export function seatTypeSize(fit: number) { return worldTypeSize(fit); }
