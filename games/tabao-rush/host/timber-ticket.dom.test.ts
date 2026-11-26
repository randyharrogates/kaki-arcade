import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Server } from 'node:http';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import { readFileSync, realpathSync } from 'node:fs';
import { cardLayout, cardPosition } from './card-layout';
import { loadFixtureFonts } from '../../../tools/uat/fixture-fonts';

it('TR-032 draws complete tickets on the first shift, Satay trolley, versus and guided tutorial at both TV widths', async () => {
  const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const root = fileURLToPath(new URL('../../../', import.meta.url));
  const { createServer } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
    createServer: (options: unknown) => Promise<{ listen(): Promise<unknown>; close(): Promise<void>; httpServer: Server }>;
  };
  const server = await createServer({ configFile: false, root,
    server: { host: '127.0.0.1', port: 0, fs: { allow: [root, realpathSync(join(root, 'assets/dist'))] } } });
  await server.listen();
  const browser = await chromium.launch();
  try {
    const address = server.httpServer.address();
    if (!address || typeof address === 'string') throw Error('Missing fixture port');
    for (const mode of ['first-shift','pasar-rojak-night','versus','tutorial']) for (const width of [1920, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: width * 9 / 16 }, reducedMotion: 'reduce' });
      const requested: string[] = [];
      page.on('requestfinished', request => { requested.push(request.url()); });
      await page.route('**/ticket-check', route => route.fulfill({ contentType: 'text/html', body: '<body style="margin:0"><main></main>' }));
      await page.goto('http://127.0.0.1:' + String(address.port) + '/ticket-check');
      await loadFixtureFonts(page);
      await page.addStyleTag({content:readFileSync(new URL('../../../packages/ui/tokens.css',import.meta.url),'utf8')});
      // Record real canvas glyph bounds during the production WebGL mount.
      await page.addScriptTag({ type: 'module', content: `
        try {
          const { createScreen } = await import('/games/tabao-rush/host/screen.ts');
          const { createRound } = await import('/games/tabao-rush/src/rules/game.ts');
          const mode = ${JSON.stringify(mode)};
          const words = [], rows = new Map(), overflow = [];
          const {teamTheme} = await import('/games/tabao-rush/host/versus-model.ts');
          const draw = CanvasRenderingContext2D.prototype.fillText;
          CanvasRenderingContext2D.prototype.fillText = function(value, x, y, ...rest) {
            if (this.canvas.width === 55 && this.canvas.height === 55 && value.startsWith('+')) overflow.push([value,this.fillStyle]);
            if ([440,670].includes(this.canvas.width) && [110,178].includes(this.canvas.height)) {
              const glyph = this.measureText(value);
              if (this.canvas.height === 110) {
                const row = rows.get(this.canvas) ?? []; row.push(value); rows.set(this.canvas, row);
              }
              words.push({value, left:x-glyph.actualBoundingBoxLeft, right:x+glyph.actualBoundingBoxRight,
                top:y-glyph.actualBoundingBoxAscent, bottom:y+glyph.actualBoundingBoxDescent, font:this.font,
                height:this.canvas.height});
            }
            return draw.call(this, value, x, y, ...rest);
          };
          const versus = mode === 'versus', tutorial = mode === 'tutorial';
          const game = createRound({levelId:versus?'arena-1':mode==='pasar-rojak-night'?'pasar-rojak-night':'kopitiam-first-shift', versus});
          const players = Array.from({length:versus ? 8 : 2}, (_,i)=>({id:String(i),name:String(i+1),seat:i+1,colour:'seat-'+(i+1),team:i%2}));
          const state = game.init(808, players, {}, {data:{},saved:null,teams:versus});
          const {tutorialKitchen} = await import('/games/tabao-rush/src/rules/tutorial.ts');
          const view = game.publicView(tutorial?tutorialKitchen({...state,tutorial:{step:4}}):{...state,phase:'play'});
          const dishes = mode === 'first-shift' ? Array(4).fill('chicken-rice') : ['satay','rojak','chicken-rice','kopi-teh'];
          let publication = tutorial ? view : {...view, tick:240, kitchens:view.kitchens.map((k, team) => ({
            ...k, orders:dishes.map((dish,id)=>({...k.orders[0],id,dish:team?'kaya-toast':dish,remaining:(id+1)*k.orders[0].total/5}))
          }))};
          if (versus) {
            const {ensureOrders,arriveOrders,ageOrders} = await import('/games/tabao-rush/src/rules/orders.ts');
            let full = ensureOrders({...state,phase:'play'});
            while (!full.kitchens.every(k => k.orders.length === k.maximum) && full.tick < state.endTick)
              full = ageOrders(arriveOrders({...full,tick:full.tick+1}));
            publication = game.publicView(full);
            window.teamQueues = publication.kitchens.map(k => ({total:k.orders.length,max:k.maximum,cooks:k.cooks}));
            window.teamColours = [teamTheme(0).colour,teamTheme(1).colour];
            const {ticketLayout,TIMBER_ROUTE_Y} = await import('/games/tabao-rush/host/timber-ticket.ts');
            const typography = document.createElement('canvas').getContext('2d');
            window.captionBands = ticketLayout(typography,'chicken-rice',670).flatMap(step=>step.lines.map((line,i)=>{
              const glyph = typography.measureText(line);
              return {left:step.centre-glyph.width/2,width:glyph.width,top:TIMBER_ROUTE_Y+44+5+(i+1)*21-glyph.actualBoundingBoxAscent,
                height:glyph.actualBoundingBoxAscent+glyph.actualBoundingBoxDescent};
            }));
          }
          const screen = await createScreen(document.querySelector('main'), {view:publication,width:innerWidth,height:innerHeight}, () => false);
          await new Promise(requestAnimationFrame);
          await new Promise(requestAnimationFrame);
          window.ticketOverflow = overflow; window.ticketWords = words; window.ticketRows = Array.from(rows.values());
          window.closeScreen = () => screen.destroy();
        } catch (error) {window.ticketError = String(error);}
      ` });
      await page.waitForFunction(() => 'ticketWords' in window || 'ticketError' in window);
      const result = await page.evaluate(() => ({
        error: Reflect.get(window, 'ticketError') as string | undefined,
        rows: Reflect.get(window, 'ticketRows') as string[][],
        words: Reflect.get(window, 'ticketWords') as {value:string;left:number;right:number;top:number;bottom:number;font:string;height:number}[] | undefined,
      }));
      expect(result.error).toBeUndefined();
      const words = result.words ?? [];
      const route = words.filter(word => word.height === 110);
      const complete = (row:string[]) => row.filter(word => word !== '→').join(' ');
      expect(result.rows.some(row => complete(row) === 'Chop satay Grill satay Chop cucumber Plate Serve' && row.filter(w=>w==='→').length === 4)).toBe(true);
      expect(result.rows.some(row => complete(row) === 'Cook rice Chop chicken & cucumber Plate Serve')).toBe(true);
      for (const word of route) {
        expect(word.font).toContain('21px');
        expect(word.left).toBeGreaterThanOrEqual(8);
        expect(word.right).toBeLessThanOrEqual((mode === 'versus' ? 670 : 440) - 8);
        expect(word.top).toBeGreaterThanOrEqual(0);
        expect(word.bottom).toBeLessThanOrEqual(110 - 5);
      }
      if (mode === 'tutorial') {
        const rail = page.locator('.tr-tutorial-rail');
        await expect(rail.locator('.tr-tutorial-route').count()).resolves.toBe(1);
        const ticket = await rail.locator('.tr-tutorial-route').boundingBox(), panel = await rail.boundingBox();
        if (!ticket || !panel) throw Error('Missing visible tutorial ticket');
        expect(ticket.x).toBeGreaterThanOrEqual(panel.x);
        expect(ticket.x + ticket.width).toBeLessThanOrEqual(panel.x + panel.width);
        const lessons = await rail.locator('ol').boundingBox();
        const hint = await rail.locator('.tr-tutorial-hint').boundingBox();
        if (!hint || !lessons) throw Error('Missing tutorial lessons or skip hint');
        expect(ticket.y + ticket.height).toBeLessThanOrEqual(lessons.y);
        expect(hint.y + hint.height).toBeLessThanOrEqual(panel.y + panel.height);
      } else {
        const titles = words.filter(word => word.font.includes('34px')).map(word => word.value);
        expect(titles).toEqual(mode === 'first-shift' ? Array(3).fill('Chicken rice') : mode === 'versus' ? ['Chicken rice','Chicken rice'] : ['Satay','Rojak','Chicken rice']);
        expect(words.filter(word => /^0[1-3]$/.test(word.value))).toHaveLength(mode === 'versus' ? 2 : 3);
      }
      if (mode === 'pasar-rojak-night') expect(requested.some(url => url.includes('tabao-rush-level-pasar-rojak-night-full.'))).toBe(true);
      const screenshot = await page.screenshot();
      if (mode === 'versus') {
        const ownership = await page.evaluate(async ({image, starts, top}) => {
          const queues = Reflect.get(window,'teamQueues') as {total:number;max:number;cooks:number}[];
          const colours = Reflect.get(window,'teamColours') as string[];
          const overflow = Reflect.get(window,'ticketOverflow') as string[][];
          const bitmap = new Image(); bitmap.src = 'data:image/png;base64,' + image; await bitmap.decode();
          const canvas = document.createElement('canvas'); canvas.width = innerWidth; canvas.height = innerHeight;
          const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Missing screen pixel reader');
          ctx.drawImage(bitmap,0,0);
          // Sample each card’s upper team border below its own kitchen.
          const borders = starts.map(left => {
            const rgba = ctx.getImageData(Math.round((left+55)*innerWidth/1920),Math.round((top+3)*innerWidth/1920),1,1).data;
            return '#' + Array.from(rgba.slice(0,3), c=>c.toString(16).padStart(2,'0')).join('');
          });
          const bands = Reflect.get(window,'captionBands') as {left:number;top:number;width:number;height:number}[];
          const scale = innerWidth / 1920;
          const inks = starts.flatMap(left => bands.map(band => {
            const {data} = ctx.getImageData(Math.round((left+band.left)*scale),Math.round((top+band.top)*scale),
              Math.ceil(band.width*scale),Math.ceil(band.height*scale));
            let ink = 0;
            for (let i=0;i<data.length;i+=4) if (Number(data[i])<100 && Number(data[i+1])<100 && Number(data[i+2])<100) ink++;
            return ink;
          }));
          return {queues,colours:colours.map(c=>c.toLowerCase()),overflow,borders,inks};
        },{image:screenshot.toString('base64'),starts:[cardPosition(true,0,0),cardPosition(true,1,0)],top:cardLayout(true).y});
        expect(ownership.queues).toEqual(Array(2).fill({total:5,max:5,cooks:4}));
        expect(ownership.borders).toEqual(ownership.colours);
        expect(ownership.inks).toHaveLength(10);
        for (const pixels of ownership.inks) expect(pixels).toBeGreaterThan(12);
        expect(ownership.overflow).toEqual(ownership.colours.map(colour=>['+4',colour]));
      }
      const evidence = process.env.KAKI_EVIDENCE_DIR;
      if (evidence) {
        await mkdir(evidence, { recursive: true });
        await writeFile(join(evidence, mode + '-' + String(width) + '.png'), screenshot);
      }
      await page.evaluate(() => { (Reflect.get(window, 'closeScreen') as () => void)(); });
      await page.close();
    }
  } finally { await browser.close(); await server.close(); }
}, 120000);
