import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

it('RZ-021 RZ-024 reveal retains the photo rectangle at 1920 and 1280 with one Steinway credit', async () => {
  // Vite belongs to the web app; resolve its existing installation without a game dependency.
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  interface Bundle { output: { type: string; code?: string }[] }
  const viteModule: unknown = await import(require.resolve('vite'));
  const { build } = viteModule as { build: (options: object) => Promise<Bundle | Bundle[]> };
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./r13-picture-fixture.tsx');
  const photo = await readFile(path('../../../content/rabakz/pictures/view-0001.jpg'));
  const src = `data:image/jpeg;base64,${photo.toString('base64')}`;
  const result = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{ name: 'r13-picture-fixture', resolveId: (id: string) => id === entry ? id : undefined,
      load: (id: string) => id === entry ? `import { h, render } from 'preact';
        import { RabakzScreen } from '${path('./Screen.tsx')}';
        import { scenario } from '${path('./scenarios.ts')}';
        import { rabakz } from '${path('../src/index.ts')}';
        window.draw = async ({reduced, revealed}) => {
          const image = new Image(); image.src = ${JSON.stringify(src)}; await image.decode();
          const state = scenario('open');
          const view = rabakz.publicView({...state, phase: revealed ? 'reveal' : 'question'});
          render(h(RabakzScreen, { view: {...view, question: {...view.question, type:'picture', picture: {
            file: image.src, alt:'Three towers joined by a roof', ...(revealed ? {credit:'Photo: © Copyright Steinway & Sons', licence:'CC BY-SA 3.0'} : {})
          }}}, width:innerWidth, height:innerHeight, reduced }), document.body);
        };` : undefined }] });
  const output = Array.isArray(result) ? result[0] : result;
  if (!output || !('output' in output)) throw new Error('Missing bundle');
  const chunk = output.output.find((file: { type: string }) => file.type === 'chunk');
  if (!chunk?.code) throw new Error('Missing fixture');
  const css = (await Promise.all(['../../../packages/ui/tokens.css', './screen.css'].map(file => readFile(path(file), 'utf8')))).join('\n');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.addStyleTag({ content: css });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => 'draw' in window);
    for (const width of [1920, 1280]) {
      await page.setViewportSize({ width, height: width * 9 / 16 });
      for (const reduced of [false, true]) {
        await page.evaluate(async reduced => { await (Reflect.get(window, 'draw') as (arg: object) => Promise<void>)({reduced, revealed:false}); }, reduced);
        await page.waitForFunction(() => !document.querySelector('.rz-photo-credit'));
        expect(await page.locator('.rz-photo-credit').count()).toBe(0);
        expect(await page.locator('.rz-photo-credit-row').getAttribute('aria-hidden')).toBe('true');
        expect(await page.locator('.rz-photo-credit-row').textContent()).toBe('');
        const before = await page.locator('.rz-media img').boundingBox();
        await page.evaluate(async reduced => { await (Reflect.get(window, 'draw') as (arg: object) => Promise<void>)({reduced, revealed:true}); }, reduced);
        await page.waitForFunction(() => Boolean(document.querySelector('.rz-photo-credit')));
        expect(await page.locator('.rz-media img').boundingBox()).toEqual(before);
        expect(await page.locator('.rz-photo-credit').textContent()).toBe('Photo: © Copyright Steinway & Sons · CC BY-SA 3.0');
        expect(await page.locator('.rz-photo-credit-row').getAttribute('aria-hidden')).toBeNull();
        const animation = await page.locator('.rz-photo-credit').evaluate(el => getComputedStyle(el).animationName);
        expect(animation).toBe(reduced ? 'none' : 'rz-credit-enter');
        await page.waitForFunction(() => document.querySelector<HTMLImageElement>('.rz-media img')?.complete);
        const actual = await page.locator('.rz-media').evaluate(element => {
          const image = element.querySelector('img');
          const credit = element.querySelector<HTMLElement>('.rz-photo-credit');
          if (!image || !credit) throw new Error('Missing photograph or credit');
          return { loaded: image.complete && image.naturalWidth > 0, alt: image.alt,
            fit: getComputedStyle(image).objectFit, font: getComputedStyle(credit).fontSize,
            ellipsis: getComputedStyle(credit).textOverflow,
            fits: credit.getBoundingClientRect().right <= element.getBoundingClientRect().right };
        });
        expect(actual).toEqual({ loaded: true, alt: 'Three towers joined by a roof', fit: 'contain', font: '21px', ellipsis: 'ellipsis', fits: true });
      }
    }
  } finally { await browser.close(); }
}, 60_000);
