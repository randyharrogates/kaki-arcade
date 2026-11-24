import { measureHitBox } from '../../tools/uat/hit-box';
import { tvAction } from '../../tools/uat/tv-select';
import { chooseLevel } from './T-17-one-level.mjs';
const geometryModule = `/@fs${new URL('../../tools/uat/hit-box.ts', import.meta.url).pathname}`;
import { resizeViewport } from '../../tools/uat/viewport';
// CTRL-002. Run by the integrator; this script alone does not constitute visual acceptance.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function layoutEngine(h) {
  const page = await h.newPhone();
  await liveTargets(h,page);
  await h.resetPhone(page);
  const names = ['stick-faces','options','peek-pick','picker','dpad-only','text-only','cards','hidden-cards','readonly-hidden-cards','long-answer','shoulders','disabled-options','disabled-faces','every'];
  /** @param {string} name */
  const open = async name => {
    await page.goto(`${h.origin}/play?demo=controller&layout=${name}`);
    await page.locator('.ka-layout-engine').waitFor();
    if (name === 'peek-pick') await page.locator('[data-theme]').evaluateAll(nodes => { nodes.forEach(node => { node.setAttribute('data-theme','peek-poker'); }); });
  };
  for (const [width,height] of [[667,375],[844,390],[932,430]]) {
    assert.ok(width && height);
    const faceFloor = width >= 844 ? 110 : Math.max(89,110*width/844); // D-122, checked at every size.
    await resizeViewport(page, { width,height });
    for (const name of names) await h.step(`${name}-${String(width)}x${String(height)}`,async () => {
      await open(name);
      // K-06 hides controls during permission: measure them only after declining.
      const decline = page.getByRole('button', { name:'Not now',exact:true });
      if (await decline.isVisible()) {
        if (name === 'stick-faces' && width === 844) await h.shot('stick-faces-844-motion-prompt',page);
        if (name === 'every' && width === 667) await h.shot('every-667-motion-prompt',page);
        await decline.click();
      }
      const geometry = await page.locator('.ka-layout-engine').evaluate(async (engine, geometryPath) => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite variable source URL; the imported module contract is checked below.
    const geometryHelpers = /** @type {typeof import('../../tools/uat/hit-box')} */ (await import(geometryPath));

        const play = engine.closest('.ka-controller-play');
        if (!play) throw new Error('Missing play area');
        const box = play.getBoundingClientRect();
        const note = play.parentElement?.querySelector('.ka-controller-wake')?.getBoundingClientRect();
        const targets = [...engine.querySelectorAll('button, .ka-stick')].map(node => {
          const rect = node.classList.contains('ka-stick') ? (node.closest('.ka-stick-slot') ?? node).getBoundingClientRect() : geometryHelpers.hitBox(node);
          return { id:node.getAttribute('data-control') ?? 'stick',
            face:node.classList.contains('ka-layout-face'),
            capture:node.classList.contains('ka-stick') ? geometryHelpers.hitBox(node) : null,
            shape:['triangle','circle','cross','square'].find(shape => node.classList.contains(`ka-kit-${shape}`)),
            grid:node.closest('.ka-layout-grid') !== null,
            left:rect.left-box.left,top:rect.top-box.top,
            right:rect.right-box.left,bottom:rect.bottom-box.top,
            width:rect.width,height:rect.height,
            labelFontSize:parseFloat(getComputedStyle(node).fontSize),
            labelLineHeight:parseFloat(getComputedStyle(node.querySelector('span') ?? node).lineHeight),
            labelSingleLine:[...node.querySelectorAll('span')].every(span => { const r = document.createRange(); r.selectNodeContents(span); return new Set([...r.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top))).size <= 1; }),
            labelFits:!geometryHelpers.labelClipped(node, 0),
            label:(() => { const r = node.querySelector('span')?.getBoundingClientRect(); return r ? { left:r.left-box.left,right:r.right-box.left,height:r.height } : null; })() };
        });
        const scale = new DOMMatrixReadOnly(getComputedStyle(engine).transform).a;
        return { width:box.width,height:box.height,targets,scale,
          note:note ? { left:note.left-box.left,top:note.top-box.top,right:note.right-box.left,bottom:note.bottom-box.top } : null };
      }, geometryModule);
      for (const target of geometry.targets) {
        assert.ok(target.width/geometry.scale >= (target.face ? faceFloor : 89)-0.01 && target.height/geometry.scale >= (target.face ? faceFloor : 68)-0.01,`${name}: ${target.id} retains its floor even on an insufficient canvas`);
      }
      // D-328/D-329 deliberately scale an insufficient canvas uniformly;
      // floors above are checked before that explicit scale, never silently waived.
      assert.ok(geometry.scale > 0 && geometry.scale <= 1);
      // 'every' is a stress fixture that lists every kind at once; no phone can hold it at the floors,
      // so placement reports false while D-328/D-329 scales its preserved floors.
      const fits = await page.locator('.ka-layout-engine').getAttribute('data-fits');
      if (name === 'every') {
        for (const target of geometry.targets) assert.ok(target.left >= -0.5 && target.top >= -0.5 && target.right <= geometry.width+0.5 && target.bottom <= geometry.height+0.5,`every: ${target.id} inside play box`);
        assert.equal(fits,'false','every: reported as not fitting'); await h.shot(`every-${String(width)}`,page); return; }
      const diamond = ['stick-faces','shoulders','disabled-faces'].includes(name);
      const cannotFit = diamond && geometry.height < faceFloor*(1+2*95/110)+16;
      if (cannotFit) { assert.equal(fits,'false','square diamond retains its floor on an insufficient canvas'); await h.shot(`${name}-${String(width)}`,page); return; }
      const margin = Number(await page.locator('.ka-layout-engine').getAttribute('data-margin'));
      const gap = Number(await page.locator('.ka-layout-engine').getAttribute('data-gap'));
      assert.ok((name === 'shoulders' ? [5] : diamond ? [34,21,13] : [13,8,5]).includes(gap), `${name}: valid gap`);
      if (gap === 5 && name !== 'shoulders') assert.equal(margin,8,`${name}: compact gaps follow compact margin`);
      // Independent floor sums: D-122 scaled diamond, 296 px grid, and edge margins.
      // D-306 gives the stick + four faces its own ring-gap and edge ladder.
      const ring = diamond;
      const ringFloor = width >= 844 ? 110 : 89;
      /** @param {number} size @param {number} ringGap */
      const ringSpan = (size, ringGap) => size + 2*(size+ringGap)/Math.SQRT2;
      const floorExtent = Math.ceil(ringFloor+2*Math.ceil((ringFloor+13)/Math.SQRT2*64)/64);
      const ringHeight = geometry.height-(geometry.height >= floorExtent+10+21 ? 21 : 0);
      const ringMargin = [13,8,5].find(m => Math.ceil(ringSpan(ringFloor,13)) <= Math.floor(Math.min(ringHeight-2*m,geometry.width-3*m-ringFloor))) ?? 5;
      const ringAvailable = Math.floor(Math.min(ringHeight-2*ringMargin,geometry.width-3*ringMargin-ringFloor));
      const ringPreferred = await page.evaluate(async ({ width,height,path }) => {
        /** @type {unknown} */
        const loaded = await import(path);
        const kit = /** @type {{buttonSizes:(viewport:{width:number;height:number}) => {face:number}}} */ (loaded);
        return kit.buttonSizes({ width,height }).face;
      },{ width,height,path:`/@fs${join(process.cwd(),'packages/ui/src/buttons.ts')}` });
      const ringGap = [34,21,13].find(g => ringSpan(ringPreferred,g) <= ringAvailable) ?? 13;
      const expectedMargin = ring ? ringMargin : (['picker','peek-pick'].includes(name) && geometry.height < 322) ? 8 : 13;
      const expectedGap = name === 'shoulders' ? 5 : ring ? ringGap : ['picker','peek-pick'].includes(name) && geometry.height < 312 ? 5 : expectedMargin;
      assert.equal(margin,expectedMargin,`${name}: D-117 margin from floor sums`);
      assert.equal(gap,expectedGap,`${name}: D-118 spacing from floor sums`);
      if (diamond) {
        /** @param {string} shape */
        const face = shape => geometry.targets.find(t => t.face && t.shape === shape);
        const top = face('triangle'), right = face('circle'), bottom = face('cross'), left = face('square');
        assert.ok(top && right && bottom && left);
        // Board 4 diamond axes agree within 0.5 CSS px.
        assert.ok(Math.abs(top.left-bottom.left) <= 0.5 && Math.abs(left.top-right.top) <= 0.5,'opposite diamond faces align within 0.5 px');
        assert.ok(top.top < right.top && right.top < bottom.top && left.left < top.left && top.left < right.left);
        assert.ok(Math.abs((right.left-top.left)-(right.top-top.top)) <= 0.5,'equal diamond axes within 0.5 px');
      }
      if (name === 'options' || name === 'disabled-options') {
        assert.deepEqual(geometry.targets.map(t => t.id),['answers:a','answers:b','answers:c','answers:d']);
        const [a,b,c,d] = geometry.targets; assert.ok(a && b && c && d);
        assert.ok(a.left < b.left && c.left < d.left && a.top === b.top && c.top === d.top && a.top < c.top,'TV row order');
      }
      const stickTarget = geometry.targets.find(t => t.id === 'stick');
      if (name === 'stick-faces' && stickTarget?.capture) {
        assert.ok(stickTarget.capture.left <= stickTarget.left && stickTarget.capture.top <= stickTarget.top && stickTarget.capture.right >= stickTarget.right && stickTarget.capture.bottom >= stickTarget.bottom, 'D-454 capture contains visual stick');
        assert.ok(stickTarget.capture.right - stickTarget.capture.left >= stickTarget.width, 'D-454 capture covers visual stick');
        assert.ok(stickTarget.capture.bottom - stickTarget.capture.top >= stickTarget.height, 'D-454 capture covers visual stick height');
        assert.ok(stickTarget.capture.right - stickTarget.capture.left > stickTarget.width, 'D-454 capture extends into free centre');
      }
      assert.equal(fits,'true',`${name}: fits`);
      for (const [index,a] of geometry.targets.entries()) {
        assert.ok(a.left >= margin*geometry.scale-0.01 && a.top >= margin*geometry.scale-0.01 && a.right <= geometry.width-margin*geometry.scale+0.01 && a.bottom <= geometry.height-margin*geometry.scale+0.01,`${name}: ${a.id} inside play margins`);
        assert.ok(a.labelFits,`${name}: ${a.id} label overflows its button`);
        if (geometry.note) {
          const b = geometry.note;
          assert.ok(Number.isFinite(b.top) && b.bottom > b.top,'wake note measured separately from play area');
          if (a.left < b.right && b.left < a.right) assert.ok(b.top-a.bottom >= expectedMargin*geometry.scale-0.01,'margin to measured wake note');
          assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top,`${name}: ${a.id} overlaps wake note`);
        }
        if (a.id === 'lock:lock') {
          assert.ok(a.label);
          assert.ok(a.label.left >= a.left+13*geometry.scale && a.label.right <= a.right-13*geometry.scale, 'Lock in: label has 13 px inside each side');
          assert.ok(a.labelSingleLine, 'Lock in: one line');
        }
        assert.ok(a.width >= (a.face ? faceFloor : 89)-0.01 && a.height >= (a.face ? faceFloor : 68)-0.01,`${name}: ${a.id} target floor`);
        if (a.face) assert.ok(a.width >= faceFloor-0.01 && a.height >= faceFloor-0.01,`${name}: ${a.id} D-122 face floor at ${String(width)}`);
        for (const b of geometry.targets.slice(index+1)) {
          // D-306 reports face-ring spacing only. The stick column keeps
          // the edge step (13 → 8 → 5); other fixtures retain D-117/118.
          /** @param {{face:boolean,id:string}} target */
          const isCore = target => target.face || target.id === 'stick' || target.id === 'unused-stick';
          const pairGap = ring && a.face && b.face ? ringGap : ring && (name !== 'shoulders' || (isCore(a) && isCore(b))) ? margin : gap;
          const minimumGap = a.grid && b.grid && pairGap === 13 ? 8 : pairGap;
          const distance = a.face && b.face ? Math.hypot((a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2)-(a.width+b.width)/2 : Math.hypot(Math.max(a.left-b.right,b.left-a.right,0),Math.max(a.top-b.bottom,b.top-a.bottom,0));
          assert.ok(distance >= minimumGap*geometry.scale-0.01,`${name}: ${a.id} gap to ${b.id} at least ${String(minimumGap)}`);
          assert.ok((a.face && b.face) || a.right <= b.left+0.01 || b.right <= a.left+0.01 || a.bottom <= b.top+0.01 || b.bottom <= a.top+0.01,`${name}: ${a.id} overlaps ${b.id}`);
        }
      }
      if (name === 'long-answer' && width === 667) {
        await h.shot('long-answer-667-label',page);
        const answer = geometry.targets.find(t => t.id === 'answers:a');
        assert.ok(answer?.label,'long answer has a label');
        // D-127: this real bank answer may use the next type step when measured overflow occurs.
        assert.ok([34,21].includes(answer.labelFontSize),'long answer uses the phone type scale');
        assert.ok(answer.labelFits,'long answer fits its button');
      }
      if (name === 'peek-pick') {
        const cells = page.locator('.ka-layout-grid > button');
        assert.equal(await cells.count(),16);
        for (let i = 0; i < 16; i++) {
          assert.equal(await cells.nth(i).getAttribute('aria-label'),`Card ${String(i+1)}`);
          assert.equal(await cells.nth(i).getAttribute('aria-pressed'),i === 0 || i === 5 ? 'true' : null);
        }
        const lock = geometry.targets.find(t => t.id === 'lock:lock');
        assert.ok(lock && lock.width >= 144 && lock.height >= 144);
        assert.equal(lock.shape,undefined);
      }
      if (name === 'readonly-hidden-cards') {
        const backs = page.getByRole('img',{ name:'Hidden card',exact:true });
        assert.equal(await backs.count(),2);
        assert.deepEqual(await backs.allTextContents(),['','']);
        assert.equal(await backs.locator('svg').count(),0);
      }
      if (name === 'hidden-cards') {
        const backs = page.getByRole('button',{ name:'Hidden card',exact:true });
        assert.equal(await backs.count(),2,'card backs expose only their accessible name');
        assert.deepEqual(await backs.allTextContents(),['',''],'hidden card labels are not drawn');
      }
      await h.shot(`${name}-${String(width)}`,page);
    });
  }
  /** @returns {Promise<{control:string; revision:number; phase:string; value:unknown}[]>} */
  const outputs = async () => {
    const raw = /** @type {unknown} */ (JSON.parse(await page.getByLabel('Layout outputs').getAttribute('data-outputs') ?? '[]'));
    return /** @type {{control:string; revision:number; phase:string; value:unknown}[]} */ (raw);
  };
  const finger = await h.thumbs(page);
  /** @param {import('playwright').Locator} target */
  const down = async target => {
    const box = await target.boundingBox(); assert.ok(box);
    await finger.down({ x:box.x+box.width/2,y:box.y+box.height/2 });
  };
  await h.step('held face emits press and release with revision',async () => {
    await open('stick-faces'); await down(page.locator('[data-target="pick"]')); await finger.up();
    assert.deepEqual((await outputs()).map(o => [o.control,o.phase,o.value,o.revision]),[['pick','press',true,1],['pick','release',false,1]]);
  });
  await h.step('stick vector and neutral carry revision',async () => {
    await down(page.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick')); await finger.up();
    const stick = (await outputs()).filter(o => o.control === 'move');
    assert.ok(stick.length); assert.ok(stick.every(o => o.revision === 1));
    assert.deepEqual(stick.at(-1)?.value,{ x:0,y:0 });
  });
  await h.step('removed held control releases at its original revision',async () => {
    await down(page.locator('[data-target="pick"]'));
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('controller-demo-layout',{ detail:'watch' })); });
    await page.getByText('Watch the TV',{ exact:true }).first().waitFor();
    assert.deepEqual((await outputs()).at(-1),{ control:'pick',phase:'release',value:false,revision:1 });
    await finger.up();
    await h.shot('removed-mid-hold',page);
  });
  await h.step('surviving disabled face retains press revision across layout change',async () => {
    await open('stick-faces'); await down(page.locator('[data-target="pick"]'));
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('controller-demo-layout',{ detail:'disabled-faces' })); });
    await page.locator('[data-target="pick"][aria-disabled="true"]').waitFor();
    await finger.up();
    assert.deepEqual((await outputs()).slice(-2).map(o => [o.phase,o.revision]),[['press',1],['release',1]]);
    await down(page.locator('[data-target="pick"]'));
    assert.equal(await page.locator('[data-target="pick"]').getAttribute('data-held'),'false', 'D-454 dimmed face gives no press feedback');
    await finger.up();
    assert.deepEqual((await outputs()).map(o => [o.phase,o.revision]),[['press',1],['release',1]], 'D-454 dimmed press emits no new input');
    await h.shot('disabled-face-feedback',page);
  });
  await h.step('state-only grid update advances the wire revision',async () => {
    await open('picker');
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('controller-demo-layout',{ detail:'selected-picker' })); });
    await page.locator('.ka-layout-engine[data-revision="2"]').waitFor();
    assert.equal(await page.locator('.ka-layout-ghost').count(),0);
    await down(page.locator('[data-target="grid:1"]')); await finger.up();
    assert.equal((await outputs()).at(-1)?.revision,2);
  });
  await h.step('grid index and Lock in id',async () => {
    await open('picker'); await down(page.locator('[data-target="grid:0"]')); await finger.up();
    await down(page.locator('[data-target="lock:lock"]')); await finger.up();
    assert.deepEqual((await outputs()).map(o => [o.control,o.value,o.revision]),[['grid',0,1],['lock','lock',1]]);
  });
  await h.step('D-pad direction press and release',async () => {
    await open('dpad-only'); await down(page.getByRole('button',{ name:'Up',exact:true })); await finger.up();
    assert.deepEqual((await outputs()).map(o => [o.control,o.phase,o.value,o.revision]),[['directions','press','up',1],['directions','release','up',1]]);
  });
  await h.step('card id and disabled card',async () => {
    await open('cards'); await down(page.locator('[data-target="hand:queen"]')); await finger.up();
    await down(page.locator('[data-target="hand:ten"]')); await finger.up();
    assert.deepEqual((await outputs()).map(o => [o.control,o.value,o.revision]),[['hand','queen',1]]);
  });
  const checkTransition = async () => {
    const state = await page.locator('.ka-controller-play').evaluate(play => {
      const incoming = play.querySelector('.ka-layout-engine:not(.ka-layout-ghost)');
      const outgoing = play.querySelector('.ka-layout-ghost');
      if (!incoming) throw new Error('Missing incoming layer');
      return { parts:incoming.querySelectorAll('[data-part]').length,
        above:!outgoing || Number(getComputedStyle(incoming).zIndex) > Number(getComputedStyle(outgoing).zIndex),
        inert:!outgoing || outgoing.hasAttribute('inert'),
        opaque:!outgoing || getComputedStyle(outgoing).opacity === '1',
        noTaps:!outgoing || [outgoing,...outgoing.querySelectorAll('*')].every(node => getComputedStyle(node).pointerEvents === 'none') };
    });
    assert.ok(state.parts && state.above && state.inert && state.opaque && state.noTaps);
  };
  await h.step('answer choice transitions to Watch the TV without a blank frame',async () => {
    await open('options');
    const transitionMs = await page.locator('.ka-layout-engine').evaluate(node => parseFloat(getComputedStyle(node).getPropertyValue('--ka-duration-slow')));
    assert.ok(transitionMs > 0);
    const answer = await page.locator('[data-target="answers:a"]').boundingBox(); assert.ok(answer);
    // Sample a blank interior patch, away from the icon, label, rounded edge and press scale.
    const sample = { x:Math.round(answer.x+answer.width/4), y:Math.round(answer.y+answer.height/4) };
    await down(page.locator('[data-target="answers:a"]')); await finger.up();
    assert.deepEqual((await outputs()).map(o => [o.control,o.value,o.revision]),[['answers','a',1]]);
    const strip = await h.frameStrip('answer-transition',page,{ frames:12,everyMs:Math.ceil(transitionMs/10),checkFrame:checkTransition });
    assert.equal(await page.locator('.ka-layout-ghost').count(),0);
    assert.equal(await page.locator('.ka-layout-engine').count(),1);
    // Inspect the actual strip frames, so a transparent incoming layer cannot pass on timing alone.
    const source = `data:image/jpeg;base64,${(await readFile(join(h.evidence,strip))).toString('base64')}`;
    const decoder = await page.context().newPage();
    try {
      const viewport = page.viewportSize(); assert.ok(viewport);
      const scale = await page.evaluate(() => devicePixelRatio);
      const pixels = await decoder.evaluate(async ({ source,sample,viewport,scale }) => {
        const image = new Image(); image.src = source; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
        const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Missing pixel decoder');
        ctx.drawImage(image,0,0);
        const columns = Math.max(1,Math.min(3,12,Math.floor(1920/(viewport.width*scale))));
        return Array.from({ length:12 },(_,i) => [...ctx.getImageData(
          i%columns*viewport.width*scale+sample.x*scale,Math.floor(i/columns)*(viewport.height*scale+28)+sample.y*scale,1,1).data].slice(0,3));
      },{ source,sample,viewport,scale });
      const background = pixels.at(-1); assert.ok(background);
      const contrast = pixels.map(pixel => Math.hypot(...pixel.map((channel,i) => channel-(background[i] ?? 0))));
      const first = contrast[0]; assert.ok(first !== undefined && first > 30,'strip starts with visible outgoing answer');
      let decreases = 0;
      for (let i = 1; i < contrast.length; i++) {
        const before = contrast[i-1] ?? 0, after = contrast[i] ?? 0;
        assert.ok(after <= before+4,`frame ${String(i+1)}: outgoing contrast must not increase (JPEG tolerance)`);
        if (before-after > 4) decreases++;
        assert.ok(before-after < first*0.8,'outgoing controls must not disappear in one step');
      }
      assert.ok(decreases >= 3,'outgoing contrast falls progressively across at least three intervals');
    } finally { await decoder.close(); }
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('controller-demo-layout',{ detail:'options' })); });
    await h.frameStrip('answer-return',page,{ frames:12,everyMs:Math.ceil(transitionMs/10),checkFrame:checkTransition });
    assert.equal(await page.locator('.ka-layout-ghost').count(),0);
    await down(page.locator('[data-target="answers:a"]')); await finger.up();
    assert.equal((await outputs()).at(-1)?.revision,3);
  });
  await h.step('reduced motion keeps state changes and omits transition animations',async () => {
    await page.emulateMedia({ reducedMotion:'reduce' }); await open('options');
    await down(page.locator('[data-target="answers:a"]')); await finger.up();
    assert.equal(await page.locator('.ka-layout-ghost').count(),0);
    assert.equal(await page.locator('.ka-layout-engine').evaluate(node => node.getAnimations({ subtree:true }).length),0);
    await h.shot('reduced-motion-watch',page);
    await page.evaluate(() => { window.dispatchEvent(new CustomEvent('controller-demo-layout',{ detail:'options' })); });
    assert.equal(await page.locator('.ka-layout-ghost').count(),0);
    assert.equal(await page.locator('.ka-layout-engine').evaluate(node => node.getAnimations({ subtree:true }).length),0);
    await h.shot('reduced-motion',page);
  });
}

/** Shipped layouts in paired sessions, measured in rendered viewport pixels.
 * @param {import('../../tools/uat/harness').Harness} h
 * @param {import('playwright').Page} phone */
async function liveTargets(h,phone) {
  for (const game of ['console','tabao-rush','peek-poker','rabakz']) {
    await h.step(`CTRL-005 ${game} standard live layout`,async () => {
      await h.newRoom(); await h.resetPhone(phone);
      await resizeViewport(phone,{width:844,height:390});
      await h.openJoin(phone,'Target');
      await phone.getByRole('button',{name:'Join',exact:true}).click();
      await h.waitSeated(phone,'Target');
      if (game !== 'console') {
        // createRound copies step, so install the observer before selecting the game.
        if(game==='tabao-rush') await h.host.evaluate(async path=>{
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite source module has the checked game-module contract.
          const {tabaoRush}=/** @type {typeof import('../../games/tabao-rush/src/index')} */ (await import(path));
          const step=tabaoRush.step.bind(tabaoRush);
          Reflect.set(window,'k19MultiHeld',false);
          tabaoRush.step=(state,inputs,dt)=>{
            for(const frame of inputs.frames.values()) if((frame.axes[0] || frame.axes[1]) && (frame.held & ((1<<4)|(1<<5)))===((1<<4)|(1<<5))) Reflect.set(window,'k19MultiHeld',true);
            return step(state,inputs,dt);
          };
        },`/@fs${new URL('../../games/tabao-rush/src/index.ts',import.meta.url).pathname}`);
        await tvAction(h,phone,'Pick a game');
        for (let i=0;i<3;i++) {
          if (await h.host.locator(`[data-game="${game}"][data-focused="true"]`).count()) break;
          await tvAction(h,phone,'Next');
        }
        await h.until(() => h.host.locator(`[data-game="${game}"][data-focused="true"]`).isVisible(),{label:'Intended game focused',timeoutMs:10000});
        await tvAction(h,phone,'Select'); await tvAction(h,phone,'Start');
        if (game === 'tabao-rush') {
          await chooseLevel(h,phone,'kopitiam-first-shift');
          const tutorial=h.host.locator('.tr-tutorial');
          const prompt=phone.getByRole('button',{name:'Tap to enable motion',exact:true});
          const ready=phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button');
          await h.until(()=>ready.isVisible(),{label:'Cook ready controller',timeoutMs:15000});
          await h.settleAnimations(phone);
          for(let attempt=0;attempt<5 && !await tutorial.isVisible() && !await prompt.isVisible() && !await h.host.locator('.tr-cook-picker[hidden]').count();attempt++) {
            await ready.click(); await h.host.waitForTimeout(300);
          }
          await h.until(()=>h.host.locator('.tr-cook-picker[hidden]').count(),{label:'Cook picker exit',timeoutMs:15000});
          assert.equal(await h.host.locator('.tr-cook-picker[hidden]').count(),1);
          await h.until(async()=>await tutorial.isVisible() || await h.host.locator('.tr-tutorial[hidden]').count()>0,{label:'Tutorial or play',timeoutMs:15000});
          await h.until(async()=>await prompt.isVisible() || await phone.locator('.ka-motion-status').isVisible(),{label:'Tutorial motion step or status',timeoutMs:15000});
          const decline=phone.getByRole('button',{name:'Not now',exact:true});
          if(await decline.isVisible()) {
            for(const promptWidth of [844,667]) {
              await resizeViewport(phone,{width:promptWidth,height:promptWidth===844 ? 390 : 375});
              await h.settleAnimations(phone);
              for(const name of ['Tap to enable motion','Not now']) {
                const box=await measureHitBox(phone.getByRole('button',{name,exact:true}));
                await h.check(`CTRL-005 ${name} ${String(promptWidth)}`,()=>{assert.ok(box.width>=55 && box.height>=55,JSON.stringify(box));});
              }
              await h.shot(`CTRL-005-${game}-${String(promptWidth)}-motion-prompt`,phone);
            }
            await resizeViewport(phone,{width:844,height:390});
            await decline.click();
          }
          for(let attempt=0;attempt<5 && await tutorial.isVisible();attempt++) {
            await h.settleAnimations(phone);
            await phone.getByRole('button',{name:'Skip tutorial',exact:true}).click();
            await h.host.waitForTimeout(300);
          }
          assert.equal(await h.host.locator('.tr-tutorial[hidden]').count(),1);
        }
      }
      const engine=phone.locator('.ka-layout-engine:not(.ka-layout-ghost)');
      const expected=game==='peek-poker' ? Array.from({length:16},(_,i)=>`grid:${String(i)}`).concat('lock:go')
        : game==='rabakz' ? ['answer:0','answer:1','answer:2','answer:3','skip:skip'] : game==='console' ? ['console-menu-choose','unused-face-bottom','unused-face-left','unused-face-top'] : ['circle','cross','square','triangle'];
      const marker=game==='peek-poker' ? '[data-target="grid:0"]' : game==='rabakz' ? '[data-target="answer:0"]' : game==='console' ? '[data-part="console-menu-choose"]' : '[data-part="cross"]';
      await h.until(()=>engine.locator(marker).count(),{label:`${game} play layout marker`,timeoutMs:30000});
      assert.equal(await engine.locator(marker).count(),1);
      await h.host.clock.install(); await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now())+50);
      try {
        for (const [width,height] of [[844,390],[667,375],[390,844]]) {
          assert.ok(width && height);
          await resizeViewport(phone,{width,height});
          if(height>width && game!=='console') {
            await h.check('CTRL-005 portrait gameplay unsupported (D-454)',async()=>{assert.equal(await phone.locator('.ka-controller-portrait').isVisible(),true);});
            await h.shot(`CTRL-005-${game}-portrait-rotate`,phone);continue;
          }
          await h.settleAnimations(phone);
          await h.shot(`CTRL-005-${game}-${String(width)}x${String(height)}`,phone);
          const targets=phone.locator('.ka-controller-shell button, .ka-controller-shell .ka-stick, .ka-controller-shell [data-kind="swipe"] > div').filter({visible:true});
          await h.check('CTRL-005 expected interactive target set',async()=>{
            const actual=await engine.locator('[data-target]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-target')));
            for(const id of expected) assert.ok(actual.includes(id),`${game}: missing ${id}; saw ${JSON.stringify(actual)}`);
            if(game==='peek-poker') assert.equal(await engine.locator('[data-part="grid"] button').count(),16);
            if(game==='rabakz') assert.equal(await engine.locator('[data-part="answer"] button').count(),4);
            if(game==='console' || game==='tabao-rush') assert.equal(await engine.locator('.ka-stick').count(),1);
            assert.ok(await targets.count()>0);
          });
          for(const target of await targets.all()) {
            const box=await measureHitBox(target);
            await h.check(`CTRL-005 ${game} ${String(width)} ${await target.getAttribute('aria-label') ?? await target.textContent() ?? 'unnamed'}`,()=>{assert.ok(box.width>=55 && box.height>=55,JSON.stringify(box));});
          }
          if(game==='tabao-rush' && width===844) {
            const fingers=await h.thumbs(phone);
            try {
              const controls=[phone.locator('.ka-layout-engine:not(.ka-layout-ghost) .ka-stick'),phone.locator('[data-target="circle"]'),phone.locator('[data-target="cross"]')];
              for(const [i,target] of controls.entries()) {
                const box=await target.boundingBox();assert.ok(box);
                await fingers.down({x:box.x+box.width/2,y:box.y+box.height/2},i+1);
              }
              const stickBox=await controls[0]?.boundingBox(); assert.ok(stickBox);
              await fingers.move([{x:stickBox.x+stickBox.width*0.75,y:stickBox.y+stickBox.height/2}],{id:1});
              // Allow real transport timers and simulation steps during the hold.
              await h.host.clock.resume();
              await h.check('CTRL-005 host receives moving stick and both buttons',async()=>{
                await h.until(()=>h.host.evaluate(()=>Reflect.get(window,'k19MultiHeld')===true),{label:'Host simultaneous frame',timeoutMs:5000});
              });
              await h.host.clock.pauseAt(await h.host.evaluate(()=>Date.now())+50);
              await h.check('CTRL-005 stick and two buttons held simultaneously',async()=>{
                assert.equal(await controls[1]?.getAttribute('data-held'),'true');
                assert.equal(await controls[2]?.getAttribute('data-held'),'true');
                assert.equal(await controls[0]?.getAttribute('data-held'),'true');
              });
              await h.shot('CTRL-005-three-fingers',phone);
            } finally {await fingers.dispose();}
          }
        }
      } finally {await h.host.clock.resume();}
    },180000,{independent:true});
  }
}
