import { sampleRoomCodeResize, roomCodeVisibility } from '../../../tools/uat/room-code-visibility';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';

it('PP-033 PP-012 Steady best labels fit the Rising slots at both TV sizes', async () => {
  const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const entry = path('./best-fixture.ts');
  const bundle: unknown = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'best-fixture', resolveId(id: string) { return id === entry ? id : undefined; },
    load(id: string) {
      if (id !== entry) return;
      return `
        import {PeekPokerScreen} from '${path('../../../games/peek-poker/host/Screen.tsx')}';
        import {peekPoker} from '${path('../../../games/peek-poker/src/index.ts')}';
        import {makePlayers} from '@kaki/platform/kit';

      import {roomCodeScreenFixture} from '${path('./room-code-test-fixture.ts')}';
      
      const code=roomCodeScreenFixture('peek-poker');
      window.showCode=code.show;
      let prepared=false;
      code.show('memorise');await code.ready;
      const root=document.createElement('div');document.body.append(root);
      const screen=PeekPokerScreen(root,{frames:new Map(),faces:new Map()});
        window.draw=async(difficulty,phase,newBest)=>{
          code.show(phase);
          const state=peekPoker.init(42,makePlayers(1,false),{rounds:3,difficulty},{data:{},saved:{bests:{rising:999,steady:999}},teams:false});
          state.phase=phase;state.players[0].score=999;
          const options={view:{...peekPoker.publicView(state),newBest},width:innerWidth,height:innerHeight,reduced:true,contentBounds:code.contentBounds};
          if(!prepared){await screen.ready(options);prepared=true;}else screen.update(options);
        };
      `;
    },
  }] });
  const output: unknown = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || typeof output !== 'object' || !('output' in output) || !Array.isArray(output.output)) throw Error('bundle');
  const chunk: unknown = output.output.find((c: unknown) => c !== null && typeof c === 'object' && 'type' in c && c.type === 'chunk');
  if (!chunk || typeof chunk !== 'object' || !('code' in chunk) || typeof chunk.code !== 'string') throw Error('chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
      const page = await browser.newPage({ viewport: size });
      await page.addStyleTag({ content: await readFile(path('../../../packages/ui/tokens.css'), 'utf8') });
      await page.addStyleTag({ content: await readFile(path('../../../games/peek-poker/host/screen.css'), 'utf8') });
      for (const file of ['./style.css','./room-code.css']) await page.addStyleTag({content:await readFile(path(file),'utf8')});
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForFunction(() => Reflect.has(window, 'draw'));
      for (const phase of ['memorise', 'scoreboard', 'over']) for (const newBest of [false, true]) {
        let risingHeight = 0;
        for (const difficulty of ['rising', 'steady']) {
          await page.evaluate(({ difficulty, phase, newBest }) => {
            return (Reflect.get(window, 'draw') as (difficulty: string, phase: string, newBest: boolean) => Promise<void>)(difficulty, phase, newBest);
          }, { difficulty, phase, newBest });
          await page.evaluate(phase=>{(Reflect.get(window,'showCode') as (phase:string)=>void)(phase);}, phase);
          await page.waitForSelector('.room-code-chip:not([data-outgoing])');
          await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined))));
          const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
          try {
            expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
          } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
          const label = page.locator(phase === 'memorise' ? '.pp-best' : '.pp-result-best');
          const prefix = difficulty === 'steady' ? 'Steady best' : 'Best';
          expect(await label.textContent()).toBe(phase !== 'memorise' && newBest ?
            `New ${difficulty === 'steady' ? 'steady ' : ''}best · 999` : `${prefix} 999`);
          const fit = await label.evaluate(node => {
            const box = node.getBoundingClientRect();
            const range = document.createRange(); range.selectNodeContents(node);
            const ink = [...range.getClientRects()];
            const slot = node.closest('.pp-summary')?.getBoundingClientRect();
            const others = [...document.querySelectorAll('.pp-score-list,.pp-player,.pp-hands')]
              .filter(other => other.getClientRects().length > 0);
            return { height: box.height, singleLine: ink.length === 1,
              fits: ink.every(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
                (!slot || (r.left >= slot.left && r.right <= slot.right))),
              overlaps: others.some(other => { const r = other.getBoundingClientRect();
                return box.left < r.right && box.right > r.left && box.top < r.bottom && box.bottom > r.top;
              }),
            };
          });
          expect(fit).toMatchObject({ singleLine: true, fits: true, overlaps: false });
          if (difficulty === 'rising') risingHeight = fit.height;
          else expect(fit.height).toBeCloseTo(risingHeight);
        }
      }
      for (const phase of ['swap','pick','reveal']) {
        await page.evaluate(async phase=>{
          await (Reflect.get(window,'draw') as (difficulty:string,phase:string,newBest:boolean)=>Promise<void>)('steady',phase,false);
          (Reflect.get(window,'showCode') as (phase:string)=>void)(phase);
        },phase);
        await page.waitForSelector('.room-code-chip:not([data-outgoing])');
        await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>undefined))));
        const probeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
        try {
          expect(await page.evaluate(roomCodeVisibility)).toEqual({present:true,visible:true,uncovered:true,readable:true});
        } finally { await probeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
      }
      const resizeProbeStyle = await page.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
      try {
        const from = await page.evaluate(() => ({width:innerWidth,height:innerHeight}));
        const sampled = await sampleRoomCodeResize(page, from, from.width === 1920 ? {width:1280,height:720} : {width:1920,height:1080});
        // eslint-disable-next-line no-console -- Required retry diagnostics for the integrator's DOM run.
        if (sampled.attemptLog.length > 1) console.log('room-code resize attempts', sampled.attemptLog.length, sampled.attemptLog);
        expect(sampled.frames).toBeGreaterThan(2);
        expect(sampled.outcome, JSON.stringify(sampled)).toBe('pass');
        expect(sampled.passed).toBe(true);
        expect(sampled.elapsed).toBeGreaterThanOrEqual(377);
        expect(sampled.failures).toEqual([]);
      } finally { await resizeProbeStyle.evaluate(node => node.parentNode?.removeChild(node)); }
      await page.close();
    }
  } finally { await browser.close(); }
}, 30000);
