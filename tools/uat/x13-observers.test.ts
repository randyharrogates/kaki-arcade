import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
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
