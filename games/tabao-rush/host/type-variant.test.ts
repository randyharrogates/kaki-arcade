import { afterEach, expect, it, vi } from 'vitest';
import { kitchenFit } from './content-bounds';
// Prepare the module graph before timing the per-variant repaint assertions.
await import('./text');
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
it.each(['K1','K2','K-phi'])('NFR-A11Y %s paints whole words at the chosen world base without maxWidth', async option => {
  vi.resetModules(); vi.stubGlobal('location',{search:`?type=coop-${option}`});
  const { nameText, fittedText }=await import('./text');
  const painted: {value:string;size:number;width:number|undefined;y:number}[]=[];
  const stub={font:'',measureText(value:string){return {width:value.length*parseFloat(stub.font)*0.5,actualBoundingBoxAscent:26,actualBoundingBoxDescent:8};},fillText(value:string,_x:number,_y:number,width?:number){painted.push({value,size:parseFloat(stub.font),width,y:_y});}};
  const fit=kitchenFit(15,6).scale;
  nameText(stub as unknown as CanvasRenderingContext2D,'Extinguisher',5,40,110,2,fit);
  fittedText(stub as unknown as CanvasRenderingContext2D,'Chicken Cucumber',5,40,36,150,false,21);
  expect(painted.map(p=>p.value)).toEqual(['Spray','Chicken','Cucumber']);
  expect(painted.every(p=>p.width===undefined)).toBe(true);
  expect(painted[0]?.y).toBe(37); // Own plaque top 11; 26px ascent + 8px descent fit its 34px.

  expect((painted[0]?.size??0)*fit).toBeGreaterThanOrEqual(34-1e-10);
});
