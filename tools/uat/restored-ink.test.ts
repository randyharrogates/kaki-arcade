import {expect,it} from 'vitest';
import {compareRestoredInk,restoredInkSet} from './restored-ink';
const white=[255,255,255],fill=[40,30,20],seat=[217,72,59];
const check=(ink:number[][],outline:number[][])=>compareRestoredInk({ink,outline},white,fill,[seat]);
it('rejects a frame over the word without restoration (TR-021)',()=>{expect(check([seat],[seat]).pass).toBe(false);});
it('accepts restored ink and outline and rejects swapped colours (TR-021)',()=>{const r=check(Array.from({length:13},()=>white),[fill]);expect(r.pass).toBe(true);expect(r.inkAgainstFillFraction).toBeLessThanOrEqual(.5);});
it('rejects restoration without its outline (TR-021)',()=>{const r=check(Array.from({length:13},()=>white),[seat]);expect(r.inkFraction).toBe(1);expect(r.outlineFraction).toBe(0);expect(r.pass).toBe(false);});
it('requires nonempty ink and 95 percent matches with no seat ink (TR-021)',()=>{expect(check([],[]).pass).toBe(false);expect(check(Array.from({length:20},(_,i)=>i?white:fill),[fill]).pass).toBe(true);expect(check(Array.from({length:20},(_,i)=>i>1?white:fill),[fill]).pass).toBe(false);expect(check([...Array.from({length:99},()=>white),seat],[fill]).pass).toBe(false);});

it('excludes partial ink edges from both sets (TR-021)',()=>{
  for(const alpha of [1,128,254])expect(restoredInkSet(alpha,255)).toBeUndefined();
  expect(restoredInkSet(0,255)).toBe('outline');expect(restoredInkSet(255,255)).toBe('ink');
});
it('requires at least 13 matching ink pixels (TR-021)',()=>{expect(check(Array.from({length:12},()=>white),[fill]).pass).toBe(false);});
it('rejects swapped fill/ink captures with independent controls (TR-021)',()=>{
  const r=check(Array.from({length:13},()=>fill),[white]);
  expect(r.pass).toBe(false);expect(r.inkAgainstFillFraction).toBe(1);expect(r.outlineAgainstInkFraction).toBe(1);
});
it('rejects a reference shifted three native pixels (TR-021)',()=>{
  const row=[...Array.from({length:13},()=>white),fill,fill,fill];
  expect(check(row.slice(0,13),[fill]).pass).toBe(true);
  expect(check(row.slice(3,16),[fill]).pass).toBe(false);
});
