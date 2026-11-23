// Batch UAT only: deliberately not run in the T-13 Codex round (D-344 brief).
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('TR-054 option A keeps eight cards inside 1920 × 1080 and removes focus motion when reduced', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  interface BuildOutput { output: { type: string; code: string; fileName?:string; source?:string }[] }
  const { default: preact } = await import(pathToFileURL(requireWeb.resolve('@preact/preset-vite')).href) as { default: () => unknown };
  const { build } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as { build: (config: unknown) => Promise<BuildOutput | BuildOutput[] | { close: () => void }> };
  const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));
  const entry = path('./level-select.fixture.ts');
  const bundle = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' },
    resolve: { alias: [{ find: /^preact$/, replacement: createRequire(import.meta.url).resolve('preact') }] },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [preact(), { name: 'level-select-test', resolveId: (id: string) => id === entry ? id : undefined, load: (id: string) => id === entry ? `
      import {h,render} from 'preact';
      import {GameController} from '${path('../../../apps/web/src/phone-route.tsx')}';
      import {phoneLayout} from '${path('../../../packages/platform/src/game/layout.ts')}';
      import {LayoutEngine} from '${path('../../../packages/controller-kit/src/layout-renderer.ts')}';
      import {createLevelSelectScreen} from '${path('./level-select.ts')}';
      import {createLevelSelect} from '${path('../src/level-select.ts')}';
      const game=createLevelSelect();
      const state=game.init(808,[{id:'p1',seat:1,name:'Mei',colour:'seat-1'}],{}, {data:{},saved:null,teams:false});
      const screen=createLevelSelectScreen(document.body,new Map());
      screen.update(game.publicView(state),1920,1080);
      window.renderPortrait=()=>{screen.destroy();render(h(GameController,{controller:{seat:1,name:'Mei',link:'connected',theme:'console'},view:{connected:true,seat:1,name:'Mei',leader:true,phase:'playing',gameLayout:game.controllerLayout(state,'p1'),gamePrivateView:null},send:()=>{}}),document.body);};
      window.renderPhone=(isLeader)=>{screen.destroy(); render(h(LayoutEngine,{layout:phoneLayout(game.controllerLayout(state,'p1'),{leader:isLeader}),privateView:null,isLeader,area:{width:innerWidth-26,height:innerHeight-76},viewport:{width:innerWidth,height:innerHeight},onOutput:()=>{}}),document.body);};
    ` : undefined }],
  });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('No bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('No chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const reducedMotion of ['reduce', 'no-preference'] as const) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion, colorScheme: 'light' });
      await page.addStyleTag({ content: await readFile(path('../../../packages/ui/tokens.css'), 'utf8') });
      await page.addStyleTag({ content: await readFile(path('../../../games/tabao-rush/host/level-select.css'), 'utf8') });
      await page.addStyleTag({ content: await readFile(path('../../../packages/controller-kit/src/layout.css'), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForSelector('.tr-level-card');
      expect(await page.locator('.tr-level-card').count()).toBe(8);
      expect(await page.locator('.tr-level-card').evaluateAll(cards => cards.every(card => {
        const rect = card.getBoundingClientRect(); return rect.x >= 55 && rect.y >= 55 && rect.right <= 1865 && rect.bottom <= 1025 && card.scrollHeight <= card.clientHeight;
      }))).toBe(true);
      expect(await page.locator('.tr-level-focus').evaluate(node => getComputedStyle(node).transitionDuration)).toBe(reducedMotion === 'reduce' ? '0s' : '0.233s');
      await page.close();
    }
    for (const [width, height, leader] of [[844, 390, true], [844, 390, false]] as const) {
      const page = await browser.newPage({ viewport: { width, height } });
      for (const file of ['../../../packages/ui/tokens.css', '../../../packages/controller-kit/src/layout.css']) await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForFunction(() => Reflect.has(window, 'renderPhone'));
      await page.evaluate(isLeader => { (Reflect.get(window, 'renderPhone') as (value: boolean) => void)(isLeader); }, leader);
      expect(await page.locator('.ka-layout-engine').getAttribute('data-fits')).toBe('true');
      expect(await page.getByText(leader ? /Watch the TV\./ : 'Mei is choosing the level', { exact: true }).count()).toBe(1);
      expect(await page.getByRole('button', { name: 'Choose', exact: true }).count()).toBe(leader ? 1 : 0);
      await page.close();
    }
    const portrait = await browser.newPage({ viewport: { width:390, height:844 } });
    for (const file of ['../../../packages/ui/tokens.css','../../../packages/controller-kit/src/shell.css','../../../packages/controller-kit/src/layout.css']) await portrait.addStyleTag({content:await readFile(path(file),'utf8')});
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName?.endsWith('.css')) await portrait.addStyleTag({content:String(asset.source)});
    await portrait.addScriptTag({type:'module',content:chunk.code});
    await portrait.waitForFunction(() => Reflect.has(window,'renderPortrait'));
    await portrait.evaluate(() => { (Reflect.get(window,'renderPortrait') as () => void)(); });
    expect(await portrait.getByText('Turn your phone sideways', {exact:true}).isVisible()).toBe(true);
    expect(await portrait.locator('.ka-controller-play').isVisible()).toBe(false);
    expect(await portrait.locator('.phone-game-page').getAttribute('data-menu')).toBe('false');
    await portrait.close();
  } finally { await browser.close(); }
}, 60000);
