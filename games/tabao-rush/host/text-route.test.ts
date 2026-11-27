import { expect, it } from 'vitest';
import { routeChips, drawStationIcon } from './text';
import { DISH_ROUTES, stationLabel } from '../src/rules/route';
import { ticketLayout } from './timber-ticket';
import { glyphWidths } from './text-widths.fixture';

it('TR-032 groups consecutive same-station ingredients and retains every operation',()=>{
  expect(routeChips('laksa').map(s=>s.word)).toEqual(['Cook broth','Add noodles','Plate · bowl','Serve']);
  expect(routeChips('chicken-rice').map(s=>s.word)).toEqual(['Cook rice','Chop chicken, cucumber','Plate','Serve']);
  expect(routeChips('rojak').map(s=>s.word)).toEqual(['Chop pineapple, turnip, cucumber','Plate','Hold ○ mix','Serve']);
  expect(routeChips('satay').map(s=>s.word)).toEqual(['Chop satay','Grill satay','Chop cucumber','Plate','Serve']);
  expect(routeChips('kaya-toast').map(s=>s.word)).toContain('Plate: spread');
  expect(routeChips('kopi-teh').map(s=>s.word)).toEqual(['Hold ○ brew','Fill cup','Serve']);
  expect(routeChips('kopi-teh')[1]).toEqual({word:'Fill cup',operation:'plating'});
  expect(routeChips('kaya-toast').map(s=>s.word)).toContain('Hold ○ brew');
  expect(stationLabel('rice')).toBe('Cook');
});
it('TR-036 draws distinct station icons without font glyphs',()=>{
  const paths=['rice','pot','plating','chop','grill','wok','drinks','serving'].map(operation=>{
    const calls:unknown[]=[];const ctx=new Proxy({},{get:(_,key)=>(...args:unknown[])=>{calls.push([key,...args]);}}) as CanvasRenderingContext2D;
    drawStationIcon(ctx,operation,0,0);return JSON.stringify(calls);
  });expect(new Set(paths).size).toBe(paths.length);
});


it('TR-032 fits every action, ingredient and arrow in one strip with no glyph, tile or caption collisions', () => {
  const measure = (text: string) => Array.from(text, c => glyphWidths['21']?.[c] ?? 21).reduce((a,b) => a+b, 0);
  const ctx = {measureText:(text:string) => ({width:measure(text)})} as CanvasRenderingContext2D;
  for (const width of [440, 670]) for (const dish of DISH_ROUTES.keys()) {
    const steps = ticketLayout(ctx, dish, width);
    expect(steps.map(s=>s.word)).toEqual(routeChips(dish).map(s=>s.word));
    const tokens = (value:string) => value.toLowerCase().match(/[a-z]+/g);
    for (const [i, step] of steps.entries()) {
      expect(step.lines.length).toBeLessThanOrEqual(2);
      expect(tokens(step.lines.join(' '))).toEqual(tokens(step.word));
      expect(step.centre - step.width / 2).toBeGreaterThanOrEqual(13);
      expect(step.centre + step.width / 2).toBeLessThanOrEqual(width - 13 + 1e-8);
      const next = steps[i + 1];
      if (!next) { expect(step.arrow).toBeUndefined(); continue; }
      expect(next.centre - next.width / 2 - (step.centre + step.width / 2)).toBeGreaterThanOrEqual(8 - 1e-8);
      if (step.arrow === undefined) throw Error('Missing arrow after ' + step.word);
      expect(step.arrow - measure('→') / 2).toBeGreaterThanOrEqual(step.centre + 22 + 5 - 1e-8);
      expect(step.arrow + measure('→') / 2).toBeLessThanOrEqual(next.centre - 22 - 5 + 1e-8);
    }
  }
});
