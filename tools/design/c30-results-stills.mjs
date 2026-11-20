// PLAT-022 CTRL-005: rendered layout fixtures, not real match evidence.
// Run from the repo root: node tools/design/c30-results-stills.mjs
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
const require = createRequire(new URL('../../apps/web/package.json', import.meta.url));
const viteModule = /** @type {unknown} */ (await import(require.resolve('vite')));
const { build } = /** @type {typeof import('../../apps/web/node_modules/vite/dist/node/index.js')} */ (viteModule);
/** @typedef {typeof import('../../apps/web/node_modules/@preact/preset-vite').default} PreactPreset */
const presetModule = /** @type {unknown} */ (await import(require.resolve('@preact/preset-vite')));
const preset = /** @type {{default: PreactPreset | {default: PreactPreset}}} */ (presetModule);
const preact = typeof preset.default === 'function' ? preset.default : preset.default.default;
/** @param {string} relative */
const path = relative => fileURLToPath(new URL(relative, import.meta.url));
const src = path('../../apps/web/src/');
const entry = `${src}c30-stills-fixture.tsx`;
const out = path('../../uat/evidence/C-30-phone-results-fit/round5-stills/');
const built = await build({ configFile: false, define: { 'import.meta.env.DEV': 'false' }, plugins: [preact(), {
  name: 'c30-stills',
  resolveId: /** @param {string} id */ id => id === entry ? id : undefined,
  /** @param {string} id */
  load(id) {
    if (id === entry) return `import {render} from 'preact'; import {PhonePage} from '${src}phone-route.tsx'; render(<PhonePage/>,document.body);`;
    if (id.endsWith('/phone-browser.ts')) return 'export const phoneBrowserDependencies = () => ({});';
    if (id.endsWith('/phone-demo.ts')) return 'export const phoneDemo = () => null;';
    if (id !== `${src}phone.ts`) return;
    return `let presentView;
      const view = {connected:true,seat:1,name:'Cloud Noodle',colour:'var(--ka-seat-1)',leader:true,
        phase:'results',theme:'console',title:'',detail:'',picker:{screen:'start',reason:null},
        resultStats:[{label:'Place',value:'=1st'},{label:'Score',value:999999},{label:'Best',value:999999}],
        teamSetup:{screen:'choice',enabled:false,teamsOffered:true}};
      window.draw = (leader,teamsOffered=true,screen='results') => presentView({...view,leader,seat:leader?1:2,
        phase:screen === 'results'?'results':'lobby',rejoinSeats:screen === 'rejoin'?[{seat:1,colour:0,name:'Cloud Noodle'}]:undefined,
        picker:screen === 'lobby'?null:view.picker,teamSetup:{...view.teamSetup,teamsOffered}});
      export const phoneView = () => view;
      export const phoneController = () => null;
      export const offersTeamChoice = v => v.leader && v.teamSetup?.screen === 'choice' && v.teamSetup.teamsOffered;
      export const createPhone = (_d,_c,present) => {presentView=present;present(view);window.resultsReady=true;return {stop(){}};};`;
  },
}], build: { write:false, minify:false, lib:{entry,formats:['es']}, rolldownOptions:{output:{codeSplitting:false}} } });
const output = Array.isArray(built) ? built[0] : built;
if (!output || !('output' in output)) throw new Error('Missing fixture output');
const chunk = output.output.find(item => item.type === 'chunk');
if (!chunk) throw new Error('Missing fixture code');
await mkdir(out, { recursive:true });
const browser = await chromium.launch({ headless:true });
try {
  const page = await browser.newPage({viewport:{width:667,height:375}});
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const file of ['../../packages/ui/tokens.css','../../apps/web/src/style.css','../../apps/web/src/team-setup.css']) {
    await page.addStyleTag({content:await readFile(path(file),'utf8')});
  }
  for (const asset of output.output) if (asset.type === 'asset' && asset.fileName.endsWith('.css')) await page.addStyleTag({content:String(asset.source)});
  await page.addScriptTag({type:'module',content:chunk.code});
  await page.waitForFunction(() => Reflect.get(window,'resultsReady') === true);
  /** @param {boolean} leader @param {boolean} [teamsOffered] @param {string} [screen] */
  const draw = async (leader,teamsOffered=true,screen='results') => {
    await page.evaluate(args => {
      const candidate = /** @type {unknown} */ (Reflect.get(window,'draw'));
      const draw = /** @type {(leader:boolean, teamsOffered:boolean, screen:string) => void} */ (candidate);
      draw(...args);
    }, /** @type {[boolean,boolean,string]} */ ([leader,teamsOffered,screen]));
    await page.locator(screen === 'rejoin'?'.rejoin-choice':screen === 'lobby'?'.phone-lobby':'.phone-results').first().waitFor();
  };
  /** @param {string} name */
  const shot = async name => {
    await page.waitForFunction(() => document.querySelector('.phone-page')?.getBoundingClientRect().height === innerHeight);
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all(document.getAnimations().map(a => a.finished.catch(() => undefined))); });
    await page.screenshot({path:`${out}${name}.png`});
  };
  for (const [width,height] of /** @type {[number,number][]} */ ([[667,375],[932,430]])) {
    await page.setViewportSize({width,height});
    for (const leader of [true,false]) {
      await draw(leader);
      await shot(`${String(width)}x${String(height)}-${leader?'leader':'watcher'}`);
    }
    await draw(true,false);
    await shot(`${String(width)}x${String(height)}-leader-no-teams`);
  }
  await page.setViewportSize({width:667,height:375});
  await draw(true);
  await shot('rotation-before-results');
  await draw(true,true,'rejoin');
  await page.setViewportSize({width:390,height:844});
  await page.waitForFunction(() => innerHeight === 844);
  await draw(true,true,'lobby');
  await draw(true);
  await shot('rotation-667x375-to-390x844-results');
} finally { await browser.close(); }
