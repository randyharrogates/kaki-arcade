// Batch-only DOM checks: C-35 deliberately does not run browser tests.
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';
it('PLAT-025 fixed quadrants and phone controllers fit with reduced motion', async () => {
  const entry = fileURLToPath(new URL('./four-teams-dom-fixture.tsx', import.meta.url));
  const route = fileURLToPath(new URL('./team-setup-route.tsx', import.meta.url));
  const resultsRoute = fileURLToPath(new URL('./results.tsx', import.meta.url));
  const bundle = await build({ configFile: false, build: { target: 'esnext', write: false, lib: { entry, formats: ['es'], name: 'fixture' }, rolldownOptions: { output: { codeSplitting: false } } }, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' }, plugins: [rabakzBank(), { name: 'four-team-fixture', resolveId(id) { return id === entry ? id : undefined; }, load(id) {
    if (id !== entry) return;
    return `import { render } from 'preact'; import { TeamSetup } from '${route}'; import { ControllerShell, LayoutEngine } from '@kaki/controller-kit'; import { controllerLayout } from '${fileURLToPath(new URL('./menu-controller.ts', import.meta.url))}'; import { Results } from '${resultsRoute}';
      const players = Array.from({length:8}, (_,i)=>({id:String(i),seat:i+1,name:'Player '+(i+1),colour:'seat-1',team:i%4}));
      window.draw = (phone,count) => { const setup={kind:'team-setup',revision:1,screen:'teams',enabled:true,error:null,players:players.map((p,i)=>({...p,team:i%count})),teamCount:count,maxTeams:4}; document.body.className=phone?'phone-page':''; document.body.dataset.seated='true'; render(phone?<ControllerShell seat={1} name="Player 1" theme="console" link="connected" selectionRemote heading="You are on Red · Stick to move"><LayoutEngine layout={controllerLayout({connected:true,seat:1,leader:true,teamSetup:setup,phase:'lobby'})} privateView={null} isLeader area={{width:innerWidth,height:innerHeight-89}} viewport={{width:innerWidth,height:innerHeight}} onOutput={()=>{}}/></ControllerShell>:<TeamSetup setup={setup} room={{players,leader:1}} game="Fixture" start={()=>{}}/>,document.body); }; window.drawResults = (count) => { document.body.className=''; render(<Results session={{gameId:'fixture',results:{mode:'teams',players:players.map(p=>({id:'seat-'+p.seat,place:1,score:240})),teams:[0,1,2,3].slice(0,count).map(team=>({team,place:team+1,score:240,extras:{detail:'x'.repeat(89)}}))}}} room={{players,leader:1}} back={()=>{}} again={()=>{}} keyboard={false}/>,document.body); }; window.draw(false,4);`;
  } }] });
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const output = Array.isArray(bundle) ? bundle[0] : bundle;
    if (!output || !('output' in output)) throw new Error('Missing output');
    const chunk = output.output.find(item => item.type === 'chunk');
    if (!chunk) throw new Error('Missing code');
    for (const path of ['../../../packages/ui/tokens.css', './style.css', './tv-selection.css', './phone.css', './team-setup.css', '../../../packages/controller-kit/src/layout.css', '../../../games/rabakz/controller.css', '../../../packages/controller-kit/src/buttons.css', '../../../packages/controller-kit/src/stick.css', '../../../packages/controller-kit/src/shell.css']) await page.addStyleTag({ content: await readFile(fileURLToPath(new URL(path, import.meta.url)), 'utf8') });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    for (const count of [3, 4]) {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.evaluate(count => { (Reflect.get(window, 'draw') as (phone: boolean, count: number) => void)(false, count); }, count);
      expect(await page.locator('.team-quadrant').count()).toBe(4);
      await page.evaluate(() => { Reflect.set(window, 'teamAnimations', 0); const original = Reflect.get<Element, 'animate'>(Element.prototype, 'animate'); Element.prototype.animate = function (...args) { Reflect.set(window, 'teamAnimations', Number(Reflect.get(window, 'teamAnimations')) + 1); return original.apply(this, args); }; });
      await page.evaluate(count => { (Reflect.get(window, 'draw') as (phone: boolean, count: number) => void)(false, count === 4 ? 3 : 4); }, count);
      expect(await page.evaluate(() => Number(Reflect.get(window, 'teamAnimations')))).toBe(0);
      expect(await page.locator('.team-player[data-seat="4"]').getAttribute('data-team')).toBe(count === 4 ? '0' : '3');

      expect(await page.locator('.team-player, .team-quadrant, .team-unassigned, .team-screen footer, .team-screen footer button').evaluateAll(nodes => nodes.every(node => { const r = node.getBoundingClientRect(); return r.left >= 55 && r.top >= 55 && r.right <= 1865 && r.bottom <= 1025; }))).toBe(true);
    }
    for (const count of [2, 3, 4]) {
      for (const viewport of [{width:1920,height:1080}, {width:1280,height:720}]) {
        await page.setViewportSize(viewport);
        await page.evaluate(count => { (Reflect.get(window, 'drawResults') as (count: number) => void)(count); }, count);
        const scale = viewport.width / 1920;
        await page.locator('.console-results').evaluate((node, scale) => { (node as HTMLElement).style.setProperty('--screen-scale', String(scale)); }, scale);
        expect(await page.locator('.results-ranking li').count()).toBe(count + 8);
        expect(await page.locator('.results-ranking li').evaluateAll((rows, scale) => rows.every(row => {
          const rect = row.getBoundingClientRect();
          return rect.top >= 55 * scale && rect.bottom <= (1080 - 55) * scale;
        }), scale)).toBe(true);
        expect(await page.locator('.ranking-name small').first().getAttribute('title')).toHaveLength(89);
      }
    }
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
      await page.setViewportSize(viewport);
      await page.evaluate(() => { (Reflect.get(window, 'draw') as (phone: boolean, count: number) => void)(true, 4); });
      expect(await page.locator('.phone-team-buttons button').count()).toBe(0);
      expect(await page.locator('.ka-layout-engine').count()).toBe(1);
      expect(await page.locator('button').evaluateAll(buttons => buttons.every(button => { const r = button.getBoundingClientRect(); return r.width >= 55 && r.height >= 55 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }))).toBe(true);
    }
  } finally { await browser.close(); }
});
