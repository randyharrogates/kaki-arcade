import { layoutFit } from './layout-fit';
import { expect, it } from 'vitest';
import { remoteArea, headerAction, remoteFrameStyle, surfaceBox, remoteHeader, remoteWake, remotePlayInset, headerZones } from './remote-geometry';
import { readFileSync } from 'node:fs';
import { placeController } from './private-panel';
import type { Layout, PrivateView } from './layout-types';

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

it('CTRL-001 CTRL-002 CTRL-005 D-441 zones preserve baseline scale across the remote matrix', () => {
  const failures:string[] = [];
  const wok:Layout = {revision:1,controls:[{kind:'stick',id:'move'},...(['face-top','face-left','face-right','face-bottom'] as const).map(button => ({kind:'button' as const,id:button,button,label:'Action'}))]};
  for (const [width,height] of ([[568,320],[667,375],[844,390],[932,430],[390,844],[360,780]] as const)) for (const leader of [false,true]) for (const wide of [false,true]) for (const wake of [false,true]) for (const safe of [{top:0,left:0,right:0,bottom:0},{top:8,left:8,right:8,bottom:8}]) {
    const viewport = {width,height}, area = remoteArea(viewport,wake,safe);
    const answers:Layout = {revision:1,controls:[{kind:'timer',id:'time',remainingMs:1000,totalMs:1000},...(layouts[1]?.controls ?? [])]};
    const scenarios = [...layouts,wok].map(layout => ({layout,view:null as PrivateView | null}));
    scenarios.push({layout:answers,view:{revision:1,blocks:[{kind:'text',text:'Score 0'}]}});
    for (const [index,{layout,view}] of scenarios.entries()) {
      const targets = [headerAction(area.left+area.width-13-89,89).target, ...(leader ? [index === 4 ? headerAction(area.left+area.width-89-21-144,144).target : headerAction(area.left+area.width-13-2*89-8,89).target] : [])].map(t => ({...t,top:t.top+safe.top}));
      const zones = headerZones(targets,area);
      const widths = wide ? {lock:233} : {};
      const baseline = placeController(layout,view,area,leader,widths,viewport);
      const result = placeController(layout,view,area,leader,widths,viewport,0,zones);
      const fit = layoutFit(area,result.required), before = layoutFit(area,baseline.required);
      expect(fit.scale).toBe(before.scale);
      // Freeze the known fitting landscapes, independently of the zone-free path.
      if (width > height && safe.top === 0 && (index !== 2 || width >= 667)) expect(fit.scale).toBe(1);
      if (before.scale === 1) expect(fit.scale).toBe(1);
      if (index === 2 && width === 568 && safe.top === 0 && !wake) expect(fit.scale).toBeGreaterThanOrEqual(249/295);
      for (const p of result.parts) {
        const original = baseline.parts.find(part => part.control.id === p.control.id);
        if (!original) throw new Error('Missing baseline part');
        if (p.control.kind !== 'button' && p.control.kind !== 'stick' && p.control.kind !== 'timer') {
          expect(p.width).toBe(original.width);
          expect(p.height).toBe(original.height);
        }
        if (p.control.kind === 'stick') expect(p.height).toBeGreaterThanOrEqual(index === 4 ? width >= 844 ? 110 : 89 : 178);
      }
      for (const p of result.parts) for (const z of zones) {
        const box = {left:fit.left+p.left*fit.scale,top:fit.top+p.top*fit.scale,width:p.width*fit.scale,height:p.height*fit.scale};
        if (box.left+box.width > z.left+0.001 && box.left < z.left+z.width-0.001 && box.top+box.height > z.top+0.001 && box.top < z.top+z.height-0.001) failures.push(JSON.stringify({width,height,leader,wide,wake,safe,index,part:p.control.id,box,z}));
      }
    }
  }
  expect(failures).toEqual([]);
});

it('CTRL-001 D-441 models the border-relative target rather than the old 0–68 box', () => {
  const action = headerAction(0,89);
  expect(action.target.top).toBe(3);
  expect(action.target.top+action.target.height).toBe(71);
  expect(headerZones([action.target],{left:0,top:0})[0]).toEqual({left:-21,top:-18,width:131,height:110});
});
