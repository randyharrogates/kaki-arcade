import { afterEach, expect } from 'vitest';
const deviceScales = new WeakMap<object, () => {vertical:number;horizontal:number}>();
const runs:{value:string;size:number;condense:number;minSize:number}[]=[];
let planted=false;
export function expectTextGuardFailure(){planted=true;}
function assertRuns(){for(const run of runs){expect(run.size,JSON.stringify(run)).toBeGreaterThanOrEqual(run.minSize);expect(run.condense,JSON.stringify(run)).toBeGreaterThanOrEqual(0.8);expect(run.condense,JSON.stringify(run)).toBeLessThanOrEqual(1);}}
afterEach(()=>{
  try{if(planted)expect(assertRuns).toThrow();else assertRuns();}
  finally{runs.length=0;planted=false;}
});
/** Horizontal width relative to full-height text, independent of uniform camera scale. */
export function deviceCondense(ctx:{font:string}):number {
  const scale=deviceScales.get(ctx);
  if(!scale)throw Error('Device condense requires a transformed canvas');
  return scale().horizontal/scale().vertical;
}
/** Font size in device pixels, including the current canvas transform. */
export function deviceFontSize(ctx: {font:string}): number {
  const scale=deviceScales.get(ctx);
  if(!scale)throw Error('Device font size requires a transformed canvas');
  return parseFloat(/[\d.]+px/.exec(ctx.font)?.[0]??ctx.font)*scale().vertical;
}

/** NFR-A11Y: canvas affine transforms, including save/restore, applied to recorded ink.
 * measureText itself stays in local coordinates, as in a real CanvasRenderingContext2D.
 * Legacy recorders ask for widths inside fillText; those observations are device pixels.
 */
export function transformedCanvas<T extends {font:string;measureText(value:string):{width:number};fillText(value:string,x:number,y:number,width?:number):void}>(stub:T,kitchenFit=1):T & CanvasRenderingContext2D {
  let matrix=[1,0,0,1,0,0],painting=false;
  deviceScales.set(stub,()=>({horizontal:Math.hypot(matrix[0]??1,matrix[1]??0),vertical:Math.hypot(matrix[2]??0,matrix[3]??1)}));
  const stack:{matrix:number[];font:string}[]=[];
  const measure=stub.measureText.bind(stub),fill=stub.fillText.bind(stub);
  const ctx=Object.assign(stub,{
    save(){stack.push({matrix:[...matrix],font:stub.font});},
    restore(){const state=stack.pop();if(!state)throw Error('Unbalanced canvas restore');matrix=state.matrix;stub.font=state.font;},
    setTransform(a:number,b:number,c:number,d:number,e:number,f:number){matrix=[a,b,c,d,e,f];},
    translate(x:number,y:number){matrix[4]=(matrix[4]??0)+(matrix[0]??1)*x+(matrix[2]??0)*y;matrix[5]=(matrix[5]??0)+(matrix[1]??0)*x+(matrix[3]??1)*y;},
    scale(x:number,y:number){matrix[0]=(matrix[0]??1)*x;matrix[1]=(matrix[1]??0)*x;matrix[2]=(matrix[2]??0)*y;matrix[3]=(matrix[3]??1)*y;},
    measureText(value:string){const metrics=measure(value);return {...metrics,width:metrics.width*(painting?Math.hypot(matrix[0]??1,matrix[1]??0):1)};},
    fillText(value:string,x:number,y:number,width?:number){
      const dx=(matrix[0]??1)*x+(matrix[2]??0)*y+(matrix[4]??0),dy=(matrix[1]??0)*x+(matrix[3]??1)*y+(matrix[5]??0);
      painting=true;try{fill(value,dx,dy,width);runs.push({value,size:deviceFontSize(stub),minSize:34/kitchenFit,condense:deviceCondense(stub)*(width===undefined?1:Math.min(1,width/measure(value).width))});}finally{painting=false;}
    },
  });
  return ctx as T & CanvasRenderingContext2D;
}
