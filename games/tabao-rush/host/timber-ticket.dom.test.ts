import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Server } from 'node:http';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { loadFixtureFonts } from '../../../tools/uat/fixture-fonts';

it('TR-032 Timber tickets draw the real route, arrows and duplicate orders at both TV widths', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  const { createServer } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    createServer: (options: unknown) => Promise<{ listen(): Promise<unknown>; close(): Promise<void>; httpServer: Server }>;
  };
  const server = await createServer({ configFile: false, root,
    server: { host: '127.0.0.1', port: 0 } });
  await server.listen();
  const browser = await chromium.launch();
  try {
    const address = server.httpServer.address();
    if (!address || typeof address === 'string') throw Error('Missing fixture port');
    for (const bundled of [false, true]) for (const width of [1920, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: width * 9 / 16 }, reducedMotion: 'reduce' });
      await page.route('**/ticket-check', route => route.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><main></main>' }));
      await page.goto('http://127.0.0.1:' + String(address.port) + '/ticket-check');
      if (bundled) await loadFixtureFonts(page);
      // Record real canvas glyph bounds during the production WebGL mount.
      await page.addScriptTag({ type: 'module', content: `
        try {
          const { createScreen } = await import('/games/tabao-rush/host/screen.ts');
          const { createRound } = await import('/games/tabao-rush/src/rules/game.ts');
          const words = [];
          const draw = CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText = function(value, x, y, ...rest) {
            if (this.canvas.width === 440 && [110, 178].includes(this.canvas.height)) {
              const glyph = this.measureText(value);
              words.push({value, left:x-glyph.actualBoundingBoxLeft, right:x+glyph.actualBoundingBoxRight,
                top:y-glyph.actualBoundingBoxAscent, bottom:y+glyph.actualBoundingBoxDescent, font:this.font,
                height:this.canvas.height});
            }
            return draw.call(this, value, x, y, ...rest);
          };
          const game = createRound({levelId:'kopitiam-first-shift'});
          const state = game.init(808, [{id:'a',name:'A',seat:1,colour:'seat-1'}], {}, {data:{},saved:null});
          const view = game.publicView({...state, phase:'play'});
          const kitchen = view.kitchens[0], first = kitchen.orders[0];
          const orders = [0,1,2,3].map((id) => ({...first, id, remaining:(id+1)*first.total/5}));
          const publication = {...view, tick:240, kitchens:[{...kitchen, orders}]};
          const screen = await createScreen(document.querySelector('main'), {view:publication,width:innerWidth,height:innerHeight}, () => false);
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          window.ticketWords = words;
          window.closeScreen = () => screen.destroy();
        } catch (error) {window.ticketError = String(error);}
      ` });
      await page.waitForFunction(() => 'ticketWords' in window || 'ticketError' in window);
      const result = await page.evaluate(() => ({
        error: Reflect.get(window, 'ticketError') as string | undefined,
        words: Reflect.get(window, 'ticketWords') as {value:string;left:number;right:number;top:number;bottom:number;font:string;height:number}[] | undefined,
      }));
      expect(result.error).toBeUndefined();
      const words = result.words ?? [];
      const route = words.filter(word => word.height === 110);
      expect(route.map(word => word.value)).toEqual(['Cook rice', '→', 'Chop chicken', '& cucumber', '→', 'Plate', '→', 'Serve']);
      for (const word of route) {
        expect(word.font).toContain('21px');
        expect(word.left).toBeGreaterThanOrEqual(8);
        expect(word.right).toBeLessThanOrEqual(440 - 8);
        expect(word.top).toBeGreaterThanOrEqual(0);
        expect(word.bottom).toBeLessThanOrEqual(110 - 5);
      }
      const titles = words.filter(word => word.value === 'Chicken rice');
      expect(titles).toHaveLength(3);
      expect(titles.every(title => title.font.includes('34px'))).toBe(true);
      expect(words.filter(word => /^0[1-3]$/.test(word.value))).toHaveLength(3);
      const evidence = process.env.KAKI_EVIDENCE_DIR;
      if (evidence && bundled) {
        await mkdir(evidence, { recursive: true });
        await page.screenshot({ path: join(evidence, 'timber-tickets-' + String(width) + '.png') });
      }
      await page.evaluate(() => { (Reflect.get(window, 'closeScreen') as () => void)(); });
      await page.close();
    }
  } finally { await browser.close(); await server.close(); }
}, 120000);
