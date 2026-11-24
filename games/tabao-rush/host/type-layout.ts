import { tvType, tvWorldType } from '../../../packages/ui/src/type';
import { space } from '../../../packages/ui/src/scale';
export type KitchenType = 'K1' | 'K2' | 'K-phi';
/** Preparation-time font compensation, independent of outer viewport scaling. */
export function worldTypeSize(option: KitchenType, fit: number): number {
  if (!(fit > 0 && fit <= 1)) throw new Error('Invalid kitchen fit');
  return option === 'K2' ? tvWorldType.body : tvType.body / fit;
}
/** Never split or squeeze a word. The caller reserves the longest measured word. */
export function wordLines(value: string, width: number, measure: (word: string) => number): string[] {
  const lines: string[] = [];
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const last = lines.at(-1);
    if (last && measure(`${last} ${word}`) <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}
export function plaqueTypeLayout(option: KitchenType, fit: number) {
  const size = worldTypeSize(option, fit), inset = space[5], gap = option === 'K-phi' ? space[8] : space[0];
  // Keep T-36's own-plaque envelope and adjacent-word clearance unchanged.
  return { size, inset, gap, width: 120, height: space[34], artGap: space[0] };
}
/** Resolution-one canvas accounting; browser canvas dimensions truncate fractions. */
export function rgbaBytes(width:number,height:number):number {
  return 4*Math.trunc(width)*Math.trunc(height);
}

/** Comparison-only player-facing names; no mid-word breaks or neighbour borrowing. */
export const PLAQUE_NAMES: Readonly<Record<string, string>> = {
  Chicken:'Chick', Cucumber:'Cuke', Extinguisher:'Spray',
  'Clean dishes':'Clean', Dishes:'Used', Drinks:'Drink',
  'Gold order':'Gold', 'Throw across':'Throw', 'Sabo hatch':'Sabo',
  'Kway teow':'Kway', Turnip:'Turn.', Noodles:'Nood.', Pineapple:'Pine', Trolley:'Cart',
};
export function plaqueName(value:string):string { return PLAQUE_NAMES[value] ?? value; }
/** Preparation-time assertion: unknown long content must fail instead of overlap. */
export function plaqueWord(value:string,width:number,measure:(word:string)=>number):string {
  const word=plaqueName(value);
  if(measure(word)>width)throw new Error('Plaque name exceeds its own tile: '+value);
  return word;
}
