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

// Integrator-only R-23 check. Written here, deliberately not run by the issue agent.
it('RZ-012 PLAT-025 Rabakz TV scoreboard and final results fit four teams with a tie at 1080p', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./rabakz-four-teams-dom-fixture.tsx');
  const bundle = await build({ configFile: false,
    build: { target: 'esnext', write: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } },
    esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
    plugins: [rabakzBank(), { name: 'rabakz-four-team-fixture', resolveId: id => id === entry ? id : undefined,
      load: id => id === entry ? `
        import { h, render } from 'preact';
        import { RabakzScreen } from '${path('../../../games/rabakz/host/Screen.tsx')}';
        import { scenario } from '${path('../../../games/rabakz/host/scenarios.ts')}';
        import { rabakz } from '${path('../../../games/rabakz/src/index.ts')}';
        const base = scenario('scoreboard', 8);
        const state = {...base, teams:true, teamScores:[300,300,200,100],
          players:base.players.map((p,i)=>({...p,score:150-i*10,info:{...p.info,team:i%4,name:'Player '+(i+1)}}))};
        window.drawRabakz = (final) => render(h(RabakzScreen, {
          view:rabakz.publicView({...state,phase:final?'over':'scoreboard'}),
          width:1920,height:1080,reduced:true
        }),document.body);
        window.drawRabakzFooter = ({reveal,counts,locked}) => {
          const question = scenario('open', 8);
          const state = {...question, teams:true, teamScores:counts.map((_,i)=>1500-i*100),
            players:question.players.map((p,i)=>({...p,score:1500,streak:i===0?3:0,info:{...p.info,team:counts.findIndex((_,id)=>i<counts.slice(0,id+1).reduce((a,b)=>a+b,0)),name:'Long player name '+(i+1)}}))};
          const raw = rabakz.publicView({...state,phase:reveal?'reveal':'question'});
          const view = {...raw,players:raw.players.map((p,i)=>({...p,lockedOut:locked&&i===0,gained:reveal&&i===0?150:0}))};
          render(null,document.body);
          render(h(RabakzScreen,{view:reveal?{...view,winners:[view.players[0]],teamAwards:counts.map((_,i)=>i===0?150:0)}:view,width:1920,height:1080,reduced:true}),document.body);
        };
        window.drawRabakz(false);` : undefined }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing Rabakz output');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing Rabakz code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
    for (const css of ['../../../packages/ui/tokens.css', './style.css']) {
      await page.addStyleTag({ content: await readFile(path(css), 'utf8') });
    }
    for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) {
      await page.addStyleTag({ content: typeof asset.source === 'string' ? asset.source : new TextDecoder().decode(asset.source) });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => 'drawRabakz' in window);
    for (const final of [false, true]) {
      await page.evaluate(final => { (Reflect.get(window, 'drawRabakz') as (final: boolean) => void)(final); }, final);
      await page.waitForFunction(final => document.querySelector('.rz-header h1')?.textContent.startsWith(final ? 'Final results' : 'Scoreboard'), final);
      const teams = page.locator(final ? '[data-final-team]' : '.rz-team-panel');
      expect(await teams.count()).toBe(4);
      for (const name of ['Red', 'Blue', 'Gold', 'Green']) expect(await teams.filter({ hasText: name }).count()).toBe(1);
      expect(await page.locator(final ? '.rz-step-place' : '.rz-team-panel > span:first-child').allTextContents()).toEqual(final ? ['=1', '3', '4'] : ['=1', '=1', '3', '4']);
      expect(await page.locator(final ? '[data-final-member]' : '.rz-rank').count()).toBe(8);
      expect(await page.locator('.rz-results').getAttribute('data-fit')).toBe('fits');
      expect(await page.locator('.rz-team-panel, .rz-rank, [data-final-team], .rz-step-place').evaluateAll(nodes => nodes.every(node => {
        const r = node.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.left >= 55 && r.top >= 55 && r.right <= 1865 && r.bottom <= 1025;
      }))).toBe(true);
    }
    for (const layout of [
      { reveal: false, counts: [5, 1, 1, 1], locked: true },
      { reveal: true, counts: [5, 1, 1, 1], locked: false },
      { reveal: true, counts: [1, 1, 1, 5], locked: false },
      { reveal: false, counts: [3, 3, 2], locked: false },
    ]) {
      const { reveal } = layout;
      await page.evaluate(layout => { (Reflect.get(window, 'drawRabakzFooter') as (layout: { reveal: boolean; counts: number[]; locked: boolean }) => void)(layout); }, layout);
      await page.waitForFunction(() => document.querySelector('.rz-answered-teams') !== null);
      expect(await page.locator('.rz-frame').getAttribute('data-fit')).toBe('fits');
      expect(await page.locator('.rz-team-player').count()).toBe(8);
      expect(await page.locator('.rz-team-score').first().textContent()).toContain('1500');
      if (layout.locked) {
        const mark = page.locator('.rz-team-player').first().locator('.rz-team-status-mark');
        expect(await mark.textContent()).toContain('⊘');
        expect(await mark.evaluate(node => { const box = node.getBoundingClientRect(); return getComputedStyle(node).display !== 'none' && box.width > 0 && box.height > 0; })).toBe(true);
      }
      if (reveal) {
        expect(await page.locator('.rz-outcome').textContent()).toContain('Streak 3 · +50 bonus');
        const winner = page.locator('.rz-team-player').first();
        expect((await winner.locator('.rz-team-status-mark').textContent())?.trim()).toBe('✓');
        expect(await winner.locator('.rz-team-score').textContent()).toBe('1500');
        expect(await winner.locator('.rz-team-player-status > [aria-hidden="true"]').textContent()).not.toContain('+150');
        expect(await winner.locator('.rz-team-status-accessible').textContent()).toContain('+150 1500 pts');
        expect(await winner.locator('.rz-team-player-name').evaluate(node => {
          const style = getComputedStyle(node);
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) throw new Error('Missing text measurement');
          context.font = style.font;
          const minimum = context.measureText('abcdefghijklmnopqrstuvwxyz').width / 26 * 6 + context.measureText('…').width;
          return node.getBoundingClientRect().width >= minimum;
        })).toBe(true);
      }
      expect(await page.locator('.rz-answered-team, .rz-team-player, .rz-outcome, .rz-team-player-name, .rz-team-status-mark, .rz-team-score').evaluateAll(nodes => nodes.filter(node => node.textContent.trim() !== '').every(node => {
        const r = node.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.left >= 55 && r.top >= 55 && r.right <= 1865 && r.bottom <= 1025;
      }))).toBe(true);
      expect(await page.locator('.rz-answered-team').evaluateAll(nodes => nodes.every(node => node.scrollHeight <= node.clientHeight))).toBe(true);
    }
  } finally { await browser.close(); }
}, 60_000);
