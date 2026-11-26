import { loadFixtureFonts } from '../../../tools/uat/fixture-fonts';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { rabakzBank } from '@kaki/content-rabakz/vite';
import { expect, it } from 'vitest';

it('RZ-032 winner words stay whole inside the 1080p safe area, including team and shared Wok Kaki headings', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./c82-fixture.ts');
  const bundle = await build({ configFile: false,
    resolve: { alias: [{ find: /^preact$/, replacement: createRequire(import.meta.url).resolve('preact') }] },
    oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } },
    plugins: [rabakzBank(), { name: 'c82', resolveId: id => id === entry ? id : undefined, load: id => id === entry ? `
      import { h, render } from 'preact';
      import { Results } from '${path('./results.tsx')}';
      import { createRoom, applyPhoneEvent } from '@kaki/platform';
      import { resultsBoard } from '${path('../../../games/peek-poker/host/results.ts')}';
      import { scenario } from '${path('../../../games/peek-poker/host/scenarios.ts')}';
      import { peekPoker } from '${path('../../../games/peek-poker/src/index.ts')}';
      window.draw = (name, game, team, coop = false, stars = 0) => {
        render(null, document.body); document.body.replaceChildren();
        if (game === 'peek-poker') {
          const root = document.createElement('div'); root.className = 'pp-results'; root.style.display = 'grid'; document.body.append(root);
          const state = scenario('reveal', 2); state.phase = 'over';
          state.players.forEach((p,i) => { p.info.name = name; p.score = i ? 0 : 100; });
          resultsBoard(root, peekPoker.publicView(state), true); return;
        }
        const room = applyPhoneEvent(createRoom(), { deviceId:'d', connectionId:'a' }, { type:'join', name, seatToken:'a'.repeat(32) }, 0).state;
        const results = { mode:coop ? 'coop' : team ? 'teams' : 'players',
          ...(coop ? {score:974,extras:{stars}} : {}), players:[{id:'seat-1',score:100,place:1,joinedMidGame:false}],
          ...(team ? {teams:[{team:0,score:100,place:1}]} : {}) };
        render(h(Results, {room, session:{gameId:game,view:null,results},keyboard:false,back:()=>{},again:()=>{}}), document.body);
      };
    ` : undefined }],
  });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('Missing bundle');
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('Missing fixture');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    for (const p of ['../../../packages/ui/tokens.css', './style.css', '../../../games/peek-poker/host/screen.css']) {
      await page.addStyleTag({ content: await readFile(path(p), 'utf8') });
    }
    await loadFixtureFonts(page);
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => Reflect.has(window, 'draw'));
    // PLAT-004 permits at most 12 visible characters; widest capitals exercise that limit.
    for (const name of ['Noodle88', 'R19Noodle', 'Noodle123456', 'WWWWWWWWWWWW']) {
      for (const game of ['rabakz', 'tabao-rush', 'peek-poker']) for (const team of game === 'peek-poker' ? [false] : [false, true]) {
        await page.evaluate(args => { (Reflect.get(window, 'draw') as (...args: [string, string, boolean]) => void)(...args); }, [name, game, team] as [string, string, boolean]);
        await page.evaluate(() => document.fonts.ready);
        const heading = page.locator('h1');
        expect(await heading.textContent()).toBe(`${team ? 'Red team' : name} wins!`);
        expect(await heading.evaluate(node => {
          const words: { rects: DOMRect[]; clipped: boolean }[] = [];
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const text = walker.currentNode;
            for (const match of (text.textContent ?? '').matchAll(/\S+/g)) {
              const range = document.createRange(); range.setStart(text, match.index); range.setEnd(text, match.index + match[0].length);
              const parent = text.parentElement;
              const clipped = parent?.classList.contains('pp-winner-name') === true && getComputedStyle(parent).textOverflow === 'ellipsis' && getComputedStyle(parent).overflow === 'hidden';
              words.push({ rects: [...range.getClientRects()].filter(r => r.width > 0), clipped });
            }
          }
          const box = node.getBoundingClientRect();
          return { whole: words.every(({ rects }) => rects.every(r => Math.abs(r.top - (rects[0]?.top ?? r.top)) < 1)),
            safe: box.left >= 55 && box.right <= innerWidth - 55 && box.top >= 55 && box.bottom <= innerHeight - 55 &&
              words.every(({ rects, clipped }) => rects.every(r => clipped || r.left >= 55 && r.right <= innerWidth - 55)),
            readable: parseFloat(getComputedStyle(node).fontSize) >= 34 };
        })).toEqual({ whole: true, safe: true, readable: true });
      }
    }
    // C-95 / TR-005 PLAT-025: each co-op score phrase must occupy one line.
    for (const [width, height] of [[1920, 1080], [1280, 720], [3840, 2160]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(scale => { document.documentElement.style.setProperty('--screen-scale', String(scale)); }, height / 1080);
      for (const stars of [0, 1, 2, 3]) {
        await page.evaluate(stars => {
          (Reflect.get(window, 'draw') as (...args: [string, string, boolean, boolean, number]) => void)('Cook 1', 'tabao-rush', false, true, stars);
        }, stars);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.locator('.winner-score > strong').innerText()).toBe(`974 points · ${String(stars)} of 3 stars`);
        expect(await page.locator('.coop-score-phrase').allTextContents()).toEqual(['974 points', `${String(stars)} of 3 stars`]);
        expect(await page.locator('.results-winner').evaluate(column => {
          const bounds = column.getBoundingClientRect();
          const scale = innerHeight / 1080;
          const phrases = [...column.querySelectorAll('.coop-score-phrase')];
          const separator = column.querySelector('.coop-score-separator')?.getBoundingClientRect();
          const stars = phrases[1]?.getBoundingClientRect();
          return {
            separatorBesideStars: !!separator && !!stars && separator.bottom > stars.top && separator.top < stars.bottom && separator.right <= stars.left + 1,
            // Preserve the existing 1 : 1.618 column split and 55 px gap.
            width: Math.abs(bounds.width / scale - (1920 - 110 - 55) / 2.618) < 1,
            whole: phrases.every(phrase => {
              const range = document.createRange(); range.selectNodeContents(phrase);
              const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
              return rects.every(rect => Math.abs(rect.top - (rects[0]?.top ?? rect.top)) < 1 &&
                rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1);
            }),
            safe: [...column.children].every(child => {
              const rect = child.getBoundingClientRect();
              return rect.top >= 55 * scale - 1 && rect.bottom <= innerHeight - 55 * scale + 1;
            }),
          };
        })).toEqual({ width: true, whole: true, safe: true, separatorBesideStars: true });
      }
    }
  } finally { await browser.close(); }
}, 30000);
