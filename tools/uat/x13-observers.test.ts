import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('TR-058 observes the published flight between screenshot reads, never inferring one from a landing', () => {
  const source = readFileSync(new URL('../../uat/slices/X-13-wok-kaki-versus.mjs', import.meta.url), 'utf8');
  const body = source.split('await h.host.evaluate(({id,kind})=>{')[1]?.split('},{id:item.id,kind});')[0];
  if (!body) throw new Error('Missing flight observer');
  for (const kind of ['trade', 'sabo']) {
    let sample: () => void = () => undefined;
    const item = { id: 'ingredient', place: { kind: 'held' } };
    const view = { tick: 10, items: [item], sabo: [] as { item: typeof item }[] };
    const window = {} as { x13FlightSamples: { tick: number; place: unknown }[] };
    runInNewContext(`(({id,kind})=>{${body}})({id:'ingredient',kind:'${kind}'})`, {
      window, document: { querySelector: () => ({ __trView: view }) }, performance: { now: () => 100 },
      setInterval(callback: () => void) { sample = callback; return 1; },
    });
    sample(); expect(window.x13FlightSamples).toEqual([]);
    // A landing alone must never satisfy the assertion.
    item.place = { kind: 'floor' }; sample(); expect(window.x13FlightSamples).toEqual([]);
    view.tick = 11;
    if (kind === 'sabo') view.sabo.push({ item }); else item.place = { kind: 'flight' };
    sample();
    view.tick = 12; view.sabo.length = 0; item.place = { kind: 'floor' }; sample();
    expect(window.x13FlightSamples).toHaveLength(1);
    expect(window.x13FlightSamples[0]?.tick).toBe(11);
  }
});

it('TR-005 finish reports interval deltas and drift, preserving D-466 errors if clock evidence disappears', async () => {
  const source = readFileSync(new URL('../../uat/slices/X-13-wok-kaki-versus.mjs', import.meta.url), 'utf8');
  const file = ts.createSourceFile('X-13-wok-kaki-versus.mjs', source, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  const finishDeclaration = file.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === 'finish');
  if (!finishDeclaration) throw new Error('Missing finish observer');
  for (const unavailable of ['none', 'closed', 'undefined']) {
    const clock = { frames: 100, elapsedMs: 1000, advanceMs: 200, maxFrameMs: 999, maxAdvanceMs: 999, droppedMs: 10, resyncs: 1, debtAtCap: 2, steps: [0, 100, 0, 0, 0, 0, 0] };
    const window = { __kakiClock: clock as typeof clock | undefined };
    const notes = new Map<string, number>(); let evaluations = 0; let now = 100;
    const failure = new Error('D-466 measured rate 0.4');
    const host = { evaluate(callback: () => unknown) {
      evaluations++;
      if (evaluations === 3 && unavailable === 'closed') return Promise.reject(new Error('page closed'));
      if (evaluations === 3 && unavailable === 'undefined') window.__kakiClock = undefined;
      return Promise.resolve(callback());
    } };
    const finish = runInNewContext(`(${finishDeclaration.getText(file)})`, {
      window, performance: { now: () => now }, activePhones: [],
      clockInstalled: () => true, assertClockRunning: () => Promise.resolve(),
      view: () => Promise.resolve({ timer: { remaining: 12600 } }),
      waitForRoundEnd: (_host: unknown, _phones: unknown, _read: unknown, limit: number, sample: (value: unknown) => void, poll: number) => {
        expect(limit).toBe(240000); expect(poll).toBe(100);
        now = 5100;
        sample({ gameSecondsPerRealSecond: 0.4, realSeconds: 5, tick: 120, document: { visibility: 'visible', browserNow: 5600 } });
        clock.frames += 2; clock.elapsedMs += 80; clock.advanceMs += 12;
        clock.maxFrameMs = 50; clock.maxAdvanceMs = 8;
        clock.steps[6] = 2; clock.debtAtCap += 2; clock.droppedMs += 400; clock.resyncs++;
        return Promise.reject(failure);
      },
    }) as (h: unknown) => Promise<unknown>;
    await expect(finish({ host, note: (key: string, value: number) => notes.set(key, value) })).rejects.toBe(failure);
    expect(notes.get('host Playwright clock installed')).toBe(1);
    expect(notes.get('D-466 browser minus Node elapsed ms')).toBe(500);
    if (unavailable === 'none') {
      expect(notes.get('host clock frames')).toBe(2);
      expect(notes.get('host clock mean frame ms')).toBe(40);
      expect(notes.get('host clock maxFrameMs')).toBe(50);
      expect(notes.get('host clock mean advance ms')).toBe(6);
      expect(notes.get('host clock maxAdvanceMs')).toBe(8);
      expect(notes.get('host clock droppedMs')).toBe(400);
      expect(notes.get('host clock resyncs')).toBe(1);
      expect(notes.get('host clock debtAtCap')).toBe(2);
      expect(notes.get('host clock steps per frame 1')).toBe(0);
      expect(notes.get('host clock steps per frame 6')).toBe(2);
    } else if (unavailable === 'closed') expect(notes.get('host clock counters unavailable')).toBe(1);
  }
});
