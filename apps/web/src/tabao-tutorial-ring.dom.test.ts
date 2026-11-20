import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from 'vite';
import { expect, it } from 'vitest';

it('TR-055 / D-311 tutorial perimeters clear every other station label at both TV sizes', async () => {
  const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));
  const entry = path('./tutorial-ring.fixture.ts');
  const bundle = await build({ configFile: false, build: { write: false, target: 'esnext', lib: { entry, formats: ['es'] } }, plugins: [{
    name: 'tutorial-ring-fixture',
    resolveId: id => id === entry ? id : undefined,
    load: id => id === entry ? `
      import {createTutorial,TUTORIAL_OFFSET} from '${path('../../../games/tabao-rush/host/tutorial.ts')}';
      import {TUTORIAL_LEVEL,TUTORIAL_STEPS} from '${path('../../../games/tabao-rush/src/rules/tutorial.ts')}';
      import {projectX,projectY,TILE} from '${path('../../../games/tabao-rush/host/model.ts')}';
      import {nameText,labelOrigin,displayName} from '${path('../../../games/tabao-rush/host/text.ts')}';
      let tv=createTutorial(document.body);
      const labels=document.createElement('div');
      labels.style.cssText='position:absolute;left:50%;top:0;width:1920px;height:1080px;transform-origin:top center';
      document.body.append(labels);
      const ctx=document.createElement('canvas').getContext('2d');
      // Mirror the actual canvas glyph bounds as DOM rectangles: names use the
      // production fitter, neighbour insets and camera, including the TV shift.
      window.draw=async(step,peak=false)=>{
        tv.destroy();tv=createTutorial(document.body);
        labels.replaceChildren();
        const scale=Math.min(innerWidth/1920,innerHeight/1080);
        labels.style.transform='translateX(-50%) scale('+scale+')';
        labels.style.top=((innerHeight-1080*scale)/2)+'px';
        for(const [tile,cell] of TUTORIAL_LEVEL.tiles.entries()){
          if(cell.kind!=='station' && !cell.label)continue;
          const x=projectX(tile%TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.width)-TUTORIAL_OFFSET;
          const y=projectY(Math.floor(tile/TUTORIAL_LEVEL.width),TUTORIAL_LEVEL.height);
          ctx.fillText=(value,l,t)=>{
            const m=ctx.measureText(value),node=document.createElement('div');
            node.dataset.tile=String(tile);node.dataset.label=value;
            node.style.cssText='position:absolute;left:'+(l-m.actualBoundingBoxLeft)+'px;top:'+(t-m.actualBoundingBoxAscent)+'px;width:'+(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)+'px;height:'+(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)+'px';
            labels.append(node);
          };
          const origin=labelOrigin(TUTORIAL_LEVEL,tile,cell.kind==='counter'?'counter':cell.ingredient?'ingredient':'station');
          nameText(ctx,cell.kind==='counter'?cell.label:displayName(cell.ingredient??cell.stationType),x+origin.x,y+origin.y,origin.width,origin.maxLines);
        }
        tv.update({phase:'tutorial',tutorial:{step,done:[]},level:TUTORIAL_LEVEL},innerWidth,innerHeight);
        if(peak){
          const ring=document.querySelector('.tr-tutorial-ring');
          const animation=ring.getAnimations()[0];
          if(!animation)throw Error('Expected full-motion arrival pulse');
          animation.pause();
          const frames=animation.effect.getKeyframes();
          const peak=frames.find(frame=>frame.transform!=='scale(1)');
          if(!peak)throw Error('Expected pulse peak keyframe');
          // Seek through the production easing to the exact peak keyframe.
          let low=0,high=Number(animation.effect.getTiming().duration);
          for(let i=0;i<40;i++){
            const time=(low+high)/2;animation.currentTime=time;
            if(animation.effect.getComputedTiming().progress<peak.computedOffset)low=time;else high=time;
          }
          animation.currentTime=(low+high)/2;
        }
      };
      window.steps=TUTORIAL_STEPS.length;
    ` : undefined,
  }] });
  const output = Array.isArray(bundle) ? bundle[0] : bundle;
  if (!output || !('output' in output)) throw Error('bundle');
  const chunk = output.output.find(c => c.type === 'chunk');
  if (!chunk) throw Error('chunk');
  const browser = await chromium.launch({ headless: true });
  try {
    for (const [width, height] of [[1920, 1080], [1280, 720]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
      for (const file of ['../../../packages/ui/tokens.css', '../../../games/tabao-rush/host/tutorial.css']) await page.addStyleTag({ content: await readFile(path(file), 'utf8') });
      await page.addStyleTag({ content: 'body { margin:0; }' });
      await page.addScriptTag({ type: 'module', content: chunk.code });
      await page.waitForFunction(() => Reflect.has(window, 'draw'));
      const steps = await page.evaluate(() => Reflect.get(window, 'steps') as number);
      for (const peak of [false, true]) {
        await page.emulateMedia({ reducedMotion: peak ? 'no-preference' : 'reduce' });
        for (let step = 0; step < steps; step++) {
          await page.evaluate(async ({ step, peak }) => { await (Reflect.get(window, 'draw') as (step: number, peak: boolean) => Promise<void>)(step, peak); }, { step, peak });
          const result = await page.evaluate(() => {
            const ring = document.querySelector('.tr-tutorial-ring')?.getBoundingClientRect();
            if (!ring) throw Error('Missing ring');
            const node = document.querySelector<HTMLElement>('.tr-tutorial-ring');
            if (!node) throw Error('Missing ring');
            const stroke = parseFloat(getComputedStyle(node).borderLeftWidth) * ring.width / parseFloat(node.style.width);
            const labels = [...document.querySelectorAll<HTMLElement>('[data-label]')];
            return {
              tiles: [...new Set(labels.map(label => Number(label.dataset.tile)))],
              collisions: labels.filter(label => {
                const r = label.getBoundingClientRect();
                const overlaps = ring.left <= r.right && ring.right >= r.left && ring.top <= r.bottom && ring.bottom >= r.top;
                const inside = r.left > ring.left + stroke && r.right < ring.right - stroke && r.top > ring.top + stroke && r.bottom < ring.bottom - stroke;
                return overlaps && !inside;
              }).map(label => label.dataset.label),
            };
          });
          expect(result.tiles).toEqual([10, 11, 12, 13, 14]);
          expect(result.collisions, `${String(width)}×${String(height)}, step ${String(step + 1)}, pulse peak ${String(peak)}`).toEqual([]);
        }
      }
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
