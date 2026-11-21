import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import preact from '@preact/preset-vite';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('PLAT-022 CTRL-005 D-312 Results content and controls fit supported phone viewports', async () => {
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./phone-results-fit-fixture.tsx');
  const phone = path('./phone.ts');
  const built = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), {
    name: 'phone-results-fit-fixture',
    resolveId: id => id === entry ? id : undefined,
    load(id) {
      if (id === entry) return `import {render} from 'preact'; import {PhonePage} from '${path('./phone-route.tsx')}'; render(<PhonePage/>,document.body);`;
      if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
      if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
      if (id !== phone) return;
      return `let presentView;
        const view = {connected:true,seat:1,name:'Cloud Noodle',colour:'var(--ka-seat-1)',leader:true,
          phase:'results',theme:'console',title:'',detail:'',picker:{screen:'start',reason:null},
          resultStats:[],teamSetup:{screen:'choice',enabled:false,teamsOffered:true}};
        window.draw = (game,leader,teams,starting,teamsOffered) => presentView({...view,leader,seat:leader?1:2,
          picker:{screen:starting?'starting':'start',reason:null},
          teamSetup:{...view.teamSetup,enabled:teams,teamsOffered},
          resultStats:[{label:'Place',value:'=1st'},{label:'Score',value:999999},
            ...(game === 'peek-poker'?[{label:'Best',value:999999}]:[])]});
        export const phoneView = () => view;
        export const phoneController = () => null;
        export const offersTeamChoice = v => v.leader && v.teamSetup?.screen === 'choice' && v.teamSetup.teamsOffered;
        export const createPhone = (_deps,_code,present) => {presentView=present;present(view);window.resultsReady=true;return {stop(){}};};`;
    },
  }], build: { write: false, minify: false, lib: { entry, formats: ['es'] }, rolldownOptions: { output: { codeSplitting: false } } } });
  const output = Array.isArray(built) ? built[0] : built;
  if (!output || !('output' in output)) throw new Error('Missing Results bundle');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing Results code');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const file of ['../../../packages/ui/tokens.css', './style.css', './team-setup.css']) {
      await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
    }
    for (const asset of output.output) {
      if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({ content: String(asset.source) });
    }
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => Reflect.get(window, 'resultsReady') === true);
    const failures: string[] = [];
    for (const [width, height] of [[667, 375], [844, 390], [932, 430], [390, 844]] as const) {
      await page.setViewportSize({ width, height });
      // The page measures its height on the viewport's resize event; wait for it rather than measure mid-resize.
      await page.waitForFunction(h => Math.abs((document.querySelector('.phone-page')?.getBoundingClientRect().height ?? 0) - h) < 1, height);
      for (const game of ['peek-poker', 'rabakz']) for (const leader of [true, false]) for (const teams of [false, true]) for (const starting of [false, true]) for (const teamsOffered of leader ? [true, false] : [true]) {
        await page.evaluate(args => {
          (Reflect.get(window, 'draw') as (game: string, leader: boolean, teams: boolean, starting: boolean, teamsOffered: boolean) => void)(...args);
        }, [game, leader, teams, starting, teamsOffered] as const);
        const context = `${game} ${String(width)}x${String(height)} leader=${String(leader)} teams=${String(teams)} starting=${String(starting)} teamsOffered=${String(teamsOffered)}`;
        try {
          await expect.poll(() => page.locator('.phone-results p').count(), { message: context }).toBe(game === 'peek-poker' ? 4 : 3);
          await expect.poll(() => page.locator('.phone-page button').allTextContents(), { message: context }).toEqual(leader
            ? ['Leave', ...(teamsOffered ? ['Teams offTeams on ✓'] : [])] // D-352/D-355: Play again, Back and Continue are Circle/Cross on the menu controller
            : ['Leave']);
          expect(await page.locator('.phone-page button').evaluateAll(nodes => nodes.flatMap(node => {
            const r = node.getBoundingClientRect();
            return r.height >= 55 && r.width >= 55 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
              node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight ? [] : [node.textContent];
          })), context).toEqual([]);
          // Check every ancestor that could clip a control, and all the visible copy.
          // A display heading has line-height 1 and visible font ink overflow. Its
          // scrollHeight can exceed its line box without clipping; ancestors still
          // enforce containment, including any ink that reaches a clipping edge.
          await page.locator('.phone-page, .phone-page > .overlap, .phone-page > .overlap > .incoming, .phone-results-picker, .phone-results, .phone-results > *').evaluateAll(nodes => nodes.flatMap(node => {
            const r = node.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight &&
              node.scrollWidth <= node.clientWidth + 1 &&
              (node.tagName === 'H2' && getComputedStyle(node).overflowY === 'visible' || node.scrollHeight <= node.clientHeight + 1) ? [] :
              [{ element: node.getAttribute('class') ?? node.tagName, top: r.top, bottom: r.bottom,
                height: r.height, scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }];
          })).then(found => { if (found.length) throw new Error(`${context}: ${JSON.stringify(found)}`); });
          expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight && document.documentElement.scrollWidth <= innerWidth), context).toBe(true);
        } catch (error) {
          failures.push(`${context}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }
    expect(failures, failures.join('\n\n')).toEqual([]);
  } finally { await browser.close(); }
}, 120000);
