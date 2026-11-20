import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';

it('DATA-002 PERF-002 PLAT-006 gates leader controls, supports keyboard and previews values without heading overlap', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./settings-screen-fixture.tsx');
  const bundle = await build({ configFile: false, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' }, build: { write: false, target: 'esnext', lib: { entry: fixture, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } }, plugins: [{
    name: 'settings-fixture', resolveId: id => id === fixture ? id : undefined,
    load: id => id === fixture ? `import {render} from 'preact';
      import {SettingsScreen} from '${source('./settings-screen.tsx')}';
      import {settingsRemote} from '${source('./host-settings.ts')}';
      import {hostSound} from '${source('./host-sound.ts')}';
      import {hashHostUserAgent} from '@kaki/platform';
      const remote=settingsRemote(), audio=hostSound();
      window.remote=remote;
      import {hostKeyboard} from '${source('./host-keyboard.ts')}';
      const keyboard=hostKeyboard({state:()=>({phase:'lobby',teams:false,picker:'lobby'}),settingsOpen:()=>remote.isOpen(),settingsClose:()=>remote.command('close'),settings:()=>remote.command('open'), controls:()=>[...document.querySelectorAll('.settings-hint')],active:()=>document.activeElement,join:()=>document.body.dataset.joined='yes',leave:()=>document.body.dataset.left='yes',command:action=>document.body.dataset.command=action});
      window.addEventListener('keydown',keyboard.key);

      const lobby=document.createElement('main'); lobby.className='lobby'; lobby.tabIndex=-1; const shell=document.createElement('div'); shell.className='host-shell'; shell.innerHTML='<div class="overlap"><div class="outgoing" inert><main class="lobby" tabindex="-1"></main></div><div class="incoming"></div></div>'; document.body.append(shell); shell.querySelector('.incoming').append(lobby);
      const trigger=document.createElement('button'); trigger.className='settings-hint'; trigger.textContent='Settings'; document.body.append(trigger); trigger.onclick=()=>remote.command('open'); window.lead=(authorised,key=0,triggerVisible=true)=>{trigger.disabled=!authorised;trigger.hidden=!triggerVisible;render(<SettingsScreen key={key} triggerTarget={trigger} triggerVisible={triggerVisible} sound={audio.sound} remote={remote} authorised={authorised}/>,document.getElementById('app'));};
      window.measure=()=>localStorage.setItem('kaki.host-device.platform.settings',JSON.stringify({schemaVersion:2,data:{detailMode:'auto',music:55,effects:70,measurement:{mode:'lower',userAgentHash:hashHostUserAgent(navigator.userAgent),screen:{width:screen.width,height:screen.height,devicePixelRatio:devicePixelRatio},refreshRate:60}}}));
      window.lead(false);` : undefined,
  }] });
  const result = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!result || !('output' in result)) throw Error('Missing bundle');
  const chunk = result.output.find(item => item.type === 'chunk');
  if (!chunk) throw Error('Missing script');
  const browser = await chromium.launch();
  try {
    for (const viewport of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }, { width: 3840, height: 2160 }]) {
      for (const theme of ['console', 'rabakz']) {
        const page = await browser.newPage({ viewport });
        await page.route('http://settings.test/', route => route.fulfill({ contentType: 'text/html', body: '<div id="app"></div>' }));
        await page.goto('http://settings.test/');
        for (const name of ['../../../packages/ui/tokens.css', './style.css', './settings-screen.css']) await page.addStyleTag({ content: await readFile(source(name), 'utf8') });
        await page.evaluate(({ theme }) => { document.documentElement.dataset.theme = theme; document.documentElement.style.setProperty('--screen-scale', String(innerWidth / 1920)); }, { theme });
        await page.addScriptTag({ type: 'module', content: chunk.code });
        const trigger = page.getByRole('button', { name: 'Settings', exact: true });
        await trigger.waitFor();
        expect(await trigger.isDisabled()).toBe(true);
        await page.evaluate('window.remote.command("open")');
        expect(await page.getByRole('main', { name: 'Settings' }).count()).toBe(0);
        await page.evaluate('window.lead(true)');
        // Leadership re-renders asynchronously: press only once the button is enabled, or the press is lost.
        await expect.poll(() => trigger.isDisabled()).toBe(false);
        expect(await trigger.evaluate(el => el === document.activeElement)).toBe(false);
        // Reconnecting and leader-change remounts must not take TV focus.
        await page.evaluate('window.lead(false)'); await expect.poll(()=>trigger.isDisabled()).toBe(true);
        await page.evaluate('window.lead(true)'); await expect.poll(()=>trigger.isDisabled()).toBe(false);
        expect(await trigger.evaluate(el => el === document.activeElement)).toBe(false);
        await page.evaluate('window.lead(true,1)'); await expect.poll(()=>trigger.isDisabled()).toBe(false);
        expect(await trigger.evaluate(el => el === document.activeElement)).toBe(false);
        await trigger.focus(); await page.keyboard.press('Enter');
        const heading = page.getByRole('heading', { name: 'Settings', exact: true });
        await heading.waitFor();
        await expect.poll(() => page.locator('.settings-screen').evaluate(el => el.getAnimations().every(animation => animation.playState === 'finished'))).toBe(true);
        const title = await heading.boundingBox(), subtitle = await page.getByText('Saved on this TV · Leader controls').boundingBox();
        expect(title && subtitle && subtitle.y - title.y - title.height).toBeGreaterThanOrEqual(13);
        expect(await page.getByRole('meter', { name: 'Music', exact: true }).getAttribute('aria-valuenow')).toBe('55');
        expect(await page.getByRole('meter', { name: 'Effects', exact: true }).getAttribute('aria-valuenow')).toBe('70');
        await page.getByRole('button', { name: 'Raise music' }).focus(); await page.keyboard.press('Space');
        expect(await page.getByRole('meter', { name: 'Music', exact: true }).getAttribute('aria-valuenow')).toBe('60');
        const select = page.getByLabel('Detail level', { exact: true });
        // Type-ahead picks an option on a closed native select on every platform; arrow keys open the list on macOS.
        await select.focus(); await page.keyboard.press('f');
        expect(await select.inputValue()).toBe('full');
        expect(await page.getByText('Full · full resolution').count()).toBe(1);
        await select.selectOption('lower');
        expect(await page.locator('.settings-table').getAttribute('data-detail')).toBe('lower');
        await page.keyboard.press('Escape');
        await trigger.waitFor();
        for (let round = 0; round < 2; round++) {
          await page.evaluate('document.activeElement.blur(); window.remote.command("open")');
          await expect.poll(() => page.getByRole('button', {name:'Back to lobby'}).evaluate(el => el === document.activeElement)).toBe(true);
          await page.evaluate('document.activeElement.blur()');
          await page.keyboard.press('Enter'); await page.keyboard.press('j');
          expect(await page.locator('body').getAttribute('data-command')).toBeNull();
          expect(await page.locator('body').getAttribute('data-joined')).toBeNull();
          await page.keyboard.press('Escape');
          expect(await page.locator('body').getAttribute('data-command')).toBeNull();
          // D-322: focus returns to the page, so the lobby's Enter picks a game at once.
          await expect.poll(() => page.evaluate(() => document.activeElement === document.querySelector('.host-shell > .overlap > .incoming > .lobby'))).toBe(true);
        }
        await page.keyboard.press('j');
        expect(await page.locator('body').getAttribute('data-joined')).toBe('yes');
        await page.keyboard.press('l');
        expect(await page.locator('body').getAttribute('data-left')).toBe('yes');
        await page.keyboard.press('ArrowRight');
        expect(await trigger.evaluate(el=>el===document.activeElement)).toBe(true);
        await page.keyboard.press('s');
        await page.getByRole('button',{name:'Back to lobby'}).waitFor();
        await page.keyboard.press('Escape');
        // D-322: the hint is not a focus target; closing returns focus to the page.
        await expect.poll(()=>page.evaluate(()=>document.activeElement===document.querySelector('.host-shell > .overlap > .incoming > .lobby'))).toBe(true);
        await page.evaluate('delete document.body.dataset.joined');
        await page.evaluate('window.lead(true,1,false)');
        await expect.poll(()=>trigger.isHidden()).toBe(true);
        await page.evaluate('window.remote.command("open")');
        expect(await page.locator('.settings-screen:not([inert])').count()).toBe(0);
        await page.evaluate('window.lead(true,1,true)');
        await page.evaluate('window.measure()'); await trigger.click();
        expect(await page.getByText('Auto · last resolved to Lower on this TV; checked per game').count()).toBe(1);
        await page.evaluate('window.lead(false)');
        await trigger.waitFor(); expect(await trigger.isDisabled()).toBe(true);
        await page.close();
      }
    }
  } finally { await browser.close(); }
}, 60000);
