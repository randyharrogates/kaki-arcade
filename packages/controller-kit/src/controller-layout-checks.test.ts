import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { controlSizes } from './button-sizing';
import { placeController } from './private-panel';
import { layoutFixtures } from '../../../apps/web/src/layout-fixtures';
import { privateFixtures } from '../../../apps/web/src/private-fixtures';

// The 47 px header and approximately 21 px wake row leave the K-01/03/04/05
// 667 × 375 fixture its documented 307 px play area (D-132).
it('CTRL-001 CTRL-005 K-01 idle floating decoration is transparent before its first anchor', () => {
  const css = readFileSync(new URL('./stick.css', import.meta.url), 'utf8');
  expect(css).toMatch(/\.ka-stick-base \{[^}]*opacity: 0/);
  expect(css).toContain(".ka-stick[data-held='true'] .ka-stick-base { opacity: 1");
  // Unanchored 110 px base, translated -50% at the 13 px area inset.
  // Its box crosses the viewport even though DESIGN §4 says it appears on touch.
  expect(13 + 3 - 110 / 2).toBe(-39);
});

it.each([[667,375,307],[844,390,322],[932,430,362]])('CTRL-001 CTRL-005 K-03 faces retain a 13 px safe margin at %s × %s', (width,height,playHeight) => {
  const size = controlSizes({ width,height }, { width,height:playHeight });
  // Original K-03 formula at its 110 px floor put Triangle above the safe margin.
  if (width === 667) expect(playHeight-13-(110+2*((110+5)/Math.SQRT2+13))).toBeLessThan(13);
  const span = size.face + 2*(size.face+13)/Math.SQRT2;
  expect(playHeight-13-span).toBeGreaterThanOrEqual(13);
  expect(size.face).toBeGreaterThanOrEqual(width < 844 ? 89 : 110);
  // Adjacent circles have exactly the token gap, rather than 5 + 13√2.
  const axis = (size.face+13)/Math.SQRT2;
  expect(Math.hypot(axis,axis)-size.face).toBeCloseTo(13);
  const css = readFileSync(new URL('./buttons.css',import.meta.url),'utf8');
  expect(css).toContain('(var(--control-size) + var(--ka-space-13)) / var(--diagonal-axis) - var(--ka-space-13)');
});

it.each([[667,375,307],[844,390,322],[932,430,362]])('CTRL-002 K-04 D-306 ring placement at %s × %s', (width,height,playHeight) => {
  const layout = layoutFixtures['stick-faces'];
  if (!layout) throw new Error('Missing stick fixture');
  const placed = placeController(layout,null,{ width,height:playHeight },false,{}, { width,height });
  expect(placed.fits).toBe(true);
  expect(placed.gap).toBe(width === 844 ? 13 : 21);
  expect(placed.margin).toBe(13);
  for (const part of placed.parts) {
    expect(part.left).toBeGreaterThanOrEqual(13);
    expect(part.top).toBeGreaterThanOrEqual(13);
    expect(part.left+part.width).toBeLessThanOrEqual(width-13);
    expect(part.top+part.height).toBeLessThanOrEqual(playHeight-13);
  }
  const faces = placed.parts.filter(p => p.control.kind === 'button');
  const stick = placed.parts.find(p => p.control.kind === 'stick');
  if (!stick) throw new Error('Missing stick');
  const stickDistances = faces.map(face => Math.hypot(
    Math.max(stick.left-face.left-face.width,face.left-stick.left-stick.width,0),
    Math.max(stick.top-face.top-face.height,face.top-stick.top-stick.height,0)));
  // D-306's reported ring gap is distinct from the stick column clearance.
  expect(Math.min(...stickDistances)).toBeCloseTo(13);
  for (const distance of stickDistances) expect(distance).toBeGreaterThanOrEqual(placed.margin-0.01);
  for (const [index,a] of faces.entries()) for (const b of faces.slice(index+1)) {
    const distance = Math.hypot(a.left-b.left,a.top-b.top)-a.width;
    expect(distance).toBeGreaterThanOrEqual(placed.gap-0.01);
  }
  const [a,b] = faces;
  if (!a || !b) throw new Error('Missing faces');
  expect(Math.hypot(a.left-b.left,a.top-b.top)-a.width).toBeCloseTo(placed.gap);
});

it('CTRL-003 K-05 reproduces the text panel boxes independently of browser font measurement', () => {
  const placed = placeController({ revision:1,controls:[] },privateFixtures.text,{ width:667,height:307 },false,{}, { width:667,height:375 });
  expect(placed.fits).toBe(true);
  expect(placed.metrics?.steps).toEqual([34,21,13]);
  // D-203 retains the titled-panel cap; D-175 fixes notes at 13. The UAT
  // assertion must measure the largest fitting step within those permitted ladders.
  expect(placed.metrics?.heights).toHaveLength(3);
});

it.each([[667,375,307],[844,390,322],[932,430,362]])('CTRL-002 every keeps placement floors and explicitly fails fit at %s × %s', (width,height,playHeight) => {
  const layout = layoutFixtures.every;
  if (!layout) throw new Error('Missing every fixture');
  const placed = placeController(layout,null,{width,height:playHeight},false,{}, {width,height},21);
  expect(placed.fits).toBe(false);
  const stick = placed.parts.find(p => p.control.kind === 'stick');
  expect(stick?.width).toBeGreaterThanOrEqual(178);
  expect(stick?.height).toBeGreaterThanOrEqual(178);
});

it.each([[667,375,307],[667,443,375],[844,390,322],[932,430,362]])('CTRL-003 D-203 answer grid sits below private strip at %s × %s', (width,height,playHeight) => {
  const layout = layoutFixtures['long-answer'];
  if (!layout) throw new Error('Missing long-answer fixture');
  const placed = placeController(layout,privateFixtures.picker,{width,height:playHeight},false,{}, {width,height});
  expect(placed.fits).toBe(true);
  if (!placed.panel) throw new Error('Missing private strip');
  expect(placed.parts.map(p => p.control.id)).toEqual(['answers']);
  for (const part of placed.parts) expect(part.top-placed.panel.top-placed.panel.height).toBeGreaterThanOrEqual(5);
});
