import {expect,it} from 'vitest';
import {restoreHalo} from './restore-halo';
import {RESTORE_OUTLINE_WIDTH,TARGET_RESTORE_BAND} from './target-highlight';
import {THEMES} from '../../../packages/ui/src/themes';
import {space} from '../../../packages/ui/src/scale';
it('TR-021: a synthetic word just outside the restoration band makes no frame halo',()=>{
  const width=120,height=55,ink=new Uint8ClampedArray(width*height*4),out=new Uint8ClampedArray(ink.length);
  // Synthetic horizontal word ink starts one pixel outside the top band.
  for(let y=TARGET_RESTORE_BAND;y<TARGET_RESTORE_BAND+space[5];y++)for(let x=space[21];x<width-space[21];x++)ink.set([255,255,255,255],(y*width+x)*4);
  restoreHalo(ink,out,width,height,TARGET_RESTORE_BAND,RESTORE_OUTLINE_WIDTH/2,THEMES.console.chip.fill);
  expect(out.every(v=>v===0)).toBe(true);
});
it('TR-021: restored ink keeps a round radius of exactly half the space[8] outline',()=>{
  const width=120,height=55,ink=new Uint8ClampedArray(width*height*4),out=new Uint8ClampedArray(ink.length),x=55,y=5;
  ink.set([255,255,255,255],(y*width+x)*4);
  expect(RESTORE_OUTLINE_WIDTH).toBe(space[8]);
  restoreHalo(ink,out,width,height,TARGET_RESTORE_BAND,RESTORE_OUTLINE_WIDTH/2,THEMES.console.chip.fill);
  expect(Array.from(out.slice((y*width+x)*4,(y*width+x)*4+4))).toEqual([255,255,255,255]);
  expect(out[(y*width+x+4)*4+3]).toBe(255);
  expect(out[(y*width+x+5)*4+3]).toBe(0);
  expect(out[((y+3)*width+x+3)*4+3]).toBe(0);
  expect(out[((y+2)*width+x+3)*4+3]).toBe(255);
});

it('TR-021: partial-alpha fringes seed the same radius from any non-zero ink',()=>{
  const width=120,height=55,ink=new Uint8ClampedArray(width*height*4),out=new Uint8ClampedArray(ink.length);
  // Reach is measured from any non-zero ink: antialiased fringes extend it slightly.
  ink.set([255,255,255,64],(5*width+55)*4);
  restoreHalo(ink,out,width,height,TARGET_RESTORE_BAND,RESTORE_OUTLINE_WIDTH/2,THEMES.console.chip.fill);
  const pixel=(x:number,y:number)=>Array.from(out.slice((y*width+x)*4,(y*width+x)*4+4));
  const fill=[1,3,5].map(i=>parseInt(THEMES.console.chip.fill.slice(i,i+2),16));
  expect(pixel(59,5)).toEqual([...fill,64]);
  expect(pixel(60,5)).toEqual([0,0,0,0]);
  expect(pixel(58,8)).toEqual([0,0,0,0]);
});
