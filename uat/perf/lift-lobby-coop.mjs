import assert from 'node:assert/strict';
import { startMovingJob } from '../slices/LL-07-manifest-clearance.mjs';
import { stick } from '../slices/T-17-one-level.mjs';

/** @param {boolean} versus @param {boolean} [quad] @returns {import('../../tools/perf/browser.ts').Scenario} */
export function lastLorryRound(versus,quad=false) {
  return {
    name: quad ? 'lift-lobby-four-crews' : versus ? 'lift-lobby-versus' : 'lift-lobby-coop', busiestRound:true,
    inputReason:'Measures host frames during eight-player movement.',
    async run(h, capture) {
      assert.equal(h.maxPhones, 8);
      const phones = await startMovingJob(h, versus, false, 8, quad?4:2);
      const rooms = h.host.locator('.ll-arena canvas[data-lift-renderer="webgl2"]');
      await h.until(() => rooms.evaluateAll((canvases,n) => canvases.length===n && canvases.every(node =>
        node instanceof HTMLCanvasElement && Number(node.dataset.liftTriangles)>0), quad ? 4 : versus ? 2 : 1), {
        label:'Live 3D Last Lorry',timeoutMs:30000,
      });
      await h.shot('eight-movers-depart');
      await capture.roundStart();
      const finish = h.host.locator('.game-final-hint').filter({hasText:'Continue'});
      const started = performance.now();
      let cycle = 0;
      while (!(await finish.isVisible())) {
        assert.ok(performance.now()-started<320000,'Stage 8 must reach its receipt');
        await Promise.all(phones.map(async (phone,seat) => {
          const yaw=(cycle%8+seat)*Math.PI/4;
          await stick(phone, Math.cos(yaw),Math.sin(yaw),350);
          if ((cycle+seat)%10===0) {
            const grip=phone.getByRole('button',{name:'Grip / drop',exact:true});
            if (await grip.isVisible()) {
              try {
                await grip.click({timeout:1500});
              } catch (error) {
                // The final tick can replace the phone controls while Playwright is clicking.
                if (!(error instanceof Error) || error.name !== 'TimeoutError' || !(await finish.isVisible())) throw error;
              }
            }
          }
        }));
        cycle++;
      }
      await capture.roundEnd();
      await h.shot('eight-movers-receipt');
    },
  };
}
export default lastLorryRound(false);
