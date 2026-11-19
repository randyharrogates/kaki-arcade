import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import { expect, it } from 'vitest';

it('PLAT-025 RZ-012 renders team chips, ordered halves, awards and generic phone badges; omits them in free-for-all', async () => {
  // Reuse the web app's installed bundler without adding a game dependency.
  const vitePath = createRequire(resolve('apps/web/package.json')).resolve('vite');
  const { build } = await import(vitePath) as { build: (options: unknown) => Promise<{ output: { type: string; code: string }[] } | { output: { type: string; code: string }[] }[]> };
  const fixture = resolve('games/rabakz/host/team-chips-fixture.ts');
  const bundle = await build({ configFile: false, esbuild: { jsx: 'automatic', jsxImportSource: 'preact' }, build: { write: false, minify: false, target: 'esnext',
    lib: { entry: fixture, formats: ['es'], name: 'fixture' } }, plugins: [{
    name: 'team-chips-fixture', resolveId: (id: string) => id === fixture ? id : undefined,
    load(id: string) {
      if (id !== fixture) return;
      return `import {h,render} from 'preact';
        import {ControllerShell} from '${resolve('packages/controller-kit/src/shell.ts')}';
        import {RabakzScreen} from '${resolve('games/rabakz/host/Screen.tsx')}';
        import {scenario} from '${resolve('games/rabakz/host/scenarios.ts')}';
        import {rabakz} from '${resolve('games/rabakz/src/index.ts')}';
        window.draw = (teams,phase,phone=false,phoneTeam=0) => {
          const s=scenario(teams?'reveal-teams':'reveal-one-winner');
          const state={...s,phase,wrong:[1],players:s.players.map((p,i)=>({...p,streak:3,gained:i===0?150:0,pick:i<2?1:null}))};
          const view={...rabakz.publicView(state),finalRound:false,teamAwards:teams?[150,0]:undefined,winners:phase==='reveal'?[s.players[0].info]:[]};
          const player=s.players[phoneTeam];
          const privateView=rabakz.privateView(state,player.info.id);
          render(phone?h(ControllerShell,{seat:player.info.seat,name:player.info.name,link:'connected',badge:privateView.headerBadge}):
            h(RabakzScreen,{view,width:innerWidth,height:innerHeight,reduced:true}),document.body);
        };`;
    },
  }] });
  // Vite returns one output per format; this build asks for one.
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output) throw new Error('Missing fixture');
  const chunk = output.output.find(item => item.type === 'chunk');
  if (!chunk) throw new Error('Missing fixture');
  const css = (await Promise.all(['packages/ui/tokens.css', 'packages/controller-kit/src/shell.css', 'games/rabakz/host/screen.css'].map(path => readFile(path, 'utf8')))).join('\n');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setContent('<html style="height:100%"><body style="margin:0;height:100%"></body></html>');
    await page.addStyleTag({ content: css });
    await page.addScriptTag({ type: 'module', content: chunk.code });
    await page.waitForFunction(() => Reflect.has(window, 'draw'));
    const draw = (teams: boolean, phase: string, phone = false, phoneTeam = 0) => page.evaluate(([teams, phase, phone, phoneTeam]) => {
      const render = Reflect.get(window, 'draw') as (teams: boolean, phase: string, phone: boolean, phoneTeam: number) => void;
      render(Boolean(teams), String(phase), Boolean(phone), Number(phoneTeam));
    }, [teams, phase, phone, phoneTeam]);
    for (const phase of ['question', 'reveal', 'scoreboard']) {
      await draw(true, phase);
      if (phase !== 'scoreboard') {
        expect(await page.locator('.rz-answered-team > header .rz-team-chip').allTextContents()).toEqual(['Red team', 'Blue team']);
        expect(await page.locator('.rz-team-player .rz-team-chip').count()).toBe(8);
      } else expect(await page.locator('.rz-team-panel .rz-team-chip').count()).toBe(2);
      if (phase === 'reveal') {
        expect(await page.locator('.rz-outcome').innerText()).toContain('Streak 3 · +50 bonus · +150 to Red team');
        expect(await page.locator('.rz-outcome .rz-team-chip').innerText()).toBe('Red team');
      }
      await draw(false, phase);
      expect(await page.locator('.rz-team-chip').count()).toBe(0);
    }
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await draw(true, 'question');
      const bounds = await page.locator('.rz-answered-team').evaluateAll(elements => elements.map(el => {
        const r = el.getBoundingClientRect();
        const members = Array.from(el.querySelectorAll('.rz-team-player'), p => p.getBoundingClientRect());
        return { left: r.left, right: r.right, bottom: r.bottom, memberBottom: Math.max(...members.map(p => p.bottom)) };
      }));
      expect(bounds[0]?.right).toBeLessThan(bounds[1]?.left ?? 0);
      expect(bounds.every(b => b.memberBottom <= b.bottom && b.bottom <= height)).toBe(true);
    }
    await page.setViewportSize({ width: 844, height: 390 });
    for (const team of [0, 1]) for (const phase of ['question', 'reveal', 'scoreboard', 'final', 'over']) {
      await draw(true, phase, true, team);
      expect(await page.locator('.ka-controller-header .ka-controller-badge').innerText()).toBe(team === 0 ? 'Red team' : 'Blue team');
      expect(await page.locator('.ka-controller-badge').evaluate(el => ({ height: el.getBoundingClientRect().height, size: getComputedStyle(el).fontSize }))).toEqual({ height: 34, size: '21px' });
      await draw(false, phase, true);
      expect(await page.locator('.ka-controller-badge').count()).toBe(0);
    }
  } finally { await browser.close(); }
}, 120000);
