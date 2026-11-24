import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { chromium } from 'playwright';
import { build } from 'vite';

it('PLAT-024 / CTRL-009 keeps board 3 controls absent through 24 phone updates and passes the lead to the first phone (D-231)', async () => {
  const source = (name: string) => fileURLToPath(new URL(name, import.meta.url));
  const fixture = source('./c12-dom-fixture.tsx');
  const bundle = await build({ configFile: false, define: { 'import.meta.env.KAKI_JOIN_ORIGIN': JSON.stringify('') }, build: { target: 'esnext', write: false, minify: false, lib: { entry: fixture, formats: ['es'], name: 'fixture' }, rolldownOptions: { output: { codeSplitting: false } } }, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' }, plugins: [{
    name: 'host-keyboard-dom-fixture',
    resolveId(id) { return id === fixture ? id : undefined; },
    async load(id) {
      if (id === source('./host.ts')) return (await readFile(id, 'utf8')).replace('export function createHost(', 'function fixtureHost(') + `\nexport function createHost(...args) { const host = fixtureHost(...args); window.mountedHost = host; return host; }`;
      // Setup needs the real metadata, without loading a game's content bank or renderer.
      if (id === source('./game-registry.ts')) return `
        import { meta as tabao } from '${source('../../../games/tabao-rush/src/meta.ts')}';
        import { meta as poker } from '${source('../../../games/peek-poker/src/meta.ts')}';
        import { meta as rabakz } from '${source('../../../games/rabakz/src/meta.ts')}';
        export const gameMetas = [tabao, poker, rabakz];
        export const sessionRegistrations = {};
        export const loadGame = async () => { throw new Error("No fixture game session"); };
        export const validGameSelection = () => false;
      `;
      if (id === source('./browser.ts')) return `
        export function browserDependencies() {
          return {
            clock: { now: () => Date.now(), schedule: (fn, ms) => setTimeout(fn, ms), cancel: timer => clearTimeout(timer) },
            storage: { getItem: () => null, setItem() {}, removeItem() {} },
            mintToken: () => crypto.randomUUID(),
            dial: async (_, callbacks) => {
              window.phoneCallbacks = callbacks;
              return { credentials: { code: 'H7KQ9MXR', hostToken: 'a'.repeat(32) }, reopened: false, stop() {} };
            }
          };
        }
      `;
      if (id !== fixture) return;
      return `
        import { render } from 'preact';
        import { gamepadPoll } from '${source('./gamepad-poll.ts')}';
        import { Results } from '${source('./results.tsx')}';
        import { createHost } from '${source('./host.ts')}';
        import { GamePicker } from '${source('./picker-route.tsx')}';
        import { TeamSetup } from '${source('./team-setup-route.tsx')}';
        import { isLocalSeat } from '@kaki/platform';
        import { localPlayer } from '${source('./local-player.ts')}';
        import { browserDependencies } from '${source('./browser.ts')}';
        import { hostKeyboardControls } from '${source('./host-keyboard.ts')}';
        import { HostLobby } from '${source('./host-route.tsx')}';
        let pads = [];
        Object.defineProperty(navigator, 'getGamepads', { value: () => pads });
        const root = document.createElement('div'); document.body.append(root);
        render(<HostLobby/>, root);
        const settle = () => new Promise(resolve => setTimeout(resolve, 250));
        const key = (key, code = key) => window.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }));
        window.__step = 'rendered'; await settle();
        key('Enter'); await settle();
        const emptyHint = !document.querySelector('.lobby .host-hints')?.textContent.includes('Enter:');
        pads = [{ index: 0, mapping: 'standard', axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }];
        window.dispatchEvent(new Event('gamepadconnected'));
        await settle();
        const padHint = document.querySelector('.host-pad-hint')?.textContent;
        const zeroStaysLobby = !!document.querySelector('.lobby') && !document.querySelector('.picker-screen');
        key('j', 'KeyJ'); await settle(); window.__step = 'joined';
        const hintJoined = document.querySelector('.lobby .host-hints')?.textContent.includes('L: leave');
        pads = [{ index: 0, mapping: 'standard', axes: [0, 0], buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 9 })) }];
        await settle(); await settle();
        pads[0].buttons[9].pressed = false;
        const sharedSeat = document.querySelectorAll('.seat[data-empty="false"]').length === 1;

        for (const name of ['Phone One', 'Phone Two']) {
          window.phoneCallbacks.peer(name, { sendHost: () => true, bindIdentity() {}, close() {} });
          window.phoneCallbacks.control(name, { v: 1, t: 'hello', name });
        }
        await settle();
        window.__settingsFocus = !document.activeElement.matches('.settings-hint');
        window.phoneCallbacks.control('Phone One', {v:1,t:'set-name',name:'WWWWWWWWWWWW'});
        for (let i=0;i<5;i++) {
          const id='extra'+i;
          window.phoneCallbacks.peer(id, {sendHost:()=>true,bindIdentity(){},close(){}});
          window.phoneCallbacks.control(id,{v:1,t:'hello',name:id});
        }
        await settle(); await settle();
        key('l','KeyL'); await settle();
        // Replace the departed keyboard seat with an eighth phone.
        window.phoneCallbacks.peer('extra5', {sendHost:()=>true,bindIdentity(){},close(){}});
        window.phoneCallbacks.control('extra5', {v:1,t:'hello',name:'extra5'});
        await settle(); await settle();
        window.__settingsBounds = [];
        window.__settingsClearance = [];
        let settingsHintCopy;
        for (const hintState of ['no-pad', 'pad', 'pad-overflow', 'keyboard']) {
          if (hintState === 'keyboard') {
            window.phoneCallbacks.control('extra5', {v:1,t:'leave'});
            key('j','KeyJ'); await settle();
          }
          pads = hintState === 'no-pad' ? [] : [{ index: 0, mapping: 'standard', axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }];
          window.dispatchEvent(new Event(hintState === 'no-pad' ? 'gamepaddisconnected' : 'gamepadconnected'));
          await settle(); await settle();
          // Test-only DOM insertion recreates the rejected pad row without changing product code.
          const liveHints = document.querySelector('.host-shell > .overlap > .incoming .lobby .host-hints');
          if (hintState === 'no-pad') settingsHintCopy = liveHints.querySelector('.settings-hint').cloneNode(true);
          if (hintState === 'pad-overflow') liveHints.insertBefore(settingsHintCopy, liveHints.querySelector('.host-pad-hint'));
          for (const width of hintState === 'pad-overflow' ? [1920] : [1920, 1280]) {
            await window.resizeTV(width);
            const scale = width / 1920;
            document.documentElement.style.setProperty('--screen-scale', String(scale));
            const lobby = [...document.querySelectorAll('.lobby')].find(el=>!el.closest('.outgoing'));
            const header = lobby.querySelector('header');
            const hints = lobby.querySelector('.host-hints');
            const count = lobby.querySelector('.player-count').getBoundingClientRect();
            const chip = header.querySelector('.ka-chip').getBoundingClientRect();
            const boxes = [...hints.children].map(node=>node.getBoundingClientRect());
            const oneLine = boxes.every((r,i)=>Math.abs(r.top-boxes[0].top)<=0.5 && r.height <= parseFloat(getComputedStyle(hints.children[i]).lineHeight)*scale+0.5);
            // Header is the board content box: its right edge leaves the 55 px safe margin.
            const fits = count.right <= header.getBoundingClientRect().right + 0.5
              && hints.getBoundingClientRect().left >= chip.right + 21*scale - 0.5
              && hints.scrollWidth <= hints.clientWidth + 0.5;
            if (hintState === 'pad-overflow') { window.__settingsOverflowFits = fits && oneLine; continue; }
            const expected = hintState === 'pad' ? !hints.textContent.includes('S: settings') && !!hints.querySelector('.host-pad-hint')
              : hints.textContent.includes('S: settings') && hints.textContent.includes(hintState === 'keyboard' ? 'L: leave' : 'J: join from this keyboard');
            const leader = [...lobby.querySelectorAll('.nickname')].some(node=>node.textContent==='WWWWWWWWWWWW');
            window.__settingsBounds.push(fits && oneLine && expected && leader && parseFloat(getComputedStyle(hints).fontSize)===34 && lobby.querySelectorAll('.seat[data-empty="false"]').length===8);
            window.__settingsClearance.push({width, hintState, countRight:count.right, contentRight:header.getBoundingClientRect().right});
          }
          if (hintState === 'pad-overflow') settingsHintCopy.remove();
        }
        key('l','KeyL'); await settle();
        pads = []; window.dispatchEvent(new Event('gamepaddisconnected')); await settle();
        for (let i=0;i<6;i++) window.phoneCallbacks.control('extra'+i,{v:1,t:'leave'});
        window.phoneCallbacks.control('Phone One',{v:1,t:'set-name',name:'Phone One'});
        await window.resizeTV(1920);
        document.documentElement.style.setProperty('--screen-scale', '1');
        await settle(); await settle();
        window.__settingsKeys = true;
        for (let round = 0; round < 2; round++) {
          key('l','KeyL'); await settle();
          document.activeElement.blur();
          window.phoneCallbacks.control('Phone One', {v:1,t:'action',rev:0,viewRev:0,data:{control:'console-settings-open'}});
          await settle();
          window.__settingsKeys &&= document.activeElement.textContent === 'Back to lobby';
          const surface = document.querySelector('.settings-screen:not([inert])');
          const controls = surface.querySelectorAll('button, select');
          controls[controls.length-1].focus();
          await window.pressTV('Tab');
          window.__settingsKeys &&= !document.activeElement.closest('.lobby, .room-code-chip-layer');
          window.__settingsKeys &&= document.querySelector('.lobby').inert;
          // The chip layer only renders during play; its wrapper is the lock, so a layer created later is inert too.
          const codeLayer = document.querySelector('.room-code-lock');
          window.__settingsKeys &&= !!codeLayer?.closest('[inert]');
          const lateControl = document.createElement('button');
          codeLayer?.append(lateControl);
          window.__settingsKeys &&= !!lateControl.closest('[inert]') && !hostKeyboardControls().includes(lateControl);
          lateControl.remove();
          document.activeElement.blur();
          key('Enter'); key('j','KeyJ'); await settle();
          window.__settingsKeys &&= window.mountedHost.picker.screen === 'lobby' && window.mountedHost.room.players.length === 2;
          // Escape must also work with focus on body.
          key('Escape'); await settle();
          window.__settingsKeys &&= document.activeElement === document.querySelector('.lobby:not([inert])') && !hostKeyboardControls().includes(document.activeElement);
          await window.pressTV('j'); await settle();
          window.__settingsKeys &&= window.mountedHost.picker.screen === 'lobby' && window.mountedHost.room.players.length === 3;
        }
        // Exercise the portal target after a complete picker round trip, without focus resets.
        key('Enter'); await settle(); await settle();
        key('Escape'); await settle(); await settle();
        window.__settingsPortal = !!document.querySelector('.lobby:not([inert]) .settings-hint');
        window.__step = 'phones'; key('Enter'); await new Promise(resolve => setTimeout(resolve, 250));
        // Screen crossfades last 377 ms; outgoing hints remain painted but are inert/aria-hidden.
        const currentHint = () => [...document.querySelectorAll('.picker-screen .host-hints')].find(node => !node.closest('.outgoing, [aria-hidden="true"], [inert]'))?.textContent;
        for (let attempt = 0; attempt < 20 && currentHint() === undefined; attempt++) await settle();
        // Phones take leadership when present. Render keyboard-copy coverage with a
        // local-leader room, using the real mounted picker's state and setup.
        const keyboardRoot = document.createElement('div');
        const keyboardRoom = () => ({ ...window.mountedHost.room, leader: window.mountedHost.room.players.find(isLocalSeat)?.seat });
        const hintSeparators = [];
        const keyboardHint = async () => {
          document.body.append(keyboardRoot);
          render(<GamePicker state={window.mountedHost.picker} room={keyboardRoom()} setup={window.mountedHost.teamSetup} localDevice="keyboard"/>, keyboardRoot);
          await settle();
          const spans = [...keyboardRoot.querySelectorAll('.host-hints span')];
          hintSeparators.push(spans.length > 1 && (window.mountedHost.picker.screen !== 'picker' ||
            spans.filter(span => getComputedStyle(span, '::after').content.includes('·')).length === 2) && spans.every((span, index) => {
            const content = getComputedStyle(span, '::after').content;
            const next = spans[index + 1];
            const box = span.getBoundingClientRect(), following = next?.getBoundingClientRect();
            const sameRow = !!following && box.top < following.bottom && following.top < box.bottom;
            return sameRow ? content.includes('·') : ['none', 'normal', '""'].includes(content);
          }));
          const hint = keyboardRoot.querySelector('.host-hints')?.textContent;
          render(null, keyboardRoot);
          keyboardRoot.remove();
          return hint;
        };
        const pickerHint = await keyboardHint();
        key('Enter'); await new Promise(resolve => setTimeout(resolve, 50));
        const bands = [...document.querySelectorAll('.picker-screen header > .overlap > .incoming, .picker-screen header > .overlap > .outgoing')];
        const equalHeaderBands = bands.length === 2 && Math.abs(bands[0].getBoundingClientRect().height - bands[1].getBoundingClientRect().height) <= 0.5;
        await settle(); await settle(); key('Escape'); await settle(); await settle();
        key('ArrowRight'); await new Promise(resolve => setTimeout(resolve, 250)); key('Enter'); await settle();
        const startHint = await keyboardHint();
        key('Escape'); await settle(); key('ArrowRight'); await settle(); key('Enter'); await settle();
        const teamsHint = await keyboardHint();
        key('t', 'KeyT'); await settle();
        // Enter acts on the focused settings row; move past fields and Teams to Start.
        for (let row = 0; row < (window.mountedHost.teamSetup.settings?.fields.length ?? 0) + 1; row++) { key('ArrowDown'); await settle(); }
        key('Enter'); await settle();
        if (!document.querySelector('.team-screen') || window.mountedHost.teamSetup?.screen !== 'teams') throw new Error('Keyboard navigation did not reach teams');
        render(<TeamSetup setup={window.mountedHost.teamSetup} room={keyboardRoom()} game="Rabakz" localDevice="keyboard" start={() => {}}/>, keyboardRoot);
        const teamStatus = keyboardRoot.querySelector('.team-screen footer [role="status"]')?.textContent;
        const teamHint = keyboardRoot.querySelector('.team-keyboard-hints')?.textContent;
        render(null, keyboardRoot);
        key('Escape'); await settle(); key('ArrowLeft'); await settle(); key('Enter'); await settle();
        let stable = true;
        for (let update = 0; update < 24; update++) {
          window.phoneCallbacks.quality('Phone One', { quality: update % 2 ? 'weak' : 'good', path: 'direct', medianMs: update, p95Ms: update, loss: 0 });
          await settle();
          stable &&= document.querySelectorAll('.picker-controls, .lobby header button').length === 0;
        }
        const padHeading = document.querySelector('.picker-screen header .incoming h1')?.textContent;
        key('Escape'); await settle(); key('Escape'); await settle(); key('j', 'KeyJ');
        key('Enter'); await settle(); key('Enter'); await settle();
        const localHeading = document.querySelector('.picker-screen header .incoming h1')?.textContent;
        key('l', 'KeyL'); await settle();
        const phoneHeading = document.querySelector('.picker-screen header .incoming h1')?.textContent;
        // Keep HostLobby's real window listener installed alongside Results.
        const mounted = window.mountedHost;
        const resultRoot = document.createElement('div'); document.body.append(resultRoot);
        let integratedResults = true;
        for (const mode of ['Escape', 'Enter', 'pad']) {
          mounted.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
          render(<Results session={{ gameId: 'peek-poker', results: { players: [] } }} room={mounted.room} keyboard={true} again={() => mounted.playAgain()} back={() => mounted.returnToPicker()}/>, resultRoot);
          await settle(); document.activeElement?.blur();
          if (mode === 'pad') {
            const pad = { index: 0, mapping: 'standard', buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: i === 1 })) };
            for (const action of gamepadPoll([], [pad], 0, 'results')) if (action.type === 'key') key(action.key);
          } else key(mode);
          await settle();
          integratedResults &&= mounted.room.phase === 'lobby' && (mode === 'Enter' ? ['start', 'starting'].includes(mounted.picker.screen) : mounted.picker.screen === 'picker');
          render(null, resultRoot); await settle(); await settle();
          integratedResults &&= !!root.querySelector('.picker-screen');
        }
        resultRoot.remove();
        mounted.roomInput({ type: 'phase', phase: 'playing', allowRunningJoin: false });
        window.phoneCallbacks.state('expired'); mounted.sessionEvent({ type: 'picker' });
        await settle(); await settle();
        const closedHints = root.querySelector('.lobby-hints');
        const closedHintsHidden = !!closedHints && closedHints.hidden && getComputedStyle(closedHints).display === 'none' && root.textContent.includes('Create a new room');
        key('s','KeyS');
        window.phoneCallbacks.control('Phone One',{v:1,t:'action',rev:0,viewRev:0,data:{control:'console-settings-open'}});
        await settle();
        window.__closedSettings = !document.querySelector('.settings-screen:not([inert])');
        render(null, root); await settle();
        const resultsHost = createHost(browserDependencies(), () => {});
        await resultsHost.start();
        resultsHost.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
        let again = 0, back = 0;
        render(<Results session={{ gameId: 'peek-poker', results: { players: [] } }} room={{ players: [] }} keyboard={true} again={() => { again++; resultsHost.playAgain(); }} back={() => { back++; resultsHost.returnToPicker(); }}/>, root);
        await settle();
        const hints = root.querySelectorAll('.results-hints [role="button"]');
        const enter = node => node.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
        hints[1].focus(); enter(hints[1]);
        const focusedBack = back === 1 && again === 0 && resultsHost.room.phase === 'lobby' && resultsHost.picker.screen === 'picker';
        resultsHost.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
        hints[0].focus(); enter(hints[0]);
        const focusedAgain = back === 1 && again === 1 && resultsHost.room.phase === 'lobby' && resultsHost.picker.screen === 'start';
        resultsHost.sessionEvent({ type: 'results', results: { mode: 'players', players: [] } });
        hints[0].blur(); enter(window);
        const unfocusedAgain = again === 2 && resultsHost.room.phase === 'lobby' && resultsHost.picker.screen === 'start';
        resultsHost.joinLocal(localPlayer());
        render(<GamePicker state={{ ...resultsHost.picker, screen: 'start' }} room={resultsHost.room} localDevice="keyboard"/>, root);
        await settle();
        const keyboardHeading = root.querySelector('header .incoming h1')?.textContent;
        const localKeyboardHeading = keyboardHeading === resultsHost.room.players.find(player => player.seat === resultsHost.room.leader)?.name + ' starts with Enter';
        const longRoom = { ...resultsHost.room, players: resultsHost.room.players.map(player => ({ ...player, name: 'Abcdefghijkl' })) };
        render(<GamePicker state={{ ...resultsHost.picker, screen: 'start' }} room={longRoom} localDevice="controller"/>, root);
        await settle();
        const longHeading = root.querySelector('header .incoming h1');
        const headingRange = document.createRange(); headingRange.selectNodeContents(longHeading);
        const headingBox = headingRange.getBoundingClientRect();
        const longHeadingSafe = longHeading.title === 'Abcdefghijkl starts with ○' &&
          [...root.querySelectorAll('.host-hints span'), root.querySelector('.player-count')].every(node => {
            const box = node.getBoundingClientRect();
            return headingBox.bottom <= box.top && !(headingBox.left < box.right && headingBox.right > box.left && headingBox.top < box.bottom && headingBox.bottom > box.top);
          }) &&
          headingBox.left >= 55 && headingBox.right <= innerWidth - 55;
        // Expose real picker renders for the viewport safety matrix below.
        window.renderSafetyScreen = screen => render(<GamePicker state={{ ...resultsHost.picker, screen }} room={{ ...longRoom, players: longRoom.players.map(player => ({ ...player, name: 'WWWWWWWWWWWW', connectionId: 'phone-leader' })) }}/>, root);
        resultsHost.stop();
        window.hostKeyboardResult = { hintSeparators, localKeyboardHeading, closedHintsHidden, equalHeaderBands, integratedResults, longHeadingSafe, emptyHint, padHint, pickerHint, startHint, teamsHint, teamStatus, teamHint, stable, localHeading, phoneHeading, zeroStaysLobby, hintJoined, sharedSeat, padHeading, focusedBack, focusedAgain, unfocusedAgain };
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
    // Fail fast with the page's own error instead of waiting for a result that never comes.
    const errors: string[] = [];
    page.on('pageerror', error => { errors.push(error.message); });
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.route('http://localhost/', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }));
    await page.goto('http://localhost/');
    await page.addStyleTag({ content: await readFile(source('../../../packages/ui/tokens.css'), 'utf8') });
    await page.addStyleTag({ content: await readFile(source('./style.css'), 'utf8') });
    await page.addStyleTag({ content: await readFile(source('./settings-screen.css'), 'utf8') });
    await page.exposeFunction('pressTV', (key: string) => page.keyboard.press(key));
    await page.exposeFunction('resizeTV', (width: number) => page.setViewportSize({width, height: width * 9 / 16}));
    await page.addScriptTag({ type: 'module', content: chunk.code });
    // One long scenario (C-12 to C-13b); C-13b's Settings rounds add several seconds of fixed
    // 250 ms settles, so the harness wait is 45 s. A test-harness limit, not a PERFORMANCE.md budget.
    await page.waitForFunction(() => 'hostKeyboardResult' in window, undefined, { timeout: 45000 }).catch(async (error: unknown) => {
      const state = await page.evaluate(() => `step ${String(Reflect.get(window, '__step'))}; controls ${[...document.querySelectorAll('.host-shell button')].map(node => node.textContent).join(' | ')}`);
      throw new Error(`Fixture did not finish (${state}): ${errors.join('; ') || String(error)}`);
    });
    expect(await page.evaluate(() => Reflect.get(window, 'hostKeyboardResult') as unknown)).toEqual({
      hintSeparators: [true, true, true], localKeyboardHeading: true, closedHintsHidden: true, equalHeaderBands: true, integratedResults: true, longHeadingSafe: true, emptyHint: true, padHint: 'Start on a game pad: join', pickerHint: 'Left and Right: chooseEnter: selectEsc: back', startHint: 'Up/Down: focusLeft/Right: changeEnter: select/startEsc: back', teamsHint: 'Up/Down: focusLeft/Right: changeEnter: select/startEsc: backT: teams', teamStatus: 'Arrows: select / move · Enter: pick / drop / Start · Esc: drop / back', teamHint: 'Arrows: select / move · Enter: pick / drop / Start · Esc: drop / back',
      stable: true, focusedBack: true, focusedAgain: true, unfocusedAgain: true, zeroStaysLobby: true, hintJoined: true, sharedSeat: true, padHeading: 'Phone One starts with ○',
      localHeading: 'Phone One starts with ○', phoneHeading: 'Phone One starts with ○',
    });
    for (const viewport of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
      await page.setViewportSize(viewport);
      await page.evaluate(() => { document.documentElement.style.setProperty('--screen-scale', String(Math.min(innerWidth / 1920, innerHeight / 1080))); });
      for (const screen of ['picker', 'start']) {
        await page.evaluate(screen => { (Reflect.get(window, 'renderSafetyScreen') as (screen: string) => void)(screen); }, screen);
        await page.waitForFunction(screen => {
          const heading = document.querySelector('.picker-screen header .incoming h1')?.textContent ?? '';
          return screen === 'picker' ? heading === 'Pick a game' : / starts with (○|Enter)$/.test(heading);
        }, screen);
        // Wait for crossfade removal and the font fitter's layout effects.
        await page.waitForTimeout(600);
        const measurements = await page.evaluate(() => {
          const header = document.querySelector('.picker-screen header');
          const heading = header?.querySelector('.incoming h1');
          const count = header?.querySelector('.player-count');
          const hint = header?.querySelector('.host-hints');
          const stage = document.querySelector('.picker-stage');
          const side = header?.querySelector('.picker-header-side');
          if (!heading || !count || !hint || !stage || !side) throw new Error('Missing picker safety elements');
          const drawn = (node: Element) => {
            const range = document.createRange(); range.selectNodeContents(node);
            return range.getBoundingClientRect();
          };
          const h = drawn(heading), c = count.getBoundingClientRect(), k = hint.getBoundingClientRect();
          const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
          const margin = 55 * scale, gap = 21 * scale;
          const inside = (r: DOMRect) => r.left >= margin - 0.5 && r.top >= margin - 0.5 && r.right <= innerWidth - margin + 0.5 && r.bottom <= innerHeight - margin + 0.5;
          const start = header?.getAttribute('data-start') === 'true';
          const spans = [...hint.querySelectorAll('span')].map(node => node.getBoundingClientRect());
          return {
            headingSafe: inside(h), countSafe: inside(c), hintsSafe: spans.every(inside),
            countGap: start ? spans.every(r => c.right + gap <= r.left + 0.5 || c.bottom <= r.top) : k.top - c.bottom >= gap - 0.5,
            headingGap: start ? [c, ...spans].every(r => h.bottom <= r.top) : [c, k].every(r => h.right + gap <= r.left + 0.5),
            rightAligned: start ? Math.abs(Math.max(c.right, ...spans.map(r => r.right)) - side.getBoundingClientRect().right) <= 0.5 : Math.abs(k.right - c.right) <= 0.5,
            subtitleGap: (() => { const sub = header?.querySelector('.incoming p'); return !sub || drawn(sub).bottom + gap <= stage.getBoundingClientRect().top + 0.5; })(),
            stageTop: stage.getBoundingClientRect().top / scale,
          };
        });
        expect(measurements, `${screen} at ${String(viewport.width)}`).toMatchObject({ subtitleGap: true, headingSafe: true, countSafe: true, hintsSafe: true, countGap: true, headingGap: true, rightAligned: true });
        expect(measurements.stageTop).toBeCloseTo(264.2, 0); // Round 11: the 21 px inset now occupies real layout space.
      }
    }
    // Two TV sizes × three hint states (no pad; pad without a keyboard seat; keyboard seat).
    expect(await page.evaluate('window.__settingsBounds')).toEqual(Array.from({ length: 6 }, () => true));
    expect(await page.evaluate('window.__settingsOverflowFits')).toBe(false);
    expect(await page.evaluate('window.__settingsKeys')).toBe(true);
    for (const flag of ['__settingsFocus', '__settingsPortal', '__closedSettings']) expect(await page.evaluate(flag => Reflect.get(window, flag) === true, flag), flag).toBe(true);
  } finally { await browser.close(); }
}, 90000);
