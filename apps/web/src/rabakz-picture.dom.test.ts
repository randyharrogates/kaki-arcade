import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('RZ-002 TV renders decoded photographs with contained subject and a single 21 px credit line', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./r13-picture-fixture.tsx');
  const photo = await readFile(path('../../../content/rabakz/pictures/view-0001.jpg'));
  const src = `data:image/jpeg;base64,${photo.toString('base64')}`;
  const result = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{ name: 'r13-picture-fixture', resolveId: id => id === entry ? id : undefined,
      load: id => id === entry ? `import { h, render } from 'preact';
        import { RabakzScreen } from '${path('../../../games/rabakz/host/Screen.tsx')}';
        import { scenario } from '${path('../../../games/rabakz/host/scenarios.ts')}';
        import { rabakz } from '${path('../../../games/rabakz/src/index.ts')}';
        window.draw = async ({reduced, revealed}) => {
          const image = new Image(); image.src = ${JSON.stringify(src)}; await image.decode();
          const state = scenario('open');
          const view = rabakz.publicView({...state, phase: revealed ? 'reveal' : 'question'});
          render(h(RabakzScreen, { view: {...view, question: {...view.question, type:'picture', picture: {
            file: image.src, alt:'Three towers joined by a roof', ...(revealed ? {credit:'A'.repeat(120), licence:'CC BY 4.0'} : {})
          }}}, width:innerWidth, height:innerHeight, reduced }), document.body);
        };` : undefined }] });
  const output = Array.isArray(result) ? result[0] : result;
  if (!output || !('output' in output)) throw new Error('Missing bundle');
  const chunk = output.output.find(file => file.type === 'chunk');
  if (!chunk) throw new Error('Missing fixture');
  const css = (await Promise.all(['../../../packages/ui/tokens.css', '../../../games/rabakz/host/screen.css'].map(file => readFile(path(file), 'utf8')))).join('\n');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.addStyleTag({ content: css });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => 'draw' in window);
    for (const reduced of [false, true]) {
      await page.evaluate(async reduced => { await (Reflect.get(window, 'draw') as (arg: object) => Promise<void>)({reduced, revealed:false}); }, reduced);
      await page.waitForFunction(() => !document.querySelector('.rz-photo-credit'));
      expect(await page.locator('.rz-photo-credit').count()).toBe(0);
      await page.evaluate(async reduced => { await (Reflect.get(window, 'draw') as (arg: object) => Promise<void>)({reduced, revealed:true}); }, reduced);
      await page.waitForFunction(() => document.querySelector<HTMLImageElement>('.rz-media img')?.complete);
      const actual = await page.locator('.rz-media').evaluate(element => {
        const image = element.querySelector('img');
        const credit = element.querySelector<HTMLElement>('.rz-photo-credit');
        if (!image || !credit) throw new Error('Missing photograph or credit');
        return { loaded: image.complete && image.naturalWidth > 0, alt: image.alt,
          fit: getComputedStyle(image).objectFit, font: getComputedStyle(credit).fontSize,
          ellipsis: getComputedStyle(credit).textOverflow, clipped: credit.scrollWidth > credit.clientWidth,
          fits: credit.getBoundingClientRect().right <= element.getBoundingClientRect().right };
      });
      expect(actual).toEqual({ loaded: true, alt: 'Three towers joined by a roof', fit: 'contain', font: '21px', ellipsis: 'ellipsis', clipped: true, fits: true });
    }
  } finally { await browser.close(); }
}, 60_000);
