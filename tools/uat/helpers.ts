/// <reference lib="dom" />
import { performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';
import type { Page } from 'playwright';
import { deadline } from './core.js';

const clocks = new WeakMap<Page['clock'], { installed: boolean; paused: boolean }>();
/** Track public clock calls without relying on Playwright internals. Context pages share a clock. */
export function trackClock(page: Page) {
  const clock = page.clock;
  if (clocks.has(clock)) return;
  const state = { installed: false, paused: false }; clocks.set(clock, state);
  // These public calls can install Playwright's clock implicitly as well.
  const implicit: Partial<Pick<Page['clock'], 'fastForward' | 'setFixedTime' | 'setSystemTime'>> = clock;
  const fastForward = implicit.fastForward?.bind(clock);
  if (fastForward) clock.fastForward = async ticks => { await fastForward(ticks); state.installed = true; };
  for (const key of ['setFixedTime', 'setSystemTime'] as const) {
    const setTime = implicit[key]?.bind(clock);
    if (setTime) clock[key] = async time => { await setTime(time); state.installed = true; };
  }
  const runFor = clock.runFor.bind(clock);
  clock.runFor = async ticks => { await runFor(ticks); state.installed = true; };
  const install = clock.install.bind(clock), pauseAt = clock.pauseAt.bind(clock), resume = clock.resume.bind(clock);
  clock.install = async options => { await install(options); state.installed = true; };
  // Slices pass `page time + 50 ms`; under load the round trip can exceed that margin and Playwright
  // refuses a target in the past. Pausing at the earliest future time keeps the slice's intent (pause
  // just after the moment it observed); any other error is rethrown.
  clock.pauseAt = async time => {
    for (let attempt = 0; ; attempt++) {
      try { await pauseAt(time); break; }
      catch (error) {
        if (attempt >= 3 || !String(error).includes('Cannot fast-forward to the past')) throw error;
        time = await page.evaluate(() => Date.now()) + 50;
      }
    }
    state.installed = true; state.paused = true;
  };
  clock.resume = async () => { await resume(); state.installed = true; state.paused = false; };
}

/** Host clock installation recorded through the public Playwright methods. */
export function clockInstalled(page: Page): boolean { trackClock(page); return clocks.get(page.clock)?.installed ?? false; }

/** Resume an installed clock after evidence capture without installing one on fresh pages. */
export async function resumeClock(page: Page): Promise<void> {
  trackClock(page);
  if (clocks.get(page.clock)?.installed) await page.clock.resume();
}

/** Natural-round waits must never silently use until's paused-clock stepping. */
export async function assertClockRunning(page: Page, label: string): Promise<void> {
  trackClock(page);
  const failure = `${label}: TV clock is paused; resume it after frame capture before starting the natural round`;
  if (clocks.get(page.clock)?.paused) throw new Error(failure);
  // Also catch pauses outside the tracked public calls. Node time remains real.
  const before = await page.evaluate(() => performance.now());
  await delay(100);
  if (await page.evaluate(() => performance.now()) <= before) throw new Error(failure);
}

export interface UntilOptions { label: string; page?: Page; stepMs?: number; timeoutMs: number }
/** Bounds simulated advancement and real work time, excluding paused-clock network yields. */
export async function until<T>(host: Page, predicate: () => T | Promise<T>, { label, page = host, stepMs = 100, timeoutMs }: UntilOptions): Promise<T> {
  if (!Number.isFinite(stepMs) || stepMs <= 0 || !Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error('until requires positive finite stepMs and timeoutMs');
  const start = performance.now(); let simulated = 0; let yielded = 0;
  // The 30 ms yields after paused-clock steps do not count against the real-time budget.
  const elapsed = () => performance.now() - start - yielded; let last: T | undefined;
  const failure = () => `${label}: ${clocks.get(host.clock)?.paused ? 'paused TV clock / ' : ''}phase wait timed out; real ${String(Math.round(performance.now() - start))} ms (budgeted ${String(Math.round(elapsed()))} ms), simulated ${String(simulated)} ms; last predicate value: ${String(last)} (${page === host ? 'host' : 'phone'})`;
  for (;;) {
    const remaining = timeoutMs - elapsed();
    if (remaining <= 0) throw new Error(failure());
    const bounded = async <R>(action: Promise<R>, budget: number): Promise<R> => {
      const name = failure();
      try { return await deadline(action, budget, name); }
      catch (error) {
        if (error instanceof Error && error.message === `${name} timed out after ${String(budget)} ms`) throw new Error(failure(), { cause: error });
        throw error;
      }
    };
    last = await bounded(Promise.resolve().then(predicate), remaining);
    if (last) return last;
    if (simulated >= timeoutMs) throw new Error(failure());
    const step = Math.min(stepMs, timeoutMs - simulated, Math.max(1, timeoutMs - elapsed()));
    const clock = clocks.get(host.clock);
    if (clock?.installed && clock.paused) {
      await bounded(host.clock.runFor(step), Math.max(1, timeoutMs - elapsed()));
      simulated += step;
      // Yield real time to phone/network work so simulated time cannot outrun a phone's input
      // (R-19 waited 30 ms per step); never use a potentially paused page timer.
      const yieldStart = performance.now(); await delay(30); yielded += performance.now() - yieldStart;
    } else { await delay(step); }
  }
}

/** Pure predicate, also serialised into the page: only running or pending animations block a still. */
export function animationsUnsettled(animations: readonly { playState: string; pending: boolean; live?: boolean }[]): boolean {
  return animations.some(a => !a.live && (a.playState === 'running' || a.pending));
}

/** Two quiet Node-timer polls, including when the page clock is paused. No in-page loop survives timeout. */
export async function settleAnimations(page: Page, timeoutMs = 3000): Promise<boolean> {
  const marker = 'Web Animations real-time settling';
  const start = performance.now(); let quiet = 0;
  try {
    while (quiet < 2) {
      const remaining = timeoutMs - (performance.now() - start);
      if (remaining <= 0) return true;
      const unsettled = await deadline(page.evaluate(source => {
        const predicate = (0, eval)(`(${source})`) as typeof animationsUnsettled;
        return predicate(document.getAnimations().map(a => ({
          playState: a.playState, pending: a.pending,
          // RZ-032 / CTRL-009: timers and infinite ambient/pulse loops are live
          // content. Entrance/exit/layout animations still block the static layer.
          live: a.effect?.getComputedTiming().iterations === Infinity ||
            (a.effect instanceof KeyframeEffect && a.effect.target instanceof Element &&
              a.effect.target.matches('[data-question-timer-bar], .ka-timer-fill')),
        })));
      }, animationsUnsettled.toString()), remaining, marker);
      quiet = unsettled ? 0 : quiet + 1;
      if (quiet < 2) await delay(Math.min(30, remaining));
    }
    return false;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith(`${marker} timed out after `)) return true;
    throw error;
  }
}

/** RZ-032: hold the host phase across a state read and controller press. */
export async function withClockPaused<T>(page: Page, action: () => Promise<T>): Promise<T> {
  trackClock(page);
  const state = clocks.get(page.clock);
  const wasPaused = state?.paused ?? false;
  if (!state?.installed) await page.clock.install();
  if (!wasPaused) await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50));
  try { return await action(); }
  finally { if (!wasPaused) await page.clock.resume(); }
}

/** PLAT-020 / D-405: sample native document-timeline frames without changing clock ownership. */
export async function withClockRunning<T>(page: Page, action: () => Promise<T>): Promise<T> {
  trackClock(page);
  const state = clocks.get(page.clock);
  const wasPaused = state?.paused ?? false;
  if (state?.installed) await page.clock.resume();
  try { return await action(); }
  finally { if (wasPaused) await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50)); }
}
