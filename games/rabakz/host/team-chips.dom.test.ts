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
        window.draw = (teams,phase,phone=false,phoneTeam=0,count=8,split,name,locked=false,reduced=true,extra={}) => {
          const s=scenario(teams?'reveal-teams':'reveal-one-winner');
          const state={...s,phase,wrong:[1],players:s.players.slice(0,count).map((p,i)=>({...p,info:{...p.info,...(name?{name}:{}),...(teams&&split!==undefined?{team:i<split?0:1}:{})},score:extra.score??p.score,streak:3,gained:i===0?150:0,pick:locked&&i<2?1:null}))};
          const view={...rabakz.publicView(state),finalRound:false,teamAwards:teams?[150,0]:undefined,winners:phase==='reveal'?(name?[state.players[0].info,state.players.at(-1).info,state.players[1].info]:[state.players[0].info]):[]};
          if(extra.question) view.question={...view.question,id:'round8-'+extra.question,type:extra.question==='picture'?'picture':'multiple-choice',prompt:'W'.repeat(120),options:Array(4).fill('W'.repeat(40))};
          const player=s.players[phoneTeam];
          const privateView=rabakz.privateView(state,player.info.id);
          render(phone?h(ControllerShell,{seat:player.info.seat,name:player.info.name,link:'connected',badge:privateView.headerBadge}):
            h(RabakzScreen,{view,width:innerWidth,height:innerHeight,reduced,frozenAt:extra.frozenAt}),document.body);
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
    await page.evaluate(() => {
      const render = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
      render(true, 'question', false, 0, 8, undefined, undefined, true);
    });
    expect(await page.locator('.rz-answer-count').innerText()).toBe('2 / 8 answered');
    if (process.env.KAKI_EVIDENCE_DIR) {
      await page.screenshot({path:resolve(process.env.KAKI_EVIDENCE_DIR, 'tv-answer-count.png')});
    }
    for (const phase of ['question', 'reveal', 'scoreboard']) {
      await draw(true, phase);
      if (phase !== 'scoreboard') {
        expect(await page.locator('.rz-answered-team > header .rz-team-chip').allTextContents()).toEqual(['Red team', 'Blue team']);
        expect(await page.locator('.rz-team-player .rz-team-bar').count()).toBe(8);
      } else {
        expect(await page.locator('.rz-team-panel .rz-team-chip').count()).toBe(2);
        expect(await page.locator('.rz-group-label .rz-team-chip').count()).toBe(2);
      }
      if (phase === 'reveal') {
        expect(await page.locator('.rz-outcome').innerText()).toContain('Streak 3 · +50 bonus · +150 to Red team');
        expect(await page.locator('.rz-outcome .rz-team-chip').innerText()).toBe('Red team');
      }
      await draw(false, phase);
      expect(await page.locator('.rz-team-chip').count()).toBe(0);
    }
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      for (const count of [7, 8]) for (let split = 1; split < count; split++) {
        for (const name of ['Mei', 'W'.repeat(12), '麗'.repeat(12), '😀'.repeat(12)]) {
          for (const phase of ['question', 'lock-out', 'reveal']) {
            await page.evaluate(args => {
              const render = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
              render(true, args.phase === 'lock-out' ? 'question' : args.phase, false, 0, args.count, args.split, args.name, args.phase === 'lock-out', true);
            }, { count, split, name, phase });
            const result = await page.locator('.rz-footer').evaluate(footer => {
              const box = footer.getBoundingClientRect();
              const frame = footer.closest('.rz-frame');
              if (!frame) throw new Error('Missing frame');
              const scale = frame.getBoundingClientRect().width / 1920;
              return {
                fit: document.querySelector('.rz-frame')?.getAttribute('data-fit'),
                readable: Array.from(footer.querySelectorAll('header .rz-team-chip, header strong, .rz-outcome'), el => getComputedStyle(el).fontSize === '34px').every(Boolean),
                rows: Array.from(footer.querySelectorAll('.rz-team-player'), row => {
                  const r = row.getBoundingClientRect();
                  const seat = row.querySelector('.rz-seat-number');
                  const name = row.querySelector('.rz-team-player-name');
                  if (!seat || !name) throw new Error('Missing row content');
                  const disc = seat.getBoundingClientRect();
                  return { inside: row.scrollWidth <= row.clientWidth + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1 && r.left >= box.left - 1 && r.right <= box.right + 1,
                    disc: Math.abs(disc.width / scale - 55) < 1 && Math.abs(disc.height / scale - 55) < 1,
                    full: getComputedStyle(name).whiteSpace === 'nowrap' && name.scrollHeight <= name.clientHeight + 1 && getComputedStyle(name).fontSize === '34px', twoLines: name.getBoundingClientRect().height / scale <= 2 * 34 * Number(getComputedStyle(name).getPropertyValue('--ka-line-body')) + 1, score: (row.querySelector('.rz-team-player-status')?.scrollWidth ?? Infinity) <= (row.querySelector('.rz-team-player-status')?.clientWidth ?? 0) + 1 && row.querySelector('.rz-team-score')?.textContent.endsWith(' pts') && getComputedStyle(row.querySelector('.rz-team-player-status') ?? row).fontSize === '34px' };
                }),
              };
            });
            expect(result.fit, JSON.stringify({ width, count, split, name, phase })).toBe('fits');
            expect(result.readable).toBe(true);
            expect(result.rows).toHaveLength(count);
            if (phase === 'lock-out') expect(await page.locator('.rz-team-status-accessible').filter({ hasText: /^Locked out / }).count()).toBe(2);
            if (phase === 'lock-out') {
              const locked = page.locator('.rz-footer .rz-team-player')
                .filter({ has: page.locator('.rz-team-status-accessible', { hasText: /^Locked out / }) });
              expect(await locked.count()).toBe(2);
              expect(await locked.evaluateAll(rows => rows.every(row => {
                const mark = row.querySelector('.rz-team-status-mark');
                if (!mark?.textContent.trim()) return false;
                const box = mark.getBoundingClientRect();
                const bounds = row.getBoundingClientRect();
                const style = getComputedStyle(mark);
                return style.display !== 'none' && style.visibility === 'visible' && box.width > 0 && box.height > 0 &&
                  box.left >= bounds.left - 1 && box.right <= bounds.right + 1 &&
                  box.top >= bounds.top - 1 && box.bottom <= bounds.bottom + 1;
              }))).toBe(true);
            }
            expect(result.rows.every(r => r.inside && r.disc && r.twoLines && r.full && r.score)).toBe(true);
          }
        }
      }
    }
    // Round 9: one-line outcomes and stable, useful ellipsis room at both outputs.
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      for (const name of ['Peggy Quigley', '麗'.repeat(12), '😀'.repeat(12), 'W'.repeat(12), 'WWWWWWWWWW 2']) {
        const phases = [];
        for (const phase of ['question', 'reveal']) {
          await page.evaluate(({ name, phase }) => {
            const draw = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
            draw(true, phase, false, 0, 8, 7, name, false, true, { score: 8250 });
          }, { name, phase });
          await page.waitForFunction(() => document.querySelector('.rz-frame')?.getAttribute('data-fit') === 'fits');
          phases.push(await page.locator('.rz-team-player-name').evaluateAll(nodes => nodes.map(node => {
            const style = getComputedStyle(node);
            const canvas = document.createElement('canvas').getContext('2d');
            if (!canvas) throw new Error('Missing canvas');
            canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const minimum = canvas.measureText('abcdefghijklmnopqrstuvwxyz').width / 26 * 6 + canvas.measureText('…').width;
            return { width: node.clientWidth, minimum, text: node.textContent, title: node.hasAttribute('title') };
          })));
          if (phase === 'reveal') {
            const outcome = await page.locator('.rz-outcome').evaluate(node => {
              const band = node.getBoundingClientRect();
              const text = node.querySelector('.rz-team-outcome > span:last-child');
              if (!text) throw new Error('Missing outcome text');
              const range = document.createRange();
              range.selectNodeContents(text);
              const glyph = range.getBoundingClientRect();
              const style = getComputedStyle(text);
              const context = document.createElement('canvas').getContext('2d');
              if (!context) throw new Error('Missing canvas');
              context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
              const metrics = context.measureText(text.textContent);
              const frame = node.closest('.rz-frame');
              if (!frame) throw new Error('Missing frame');
              const scale = frame.getBoundingClientRect().width / 1920;
              const baseline = glyph.top + metrics.fontBoundingBoxAscent * scale;
              return { inkInside: baseline - metrics.actualBoundingBoxAscent * scale >= band.top - 1 && baseline + metrics.actualBoundingBoxDescent * scale <= band.bottom + 1, text: text.textContent, lines: range.getClientRects().length,
                unclipped: node.scrollHeight <= node.clientHeight + 1,
                inside: glyph.top >= band.top - 1 && glyph.bottom <= band.bottom + 1,
                leading: getComputedStyle(node).lineHeight };
            });
            expect(outcome.lines).toBe(1);
            expect(outcome.unclipped && outcome.inside && outcome.inkInside).toBe(true);
            expect(outcome.leading).toBe('44.2px');
            if (name !== 'Peggy Quigley') expect(outcome.text).toContain('3 got it');
            else expect(outcome.text.startsWith('3 got it ·') || outcome.text.includes(name)).toBe(true);
          }
        }
        expect(phases[0]?.map(row => row.width)).toEqual(phases[1]?.map(row => row.width));
        expect(phases.flat().every(row => row.width + 1 >= row.minimum && row.text === name && !row.title)).toBe(true);
      }
    }
    // RZ-030: schema maxima, wrapping answers and pictures share the team footer.
    for (const [width, height] of [[1920, 1080], [1280, 720], [720, 405]] as const) {
      await page.setViewportSize({ width, height });
      for (const question of ['text', 'picture']) {
        await page.evaluate(question => {
          const draw = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
          draw(true, 'question', false, 0, 8, 5, 'W'.repeat(12), false, true, { question, score: 8250 });
        }, question);
        await page.waitForFunction(() => document.querySelector('.rz-frame')?.getAttribute('data-fit') === 'fits');
        expect(await page.locator('.rz-card-box').evaluateAll(options => options.every(option => option.getBoundingClientRect().bottom <= (document.querySelector('.rz-player-strip')?.getBoundingClientRect().top ?? 0)))).toBe(true);
        expect(await page.locator('.rz-team-score').allTextContents()).toEqual(Array(8).fill('8250 pts'));
        expect(await page.locator('.rz-team-player-status').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1))).toBe(true);
      }
    }
    // RZ-031: the existing Score clock drives both visible player and team totals.
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const reduced of [false, true]) {
      const values: number[][] = [];
      for (const frozenAt of [0, 100, 10000]) {
        await page.evaluate(args => {
          const draw = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
          draw(false, 'question');
          draw(true, 'reveal', false, 0, 8, 4, 'Mei', false, args.reduced, { score: 8250, frozenAt: args.frozenAt });
        }, { reduced, frozenAt });
        values.push(await page.locator('.rz-team-score > span, .rz-answered-team > header strong > span').evaluateAll(nodes => nodes.map(node => Number(node.textContent))));
      }
      expect(values[0]?.[1]).toBe(reduced ? 8250 : 8100);
      expect(values[2]?.[1]).toBe(8250);
      expect(values[1]?.every((value, i) => value >= (values[0]?.[i] ?? 0) && value <= (values[2]?.[i] ?? 0))).toBe(true);
      if (reduced) expect(values[0]).toEqual(values[2]);
    }
    // The outgoing reveal reserves the hint band only during the podium crossfade.
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => {
        const render = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
        render(true, 'reveal', false, 0, 8, 7, 'W'.repeat(12), false, false);
      });
      await page.waitForTimeout(500);
      await page.evaluate(() => {
        const render = Reflect.get(window, 'draw') as (...args: unknown[]) => void;
        render(true, 'over', false, 0, 8, 7, 'W'.repeat(12), false, false);
      });
      const outgoing = page.locator('.rz-results-outgoing[data-destination="over"] .rz-team-player');
      expect(await outgoing.count()).toBe(8);
      expect(await outgoing.evaluateAll(rows => rows.every(row => row.getBoundingClientRect().bottom <= (1080 - 89) * innerHeight / 1080 + 1))).toBe(true);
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
