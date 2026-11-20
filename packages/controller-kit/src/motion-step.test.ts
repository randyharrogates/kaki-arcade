import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { placeLayout } from './layout-placement';

it.each([{ width:844, height:340 }, { width:390, height:780 }])('CTRL-007 enable step excludes placed boxes at %j', area => {
  const layout = { revision:1, controls:[{ kind:'tilt' as const, id:'lean' }, { kind:'stick' as const, id:'move' }, { kind:'button' as const, id:'a', button:'face-bottom' as const, label:'Act' }] };
  const placed = placeLayout(layout, area, false, {}, { width:area.width, height:area.height === 340 ? 390 : 844 });
  expect(placed.parts.filter(part => part.width && part.height)).toHaveLength(2);
  const css = readFileSync(new URL('./layout.css', import.meta.url), 'utf8');
  // No DOM run: display:none removes every placed box during the enable step.
  expect(css).toMatch(/:has\(.ka-motion-parts\) > :is\(.ka-layout-part, .ka-private-panel\) \{ display:none/);
  expect(css).toMatch(/.ka-motion-parts \{[^}]*inset:0; z-index:2;[^}]*align-content:center/);
  expect(css).toMatch(/.ka-layout-engine \{[^}]*isolation: isolate/);
});
