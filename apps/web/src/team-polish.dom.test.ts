// C-37 batch UAT only: authored, never run by the implementation agent.
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';
import preact from '@preact/preset-vite';
it('PLAT-025 outlined TV markers expose leader pickup and immediate held movement', async () => {
  const entry = fileURLToPath(new URL('./team-polish-dom-fixture.tsx', import.meta.url));
  const route = fileURLToPath(new URL('./team-setup-route.tsx', import.meta.url));
  const bundle = await build({ configFile: false, build: { write: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } }, plugins: [preact(), {
    name: 'tv-markers', resolveId: id => id === entry ? id : undefined,
    load(id) { if (id !== entry) return; return `import {render} from 'preact'; import {TeamSetup} from '${route}';
      const players=Array.from({length:8},(_,i)=>({id:'seat-'+(i+1),seat:i+1,name:'Player '+(i+1),team:i%4,colour:'seat-1'}));
      let revision=0; window.draw=(held=false,direct=false)=>render(<TeamSetup room={{players,leader:1}} game="Fixture" start={()=>{}} setup={{kind:'team-setup',screen:'teams',revision:++revision,enabled:true,error:null,teamCount:4,players:players.map((p,i)=>({...p,team:i===0&&direct?1:p.team})),markerFocus:'seat-1',markerHeld:held,direct}}/>,document.body); window.draw();`; },
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: {width:1920,height:1080}, reducedMotion:'reduce' });
    for (const path of ['../../../packages/ui/tokens.css','./style.css', './tv-selection.css','./team-setup.css','./game-setup.css']) await page.addStyleTag({content:await readFile(fileURLToPath(new URL(path,import.meta.url)),'utf8')});
    await page.addScriptTag({type:'module',content:chunk.code});
    const marker = page.locator('.team-player[data-seat="1"]');
    expect(await marker.getAttribute('data-focused')).toBe('true');
    await page.evaluate(() => { (Reflect.get(window,'draw') as (held:boolean,direct:boolean)=>void)(true,true); });
    expect(await marker.getAttribute('data-held')).toBe('true');
    expect(await marker.getAttribute('data-team')).toBe('1');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    expect(await page.locator('.team-screen footer').textContent()).toContain('○ pick / drop / Start');
    expect(await page.locator('.team-player').evaluateAll(nodes=>nodes.every(node=>{const r=node.getBoundingClientRect();return r.left>=55&&r.right<=1865&&r.top>=55&&r.bottom<=1025;}))).toBe(true);
  } finally {await browser.close();}
});
