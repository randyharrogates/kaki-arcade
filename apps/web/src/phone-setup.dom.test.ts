import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

it('PLAT-006/025 shows setup controllers and leader status without phone choices at both orientations', async () => {
  const route = fileURLToPath(new URL('./phone-route.tsx', import.meta.url));
  const fixture = fileURLToPath(new URL('./phone-setup-dom-fixture.tsx', import.meta.url));
  const phone = fileURLToPath(new URL('./phone.ts', import.meta.url));
  const bundle = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), rabakzBank(), {
    name: 'watcher-phone-state',
    resolveId: id => id === fixture ? id : undefined,
    load(id) {
      if (id === fixture) return `import {render} from 'preact'; import {PhonePage} from '${route}'; render(<PhonePage/>, document.body);`;
      if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
      if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
      if (id !== phone) return;
      return `const view = {connected:true,seat:2,name:'Watcher',leader:false,phase:'lobby',theme:'light',title:'',detail:'',
        picker:{screen:'start',leaderName:'Alexandertan',reason:null},
        teamSetup:{screen:'choice',players:[],settings:{fields:[]}}};
        let presentView;
        window.leaderSetup = () => { Object.assign(view,{seat:1,leader:true,teamSetup:{screen:'choice',enabled:false,teamsOffered:true,teamsReason:null,players:[],settings:{fields:[{kind:'choice',id:'length',label:'Questions',help:null,options:[{value:10,label:'10',chosen:true,reason:null},{value:30,label:'30',chosen:false,reason:null}]}]}}}); presentView({...view}); };
        window.scoreboard = leader => { Object.assign(view,{leader,phase:'playing',teamSetup:null,layout:true,gamePrivateView:{revision:2,blocks:[{kind:'stat',label:'Place',value:'2nd'},{kind:'stat',label:'Team score',value:350},{kind:'text',text:'Your points 150'}]},picker:{screen:'starting',game:{id:'rabakz'}},gameLayout:{revision:7,controls:[{kind:'options',id:'continue',options:[{id:'next',label:'Continue'}]}]}}); presentView({...view}); };
        const input = () => { document.body.dataset.inputs = String(Number(document.body.dataset.inputs || 0) + 1); };
        export const phoneView = () => view;
        export const phoneController = () => ({seat:view.seat,name:view.name,theme:'console',link:'connected'});
        export const offersTeamChoice = v => v.teamSetup?.screen === 'choice' && v.teamSetup.teamsOffered;
        export const createPhone = (_deps, _code, present) => { presentView = present; present(view); return {sessionCommand:()=>{document.body.dataset.paused=String(Number(document.body.dataset.paused||0)+1);},settingInput:input,pickerInput:input,teamInput:input,stop(){},leave(){document.body.dataset.left='true';}}; };`;
    },
  }], build: { write: false, minify: false, lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing watcher bundle');
  // The page injects one module: splitting would leave unresolved chunk imports.
  expect(output.output.filter(item => item.type === 'chunk')).toHaveLength(1);
  const chunk = output.output.find(item => item.type === 'chunk');
  const css = output.output.filter(item => item.type === 'asset');
  if (!chunk) throw new Error('Missing watcher code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    for (const asset of css) {
      if (asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    }
    // Load the same global reset, tokens and setup styling as the app.
    const { readFile } = await import('node:fs/promises');
    for (const path of ['../../../packages/ui/tokens.css', './style.css', './game-setup.css']) {
      await page.addStyleTag({ content: await readFile(fileURLToPath(new URL(path, import.meta.url)), 'utf8') });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    for (const [width, height] of [[390, 844], [844, 390]] as const) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.locator('.ka-layout-engine').count()).toBe(1);
      // D-450/D-454: unused controls keep their standard slots and refuse input.
      expect(await page.locator('.ka-layout-engine [data-control]').count()).toBe(4);
      expect(await page.locator('.ka-layout-engine [data-control][aria-disabled="true"]').count()).toBe(2);
      expect(await page.locator('.ka-stick-slot[aria-disabled="true"]').count()).toBe(0);
      expect(await page.locator('.phone-game-controls').evaluate(n => ({ inert: n.hasAttribute('inert'), opacity: getComputedStyle(n).opacity }))).toEqual({ inert: false, opacity: '1' });
      expect(await page.locator('.phone-menu-status').textContent()).toContain('Circle to start');
      expect(await page.locator('.phone-game-setup, .phone-team-buttons').count()).toBe(0);
    }
    await page.evaluate(() => { (Reflect.get(window, 'leaderSetup') as () => void)(); });
    await expect.poll(() => page.locator('.phone-game-controls').evaluate(n => ({ inert: n.hasAttribute('inert'), opacity: getComputedStyle(n).opacity }))).toEqual({ inert: false, opacity: '1' });
    expect(await page.locator('.phone-game-setup, .phone-team-buttons').count()).toBe(0);
    expect(await page.locator('.phone-menu-status').textContent()).toContain('Questions: 10');
    expect(await page.getByRole('button', {name:'Start',exact:true}).count()).toBe(0);
    for (const leader of [true, false]) {
      await page.evaluate(leader => { (Reflect.get(window,'scoreboard') as (leader:boolean)=>void)(leader); }, leader);
      await expect.poll(() => page.locator('.phone-game-controls').evaluate(n => ({ inert: n.hasAttribute('inert'), opacity: getComputedStyle(n).opacity }))).toEqual({ inert: false, opacity: '1' });
      for (const [width,height] of [[390,844],[844,390]] as const) {
        await page.setViewportSize({width,height});
        await expect.poll(() => page.locator('.phone-results-summary').isVisible()).toBe(true);
        expect(await page.locator('.phone-results-summary').textContent()).toBe('Place 2nd · Team score 350 · Your points 150');
        expect(await page.locator('.phone-menu-status').textContent()).toBe('○ Continue');
        await expect.poll(() => page.locator('.phone-game-controls').isVisible()).toBe(width > height);
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => { resolve(); }))));
        if (!leader && process.env.KAKI_EVIDENCE_DIR) {
          await mkdir(process.env.KAKI_EVIDENCE_DIR, {recursive:true});
          await page.screenshot({path: join(process.env.KAKI_EVIDENCE_DIR, `scoreboard-${String(width)}x${String(height)}.png`)});
        }
      }
      const menu = page.getByRole('button',{name:'Menu',exact:true});
      await expect.poll(() => menu.count()).toBe(1); await menu.click();
    }
    expect(await page.locator('body').getAttribute('data-paused')).toBe('2');

  } finally { await browser.close(); }
}, 120000);
