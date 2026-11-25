import {expect,it} from 'vitest';
import {compareRestoredInk,restoredInkSet} from './restored-ink';
const white=[255,255,255],fill=[40,30,20],seat=[217,72,59];
const check=(ink:number[][],outline:number[][])=>compareRestoredInk({ink,outline},white,fill,[seat]);
it('rejects a frame over the word without restoration (TR-021)',()=>{expect(check([seat],[seat]).pass).toBe(false);});
it('accepts restored ink and outline and rejects swapped colours (TR-021)',()=>{const r=check(Array.from({length:13},()=>white),Array.from({length:13},()=>fill));expect(r.pass).toBe(true);expect(r.inkAgainstFillFraction).toBeLessThanOrEqual(.5);});
it('rejects restoration without its outline (TR-021)',()=>{const r=check(Array.from({length:13},()=>white),[seat]);expect(r.inkFraction).toBe(1);expect(r.outlineFraction).toBe(0);expect(r.pass).toBe(false);});
it('requires nonempty ink and 95 percent matches with no seat ink (TR-021)',()=>{expect(check([],[]).pass).toBe(false);expect(check(Array.from({length:20},(_,i)=>i?white:fill),Array.from({length:13},()=>fill)).pass).toBe(true);expect(check(Array.from({length:20},(_,i)=>i>1?white:fill),Array.from({length:13},()=>fill)).pass).toBe(false);expect(check([...Array.from({length:99},()=>white),seat],Array.from({length:13},()=>fill)).pass).toBe(false);});

it('requires at least 13 matching ink pixels (TR-021)',()=>{expect(check(Array.from({length:12},()=>white),Array.from({length:13},()=>fill)).pass).toBe(false);});
it('rejects swapped fill/ink captures with independent controls (TR-021)',()=>{
  const r=check(Array.from({length:13},()=>fill),Array.from({length:13},()=>white));
  expect(r.pass).toBe(false);expect(r.inkAgainstFillFraction).toBe(1);expect(r.outlineAgainstInkFraction).toBe(1);
});
it('rejects a reference shifted three native pixels (TR-021)',()=>{
  const row=[...Array.from({length:13},()=>white),fill,fill,fill];
  expect(check(row.slice(0,13),Array.from({length:13},()=>fill)).pass).toBe(true);
  expect(check(row.slice(3,16),Array.from({length:13},()=>fill)).pass).toBe(false);
});

it('TR-021 requires at least 13 opaque outline samples',()=>{
  for(const size of [0,1,2,12])expect(check(Array.from({length:22},()=>white),Array.from({length:size},()=>fill)).pass).toBe(false);
  expect(check(Array.from({length:22},()=>white),Array.from({length:13},()=>fill)).pass).toBe(true);
});

// Independent continuous rounded-rectangle blob, round-join outward stroke, then
// 0.95 stage scaling and 32×32 area sampling per native pixel (no set predicate in paint).
it('TR-021 accepts app-sized round stroke and rejects thin or absent stroke',()=>{
  const width=48,height=32,ss=32,scale=.95;
  const alpha=new Uint8ClampedArray(width*height*4);
  const coverage=(x:number,y:number,radius:number)=>{
    let count=0;
    for(let sy=0;sy<ss;sy++)for(let sx=0;sx<ss;sx++){
      const px=(x+(sx+.5)/ss)/scale,py=(y+(sy+.5)/ss)/scale;
      // Rounded rectangle with straight sides and circular corners; dilating its
      // signed distance models the app's round joins rather than square corners.
      const dx=Math.max(Math.abs(px-24)-10,0),dy=Math.max(Math.abs(py-16)-5,0);
      if(Math.hypot(dx,dy)<=2+radius)count++;
    }
    return count/(ss*ss);
  };
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)alpha[(y*width+x)*4+3]=Math.round(255*coverage(x,y,0));
  for(const radius of [0,1,2.5]){
    const ink:number[][]=[],outline:number[][]=[];
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      // Same fixed restoration band for all three independent rendered controls.
      if(y>=13&&y<19)continue;
      const set=restoredInkSet(alpha,width,height,x,y);
      const a=coverage(x,y,0),b=coverage(x,y,radius);
      const pixel=white.map((v,i)=>v*a+(fill[i]??0)*(b-a)+(seat[i]??0)*(1-b));
      if(set==='ink')ink.push(pixel);
      if(set==='outline')outline.push(pixel);
    }
    const result=check(ink,outline);
    expect(result.outlineSize).toBeGreaterThanOrEqual(13);
    expect(result.pass).toBe(radius===2.5);
    if(radius===2.5)expect(result.outlineFraction).toBeGreaterThanOrEqual(.95);
  }
});
it('TR-021 excludes all partial ink and seeds only from opaque ink',()=>{
  const width=15,height=15;
  for(const partial of [1,128,254]){
    const alpha=new Uint8ClampedArray(width*height*4);
    alpha[(7*width+7)*4+3]=255;
    alpha[(7*width+8)*4+3]=partial;
    expect(restoredInkSet(alpha,width,height,8,7)).toBeUndefined();
    expect(restoredInkSet(alpha,width,height,9,7)).toBe('outline');
    expect(restoredInkSet(alpha,width,height,10,7)).toBeUndefined();
  }
});
