import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { INPUT_HISTORY, INPUT_STALE_STEPS, SEQ_MODULO, encodeInput } from '../../packages/protocol/src/index.js';
import { createPhoneInput, createHostInput } from '../../packages/netcode/src/index.js';
import { createInputBuffer } from '../../packages/sim-core/src/input.js';
import { installLiveSoak, sampleAgreement } from '../../uat/perf/soak-live.mjs';

it('NET-005 intercepts actual binary send calls: seeded quarter loss includes releases, sequence wrap and strings pass through', async () => {
  const sent: unknown[] = [];
  class Channel { send(data: unknown) { sent.push(data); } }
  const state = {};
  vi.stubGlobal('window', Object.assign(state, { addEventListener() { /* Node event stub. */ } }));
  vi.stubGlobal('RTCDataChannel', Channel);
  const host = { evaluate: () => Promise.resolve() } as unknown as Page;
  const phone = { evaluate: (fn: (arg: unknown) => unknown, arg: unknown) => Promise.resolve(fn(arg)) } as unknown as Page;
  try {
    await installLiveSoak(host, [phone]);
    const loss = Reflect.get(state, '__soakLoss') as { active: boolean; frames: number; dropped: number; releaseDrops: number; advances: number; invalid: number };
    loss.active = true;
    const channel = new Channel();
    channel.send('release JSON must pass');
    for (let i = 0; i < 24; i++) channel.send(encodeInput({ seq: (65530 + i) & 65535, buttons: i < 4 ? 16 : 0, stickX: 0, stickY: 0, tilt: null, history: Array<number>(8).fill(0) }));
    expect(loss).toMatchObject({ frames: 24, dropped: 9, releaseDrops: 1, advances: 23, burstDropped: 5, invalid: 0 });
    expect(sent).toHaveLength(16);
    expect(sent[0]).toBe('release JSON must pass');
    loss.active = false;
    channel.send(new Uint8Array([16, 0, 0, 0, 0, 0, 0]));
    expect(sent).toHaveLength(17);
  } finally { vi.unstubAllGlobals(); }
});

it('NFR-REL compares seat, full private content and score with host public projection; stale payloads fail', async () => {
  const privateView = { revision: 1, blocks: [{ kind: 'stat', label: 'Score', value: 42 }] };
  const actual: { seat: number; phase: string; privateView: typeof privateView | null } = { seat: 1, phase: 'playing', privateView: { ...privateView, revision: 900 } };
  const history = [{ view: privateView, gamePhase: 'scoreboard', score: 42, at: Date.now() }];
  let calls = 0;
  const host = { evaluate: () => Promise.resolve(++calls % 2 ? { playing: true, history, now: performance.timeOrigin + performance.now() } : history.at(-1)) } as unknown as Page;
  const phone = { evaluate: () => Promise.resolve(actual) } as unknown as Page;
  expect(await sampleAgreement(host, [phone])).toEqual([{ seat: 1, phase: 'playing', gamePhase: 'scoreboard', scoreChecked: true, matches: true }]);
  const first = history[0]; if (!first) throw Error('Missing fixture');
  first.score = 43;
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(false);
  actual.phase = 'lobby';
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(false);
  actual.phase = 'playing';
  actual.privateView = null;
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(false);
  actual.privateView = privateView;
  actual.seat = 2;
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(false);
  actual.seat = 1;
  first.score = 42;
  first.at = performance.timeOrigin + performance.now() - 5000;
  history.push({ ...first, at: performance.timeOrigin + performance.now() - 2000, view: { ...privateView, blocks: [] } });
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(false);
  const replacement = history.at(-1); if (!replacement) throw Error('Missing replacement');
  replacement.at = performance.timeOrigin + performance.now();
  // Old payload is valid briefly after replacement, even if originally sent long ago.
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(true);
  history.push({ ...replacement, at: replacement.at + 1 });
  expect((await sampleAgreement(host, [phone]))[0]?.matches).toBe(false);
});


it('NET-005 real sender clears within budget with five drops; eight exceed it and nine lose the tail', async () => {
  for (const drops of [5, 8, 9]) {
    const buffer = createInputBuffer<number>({ seqModulus: SEQ_MODULO, staleAfterSteps: INPUT_STALE_STEPS });
    const receiver = createHostInput(buffer, 1);
    const state = {};
    class Channel { send(bytes: Uint8Array) { receiver.receive(bytes); } }
    vi.stubGlobal('window', Object.assign(state, { addEventListener() { /* Node event stub. */ } }));
    vi.stubGlobal('RTCDataChannel', Channel);
    try {
      await installLiveSoak({ evaluate: () => Promise.resolve() } as unknown as Page,
        [{ evaluate: (fn: (arg: unknown) => unknown, arg: unknown) => Promise.resolve(fn(arg)) } as unknown as Page]);
      const loss = Reflect.get(state, '__soakLoss') as { active: boolean; burstStarted: boolean; burstRemaining: number };
      let now = 0;
      let task: (() => void) | undefined;
      let due = 0;
      let sent = 0;
      const channel = new Channel();
      const sender = createPhoneInput({ now: () => now, schedule(fn, delay) { task = fn; due = now + delay; return fn; }, cancel() { task = undefined; } }, bytes => { sent++; channel.send(bytes); });
      const analog = { stickX: 0, stickY: 0, tilt: null };
      sender.change(16, analog);
      expect(buffer.sample().get(1)?.held).toBe(16);
      loss.active = true;
      // Select the same interceptor burst mask, including the deliberately unrecoverable control.
      loss.burstStarted = true;
      loss.burstRemaining = drops;
      // Release just after the held send: the sender clock continues from touch-up,
      // including its wait for the release frame rather than counting tail indices.
      now = 0.1;
      const releasedAt = now;
      sender.change(0, analog);
      const hostStep = 1000 / 60;
      let hostDue = hostStep;
      let clearedMs: number | null = null;
      // Run sender and 60 Hz host clocks independently. A received neutral only
      // clears when the next host simulation step samples it.
      for (let step = 1; step < INPUT_STALE_STEPS; step++) {
        while (task && due < hostDue) {
          const next = task;
          task = undefined; now = due; next();
        }
        now = hostDue;
        const held = buffer.sample().get(1)?.held;
        if (held === 0 && clearedMs === null) clearedMs = now - releasedAt;
        if (drops === 9) expect(held).toBe(16);
        hostDue += hostStep;
      }
      expect(sent).toBe(1 + 1 + INPUT_HISTORY);
      expect(task).toBeUndefined();
      const limitMs = 8 * 1000 / 60;
      if (drops === 9) expect(clearedMs).toBeNull();
      else {
        expect(clearedMs).not.toBeNull();
        if (drops === 5) expect(clearedMs).toBeLessThanOrEqual(limitMs);
        else expect(clearedMs).toBeGreaterThan(limitMs);
      }
      sender.stop();
    } finally { vi.unstubAllGlobals(); }
  }
});
