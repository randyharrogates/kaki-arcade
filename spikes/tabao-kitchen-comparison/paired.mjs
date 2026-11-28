import '../../tools/perf/hooks.mjs';
import { chromium } from 'playwright';
import { Harness } from '../../tools/uat/harness.ts';
import { joinPhones, start, view } from '../../uat/slices/T-17-one-level.mjs';
import { faceStation, walkPoints } from '../../tools/uat/walk.ts';
import { armPhoneFeedback } from '../../tools/perf/action-timing.ts';
import { mkdtemp, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const origin = process.argv[2], folder = new URL('../../uat/evidence/T-86-kitchen-comparison/perspective-stall/', import.meta.url).pathname;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
    const h = new Harness(browser, origin, await mkdtemp('/private/tmp/kaki-comparison-room-'), 'paired-kitchen', 2, {});
    h.nativeHostClock = true;
    await h.init();
    await h.recordHostWebgl();
    await h.host.route(origin + '/host', route => route.fulfill({ status: 302, headers: { location: '/kitchen-comparison.html?room=1' } }));
    await h.createRoom();
    await h.host.evaluate(async (path) => {
        const mod = await import(path);
        window.events = [];
        window.__trPerfRecord = e => window.events.push(e);
        mod.install();
    }, '/@fs' + new URL('../../games/tabao-rush/dev/console-perf.ts', import.meta.url).pathname);
    const phones = await joinPhones(h, 2);
    await start(h, phones, 0);
    await h.host.locator('aside:not([hidden]) canvas').waitFor();
    const heldBowl = v => v.items.find(item => item.container === 'bowl' && item.place.kind === 'held' && item.place.cook === 'seat-1');
    await h.until(async () => Boolean(heldBowl(await view(h.host))), {stepMs:50,timeoutMs:6000,label:'First player starts with the bowl'});
    const initial = await view(h.host);
    const bowl = heldBowl(initial);
    assert.ok(bowl, 'Two-phone comparison must start with the handoff bowl');
    const read = index => async () => (await view(h.host)).cooks.find(c => c.id === 'seat-' + (index + 1));
    const face = index => faceStation(h.host, phones[index], read(index), initial.level, 8, {x:0,y:-1});
    const cross = index => phones[index].locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button').click();
    const place = async () => (await view(h.host)).items.find(item => item.id === bowl.id)?.place;
    await face(0);
    await cross(0);
    await h.until(async () => {const p = await place(); return p?.kind === 'counter' && p.tile === 8;}, {stepMs:50,timeoutMs:6000,label:'Bowl on shared counter'});
    await walkPoints(phones[0], read(0), [{x:6.3,y:1.5}]);
    await face(1);
    await cross(1);
    await h.until(async () => (await place())?.cook === 'seat-2', {stepMs:50,timeoutMs:6000,label:'Second phone holds bowl'});
    for (const phone of phones)
        await phone.evaluate(() => {
            window.events = [];
            window.__perfEmit = (stage, player, sequence) => window.events.push({ stage, player, sequence, epochMs: performance.timeOrigin + performance.now() });
        });
    for (let i = 0; i < 100; i++) {
        const index = i % 2, phone = phones[index], sample = { player: 'seat-' + (index + 1), sequence: i };
        await h.host.evaluate(s => { window.__trPerfArm = s; }, sample);
        await phone.evaluate(armPhoneFeedback, { ...sample, pressedScale: .97 });
        const box = await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="cross"] button').boundingBox();
        assert.ok(box);
        const thumb = await h.thumbs(phone);
        try {
            await thumb.down({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
            await h.host.waitForFunction(() => window.__trPerfArm?.applied, null, { timeout: 3000 });
            await phone.waitForTimeout(35);
        }
        finally {
            await thumb.dispose();
        }
        await phone.waitForTimeout(45);
    }
    const host = await h.host.evaluate(() => window.events), touch = (await Promise.all(phones.map(p => p.evaluate(() => window.events)))).flat();
    const samples = touch.filter(e => e.stage === 'touch').map(t => {
        const at = (events, stage) => events.find(e => e.sequence === t.sequence && e.player === t.player && e.stage === stage)?.epochMs;
        return { sequence: t.sequence, inputMs: at(host, 'applied') - t.epochMs, receiptMs: at(host, 'receipt') - t.epochMs, feedbackMs: at(touch, 'feedback') - t.epochMs };
    });
    assert.equal(samples.length, 100);
    assert.ok(samples.every(s => Number.isFinite(s.inputMs) && s.inputMs >= 0));
    const result = { browser: browser.version(), renderer: h.hostWebglRenderer, phones: 2, mode: 'Current kitchen plus live 3D mirror', samples };
    await writeFile(folder + 'paired.json', JSON.stringify(result, null, 2) + '\n');
    console.log('Paired samples', samples.length, 'p95', samples.map(s => s.inputMs).sort((a, b) => a - b)[94]);
}
finally {
    await browser.close();
}
