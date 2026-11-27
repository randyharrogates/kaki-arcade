import assert from 'node:assert/strict';
import { open, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import kitchen from './tabao-rush-console.mjs';

/** @typedef {{name:string,cat:string,ph:string,pid:number,tid:number,ts:number,dur?:number}} TraceEvent */
/** @param {import('playwright').CDPSession} session @param {string} path */
async function saveTrace(session, path) {
  /** @type {Promise<{dataLossOccurred:boolean,stream?:string}>} */
  const complete = new Promise(resolve => session.once('Tracing.tracingComplete', resolve));
  const [event] = await Promise.all([complete, session.send('Tracing.end')]);
  assert.ok(event.stream, 'Chrome must provide a trace stream');
  const handle = event.stream;
  try {
    const file = await open(path, 'w');
    try {
      let eof = false;
      while (!eof) {
        const chunk = await session.send('IO.read', { handle, size: 1024 * 1024 });
        await file.writeFile(Buffer.from(chunk.data, chunk.base64Encoded ? 'base64' : 'utf8'));
        eof = chunk.eof;
      }
    } finally { await file.close(); }
  } finally { await session.send('IO.close', { handle }); }
  assert.equal(event.dataLossOccurred, false, 'Chrome reported trace data loss');
}

/** @type {import('../../tools/perf/browser.ts').Scenario} */
const scenario = {
  name: 'tabao-rush-round-profile',
  busiestRound: true,
  frameReason: 'Diagnostic round with V8 tracing enabled. Use the separate uninstrumented match for PERF-001.',
  async run(h, capture) {
    assert.equal(capture.build, 'production');
    const session = await h.host.context().newCDPSession(h.host);
    const path = join(h.evidence, 'round-trace.json.gz');
    try {
      await session.send('Performance.enable');
      await session.send('Tracing.start', { transferMode: 'ReturnAsStream', streamCompression: 'gzip',
        categories: '-*,blink.user_timing,v8,disabled-by-default-v8.gc' });
      try {
        await h.host.evaluate(() => performance.mark('kaki-before-setup').name);
        await kitchen.run(h, { ...capture,
          async roundStart() {
            await h.host.evaluate(() => performance.mark('kaki-sampling-start').name);
            await writeFile(join(h.evidence, 'renderer-start.json'), JSON.stringify(await session.send('Performance.getMetrics')));
            await capture.roundStart();
          },
          async roundEnd() {
            await h.host.evaluate(() => performance.mark('kaki-results').name);
            await writeFile(join(h.evidence, 'renderer-end.json'), JSON.stringify(await session.send('Performance.getMetrics')));
            await capture.roundEnd();
          },
        });
      } finally { await saveTrace(session, path); }
    } finally { await session.detach(); }

    /** @type {unknown} */ const parsed = JSON.parse(gunzipSync(await readFile(path)).toString());
    const events = /** @type {{traceEvents:TraceEvent[]}} */ (parsed).traceEvents;
    /** @param {string} name */
    const mark = name => events.find(e => e.name === name && e.cat.split(',').includes('blink.user_timing'));
    const setup = mark('kaki-before-setup'), start = mark('kaki-sampling-start'), end = mark('kaki-results');
    assert.ok(setup && start && end && setup.ts < start.ts && end.ts - start.ts >= 180e6 &&
      [setup,end].every(e => e.pid === start.pid && e.tid === start.tid), 'Missing full-round host trace marks');
    const thread = events.filter(e => e.pid === start.pid && e.tid === start.tid && e.ts >= setup.ts && e.ts <= end.ts);
    // Keep all candidate phases and scopes for inspection. Nested durations cannot be summed.
    const candidates = thread.filter(e => /GC|Scaveng|MarkCompact/i.test(e.name));
    await writeFile(join(h.evidence, 'renderer-gc.json'), JSON.stringify({
      renderer: { pid: start.pid, tid: start.tid }, setupUs: setup.ts, sampleStartUs: start.ts, resultUs: end.ts,
      threadEvents: thread.length, gcCandidates: candidates.map(e => ({
        name: e.name, category: e.cat, phase: e.ph, startUs: e.ts, durationUs: e.dur,
      })),
    }, null, 2));
  },
};
export default scenario;
