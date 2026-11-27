import { gzipSync } from 'node:zlib';
import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { replayLive } from '../../tools/perf/replay.js';
import { peekPoker } from '../../games/peek-poker/src/index.js';
/** @typedef {import('playwright').Page} Page */
/** @typedef {import('../../tools/perf/replay.ts').LiveRecording} LiveRecording */
/** @typedef {import('../../tools/perf/live-soak.ts').LossState} Loss */
/** @typedef {import('../../tools/perf/live-soak.ts').LiveBrowserState} Live */

/** NFR-REL / NET-005 / PLAT-032 live evidence; no gameplay transport replacement. */
export async function installLiveSoak(/** @type {Page} */ host, /** @type {Page[]} */ phones) {
  for (const page of [host, ...phones]) await page.evaluate(() => {
    const failures = /** @type {string[]} */ ([]); Reflect.set(window, '__soakUnhandled', failures);
    window.addEventListener('unhandledrejection', event => { failures.push(String(event.reason)); });
  });
  await host.evaluate(async path => {
    const imported = /** @type {unknown} */ (await import(path));
    const sim = /** @type {{encodeState:(value:unknown)=>unknown,hashState:(value:unknown)=>string}} */ (imported);
    const live = /** @type {Live} */ ({ recording: null, recordingActive: false, playing: false, expected: {}, frames: {} });
    Reflect.set(window, '__soakLive', live);
    Reflect.set(window, '__kakiSoakLive', (/** @type {Record<string,unknown>} */ event) => {
      if (event.kind === 'private') {
        const key = String(event.seat), history = live.expected[key] ?? [];
        const projection = /** @type {{phase?:string,players?:{seat:number,score?:number}[]}} */ (event.publicView);
        history.push({ view: event.view, gamePhase: projection.phase ?? null, score: projection.players?.find(p => p.seat === event.seat)?.score, at: performance.timeOrigin + performance.now() }); if (history.length > 128) history.shift();
        live.expected[key] = history;
      }
      if (event.kind === 'complete') live.playing = false;
      if (event.kind === 'init') {
        live.playing = true;
        live.expected = {}; live.frames = {};
        if (event.game === 'peek-poker' && !live.recording) {
          live.recording = /** @type {LiveRecording} */ (structuredClone({ game: event.game, seed: event.seed, players: event.players, settings: sim.encodeState(event.settings), context: sim.encodeState(event.context), inputs: [], finalHash: '' }));
          live.recordingActive = true;
        }
      }
      if (event.kind === 'input') {
        const inputs = /** @type {import('../../packages/platform/src/game/types.ts').StepInputs} */ (event.inputs);
        live.frames = Object.fromEntries([...inputs.frames].map(([id, frame]) => [id, { held: frame.held, seq: frame.seq }]));
        if (live.recordingActive && live.recording) live.recording.inputs.push({ input: sim.encodeState(inputs), dt: /** @type {number} */ (event.dt) });
      }
      if (event.kind === 'complete' && event.game === 'peek-poker' && live.recordingActive && live.recording) {
        live.recording.finalHash = sim.hashState(event.state); live.recordingActive = false;
      }
    });
  }, `/@fs/${resolve('packages/sim-core/src/index.ts')}`);
  for (const [i, phone] of phones.entries()) {
    await phone.evaluate(({ seed }) => {
      const loss = /** @type {Loss} */ ({ burstRemaining: 0, burstDropped: 0, burstStarted: false, active: false, seed, frames: 0, dropped: 0, releaseDrops: 0, lastSeq: null, advances: 0, invalid: 0, lastHeld: false });
      Reflect.set(window, '__soakLoss', loss);
      // eslint-disable-next-line @typescript-eslint/unbound-method -- called with the original channel as this.
      const send = /** @type {(this: RTCDataChannel, data: string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>) => void} */ (/** @type {unknown} */ (RTCDataChannel.prototype.send));
      let recoveryNext = false;
      /** @param {string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>} data */
      RTCDataChannel.prototype.send = function(data) {
        if (loss.active && (data instanceof ArrayBuffer || ArrayBuffer.isView(data))) {
          const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
          // Input frame v1 has header 0x10 (no tilt) or 0x11 (tilt).
          if (bytes.length >= 7 && (bytes[0] === 0x10 || bytes[0] === 0x11)) {
            const seq = (bytes[1] ?? 0) * 256 + (bytes[2] ?? 0);
            if (loss.lastSeq !== null) { const delta = (seq - loss.lastSeq) & 65535; if (delta > 0 && delta < 32768) loss.advances++; else loss.invalid++; }
            loss.lastSeq = seq;
            const offset = bytes[0] === 0x11 ? 7 : 5;
            const held = ((((bytes[offset] ?? 0) << 8 | (bytes[offset + 1] ?? 0)) & 4095) !== 0) || bytes[3] !== 0 || bytes[4] !== 0;
            const release = loss.lastHeld && !held; loss.lastHeld = held;
            // Drop the release plus four quiet frames; protect the first recovery frame.
            if (release && !loss.burstStarted) { loss.burstStarted = true; loss.burstRemaining = 5; }
            const recovery = recoveryNext; recoveryNext = false;
            const burst = loss.burstRemaining > 0;
            if (burst) { loss.burstRemaining--; loss.burstDropped++; if (loss.burstRemaining === 0) recoveryNext = true; }
            if (((loss.frames++ % 4) === (loss.seed % 4) && !recovery) || burst) {
              loss.dropped++;
              if (release) loss.releaseDrops++;
              return;
            }
          }
        }
        send.call(this, data);
      };
    }, { seed: 808 + i });
  }
}

/** Compare the entire private payload (including score and phase blocks), with bounded delivery history. */
export async function sampleAgreement(/** @type {Page} */ host, /** @type {Page[]} */ phones) {
  const samples = [];
  for (const [i, phone] of phones.entries()) {
    // Read host first: a phone may subsequently be one send ahead. Calibrate page epochs
    // to Node using the same midpoint offset as the other perf observations.
    const before = performance.timeOrigin + performance.now();
    const expected = await host.evaluate(seat => { const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLive')); const state = /** @type {Live} */ (raw); return { playing: state.playing, history: state.expected[String(seat)], now: performance.timeOrigin + performance.now() }; }, i + 1);
    const offset = (before + performance.timeOrigin + performance.now()) / 2 - expected.now;
    const actual = /** @type {{seat:number,phase:string,privateView:{revision?:number,blocks?:{kind:string,label?:string,value?:unknown}[]}|null}|undefined} */ (await phone.evaluate(() => { const raw = /** @type {unknown} */ (Reflect.get(window, '__kakiSoakPhone')); return raw; }));
    if (!expected.playing) continue;
    const after = await host.evaluate(seat => {
      const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLive'));
      const state = /** @type {Live} */ (raw);
      return { playing: state.playing, latest: state.expected[String(seat)]?.at(-1) };
    }, i + 1);
    // The round driver awaits this sample before it can start another match.
    if (!after.playing && actual?.phase === 'results') {
      samples.push({ seat: i + 1, phase: actual.phase, gamePhase: null, scoreChecked: false,
        matches: actual.seat === i + 1, hostCompletedDuringSample: true });
      continue;
    }
    const latest = after.latest;
    const history = [...expected.history ?? []];
    if (latest && latest.at !== history.at(-1)?.at) history.push(latest);
    if (!history.length || actual?.phase !== 'playing') {
      samples.push({ seat: i + 1, phase: actual?.phase ?? 'missing', gamePhase: null, scoreChecked: false, matches: false }); continue;
    }
    const content = (/** @type {unknown} */ view) => { if (!view || typeof view !== 'object') return JSON.stringify(view); const payload = { ...view }; Reflect.deleteProperty(payload, 'revision'); return JSON.stringify(payload); };
    const now = performance.timeOrigin + performance.now();
    const match = history.findLast((entry, index) => index >= history.length - 2 && content(entry.view) === content(actual.privateView) && (index === history.length - 1 || now - ((history[index + 1]?.at ?? -Infinity) + offset) <= 1000));
    const score = actual.privateView?.blocks?.find(block => block.kind === 'stat' && block.label === 'Score')?.value;
    const hostScore = match?.score;
    samples.push({ seat: i + 1, phase: actual.phase, gamePhase: match?.gamePhase ?? null, scoreChecked: score !== undefined && hostScore !== undefined,
      matches: actual.seat === i + 1 && !!match && (score === undefined || hostScore === undefined || score === hostScore) });
  }
  return samples;
}

export async function saveLiveReplay(/** @type {Page} */ host, /** @type {string} */ evidence) {
  // Transfer the already JSON-safe recording as one string across the browser boundary.
  const json = await host.evaluate(() => {
    const raw = /** @type {unknown} */ (Reflect.get(window, '__soakLive'));
    return JSON.stringify(/** @type {Live} */ (raw).recording);
  });
  /** @type {unknown} */ const parsed = JSON.parse(json);
  const recording = /** @type {LiveRecording|null} */ (parsed);
  await writeFile(join(evidence, 'PLAT-032-inputs.json.gz'), gzipSync(json));
  if (!recording?.finalHash) throw Error('PLAT-032 missing completed live round');
  return { file: 'PLAT-032-inputs.json.gz', seed: recording.seed, steps: recording.inputs.length, hostHash: recording.finalHash, nodeHash: replayLive(peekPoker, recording) };
}
