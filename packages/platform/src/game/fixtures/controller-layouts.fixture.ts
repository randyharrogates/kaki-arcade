// Copied from the game rules' controllerLayout outputs; no runtime game dependency.
import type { Layout, PrivateView } from '../phone-placement-types';
export const cook:Layout = {
  revision: 0,
  controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'shake', id: 'wok-toss', button: 'face-right' },
    { kind: 'button', id: 'cross', button: 'face-bottom', label: 'Pick up' },
    { kind: 'button', id: 'circle', button: 'face-right', label: 'Act' },
    { kind: 'button', id: 'square', button: 'face-left', label: 'Dash' },
    { kind: 'button', id: 'triangle', button: 'face-top', label: 'Throw' },
  ],
};
export const tutorial:Layout = {revision:0,controls:[
  {kind:'text',id:'header-heading',text:'Step 1 of 4',tone:'note'},
  {kind:'options',id:'header-action',audience:'leader',options:[{id:'skip-tutorial',label:'Skip tutorial'}]},
  ...cook.controls.map(c => ({...c,...(c.kind === 'button' ? {disabled:false} : {}),highlighted:c.id === 'move'})),
]};
// peek-poker/src/rules/views.ts: unlocked pick and reveal with a five-card hand.
export const picker:Layout = {revision:0,controls:[
  {kind:'grid',id:'grid',rows:4,cols:4,cells:Array.from({length:16},() => ({faceDown:true,state:'plain'}))},
  {kind:'options',id:'lock',size:'large',options:[{id:'go',label:'Lock in',state:'disabled'}]},
]};
export const cards:PrivateView = {revision:0,blocks:[
  {kind:'cards',cards:['A','2','3','4','5'].map((label,i) => ({id:`card-${String(i)}`,label,mark:'club'}))},
  {kind:'text',text:'Straight flush'},{kind:'stat',label:'Points',value:100},
]};
// rabakz/src/rules/views.ts: eligible unanswered question, leader-only skip.
export const answers:Layout = {revision:1,controls:[
  {kind:'options',id:'answer',options:['One','Two','Three','Four'].map((label,i) => ({id:String(i),label,face: (['face-bottom','face-right','face-left','face-top'] as const)[i] ?? 'face-bottom',state:'plain'}))},
  {kind:'options',id:'skip',audience:'leader',options:[{id:'skip',label:'Skip'}]},
]};
export const score:PrivateView = {revision:0,blocks:[{kind:'text',text:'Score 0',tone:'note'}]};
// Boundary: an options control must prevent the two-face compact branch.
export const boundary:Layout = {revision:0,controls:[
  {kind:'stick',id:'move'},
  {kind:'button',id:'a',button:'face-right',label:'Choose'},
  {kind:'button',id:'b',button:'face-bottom',label:'Back'},
  {kind:'options',id:'options',options:[{id:'extra',label:'Extra'}]},
]};
