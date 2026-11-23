import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('PLAT-022 CTRL-005 measures lobby, picker and Results on rotation and page mount', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./phone-page-height-fixture.tsx');
  const built = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), {
    name: 'phone-page-height-fixture',
    resolveId: id => id === entry ? id : undefined,
    load(id) {
      if (id === entry) return `import {render} from 'preact'; import {PhonePage} from '${path('./phone-route.tsx')}';
        window.mountPhone = () => render(<PhonePage/>, document.body);
        window.unmountPhone = () => render(null, document.body);
        window.mountPhone();`;
      if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
      if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
      if (id !== path('./phone.ts')) return;
      return `let presentView;
        const view = {connected:true,seat:1,name:'Cloud Noodle',colour:'var(--ka-seat-1)',leader:true,
          phase:'lobby',theme:'console',title:'Waiting for players',detail:'',code:'H7KQ9MXR',
          action:null,players:[],picker:null};
        window.draw = screen => presentView({...view,connected:screen !== 'disconnected',phase:screen === 'results' ? 'results' : screen === 'playing' ? 'playing' : 'lobby',
          rejoinSeats:screen === 'rejoin' ? [{seat:1,colour:0,name:'Cloud Noodle'}] : undefined,
          layout:screen === 'playing' ? {} : undefined,gameLayout:screen === 'playing' ? {revision:1,controls:[]} : undefined,
          picker:screen === 'picker' ? {screen:'picker',games:[],reason:null} : null,
          resultStats:screen === 'results' ? [{label:'Score',value:21}] : []});
        window.disconnect = () => { view.connected=false; };
        export const phoneView = () => view;
        export {phoneController} from '${path('./phone.ts')}?real-controller';
        export const offersTeamChoice = () => false;
        export const createPhone = (_deps,_code,present) => {presentView=present;present(view);window.phoneReady=true;return {stop(){}};};`;
    },
  }], build: { write: false, minify: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(built) ? built[0] : built;
  if (!output || !('output' in output)) throw new Error('Missing phone height bundle');
  // The page injects one module: splitting would leave unresolved chunk imports.
  expect(output.output.filter(item => item.type === 'chunk')).toHaveLength(1);
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing phone height code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 667, height: 375 } });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addStyleTag({ content: '* { box-sizing: border-box; } body { margin: 0; }' });
    for (const asset of output.output) {
      if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    }
    // Control viewport notifications independently of Chromium's resize timing.
    // Its height stays real, but it never emits a resize unless we request one.
    await page.evaluate(() => {
      const viewport = new EventTarget();
      Object.defineProperty(viewport, 'height', { get: () => innerHeight });
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
    });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => Reflect.get(window, 'phoneReady') === true);
    for (const screen of ['disconnected', 'lobby', 'picker', 'results']) {
      await page.evaluate(screen => { (Reflect.get(window, 'draw') as (screen: string) => void)(screen); }, screen);
      await page.waitForSelector(screen === 'disconnected' ? '.phone-lobby' : '.phone-menu-status');
      for (const [width, height] of [[667, 375], [390, 844], [667, 375]] as const) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => window.visualViewport?.dispatchEvent(new Event('resize')));
        await expect.poll(() => page.locator('.phone-page, .phone-game-page').evaluate(node => ({
          height: node.getBoundingClientRect().height,
          // C-13b: the page height is CSS (100dvh) capped by the visual viewport, which script tracks.
          inlineHeight: node.classList.contains('phone-page') ? (node as HTMLElement).style.getPropertyValue('--phone-visual-height') : null,
          viewport: window.visualViewport?.height ?? innerHeight,
        })), { message: `${screen} ${String(width)} × ${String(height)}` }).toEqual({ height, inlineHeight: screen === 'disconnected' ? `${String(height)}px` : null, viewport: height });
      }
    }
    // From here on the stub emits no visualViewport resize events. Main's
    // one-time effect cannot catch up after rejoin, even if we poll for longer.
    // Window resize still fires normally, as on devices without that notification.
    await page.setViewportSize({ width: 667, height: 375 });
    await page.evaluate(() => window.visualViewport?.dispatchEvent(new Event('resize')));
    await page.evaluate(() => { (Reflect.get(window, 'draw') as (screen: string) => void)('lobby'); });
    await page.waitForFunction(() => document.querySelector('.phone-game-page')?.getBoundingClientRect().height === 375);
    await page.evaluate(() => { (Reflect.get(window, 'draw') as (screen: string) => void)('rejoin'); });
    await page.waitForSelector('.rejoin-choice');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => window.visualViewport?.height === 844);
    // The rejoin page retains its script cap even without visualViewport events.
    await expect.poll(() => page.locator('.phone-page').evaluate(node => (node as HTMLElement).style.getPropertyValue('--phone-visual-height'))).toBe('844px');
    // Seated lobby and Results now mount the fixed controller shell.
    for (const screen of ['lobby', 'results']) {
      await page.evaluate(screen => { (Reflect.get(window, 'draw') as (screen: string) => void)(screen); }, screen);
      await page.waitForSelector('.phone-menu-status');
      await expect.poll(() => page.locator('.phone-page, .phone-game-page').evaluate(node => ({
        height: node.getBoundingClientRect().height,
        inlineHeight: node.classList.contains('phone-page') ? (node as HTMLElement).style.getPropertyValue('--phone-visual-height') : null,
      })), { message: `rejoin → rotate → ${screen}` }).toEqual({ height: 844, inlineHeight: null });
    }
    // Real phoneController selector and GameController mount/unmount; only
    // transport/state are fixtures. Check the reported post-game squeeze path.
    await page.setViewportSize({ width: 667, height: 375 });
    await page.evaluate(() => { (Reflect.get(window, 'draw') as (screen: string) => void)('playing'); });
    await page.waitForSelector('.phone-game-page');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => innerHeight === 844);
    await page.evaluate(() => { (Reflect.get(window, 'draw') as (screen: string) => void)('results'); });
    await page.waitForSelector('.phone-menu-status');
    await expect.poll(() => page.locator('.phone-page, .phone-game-page').evaluate(node => node.getBoundingClientRect().height),
      { message: 'GameController → rotate → Results' }).toBe(844);
    // A disconnected lobby still owns the visual-viewport inline cap. Mount a
    // new element after resize events have already fired, with no subsequent event.
    await page.evaluate(() => { (Reflect.get(window, 'disconnect') as () => void)(); });
    await page.evaluate(() => { (Reflect.get(window, 'unmountPhone') as () => void)(); });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { (Reflect.get(window, 'mountPhone') as () => void)(); });
    await expect.poll(() => page.locator('.phone-page, .phone-game-page').evaluate(node => node.classList.contains('phone-page') ? (node as HTMLElement).style.getPropertyValue('--phone-visual-height') : null)).toBe('844px');
  } finally { await browser.close(); }
}, 120000);
