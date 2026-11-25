import { space } from '@kaki/ui';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { layoutFit, layoutPartStyle } from './layout-fit';
import { controlSizes, faceSpan } from './button-sizing';
import { placeController } from './private-panel';
import { layoutFixtures } from './test-fixtures/layout-fixtures';
import { privateFixtures } from './test-fixtures/private-fixtures';

// The 47 px header and approximately 21 px wake row leave the K-01/03/04/05
// 667 × 375 fixture its documented 307 px play area (D-132).
it('CTRL-001 CTRL-005 K-01 idle floating decoration is transparent before its first anchor', () => {
  const css = readFileSync(new URL('./stick.css', import.meta.url), 'utf8');
  expect(css).toMatch(/\.ka-stick-base \{[^}]*opacity: 0/);
  expect(css).toContain(".ka-stick[data-held='true'] .ka-stick-base { opacity: 1");
});

it.each([[667,375,307],[844,390,322],[932,430,362]])('CTRL-001 CTRL-005 K-03 faces retain a 13 px safe margin at %s × %s', (width,height,playHeight) => {
  const size = controlSizes({ width,height }, { width,height:playHeight });
  expect(size).toEqual(width === 667 ? { face:89,inPlayWidth:89,inPlayHeight:68,minimum:55 } : width === 844 ? { face:110,inPlayWidth:89,inPlayHeight:68,minimum:55 } : { face:120,inPlayWidth:97,inPlayHeight:74,minimum:60 });
  const span = faceSpan(size.face);
  expect(playHeight-13-span).toBeGreaterThanOrEqual(13);
  expect(size.face).toBeGreaterThanOrEqual(width < 844 ? 89 : 110);
  // Adjacent circles have exactly the token gap, rather than 5 + 13√2.
  const axis = (size.face+13)/Math.SQRT2;
  expect(Math.hypot(axis,axis)-size.face).toBeCloseTo(13);
  // TR-055: the round highlight consumes only its spread from the rim gap.
  expect(Math.hypot(axis,axis)-size.face-space[5]).toBeCloseTo(space[8]);
  const highlightCss = readFileSync(new URL('./layout.css',import.meta.url),'utf8');
  expect(highlightCss).toContain(".ka-layout-part[data-highlighted='true'] .ka-layout-face { box-shadow:0 0 0 var(--ka-space-5) var(--ka-highlight); }");
  const css = readFileSync(new URL('./buttons.css',import.meta.url),'utf8');
  expect(css).toContain('(var(--control-size) + var(--ka-space-13)) / var(--diagonal-axis) - var(--ka-space-13)');
});

it.each([[667,375,307,203],[844,390,322,366],[932,430,362,417]])('CTRL-002 K-04 D-306 ring placement at %s × %s', (width,height,playHeight,privateWidth) => {
  const layout = layoutFixtures['stick-faces'];
  if (!layout) throw new Error('Missing stick fixture');
  const placed = placeController(layout,null,{ width,height:playHeight },false,{}, { width,height });
  expect(placed.fits).toBe(true);
  expect(placed.gap).toBe(13);
  const inset = width === 844 ? 8 : 13;
  expect(placed.margin).toBe(inset);
  for (const part of placed.parts) {
    expect(part.left).toBeGreaterThanOrEqual(inset);
    expect(part.top).toBeGreaterThanOrEqual(inset);
    expect(part.left+part.width).toBeLessThanOrEqual(width-inset);
    expect(part.top+part.height).toBeLessThanOrEqual(playHeight-inset);
  }
  const faces = placed.parts.filter(p => p.control.kind === 'button');
  const stick = placed.parts.find(p => p.control.kind === 'stick');
  if (!stick) throw new Error('Missing stick');
  const stickDistances = faces.map(face => Math.hypot(
    Math.max(stick.left-face.left-face.width,face.left-stick.left-stick.width,0),
    Math.max(stick.top-face.top-face.height,face.top-stick.top-stick.height,0)));
  // CTRL-001 reserves the centre for private content on every standard screen.
  expect(Math.min(...stickDistances)).toBeCloseTo(privateWidth);
  for (const distance of stickDistances) expect(distance).toBeGreaterThanOrEqual(placed.margin-0.01);
  // TR-055: include the highlight spread at the actual placed face centres.
  for (const face of faces) {
    expect(face.left-space[5]).toBeGreaterThanOrEqual(0);
    expect(face.top-space[5]).toBeGreaterThanOrEqual(0);
    expect(face.left+face.width+space[5]).toBeLessThanOrEqual(width);
    expect(face.top+face.height+space[5]).toBeLessThanOrEqual(playHeight);
  }
  for (const [index,a] of faces.entries()) for (const b of faces.slice(index+1)) {
    const distance = Math.hypot(a.left-b.left,a.top-b.top)-a.width;
    expect(distance).toBeGreaterThanOrEqual(placed.gap-0.01);
    expect(distance-space[5]).toBeGreaterThanOrEqual(space[8]-0.01);
  }
  const [a,b] = faces;
  if (!a || !b) throw new Error('Missing faces');
  expect(Math.hypot(a.left-b.left,a.top-b.top)-a.width).toBeCloseTo(placed.gap,1);
});

it('CTRL-003 K-05 reproduces the text panel boxes independently of browser font measurement', () => {
  const placed = placeController({ revision:1,controls:[] },privateFixtures.text,{ width:667,height:307 },false,{}, { width:667,height:375 });
  expect(placed.fits).toBe(true);
  expect(placed.metrics?.steps).toEqual([34,21,13]);
  // D-203 retains the titled-panel cap; D-175 fixes notes at 13. The UAT
  // assertion must measure the largest fitting step within those permitted ladders.
  expect(placed.metrics?.heights).toEqual([106.66666666666666,79.66666666666666,68.66666666666666]);
});

it.each([[667,375,307],[844,390,322],[932,430,362],[375,667,599],[390,844,776],[430,932,864]])('CTRL-002 every keeps placement floors and explicitly fails fit at %s × %s', (width,height,playHeight) => {
  const layout = layoutFixtures.every;
  if (!layout) throw new Error('Missing every fixture');
  const placed = placeController(layout,null,{width,height:playHeight},false,{}, {width,height},21);
  expect(placed.fits).toBe(false);
  const area = { width,height:playHeight };
  const fit = layoutFit(area,placed.required);
  for (const part of placed.parts) {
    expect(fit.left+part.left*fit.scale).toBeGreaterThanOrEqual(-0.01);
    expect(fit.top+part.top*fit.scale).toBeGreaterThanOrEqual(-0.01);
    expect(fit.left+(part.left+part.width)*fit.scale).toBeLessThanOrEqual(area.width+0.01);
    expect(fit.top+(part.top+part.height)*fit.scale).toBeLessThanOrEqual(area.height+0.01);
  }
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
  for (const part of placed.parts) expect(part.top-placed.panel.top-placed.panel.height).toBeCloseTo(placed.margin === 13 ? 13 : 5);
});

// K-04: reproduce the renderer's inline border boxes and CSS layout precision,
// rather than testing only ideal floating-point placement coordinates.
it.each([[667,375,307,100,13],[844,390,322,110,13],[932,430,362,121,13]])(
  'CTRL-002 rendered outer rim boxes at %s × %s', (width,height,playHeight,size,gap) => {
    const layout = layoutFixtures['stick-faces'];
    if (!layout) throw Error('Missing stick fixture');
    const area = {width,height:playHeight};
    const placed = placeController(layout,null,area,false,{}, {width,height});
    const fit = layoutFit(area,placed.required);
    expect(fit.scale).toBe(1);
    const boxes = placed.parts.filter(p => p.control.kind === 'button').map(p => {
      const style = layoutPartStyle(p);
      const cssPixel = (value:string) => Math.floor(parseFloat(value)*64)/64;
      return {left:cssPixel(style.left),top:cssPixel(style.top),width:cssPixel(style.width),height:cssPixel(style.height)};
    });
    expect(boxes).toHaveLength(4);
    expect(placed.gap).toBe(gap);
    for (const box of boxes) { expect(box.width).toBe(size); expect(box.height).toBe(size); }
    let adjacent = 0;
    for (const [i,a] of boxes.entries()) for (const b of boxes.slice(i+1)) {
      const distance = Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2)-(a.width+b.width)/2;
      expect(distance).toBeGreaterThanOrEqual(0); // circular outer rims never overlap
      expect(distance).toBeGreaterThanOrEqual(gap-0.01);
      if (a.left !== b.left && a.top !== b.top) {
        adjacent++;
        expect(distance).toBeLessThan(gap+Math.SQRT2/64);
      }
    }
    expect(adjacent).toBe(4);
    const css = readFileSync(new URL('./layout.css',import.meta.url),'utf8');
    expect(css).toMatch(/\.ka-layout-target \{[^}]*box-sizing: border-box;[^}]*width: 100%; height: 100%/);
    expect(css).toMatch(/\.ka-layout-face \{[^}]*border: var\(--ka-space-5\) solid/);
  });

it.each([[667,375,307,100,13],[844,390,322,110,8],[932,430,362,121,13]])(
  'CTRL-001 CTRL-002 D-465 disabled standard fixture retains ring geometry at %i × %i', (width,height,playHeight,face,margin) => {
    const layout = layoutFixtures['disabled-faces'];
    if (!layout) throw Error('Missing disabled standard fixture');
    expect(layout.controls).toHaveLength(5);
    expect(layout.controls.find(control => control.kind === 'stick')).toMatchObject({disabled:true});
    const placed = placeController(layout,null,{width,height:playHeight},false,{}, {width,height});
    expect(placed.fits).toBe(true); expect(placed.margin).toBe(margin); expect(placed.gap).toBe(13);
    for (const part of placed.parts.filter(part => part.control.kind === 'button')) expect(part.width).toBe(face);
  });
