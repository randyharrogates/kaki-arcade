import { tvAction } from '../../tools/uat/tv-select.js';
// PERF-002, PERF-023: real pairing; development fixture uses the public presentation contract.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function detailBenchmark(h) {
  assert.equal(h.maxPhones, 1);
  await h.host.addInitScript(() => {
    if (location.pathname !== '/host') return;
    localStorage.removeItem('kaki.host-device.platform.detail-benchmark-console-e2e-v3');
    localStorage.removeItem('kaki.host-device.platform.settings');
    const url = new URL(location.href); url.searchParams.set('fixture', 'console-e2e');
    history.replaceState(null, '', url);
  });
  // Measure the actual probe promise, independently of total preparation.
  await h.host.route('**/src/detail-preparation.ts', async route => {
    const response = await route.fetch(); const source = await response.text();
    const marker = 'const probe = probeIdleCadence(browserCadenceSource());';
    assert.ok(source.includes(marker), 'Idle probe observation seam still matches');
    await route.fulfill({ response, body: source.replace(marker, `${marker}
      const probeStarted = performance.now();
      probe.result.then(() => { document.documentElement.dataset.uatIdleProbeMs = String(performance.now() - probeStarted); });`) });
  });
  await h.createRoom();
  const { page: phone } = await h.joinPhone('Benchmark');
  const results = [];
  for (const scenario of ['auto', 'cached', 'slow', 'explicit-full', 'no-scene']) {
    await h.host.setViewportSize({ width: 1920, height: 1080 });
    const beforeRuns = await h.host.evaluate(scenario => {
      const url = new URL(location.href);
      url.searchParams.delete('benchmark-slow'); url.searchParams.delete('benchmark-no-scene');
      if (scenario === 'slow') url.searchParams.set('benchmark-slow', '1');
      if (scenario === 'no-scene') url.searchParams.set('benchmark-no-scene', '1');
      history.replaceState(null, '', url);
      if (scenario !== 'cached') localStorage.removeItem('kaki.host-device.platform.detail-benchmark-console-e2e-v3');
      localStorage.setItem('kaki.host-device.platform.settings', JSON.stringify({ schemaVersion: 1, data: { detailMode: scenario === 'explicit-full' ? 'full' : 'auto', measurement: null } }));
      delete document.documentElement.dataset.uatIdleProbeMs;
      delete document.documentElement.dataset.benchmarkAssets;
      delete document.documentElement.dataset.benchmarkAtlas;
      return Number(document.documentElement.dataset.benchmarkRuns ?? 0);
    }, scenario);
    await phone.locator('.phone-game-page[data-lobby-home="true"] [data-part="console-menu-choose"] button').click();
    await tvAction(h, phone, 'Select');
    await tvAction(h, phone, 'Start');
    if (scenario === 'auto' || scenario === 'slow') {
      await h.host.getByText('Starting…', { exact: true }).waitFor();
      if (scenario === 'auto') {
        await h.frameStrip('auto-starting-1920', h.host, { frames: 3, everyMs: 300, checkFrame: async () => {
          assert.equal(await h.host.getByText('Starting…', { exact: true }).isVisible(), true);
        } });
      } else await h.shot(`${scenario}-starting-1920`);
    }
    await h.host.getByRole('main', { name: 'Console test game' }).waitFor();
    const result = await h.host.evaluate(() => ({ measurement: /** @type {unknown} */ (JSON.parse(localStorage.getItem('kaki.host-device.platform.detail-benchmark-console-e2e-v3') ?? 'null')), detail: document.documentElement.dataset.chosenDetail, assets: document.documentElement.dataset.benchmarkAssets, atlas: document.documentElement.dataset.benchmarkAtlas, probeMs: Number(document.documentElement.dataset.uatIdleProbeMs), costMs: Number(document.documentElement.dataset.detailPreparationMs), runs: Number(document.documentElement.dataset.benchmarkRuns ?? 0) }));
    const sceneRuns = result.runs - beforeRuns;
    // Persist diagnostics before assertions so a failed scenario retains its measured value.
    results.push({ scenario, sceneRuns, ...result });
    await writeFile(join(h.evidence, 'detail.json'), JSON.stringify(results, null, 2));
    h.note(`${scenario} detail preparation ms (diagnostic)`, result.costMs);
    await writeFile(join(h.evidence, 'detail-timings.md'), ['| Scenario | Preparation ms (diagnostic) | Scene runs |', '|---|---:|---:|', ...results.map(row => `| ${row.scenario} | ${String(row.costMs)} | ${String(row.sceneRuns)} |`)].join('\n') + '\n');
    if (scenario === 'slow') { assert.equal(result.detail, 'lower'); assert.equal(result.assets, 'half'); assert.ok(result.atlas?.endsWith('.webp')); }
    if (['cached', 'explicit-full', 'no-scene'].includes(scenario)) { assert.equal(sceneRuns, 0); assert.equal(result.assets, undefined); assert.equal(result.atlas, undefined); assert.equal(result.detail, 'full');  }
    if (['cached', 'explicit-full', 'no-scene'].includes(scenario)) {
      await h.step(scenario === 'cached' ? 'Cached preparation < measured idle probe cost + 100 ms' : `${scenario} preparation < 100 ms`, async () => {
        await h.check('PERF-023 skip cost', () => {
        if (scenario === 'cached') assert.ok(Number.isFinite(result.probeMs) && result.probeMs >= 0, 'Measured idle probe required');
        assert.ok(Number.isFinite(result.costMs) && result.costMs >= 0 && result.costMs < (scenario === 'cached' ? result.probeMs + 100 : 100), 'PERF-023 bounded skip preparation cost');
        });
      });
    }
    if (scenario === 'no-scene') assert.equal(result.measurement, null);
    await h.shot(`${scenario}-ready-1920`);
    // Sampling and cost recording are finished before changing the viewport.
    await h.host.setViewportSize({ width: 1280, height: 720 });
    await h.shot(`${scenario}-ready-1280`);
    await tvAction(h, phone, 'Menu');
    await tvAction(h, phone, 'Quit to picker');
    await h.host.keyboard.press('Escape');
  }
  await writeFile(join(h.evidence, 'detail.json'), JSON.stringify(results, null, 2));
}
