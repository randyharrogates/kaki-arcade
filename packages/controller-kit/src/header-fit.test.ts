import { expect, it } from 'vitest';
import { remoteArea, headerAction, remoteFrameStyle, surfaceBox, remoteHeader, remoteWake, remotePlayInset } from './remote-geometry';
import { readFileSync } from 'node:fs';
import { placeController } from './private-panel';
import type { Layout } from './layout-types';

const layouts: Layout[] = [
  { revision: 1, controls: [
    { kind: 'dpad', id: 'move' },
    { kind: 'button', id: 'choose', button: 'face-right', label: 'Choose' },
    { kind: 'button', id: 'back', button: 'face-bottom', label: 'Back' },
  ] },
  { revision: 1, controls: [
    { kind: 'options', id: 'answers', options: ['Malta', 'Greece', 'France', 'Spain'].map(label => ({ id: label, label, face: 'face-bottom' as const })) },
    { kind: 'options', id: 'skip', options: [{ id: 'skip', label: 'Skip' }] },
  ] },
  { revision: 1, controls: [
    { kind: 'grid', id: 'cards', rows: 4, cols: 4, cells: Array.from({ length: 16 }, () => ({ faceDown: true })) },
    { kind: 'options', id: 'lock', size: 'large', options: [{ id: 'lock', label: 'Lock in', face: 'face-bottom' }] },
  ] },
  { revision: 1, controls: [
    { kind: 'stick', id: 'move' },
    { kind: 'button', id: 'take', button: 'face-right', label: 'Take' },
    { kind: 'button', id: 'release', button: 'face-bottom', label: 'Release' },
  ] },
];
// Board 4's single bar ends at 50 px. Account for the wake band too;
// placement itself reserves the inner play margins.
const barHeight = remoteHeader;
const wakeHeight = remoteWake;
for (const viewport of [{ width: 667, height: 375 }, { width: 844, height: 390 }]) {
  const area = { ...viewport, height: viewport.height - barHeight - wakeHeight };
  it(`CTRL-001 single Board 4 bar leaves the floor layout at ${String(viewport.width)}`, () => {
    expect(barHeight).toBe(50);
    for (const layout of layouts) {
      const result = placeController(layout, null, area, true, {}, viewport);
      expect(result.fits).toBe(true);
      for (const part of result.parts) {
        expect(part.top + part.height).toBeLessThanOrEqual(area.height);
        expect(part.left + part.width).toBeLessThanOrEqual(area.width);
        if (part.control.kind === 'button') {
          expect(part.width).toBeGreaterThanOrEqual(viewport.width === 844 ? 110 : 89);
          expect(part.height).toBe(part.width);
        }
        const c = part.control;
        const cols = c.kind === 'grid' ? c.cols : c.kind === 'dpad' ? 3 : c.kind === 'options' && c.options.length === 4 ? 2 : 1;
        const rows = c.kind === 'grid' ? c.rows : c.kind === 'dpad' ? 3 : cols;
        const gap = c.kind === 'grid' ? result.gap === 5 ? 5 : 8 : c.kind === 'dpad' ? 0 : result.gap;
        if (['grid', 'dpad', 'options'].includes(c.kind)) {
          expect((part.width - (cols - 1) * gap) / cols).toBeGreaterThanOrEqual(89);
          expect((part.height - (rows - 1) * gap) / rows).toBeGreaterThanOrEqual(68);
        }
        if (part.control.kind === 'stick') expect(part.height).toBeGreaterThanOrEqual(178);
      }
    }
  });
}
it('CTRL-002 rejects a two-line bar box when floors cannot fit', () => {
  const grid = layouts[2];
  if (!grid) throw new Error('Missing grid fixture');
  expect(placeController(grid, null, { width: 667, height: 254 }, true, {}, { width: 667, height: 375 }).fits).toBe(false);
});

const sizes = [[568,320],[667,375],[844,390],[932,430],[390,844], [375,667],[430,932]] as const;
for (const [width,height] of sizes) {
  it(`CTRL-001 CTRL-002 D-394 remote area and actions at ${String(width)} × ${String(height)}`, () => {
    for (const wake of [false,true]) for (const safe of [{top:0,right:0,bottom:0,left:0},{top:8,right:8,bottom:8,left:8}]) {
      const viewport = {width,height};
      const area = remoteArea(viewport,wake,safe);
      expect(area.top + area.height + safe.bottom).toBe(height);
      const selection = layouts[0];
      if (!selection) throw new Error('Missing selection fixture');
      const result = placeController(selection,null,area,true,{},viewport);
      expect(result.fits).toBe(true);
      // Both selection/menu remotes use this D-pad + Circle/Cross layout.
      const scrollHeight = Math.max(area.height,...result.parts.map(p => p.top+p.height));
      expect(scrollHeight).toBeLessThanOrEqual(area.height);
      const surface = surfaceBox({left:0,top:0,width,height},area,'0px 0px');
      expect(Number.parseFloat(surface.top)+Number.parseFloat(surface.height)).toBe(area.height);
      for (const name of ['Leave','Players','Menu']) {
        const action = headerAction(area.width-89,89);
        expect(action.visual.height, name).toBeGreaterThanOrEqual(34);
        expect(action.visual.top+action.visual.height).toBeLessThanOrEqual(remoteHeader);
        expect(action.target.height).toBeGreaterThanOrEqual(68);
        expect(action.target.width).toBeGreaterThanOrEqual(89);
        expect(area.top).toBe(safe.top + remoteHeader + Math.max(remotePlayInset, wake ? remoteWake : 0));
        for (const part of result.parts) {
          expect(part.top).toBeGreaterThanOrEqual(8);
          expect(action.target.top+action.target.height).toBeLessThanOrEqual(area.top+part.top);
          if (part.control.kind === 'button') expect(part.width).toBeGreaterThanOrEqual(110);
          if (part.control.kind === 'dpad') {
            expect((part.width-2*result.gap)/3).toBeGreaterThanOrEqual(89);
            expect((part.height-2*result.gap)/3).toBeGreaterThanOrEqual(68);
          }
        }
      }
    }
  });
}
it('CTRL-001 reproduces the old 667 × 375 decorative scroll overflow independently of packing', () => {
  const area = {left:0,top:29,width:667,height:304};
  const oldSurface = {top:-area.top,height:375};
  expect(oldSurface.top+oldSurface.height).toBe(346);
  expect(oldSurface.top+oldSurface.height-area.height).toBe(42);
  const fixed = surfaceBox({left:0,top:0,width:667,height:375},area,'0px 0px');
  expect(Number.parseFloat(fixed.top)+Number.parseFloat(fixed.height)).toBe(304);
});
it('CTRL-001 D-394 rendered shell consumes the fixture geometry', () => {
  expect(remoteFrameStyle()).toMatchObject({'--remote-header-height':`${String(remoteHeader)}px`,'--remote-action-height':'34px','--remote-action-target':`${String(55+13)}px`});
  const shell = readFileSync(new URL('./shell.ts',import.meta.url),'utf8');
  const phoneCss = readFileSync(new URL('../../../apps/web/src/phone.css',import.meta.url),'utf8');
  const marker = phoneCss.indexOf('/* C-58 / D-394:');
  expect(marker).toBeGreaterThanOrEqual(0);
  const css = phoneCss.slice(marker);
  expect(shell).toContain('style: remoteFrameStyle()');
  expect(css).toContain('.phone-game-page .ka-controller-board { margin-top: var(--remote-play-inset); }');
  expect(css).toContain('min-width: var(--ka-button-in-play-width-floor)');
  expect(css).toContain('.ka-controller-board:has(.ka-controller-wake) .ka-controller-wake { grid-row: 1; }');
  expect(css).toContain('.ka-controller-board:has(.ka-controller-wake) :is(.ka-controller-play, .ka-controller-portrait) { grid-row: 2; }');
  for (const token of ['--remote-header-height','--remote-action-height','--remote-action-target','--remote-play-inset']) expect(css).toContain(`var(${token})`);
});

it.each([[667,375],[844,390],[390,844]])('CTRL-001 CTRL-002 D-051 header targets clear placed controls at %i × %i', (width,height) => {
  const viewport = {width,height};
  for (const wake of [false,true]) {
    const area = remoteArea(viewport,wake);
    for (const layout of width > height ? layouts : layouts.slice(0,1)) {
      const result = placeController(layout,null,area,true,{},viewport);
      expect(result.fits).toBe(true);
      for (const name of ['Menu','session button','header action']) {
        const {visual,target} = headerAction(area.width-89,89);
        expect(target.width,name).toBeGreaterThanOrEqual(89);
        expect(target.height,name).toBeGreaterThanOrEqual(68);
        expect(visual.top+visual.height).toBeLessThanOrEqual(remoteHeader);
        for (const part of result.parts) {
          const box = {...part,top:area.top+part.top};
          expect(box.left+box.width <= target.left || box.left >= target.left+target.width ||
            box.top+box.height <= target.top || box.top >= target.top+target.height,name).toBe(true);
        }
      }
    }
  }
});


it('CTRL-001 CTRL-005 TR-061 TR-064 C-75 limits portrait status precedence to menu headers', () => {
  const css = readFileSync(new URL('../../../apps/web/src/phone.css', import.meta.url), 'utf8');
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const statusRules = [...withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => selector?.includes(':has(.ka-controller-heading)') && selector.includes('.ka-controller-link'));
  expect(statusRules).toHaveLength(1);
  const rule = statusRules[0];
  if (!rule) throw new Error('Missing menu status precedence rule');
  const selectors = rule[1]?.split(',').map(selector => selector.trim());
  expect(selectors).toEqual([
    '.phone-game-page .ka-controller-shell .ka-controller-header .ka-controller-link',
    '.phone-game-page[data-menu="true"] .ka-controller-shell .ka-controller-header:has(.ka-controller-heading) .ka-controller-link',
  ]);
  expect(rule[2]).toContain('grid-column: 3; grid-row: 1;');
});
