import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import kitchen from './tabao-rush-console.mjs';

/** @typedef {{name:string,cat:string,ph:string,pid:number,tid:number,ts:number,dur?:number}} TraceEvent */
/** @type {import('../../tools/perf/browser.ts').Scenario} */
const scenario = {
  name: 'tabao-rush-round-profile',
  busiestRound: true,
  frameReason: 'Diagnostic round with V8 tracing enabled. Use the separate uninstrumented match for PERF-001.',
  async run(h, capture) {
    assert.equal(capture.build, 'production');
    const session = await h.host.context().newCDPSession(h.host);
    let tracing = false;
    let stopped = false;
    try {
      await session.send('Performance.enable');
      await kitchen.run(h, { ...capture,
        async roundStart() {
          await h.browser.startTracing(h.host, { categories: ['blink.user_timing', 'v8', 'disabled-by-default-v8.gc'] });
          tracing = true;
          await h.host.evaluate(() => performance.mark('kaki-kitchen-round-start').name);
          await capture.roundStart();
          await writeFile(join(h.evidence, 'renderer-start.json'), JSON.stringify(await session.send('Performance.getMetrics')));
        },
        async roundEnd() {
          await capture.roundEnd();
          await h.host.evaluate(() => performance.mark('kaki-kitchen-round-end').name);
          await writeFile(join(h.evidence, 'renderer-end.json'), JSON.stringify(await session.send('Performance.getMetrics')));
          const trace = await h.browser.stopTracing();
          stopped = true;
          await writeFile(join(h.evidence, 'round-trace.json.gz'), gzipSync(trace));
          /** @type {unknown} */ const parsed = JSON.parse(trace.toString());
          const events = /** @type {{traceEvents:TraceEvent[]}} */ (parsed).traceEvents;
          const start = events.find(e => e.name === 'kaki-kitchen-round-start');
          const end = events.find(e => e.name === 'kaki-kitchen-round-end');
          assert.ok(start && end && end.pid === start.pid && end.tid === start.tid && end.ts - start.ts >= 180e6,
            'Trace must contain both marks on the host renderer thread across the full round');
          const thread = events.filter(e => e.pid === start.pid && e.tid === start.tid && e.ts >= start.ts && e.ts <= end.ts);
          const gc = thread.filter(e => e.ph === 'X' && e.dur !== undefined && /GC|Scaveng|MarkCompact/i.test(e.name));
          // Keep nested GC scopes as separate events. Adding their durations would double count.
          await writeFile(join(h.evidence, 'renderer-gc.json'), JSON.stringify({
            renderer: { pid: start.pid, tid: start.tid }, startUs: start.ts, endUs: end.ts,
            threadEvents: thread.length, gcEvents: gc.map(e => ({ name: e.name, category: e.cat, startUs: e.ts, durationUs: e.dur })),
          }, null, 2));
        },
      });
    } finally {
      try { if (tracing && !stopped) await h.browser.stopTracing(); }
      finally { await session.detach(); }
    }
  },
};
export default scenario;
