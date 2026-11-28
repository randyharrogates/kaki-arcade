// Integrator only: do not run in the C-84 implementation round.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { expect, it } from 'vitest';
import { LEVELS } from '../../../games/tabao-rush/src/levels/catalogue';

it('TR-064 PLAT-006 PLAT-025 keeps the mounted selector at the stage origin through keyboard and phone crossfades', async () => {
  const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));
  const entry = path('./level-select-offset.fixture.tsx');
  const bundle = await build({ configFile: false, plugins: [preact(), {
    // Run before Vite's TS transform normalises quotes and its asset transform
    // replaces the production manifest URL with a bundled asset URL.
    enforce: 'pre',
    name: 'level-select-offset-fixture', resolveId: id => id === entry ? id : undefined,
    load: id => id === entry ? `
      import {render} from 'preact';
      import {HostGameScreen} from '${path('./host-game-screen.tsx')}';
      import {Overlap} from '${path('./Overlap.tsx')}';
      import {ConsoleScreen} from '${path('../../../games/tabao-rush/host/index.ts')}';
      import {createLevelSelect} from '${path('../../../games/tabao-rush/src/level-select.ts')}';
      const game=createLevelSelect();
      const state=game.init(808,[{id:'p1',seat:1,name:'Mei',colour:'seat-1'}],{}, {data:{},saved:null,teams:false});
      let selected=false, localLeader=false;
      const shell=document.createElement('div'); shell.className='host-shell'; document.body.append(shell);
      const starting=<main class="screen picker-screen"><h1>Starting Wok the Fudge</h1></main>;
      function draw(){render(<Overlap fade surface identity={selected?'game':'picker'}>{selected?
        <HostGameScreen Screen={ConsoleScreen} starting={starting} view={game.publicView(state)} width={1920} height={1080} localLeader={localLeader}/>:
        <main class="screen picker-screen"><h1>Wok the Fudge · Co-op</h1></main>}</Overlap>,shell);}
      function choose(keyboard){localLeader=keyboard;selected=true;draw();}
      document.addEventListener('keydown',event=>{if(event.key==='Enter')choose(true);});
      const phone=document.createElement('button'); phone.textContent='Choose'; phone.addEventListener('click',()=>choose(false)); document.body.append(phone);
      draw();
    ` : undefined,
    // Keep manifest I/O on the local route rather than Vite's inlined build asset.
    transform: (code, id) => {
      if (id !== path('../../../games/tabao-rush/host/level-select.ts')) return undefined;
      const source = "new URL('../../../assets/dist/manifest.json', import.meta.url)";
      if (!code.includes(source)) throw new Error('Fixture could not substitute the selector manifest URL');
      return code.replace(source, "new URL('http://c84.test/assets/dist/manifest.json')");
    },
  }], build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing fixture bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing fixture code');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const keyboard of [true, false]) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      // Only asset I/O is substituted: ConsoleScreen runs its real selector preparation,
      // including image decode, and MountedScreen owns every renderer wrapper and style.
      const preview = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="416" height="234"/>');
      await page.route('http://c84.test/**', async route => {
        if (new URL(route.request().url()).pathname.endsWith('/manifest.json')) {
          await route.fulfill({ json: { atlases: LEVELS.map(level => ({
            id: `level-preview-${level.id}`, full: { file: preview, gpuBytes: 0 },
          })) } });
        } else await route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' });
      });
      // A document URL lets the production manifest URL resolve in the inline module.
      await page.goto('http://c84.test/');
      for (const file of ['../../../packages/ui/tokens.css', './style.css', '../../../games/tabao-rush/host/level-select.css']) {
        await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      }
      await page.addStyleTag({ content: 'html,body { margin:0; height:100%; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.getByRole('heading', { name: 'Wok the Fudge · Co-op', exact: true }).waitFor();
      // Freeze each crossfade halfway before it can remove the outgoing layer.
      await page.evaluate(() => {
        // Preserve the receiver below with apply when intercepting browser animations.
        // eslint-disable-next-line @typescript-eslint/unbound-method
        const animate = Element.prototype.animate;
        Element.prototype.animate = function (...args: Parameters<typeof animate>) {
          const animation = animate.apply(this, args);
          animation.pause();
          animation.currentTime = Number(animation.effect?.getTiming().duration) / 2;
          return animation;
        };
      });
      if (keyboard) await page.keyboard.press('Enter');
      // The fixture's phone button sits below the 1080 stage; a Playwright click would scroll the shell.
      else await page.getByRole('button', { name: 'Choose', exact: true }).evaluate(button => { (button as HTMLButtonElement).click(); });
      await page.locator('.mounted-game-content .tr-level-select').waitFor();
      const geometry = () => page.locator('.tr-level-select').evaluate(screen => {
        const box = screen.getBoundingClientRect();
        const header = screen.querySelector('header')?.getBoundingClientRect();
        return { top: box.top, height: box.height, headerTop: header?.top,
          cardsFit: [...screen.querySelectorAll('.tr-level-card')].length === 8 &&
            [...screen.querySelectorAll('.tr-level-card')].every(card => { const r = card.getBoundingClientRect(); return r.top >= 55 && r.bottom <= 1080 - 55; }) };
      });
      expect(await page.locator('.mounted-game-screen > .overlap > .outgoing').count()).toBe(1);
      // Mid-crossfade the incoming layer may carry its entrance transform; the outgoing screen
      // must not push it down, so check the untransformed layout position (offsets ignore transforms).
      expect(await page.locator('.tr-level-select').evaluate(screen => {
        let top = 0; for (let node: HTMLElement | null = screen as HTMLElement; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
        return { layoutTop: top, height: (screen as HTMLElement).offsetHeight };
      })).toEqual({ layoutTop: 0, height: 1080 });
      await page.evaluate(() => { for (const animation of document.getAnimations()) animation.finish(); });
      await page.waitForFunction(() => !document.querySelector('.host-shell .outgoing'));
      expect(await geometry()).toMatchObject({ top: 0, height: 1080, cardsFit: true });
      expect((await geometry()).headerTop).toBeLessThanOrEqual(89);
      await page.close();
    }
  } finally { await browser.close(); }
}, 30000);
