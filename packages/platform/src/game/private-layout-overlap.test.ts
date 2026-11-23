import { expect, it } from 'vitest';
import { EMPTY_SETUP } from './index';
import { phoneLayout } from './layout';
import { makePlayers } from './conformance';
import { placeController, privateBlocks, textHeight } from './private-placement';
import type { Layout, PrivateView, Rect } from './phone-placement-types';
import { peekPoker } from '../../../../games/peek-poker/src/index';
import { reveal, startPicking } from '../../../../games/peek-poker/src/rules/round';
import { rabakz, QUESTION_DATA, questionData } from '../../../../games/rabakz/src/index';

const overlaps = (a:Rect,b:Rect) => a.left < b.left+b.width-0.01 && b.left < a.left+a.width-0.01 && a.top < b.top+b.height-0.01 && b.top < a.top+a.height-0.01;
function check(layout:Layout, view:PrivateView|null, width:number, height:number, leader:boolean) {
  const placed = placeController(phoneLayout(layout,{leader}),view,{width,height:height-68},leader,{}, {width,height});
  expect(placed.fits,JSON.stringify({layout,view,width,height,leader})).toBe(true);
  const blocks = privateBlocks(view,leader);
  if (!blocks.length) return;
  if (!placed.panel) throw Error('Missing panel');
  const panel = placed.panel, metrics = placed.metrics;
  let top = panel.top;
  const boxes = blocks.map((block,i) => {
    const explicit = placed.blockBoxes?.[i];
    const box = explicit ? {...explicit,left:panel.left+explicit.left,top:panel.top+explicit.top} : {left:panel.left,top,width:metrics.widths?.[i] ?? panel.width,height:metrics.heights[i] ?? 0};
    top += box.height+placed.gap;
    if (metrics.widths) { box.left = panel.left+metrics.widths.slice(0,i).reduce((sum,w)=>sum+w+placed.gap,0); box.top = panel.top; }
    if (block.kind === 'cards') {
      // CSS divides the actual block width into equal aspect-ratio cards.
      const cardWidth = (box.width-(block.cards.length-1)*placed.gap)/block.cards.length;
      expect(cardWidth).toBeGreaterThanOrEqual(55);
      expect(cardWidth*93/68).toBeLessThanOrEqual(box.height+0.01);
    }
    if (block.kind === 'text') expect(textHeight(block.text,metrics.steps[i] ?? 13,box.width-(block.tone === 'title' ? 42 : 0),true)+(block.tone === 'title' ? 10 : 0)).toBeLessThanOrEqual(box.height+0.01);
    if (block.kind === 'stat') expect(textHeight(block.label,13,box.width,true)+textHeight(String(block.value),metrics.steps[i] ?? 21,box.width,true)).toBeLessThanOrEqual(box.height+0.01);
    return box;
  });
  for (const [i,box] of boxes.entries()) {
    expect(box.left).toBeGreaterThanOrEqual(0); expect(box.top).toBeGreaterThanOrEqual(0);
    expect(box.left+box.width).toBeLessThanOrEqual(width); expect(box.top+box.height).toBeLessThanOrEqual(height-68);
    for (const other of [...placed.parts,...boxes.slice(i+1)]) expect(overlaps(box,other),JSON.stringify({box,other,layout,width,height})).toBe(false);
  }
}
it.each([[667,375],[844,390],[932,430]])('CTRL-001 CTRL-002 PP-005 PP-007 RZ-005 every declared private pick/reveal at %i × %i', (width,height) => {
  const players = makePlayers(2,false);
  const poker = peekPoker.init(42,players,{rounds:3},EMPTY_SETUP);
  const picking = startPicking(poker);
  const shown = reveal({...picking,players:picking.players.map(p=>({...p,picks:[0,1]}))});
  for (const state of [picking,{...picking,players:picking.players.map(p=>({...p,locked:true}))},...Array.from({length:9},(_,category)=>({...shown,players:shown.players.map(p=>({...p,filled:true,hand:{category,kickers:[],strength:category}}))}))]) for (const player of players) {
    check(peekPoker.controllerLayout(state,player.id),peekPoker.privateView(state,player.id),width,height,player.seat===1);
  }
  const trivia = rabakz.init(42,players,{length:10,difficulty:'mixed'},{...EMPTY_SETUP,data:{[QUESTION_DATA]:questionData(Array.from({length:10},(_,i)=>({id:String(i),prompt:'Which option?',options:['Right','Wrong one','Wrong two','Wrong three'],correct:0,category:'General',difficulty:'easy',type:'multiple-choice',region:'general'})))}});
  for (const pick of [null,0,1,2,3]) for (const phase of ['question','reveal'] as const) {
    const state = {...trivia,phase,wrong:pick === null ? [] : [pick],players:trivia.players.map(p=>({...p,pick,answers:pick === null ? [] : [pick]}))};
    for (const player of players) check(rabakz.controllerLayout(state,player.id),rabakz.privateView(state,player.id),width,height,player.seat===1);
  }
});
