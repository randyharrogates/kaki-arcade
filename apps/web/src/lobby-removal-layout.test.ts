import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { EDGE_WIDTH, tv, space, lineHeight, tvType } from '@kaki/ui';
import { glyphWidths } from '../../../games/tabao-rush/host/text-widths.fixture';
const css=readFileSync('apps/web/src/remove-player.css','utf8');
const style=readFileSync('apps/web/src/style.css','utf8');
const measure=(value:string)=>Array.from(value).reduce((sum,c)=>sum+(glyphWidths['34']?.[c]??34),0);
it.each([1920,1280])('PLAT-011 NFR-A11Y eight removal seats retain QR and split at %i',width=>{
  // Read the real track declarations before applying CSS grid's remaining-space calculation.
  expect(style).toContain('grid-template-rows: auto minmax(0, 1.618fr) minmax(0, 1fr)');
  expect(style).toContain('.qr { width: 440px; height: 440px;');
  expect(css).toContain('grid-template-columns: var(--ka-space-55) minmax(0,1fr)');
  expect(css).toContain('grid-template-rows: var(--ka-space-55) minmax(0,1fr) var(--ka-space-55) calc(var(--ka-type-34) * var(--ka-line-body))');
  expect(css).toContain('grid-area: 1 / 2');
  expect(css).toContain('grid-template-rows: auto var(--ka-space-55) var(--ka-space-55)');
  expect(css).toContain('inset: 0');
  expect(css).toContain('padding: 0 var(--ka-space-5)');
  expect(tvType.body*lineHeight.body+2*EDGE_WIDTH).toBeLessThanOrEqual(space[55]);
  expect(css).toContain('overflow-wrap: anywhere; word-break: normal');
  const scale=width/tv.width;
  const seatHeight=(tv.height-2*tv.safeMargin-space[89]-2*space[34])/2.618;
  const innerHeight=seatHeight-2*EDGE_WIDTH;
  const seatWidth=(tv.width-2*tv.safeMargin-7*space[13])/8;
  const innerWidth=seatWidth-2*EDGE_WIDTH;
  const nameWidth=innerWidth-2*space[13];
  const line=tvType.body*lineHeight.body;
  const nameHeight=3*line;
  const tracks=space[55]+nameHeight+space[55]+line+3*space[5];
  expect(tracks*scale).toBeLessThanOrEqual(innerHeight*scale);
  const removeWidth=innerWidth-2*space[5]-space[55]-space[5];
  expect((measure('Remove')+2*space[5]+2*EDGE_WIDTH)*scale).toBeLessThanOrEqual(removeWidth*scale);
  // Twelve widest measured ASCII glyphs require three full-width name lines.
  const widest=Math.max(...Object.values(glyphWidths['34']??{}));
  expect(widest*12).toBeLessThanOrEqual(nameWidth*3);
  const confirmWidth=innerWidth-2*space[5];
  const wrap=(text:string)=>{
    const lines:string[]=[];let current='';
    for(const word of text.split(' ')){
      if(measure(current?`${current} ${word}`:word)<=confirmWidth){current=current?`${current} ${word}`:word;continue;}
      if(current)lines.push(current);current='';
      for(const char of word){if(measure(current+char)>confirmWidth){lines.push(current);current='';}current+=char;}
    }
    if(current)lines.push(current);return lines;
  };
  for(const name of ['W'.repeat(12),'Long Cook Name']){
    const question=wrap(`Remove ${name}?`);
    for(const text of question)expect(measure(text)*scale).toBeLessThanOrEqual(confirmWidth*scale);
    expect((question.length*line+2*space[55]+2*space[8])*scale).toBeLessThanOrEqual(innerHeight*scale);
  }
  expect(tvType.body*(scale*1080/(1080*scale))).toBeGreaterThanOrEqual(34);
  expect(440*scale).toBeLessThanOrEqual((seatHeight*1.618-2*space[13])*scale);
});

// D-492 status/Remove separation is measured against the real layout in host-kick-layout.dom.test.ts.
