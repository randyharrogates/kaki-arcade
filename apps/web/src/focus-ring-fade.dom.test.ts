import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';

it('PLAT-024 pause focus ring shares the panel entrance and exit opacity', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./r07-dom-fixture.tsx');
  const bundle = await build({ configFile: false, build: { target: 'esnext', write: false, minify: false, lib: { entry: fixture, formats: ['es'], name: 'fixture' }, rolldownOptions: { output: { codeSplitting: false } } }, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' }, plugins: [{
    name: 'focus-ring-fade-fixture',
    resolveId(id) { return id === fixture ? id : undefined; },
    load(id) {
      if (id !== fixture) return;
      return `import { render } from 'preact';
        import { useState } from 'preact/hooks';
        import { PausePanel } from '${source('./pause-panel.tsx')}';
        import { MenuFocus } from '${source('./menu-focus.tsx')}';
        import { hostSound } from '${source('./host-sound.ts')}';
        const audio = hostSound();
        function Fixture() {
          const [paused, setPaused] = useState(false);
          window.openPause = () => setPaused(true);
          window.closePause = () => setPaused(false);
          return <><PausePanel paused={paused} sound={audio.sound} resume={() => setPaused(false)} quit={() => {}}/><MenuFocus/></>;
        }
        render(<Fixture/>, document.getElementById('app'));
      `;
    },
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw new Error('Missing fixture bundle');
  const chunk = output.output.find(item => item.type === 'chunk' && item.isEntry);
  if (chunk?.type !== 'chunk') throw new Error('Missing fixture code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.route('http://localhost/', route => route.fulfill({ contentType: 'text/html', body: '<html><body><div id="app"></div></body></html>' }));
    await page.goto('http://localhost/');
    for (const path of ['../../../packages/ui/tokens.css', './style.css']) {
      await page.addStyleTag({ content: await readFile(source(path), 'utf8') });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => 'openPause' in window);
    const sample = async (closing: boolean, progress: number) => page.evaluate(async ({ closing, progress }) => {
      const command = Reflect.get(window, closing ? 'closePause' : 'openPause') as () => void;
      command();
      // Let Preact commit, then hold the actual panel motion at a deterministic instant.
      await new Promise<void>(resolve => requestAnimationFrame(() => { resolve(); }));
      const panel = document.querySelector<HTMLElement>('.host-pause section');
      const ring = document.querySelector<HTMLElement>('.console-menu-focus');
      if (!panel || !ring) throw new Error('Missing pause surface or focus ring');
      const motion = panel.getAnimations()[0];
      if (!motion) throw new Error('Missing panel motion');
      motion.pause();
      motion.currentTime = Number(motion.effect?.getTiming().duration) * progress;
      // A paused animation is also an in-flight surface; allow the follower to sample it.
      window.dispatchEvent(new Event('resize'));
      return { panel: Number(getComputedStyle(panel).opacity), ring: Number(getComputedStyle(ring).opacity), hidden: ring.hidden };
    }, { closing, progress });
    for (const progress of [0, 0.2]) {
      const value = await sample(false, progress);
      expect(value.hidden).toBe(false);
      expect(value.panel).toBeLessThan(1);
      expect(value.ring).toBeLessThanOrEqual(value.panel);
      expect(value.ring).toBeCloseTo(value.panel);
    }
    const exit = await sample(true, 0.5);
    expect(exit.ring).toBeCloseTo(exit.panel);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => { (Reflect.get(window, 'openPause') as () => void)(); });
    await expect.poll(() => page.locator('.console-menu-focus').evaluate(node => Number(getComputedStyle(node).opacity))).toBe(1);
  } finally { await browser.close(); }
}, 30000);
