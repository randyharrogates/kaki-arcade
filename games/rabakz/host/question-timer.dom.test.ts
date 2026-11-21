import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

// Integrator-only DOM coverage: do not include in the issue agent's targeted run.
it('RZ-004 rendered question clock ignores pre-mount drops and corrects only counted wall time', async () => {
  const require = createRequire(new URL('../../../apps/web/package.json', import.meta.url));
  const viteModule: unknown = await import(require.resolve('vite'));
  interface Bundle { output: { type: string; code?: string }[] }
  const { build } = viteModule as { build: (options: object) => Promise<Bundle | Bundle[]> };
  const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));
  const entry = path('./review5-timer-fixture.tsx');
  const result = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } },
    plugins: [{ name: 'review5-timer', resolveId: (id: string) => id === entry ? id : undefined,
      load: (id: string) => id === entry ? `
        import { h, render } from 'preact';
        import { RabakzScreen } from '${path('./Screen.tsx')}';
        import { scenario, advance } from '${path('./scenarios.ts')}';
        import { rabakz } from '${path('../src/index.ts')}';
        let now = 0;
        Object.defineProperty(performance, 'now', { value: () => now });
        let state = scenario('next-question');
        let correction;
        function draw() {
          render(h(RabakzScreen, { view: rabakz.publicView(state), width: 1920, height: 1080,
            reduced: true, clockResync: correction }), document.body);
        }
        window.clockCase = (name) => {
          if (name === 'board') { state = scenario('scoreboard'); correction = undefined; draw(); }
          if (name === 'final') { state = {...scenario('next-question'), phase: 'final'}; correction = undefined; draw(); }
          if (name === 'next') { state = scenario('next-question'); correction = {sequence: 1, droppedMs: 7900, fromStep: rabakz.publicView(state).questionStartedStep}; draw(); }
          if (name === 'after-board') {
            state = scenario('scoreboard');
            while (state.phase !== 'question') state = advance(state);
            correction = {sequence: 2, droppedMs: 7900, fromStep: rabakz.publicView(state).questionStartedStep}; draw();
          }
          if (name === 'drop') {
            while (state.elapsed < 960) state = advance(state);
            now += 2000; correction = {sequence: 3, droppedMs: 1500, fromStep: rabakz.publicView(state).questionStartedStep}; draw();
          }
          if (name === 'elapsed-repeat') { now += 15500; correction = {...correction}; draw(); }
          if (name === 'repeat') { correction = {...correction}; draw(); }
          if (name === 'change') { state = scenario('next-question'); now += 8000; correction = {sequence: 4, droppedMs: 7900, fromStep: rabakz.publicView(state).questionStartedStep}; draw(); }
          if (name === 'change-two') {
            state = scenario('scoreboard');
            while (state.phase !== 'question') state = advance(state);
            now += 8000; correction = undefined; draw();
          }
          if (name === 'second-draw') { correction = {sequence: 5, droppedMs: 7900, fromStep: rabakz.publicView(state).questionStartedStep}; draw(); }
          const view = rabakz.publicView(state);
          return { remaining: view.question ? (view.totalSteps - state.elapsed) * 1000 / 60 : 0,
            round: state.round };
        };
        draw();` : undefined }] });
  const output = Array.isArray(result) ? result[0] : result;
  const code = output?.output.find(file => file.type === 'chunk')?.code;
  if (!code) throw new Error('Missing timer fixture bundle');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ type: 'module', content: code });
    await page.waitForFunction(() => 'clockCase' in window);
    const run = (name: string) => page.evaluate(name => (Reflect.get(window, 'clockCase') as (name: string) => { remaining: number; round: number })(name), name);
    const read = () => page.locator('[role="timer"]').evaluate(timer => ({
      digit: timer.querySelector('span')?.textContent,
      fraction: Number(/scaleX\(([^)]+)\)/u.exec(timer.querySelector<HTMLElement>('[data-question-timer-bar]')?.style.transform ?? '')?.[1]),
    }));
    for (const boundary of ['board', 'final']) {
      await run(boundary);
      await run('after-board');
      expect(await read()).toEqual({ digit: '', fraction: 1 });
      await run('elapsed-repeat');
      expect(await read()).toEqual({ digit: '5', fraction: 0.25 });
      await run('repeat');
      expect(await read()).toEqual({ digit: '5', fraction: 0.25 });
    }
    const host = await run('drop');
    expect(host.round).toBeGreaterThanOrEqual(2);
    expect(await read()).toEqual({ digit: '4', fraction: 0.2 });
    expect(host.remaining).toBeCloseTo(4000);
    await run('repeat');
    expect(await read()).toEqual({ digit: '4', fraction: 0.2 });
    await run('change');
    expect(await read()).toEqual({ digit: '', fraction: 1 });
    await run('elapsed-repeat');
    expect(await read()).toEqual({ digit: '5', fraction: 0.25 });
    await run('change-two');
    await run('second-draw');
    expect(await read()).toEqual({ digit: '', fraction: 1 });
    await run('elapsed-repeat');
    expect(await read()).toEqual({ digit: '5', fraction: 0.25 });
  } finally { await browser.close(); }
}, 60_000);
