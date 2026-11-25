import { sampleRoomCodeResize, roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it.each([false, true])('RZ-009 host card, paired transitions and header fit (reduced=%s)', async reduced => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./rabakz-final-card-fixture.tsx');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext',
    lib: { entry, formats: ['es'] } }, plugins: [{ name: 'final-card-fixture',
    resolveId: id => id === entry ? id : undefined,
    load: id => id === entry ? `import { h, render } from 'preact';
      import { RabakzScreen } from '${path('../../../games/rabakz/host/Screen.tsx')}';
      import { scenario } from '${path('../../../games/rabakz/host/scenarios.ts')}';
      import { rabakz } from '${path('../../../games/rabakz/src/index.ts')}';
      import {roomCodeScreenFixture} from '${path('./room-code-test-fixture.ts')}';
      
      const code=roomCodeScreenFixture('rabakz');window.showCode=code.show;
      code.show('question');await code.ready;
      const root=document.createElement('div');document.body.append(root);
      let current;
      window.addEventListener('resize',()=>{if(current)window.draw(...current);});
      window.draw = (length, phase, finalRound) => {current=[length,phase,finalRound];code.show(phase);render(h(RabakzScreen, {
        view: {...rabakz.publicView(scenario('open')), length, phase, finalRound, soloBest: 999999, question: phase === 'final' ? null : {...rabakz.publicView(scenario('open')).question, category:'singapore-arts-and-sport'}},
        contentBounds:code.contentBounds,width:innerWidth, height:innerHeight, reduced:${String(reduced)}
      }), root);};` : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing output');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing fixture');
  const css = (await Promise.all(['../../../packages/ui/tokens.css', '../../../games/rabakz/host/screen.css','./style.css','./room-code.css'].map(file => readFile(path(file), 'utf8')))).join('\n');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addStyleTag({ content: `body { margin:0; } ${css}` });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => 'draw' in window);
    // Exercise card entry, card exit and podium entry with the outgoing layer kept opaque.
    await page.evaluate(() => { const draw = Reflect.get(window, 'draw') as (length: number, phase: string, final: boolean) => void; draw(10, 'question', false); });
    for (const phase of ['final', 'question', 'over']) {
      const frames = await page.evaluate(async phase => {
        const draw = Reflect.get(window, 'draw') as (length: number, phase: string, final: boolean) => void;
        draw(10, phase, true);
        await new Promise(resolve => requestAnimationFrame(resolve));
        const blocks = document.getAnimations().filter(animation =>
          animation.effect instanceof KeyframeEffect && animation.effect.target instanceof Element && animation.effect.target.classList.contains('rz-block'));
        const keyframes = blocks.map(animation => (animation.effect as KeyframeEffect).getKeyframes().map(frame => frame.opacity));
        const old = document.querySelector('.rz-block[inert]');
        const oldOpacity = old ? getComputedStyle(old).opacity : null;
        // Hold the last entrance frame while both screen layers are mounted.
        for (const animation of blocks) {
          animation.pause();
          animation.currentTime = Number(animation.effect?.getTiming().duration);
        }
        const layers = [...document.querySelectorAll<HTMLElement>('.rz-block')];
        const previous = layers.map(layer => layer.style.pointerEvents);
        let titleOnTop: boolean;
        let podiumOnTop: boolean;
        const isolated = layers.every(layer => getComputedStyle(layer).isolation === 'isolate');
        try {
          for (const layer of layers) layer.style.pointerEvents = 'auto';
          // Hit-testing skips inert subtrees, so lift `inert` from the outgoing layers while probing: wherever an
          // incoming title or podium content is drawn, the topmost element there must not belong to an outgoing layer.
          const olds = [...document.querySelectorAll<HTMLElement>('[inert]')];
          olds.forEach(o => { o.removeAttribute('inert'); o.dataset.outgoing = ''; });
          try {
            const titles = [...document.querySelectorAll('h1')].filter(h => !h.closest('[data-outgoing]')).map(h => h.getBoundingClientRect());
            titleOnTop = titles.length > 0 && titles.every(r => [0.1, 0.5, 0.9].every(f => {
              const hit = document.elementFromPoint(r.x + r.width * f, r.y + r.height / 2);
              return !!hit && hit.closest('[data-outgoing]') === null;
            }));
            const podium = [...document.querySelectorAll('.rz-step, .rz-podium-name')].filter(element => !element.closest('[data-outgoing]'));
            podiumOnTop = phase !== 'over' || podium.length > 0 && podium.every(element => {
              const r = element.getBoundingClientRect();
              const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              return r.width > 0 && r.height > 0 && !!hit && hit.closest('[data-outgoing]') === null;
            });
          } finally { olds.forEach(o => { o.setAttribute('inert', ''); delete o.dataset.outgoing; }); }
        } finally { layers.forEach((layer, i) => { layer.style.pointerEvents = previous[i] ?? ''; }); }
        for (const animation of blocks) animation.play();
        await Promise.all(document.getAnimations().filter(a => !(a.effect instanceof KeyframeEffect &&
          a.effect.target instanceof Element && a.effect.target.hasAttribute('data-question-timer-bar'))).map(a => a.finished.catch(() => undefined)));
        return { keyframes, oldOpacity, isolated, titleOnTop, podiumOnTop };
      }, phase);
      expect(frames.podiumOnTop, `${phase} podium steps and names paint above the outgoing screen`).toBe(true);
      expect(frames.isolated).toBe(true);
      expect(frames.titleOnTop).toBe(true);
      if (reduced) { expect(frames.keyframes).toEqual([]); expect(frames.oldOpacity).toBeNull(); }
      else {
        expect(frames.keyframes).toContainEqual(['0', '1']);
        expect(frames.oldOpacity).toBe('1');
      }
    }
    for (const [width, height] of [[1920,1080], [1280,720]] as const) {
      await page.setViewportSize({ width, height });
      for (const [length, line] of [[10, 'The last question scores double'], [30, 'The last 3 questions score double'], [50, 'The last 5 questions score double']] as const) {
        await page.evaluate(length => { const draw = Reflect.get(window, 'draw') as (length: number, phase: string, final: boolean) => void; draw(length, 'final', true); }, length);
        await page.evaluate(async () => { await Promise.all(document.getAnimations().filter(a => !(a.effect instanceof KeyframeEffect &&
          a.effect.target instanceof Element && a.effect.target.hasAttribute('data-question-timer-bar'))).map(a => a.finished.catch(() => undefined))); });
        const panel = page.locator('.rz-final-panel');
        expect(await panel.innerText()).toContain(line);
        expect(await panel.evaluate(element => {
          const box = element.getBoundingClientRect();
          return box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight &&
            element.scrollWidth <= element.clientWidth && element.scrollHeight <= element.clientHeight;
        })).toBe(true);
      }
      for (const final of [true, false]) {
        await page.evaluate(final => { const draw = Reflect.get(window, 'draw') as (length: number, phase: string, final: boolean) => void; draw(10, 'question', final); }, final);
        await page.evaluate(async () => { await Promise.all(document.getAnimations().filter(a => !(a.effect instanceof KeyframeEffect &&
          a.effect.target instanceof Element && a.effect.target.hasAttribute('data-question-timer-bar'))).map(a => a.finished.catch(() => undefined))); });
        expect(await page.locator('.rz-double-chip').count()).toBe(final ? 1 : 0);
        if (final) expect(await page.locator('.rz-header').evaluate(header => {
          const box = header.getBoundingClientRect();
          const chip = header.querySelector('.rz-double-chip')?.getBoundingClientRect();
          const category = header.querySelector('.rz-header-detail > .rz-copy')?.getBoundingClientRect();
          const best = header.querySelector('.rz-play-best')?.getBoundingClientRect();
          return !!chip && !!category && !!best && chip.left >= box.left && chip.top >= box.top && chip.right <= box.right && chip.bottom <= box.bottom && chip.right <= category.left && chip.right <= best.left && best.right <= box.right + 0.5;
        })).toBe(true);
      }
      for (const phase of ['question','final','over']) {
        await page.evaluate(phase=>{
          (Reflect.get(window,'draw') as (length:number,phase:string,final:boolean)=>void)(10,phase,true);
          (Reflect.get(window,'showCode') as (phase:string)=>void)(phase);
        },phase);
        await page.waitForSelector('.room-code-chip:not([data-outgoing])');
        await page.waitForFunction(()=>{
          const chip=document.querySelector('.room-code-chip:not([data-outgoing])');
          return chip && getComputedStyle(chip).visibility==='visible' && getComputedStyle(chip).opacity==='1';
        });
        const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
        try {
          expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
        } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
      }
    }
    // PLAT-034: final has no question fit to incidentally republish on resize.
    await page.setViewportSize({width:1920,height:1080});
    await page.evaluate(() => {
      (Reflect.get(window, 'draw') as (length:number, phase:string, final:boolean)=>void)(10, 'final', true);
    });
    await page.waitForFunction(() => {
      const chip = document.querySelector('.room-code-chip:not([data-outgoing])');
      return chip?.getAttribute('data-fit') === 'fallback' &&
        getComputedStyle(chip).visibility === 'visible' && getComputedStyle(chip).opacity === '1';
    });
    await page.evaluate(async () => { await Promise.all(document.getAnimations().map(a => a.finished.catch(() => undefined))); });
    const finalResizeProbeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
    try {
      const sampled = await sampleRoomCodeResize(page, {width:1920,height:1080}, {width:1280,height:720});
      // eslint-disable-next-line no-console -- Required retry diagnostics for the integrator's DOM run.
      if (sampled.attemptLog.length > 1) console.log('room-code resize attempts', sampled.attemptLog.length, sampled.attemptLog);
      expect(sampled.frames).toBeGreaterThan(2);
      expect(sampled.outcome, JSON.stringify(sampled)).toBe('pass');
      expect(sampled.passed).toBe(true);
      expect(sampled.elapsed).toBeGreaterThanOrEqual(377);
      expect(sampled.failures).toEqual([]);
    } finally { await finalResizeProbeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
    // Question fit republishes on resize; this checks visibility, not the viewport dependency fix.
    await page.evaluate(() => {
      (Reflect.get(window, 'draw') as (length:number, phase:string, final:boolean)=>void)(10, 'question', true);
    });
    await page.evaluate(async () => { await Promise.all(document.getAnimations().filter(a => !(a.effect instanceof KeyframeEffect &&
      a.effect.target instanceof Element && a.effect.target.hasAttribute('data-question-timer-bar'))).map(a => a.finished.catch(() => undefined))); });
    for (const size of [{width:1920,height:1080}, {width:1280,height:720}]) {
      const resizeProbeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
      try {
        const from = await page.evaluate(() => ({width:innerWidth,height:innerHeight}));
        const sampled = await sampleRoomCodeResize(page, from, size);
        // eslint-disable-next-line no-console -- Required retry diagnostics for the integrator's DOM run.
        if (sampled.attemptLog.length > 1) console.log('room-code resize attempts', sampled.attemptLog.length, sampled.attemptLog);
        expect(sampled.frames).toBeGreaterThan(2);
        expect(sampled.outcome, JSON.stringify(sampled)).toBe('pass');
        expect(sampled.passed).toBe(true);
        expect(sampled.elapsed).toBeGreaterThanOrEqual(377);
        expect(sampled.failures).toEqual([]);
      } finally { await resizeProbeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
    }
  } finally { await browser.close(); }
}, 30000);
