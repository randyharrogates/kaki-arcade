/** @typedef {typeof import('../../games/tabao-rush/dev/console-perf.ts')} ConsolePerf */
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { joinPhones, start, stick } from '../slices/T-17-one-level.mjs';
import { armPhoneFeedback } from '../../tools/perf/action-timing';
/** @type {import('../../tools/perf/browser.ts').Scenario} */
const scenario={
  name:'tabao-rush-console',
  // Measure the full-house kitchen with eight cooks through the production selector.
  busiestRound:true,
  async run(h,capture) {
    assert.equal(h.maxPhones,8,'Use --phones 8');
    const development=capture.build!=='production';
    if(development){
      await capture.observe(h.host);
      await h.host.evaluate(async url=>{
        const loaded=/** @type {unknown} */ (await import(/* @vite-ignore */ url));
        const module=/** @type {ConsolePerf} */ (loaded);
        if(!window.__kakiPerfRecord)throw new Error('Timing capture was not installed');
        window.__trPerfRecord=window.__kakiPerfRecord;module.install();
      },`/@fs${new URL('../../games/tabao-rush/dev/console-perf.ts',import.meta.url).pathname}`);
    }
    const phones=await joinPhones(h,8);
    if(development)for(const phone of phones){
      await capture.observe(phone);
      await phone.evaluate(()=>{
        let frame=0;const tick=()=>{frame++;requestAnimationFrame(tick);};requestAnimationFrame(tick);
        window.__perfEmit=(stage,player,sequence)=>window.__kakiPerfRecord?.({marker:'kaki-perf-timing-v1',stage,player,sequence,frame,epochMs:performance.timeOrigin+performance.now()});
      });
    }
    await start(h,phones,7);
    const textures=await h.host.locator('[data-tr-texture-bytes]').evaluate(node=>({runtimeDecodedBytes:Number(/** @type {HTMLElement} */(node).dataset.trTextureBytes),manifestDecodedBytes:Number(/** @type {HTMLElement} */(node).dataset.trManifestTextureBytes)}));
    assert.ok(textures.runtimeDecodedBytes>0&&textures.runtimeDecodedBytes<=256_000_000);
    assert.ok(textures.manifestDecodedBytes>0&&textures.manifestDecodedBytes<=256_000_000);
    await writeFile(join(h.evidence,'texture-memory.json'),JSON.stringify({requirement:'PERF-024',level:'zi-char-full-house',budgetBytes:256_000_000,...textures},null,2)+'\n');
    await capture.roundStart();
    const began=performance.now();let sequence=0;
    // Complete the real 210 s round, including >= 60 s of input on every phone.
    while(performance.now()-began<198000){
      for(const [i,phone] of phones.entries()){
        await stick(phone,sequence%2?1:-1,sequence%4<2?0.5:-0.5,89);
        const sample={player:`seat-${String(i+1)}`,sequence:sequence++};
        if(development){
          await h.host.evaluate(sample=>{window.__trPerfArm=sample;},sample);
          await phone.evaluate(armPhoneFeedback,{...sample,pressedScale:0.97});
        }
        const button=phone.locator('[data-part="cross"] button'),box=await button.boundingBox();assert.ok(box);
        const thumb=await h.thumbs(phone);
        try {
          await thumb.down({x:box.x+box.width/2,y:box.y+box.height/2});
          await phone.waitForTimeout(55);
          if(development)await h.host.waitForFunction(sequence=>window.__trPerfArm?.sequence===sequence&&window.__trPerfArm.applied,sample.sequence,{timeout:2000});
        }finally{await thumb.dispose();}
      }
    }
    // D-355: round completion exposes Play again on the TV; phones remain remotes.
    await h.host.getByRole('button',{name:'Play again',exact:true}).waitFor({timeout:30000});
    // Include overlap completion and the bounded deferred renderer disposal.
    await h.host.waitForTimeout(1500);
    await capture.roundEnd();
  },
};
export default scenario;
