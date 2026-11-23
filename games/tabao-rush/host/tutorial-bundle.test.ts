import { levelSelectFixture } from './level-select-fixture';
import { tutorialRingFixture } from './tutorial-ring-fixture';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';

// Match the DOM fixtures: each injects only its first ES chunk into the page.
const requireWeb = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
interface Chunk { type: string; fileName: string; modules?: Record<string, unknown> }
interface BuildOutput { output: Chunk[] }
const { build } = await import(pathToFileURL(requireWeb.resolve('vite')).href) as {
  build: (config: unknown) => Promise<BuildOutput | BuildOutput[] | { close: () => void }>;
};

it('TR-055 host rail fixture remains one injectable chunk', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, new URL('./', import.meta.url)));
  const entry = path('./tutorial-rail.fixture.ts');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'tutorial-rail-fixture', resolveId: (id: string) => id === entry ? id : undefined,
    load: (id: string) => id === entry ? `
      import {createTutorial} from '${path('./tutorial.ts')}';
      import {TUTORIAL_LEVEL} from '${path('../src/rules/tutorial.ts')}';
      const tutorial=createTutorial(document.body);
      window.draw=(step,localLeader)=>tutorial.update({phase:'tutorial',tutorial:{step,done:[]},level:TUTORIAL_LEVEL},innerWidth,innerHeight,localLeader);
    ` : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunks = output.output.filter(chunk => chunk.type === 'chunk');
  expect(chunks).toHaveLength(1);
}, 60000);

it('TR-055 web phone and TV fixture remains one injectable chunk', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, new URL('../../../apps/web/src/', import.meta.url)));
  const entry = path('./tutorial-dom.fixture.ts');
  const bundle = await build({ configFile: false, resolve: { alias: [{ find: /^preact$/, replacement: requireWeb.resolve('preact') }] }, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{ name: 'tutorial-dom', resolveId: (id: string) => id === entry ? id : undefined, load: (id: string) => id.endsWith('/phone-browser.ts') ? 'export const phoneBrowserDependencies = () => ({});' : id.endsWith('/phone-demo.ts') ? 'export const phoneDemo = () => null;' : id.endsWith('apps/web/src/controller-images.ts') ? 'export const preloadControllerImages = () => Promise.resolve({});' : id === entry ? `
    import {h,render} from 'preact';
    import {GameController} from '${path('./phone-route.tsx')}';
    import {tabaoRush} from '${path('../../../games/tabao-rush/src/rules/game.ts')}';
    import {tutorialKitchen} from '${path('../../../games/tabao-rush/src/rules/tutorial.ts')}';
    import {EMPTY_SETUP} from '${path('../../../packages/platform/src/game/settings.ts')}';
    import {createTutorial} from '${path('../../../games/tabao-rush/host/tutorial.ts')}';
    const players=[{id:'p1',seat:1,name:'Cook 1',colour:'seat-1'},{id:'p2',seat:2,name:'Cook 2',colour:'seat-2'}];
    const base=tutorialKitchen(tabaoRush.init(42,players,{}, {...EMPTY_SETUP,firstInRoom:true}));
    let tv;
    window.draw=(step,phone,leader=true,localLeader=false)=>{
      const state={...base,tutorial:{step,done:[]}};
      if(phone)render(h(GameController,{controller:{seat:1,name:'Cook 1',link:'connected',theme:'tabao-rush'},view:{connected:true,phase:'playing',leader,gameLayout:tabaoRush.controllerLayout(state,'p1'),gamePrivateView:null,picker:null},send:()=>{},sessionCommand:()=>{}}),document.body);
      else {tv??=createTutorial(document.body); tv.update(tabaoRush.publicView(state),innerWidth,innerHeight,localLeader);}
    };
  ` : undefined }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunks = output.output.filter(chunk => chunk.type === 'chunk');
  expect(chunks).toHaveLength(1);
}, 60000);

it('TR-055 web tutorial ring fixture remains one injectable chunk', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, new URL('../../../apps/web/src/tabao-tutorial-ring.dom.test.ts', import.meta.url)));
  const entry = path('./tutorial-ring.fixture.ts');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'tutorial-ring-fixture', resolveId: (id: string) => id === entry ? id : undefined,
    load: (id: string) => id === entry ? tutorialRingFixture(path) : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  expect(output.output.filter(chunk => chunk.type === 'chunk')).toHaveLength(1);
}, 60000);

it('TR-054 level-select TV and landscape phone fixture remains one injectable chunk', async () => {
  const path = (value: string) => fileURLToPath(new URL(value, import.meta.url));
  const entry = path('./level-select.fixture.ts');
  const bundle = await build({ configFile: false,
    resolve: { alias: [{ find: /^preact$/, replacement: requireWeb.resolve('preact') }] },
    build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{ name: 'level-select-fixture', resolveId: (id: string) => id === entry ? id : undefined, load: (id: string) => id === entry ? levelSelectFixture(path) : undefined }],
  });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  expect(output.output.filter(chunk => chunk.type === 'chunk')).toHaveLength(1);
}, 60000);
