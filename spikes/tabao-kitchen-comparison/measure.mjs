// Run against the local Vite development server with the comparison worktree installed.
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import { availableParallelism, loadavg } from 'node:os';
import assert from 'node:assert/strict';
const url = process.argv[2] || 'http://127.0.0.1:5490/kitchen-comparison.html';
const out = new URL('../../uat/evidence/T-86-kitchen-comparison/perspective-stall/', import.meta.url);
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--disable-background-timer-throttling'] });
try {
    const results = { browser: browser.version(), startLoad: loadavg(), cpus: availableParallelism(), runs: [] };
    for (const mode of ['both', 'sprite', 'mesh']) {
        const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
        page.on('pageerror', e => console.error('page:', e.message));
        page.on('console', m => { if (m.type() === 'error')
            console.error(m.text()); });
        await page.goto(url + '?mode=' + mode);
        await page.waitForFunction(() => window.kitchenTrial, {}, { timeout: 60000 });
        if (mode === 'both') {
            await page.locator('#replay').click();
            await page.waitForFunction(() => window.kitchenTrial.state().stage === 2);
            await page.screenshot({ path: new URL('counter.png', out).pathname });
        }
        await page.waitForFunction(() => window.kitchenTrial.state().stage === 6, {}, { timeout: 18000 });
        assert.equal(await page.evaluate(() => window.kitchenTrial.state().owner), 700);
        if (mode === 'both')
            await page.screenshot({ path: new URL('handoff.png', out).pathname });
        else {
            // One motion workload per renderer, followed by local input sampling in the same run.
            await page.evaluate(() => window.kitchenTrial.start());
            for (let i = 0; i < 3; i++) {
                await page.locator('#replay').click();
                await page.waitForFunction(() => window.kitchenTrial.state().stage === 6);
            }
            const motion = await page.evaluate(() => window.kitchenTrial.stop());
            await page.locator('#play').click();
            await page.keyboard.down('KeyD');
            await page.waitForFunction(() => window.kitchenTrial.state().x >= 8.45);
            await page.keyboard.up('KeyD');
            await page.keyboard.down('KeyW');
            await page.waitForFunction(() => window.kitchenTrial.state().target === 8);
            await page.keyboard.up('KeyW');
            await page.evaluate(() => window.kitchenTrial.start());
            for (let i = 0; i < 120; i++) {
                await page.keyboard.press('Space');
                await page.waitForTimeout(56 + (i % 7) * 3);
            }
            const readings = await page.evaluate(() => window.kitchenTrial.stop());
            assert.equal(readings.inputToStepMs.n, 120);
            results.runs.push({ mode, motionFrames: motion.frameMs, motionOver50: motion.framesOver50, ...readings });
            console.log(mode, readings);
        }
        await page.close();
    }
    results.endLoad = loadavg();
    await writeFile(new URL('measurements.json', out), JSON.stringify(results, null, 2) + '\n');
}
finally {
    await browser.close();
}
