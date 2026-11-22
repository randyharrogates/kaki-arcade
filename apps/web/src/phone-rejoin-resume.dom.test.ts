import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';

// Integrator only: exercises real wire handling and rendering, including the host's null/null clear.
it('PLAT-035 PLAT-023 CTRL-001 restores phone controls after rejoin countdown', async () => {
  const path = (file: string) => fileURLToPath(new URL(file, import.meta.url));
  const fixture = path('./phone-rejoin-resume-dom-fixture.tsx');
  const bundle = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), rabakzBank(), {
    name: 'phone-rejoin-resume-fixture',
    resolveId: id => id === fixture ? id : undefined,
    load(id) {
      if (id !== fixture) return;
      return `import { h, render } from 'preact';
        import { GameController } from '${path('./phone-route.tsx')}';
        import { createPhone, phoneController } from '${path('./phone.ts')}';
        import { Clock, MemoryStorage, CODE, SECRET } from '${path('./testing.fixture.ts')}';
        let dial, phone, leader;
        const send = message => dial.onControl({v:1,...message});
        const room = phase => send({t:'room',phase,players:3,leader,team:null});
        window.start = (isLeader, rejoined) => {
          phone?.stop(); render(null, document.body); leader = isLeader;
          phone = createPhone({clock:new Clock(),storage:new MemoryStorage(),dial(options){
            dial=options; options.onPeer({sendPhone:()=>true}); return {stop(){}};
          }}, null, view => {
            const controller = phoneController(view);
            if (controller) render(h(GameController,{view,controller,send:()=>{},sessionCommand:()=>{
              document.body.dataset.resumes=String(Number(document.body.dataset.resumes||0)+1);
            }}),document.body);
          });
          phone.join(CODE,'Mei'); dial.onState('control-open');
          send({t:'seat',seat:leader?1:2,colour:0,name:'Mei',nameReplaced:false,resumed:rejoined,seatToken:SECRET});
          send({t:'layout',rev:1,layout:{revision:1,controls:[{kind:'options',id:'answer',options:[{id:'0',label:'Reservoir'},{id:'1',label:'Marina'}]}]}});
          send({t:'view',rev:1,view:{revision:1,blocks:[{kind:'stat',label:'Score',value:'120'}]}});
          room('paused'); window.wait(null);
        };
        window.wait = countdown => send({t:'view',rev:0,view:{kind:'rejoin-waiting',message:'Waiting for Randy to rejoin',countdown}});
        window.resume = () => {
          send({t:'view',rev:0,view:{kind:'rejoin-waiting',message:null,countdown:null}});
          room('playing');
        };`;
    },
  }], build: { write: false, minify: false, lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing fixture bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing fixture code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
    for (const file of ['../../../packages/ui/tokens.css', './style.css']) {
      await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
    }
    for (const asset of output.output) {
      if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => 'start' in window);
    for (const leader of [true, false]) {
      await page.evaluate(leader => { (Reflect.get(window, 'start') as (leader: boolean, rejoined: boolean) => void)(leader, !leader); }, leader);
      await expect.poll(() => page.getByRole('heading', { name: 'Waiting for Randy to rejoin' }).count()).toBe(1);
      for (const countdown of [3, 2, 1]) {
        await page.evaluate(countdown => { (Reflect.get(window, 'wait') as (countdown: number) => void)(countdown); }, countdown);
        await expect.poll(() => page.getByRole('heading', { name: `Back in ${String(countdown)}` }).count()).toBe(1);
        expect(await page.locator('.phone-game-controls').evaluate(node => node.hasAttribute('inert'))).toBe(true);
        expect(await page.getByRole('button', { name: 'Resume', exact: true }).count()).toBe(leader ? 1 : 0);
      }
      if (leader) {
        await page.getByRole('button', { name: 'Resume', exact: true }).click();
        expect(await page.locator('body').getAttribute('data-resumes')).toBe('1');
      }
      await page.evaluate(() => { (Reflect.get(window, 'resume') as () => void)(); });
      await expect.poll(() => page.locator('.phone-waiting-veil').count()).toBe(0);
      expect(await page.locator('.phone-game-controls').evaluate(node => node.hasAttribute('inert'))).toBe(false);
      expect(await page.locator('.ka-controller-header').isVisible()).toBe(true);
      expect(await page.getByRole('button', { name: 'Reservoir', exact: true }).isVisible()).toBe(true);
      expect(await page.getByRole('button', { name: 'Reservoir', exact: true }).isEnabled()).toBe(true);
      expect(await page.locator('body').innerText()).toContain('Score');
      expect(await page.getByRole('button', { name: 'Carry on without them', exact: true }).count()).toBe(0);
    }
  } finally { await browser.close(); }
}, 120000);
