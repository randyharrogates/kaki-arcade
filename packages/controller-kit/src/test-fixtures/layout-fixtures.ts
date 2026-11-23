// Copies apps/web/src/layout-fixtures.ts; keep these fixtures in step with the app.
import type { Layout, LayoutPart } from '../layout-types';
const faces: LayoutPart[] = [
  { kind:'button',id:'pick',button:'face-bottom',label:'Pick up' },
  { kind:'button',id:'act',button:'face-right',label:'Act' },
  { kind:'button',id:'dash',button:'face-left',label:'Dash' },
  { kind:'button',id:'throw',button:'face-top',label:'Throw' },
];
const answers: LayoutPart = { kind:'options',id:'answers',size:'large',options:[
  { id:'a',label:'Answer one',face:'face-bottom' }, { id:'b',label:'Answer two',face:'face-right' },
  { id:'c',label:'Answer three',face:'face-left' }, { id:'d',label:'Answer four',face:'face-top' },
] };
const grid: LayoutPart = { kind:'grid',id:'grid',rows:4,cols:4,cells:Array.from({ length:16 },(_,i) => ({ label:String(i+1), ...(i === 0 ? { state:'selected' as const } : {}) })) };
// Minimal K-13 geometry fixtures, copied from the app demo.
export const layoutFixtures: Readonly<Record<string, Layout>> = {
  'disabled-faces':{ revision:1,controls:[{ kind:'stick',id:'unused-stick',disabled:true },...faces.map(c => ({ ...c,disabled:true }))] },
  'stick-faces':{ revision:1,controls:[{ kind:'stick',id:'move' },...faces] },
  'long-answer':{ revision:1,controls:[{ ...answers,options:answers.options.map((o,i) => i === 0 ? { ...o,label:'Modular Interface of Digital Instruments' } : o) }] },
  every:{ revision:1,controls:[{ kind:'stick',id:'move' },{ kind:'dpad',id:'directions' },...faces,{ kind:'button',id:'l',button:'shoulder-left',label:'L' },{ kind:'button',id:'r',button:'shoulder-right',label:'R' },answers,grid,{ kind:'cards',id:'hand',tappable:true,cards:[{ id:'q',label:'Q' }] },{ kind:'text',id:'note',text:'Every kind',tone:'note' },{ kind:'swipe',id:'swipe' },{ kind:'shake',id:'shake',button:'face-bottom' },{ kind:'tilt',id:'tilt' }] },
};
