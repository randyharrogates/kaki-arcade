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
      import {nameText,nameInset,displayName} from '${path('../../../games/tabao-rush/host/text.ts')}';
      import {space} from '${path('../../../packages/ui/src/scale.ts')}';
      const tv=createTutorial(document.body);
      const labels=document.createElement('div');
      labels.style.cssText='position:absolute;left:50%;top:0;width:1920px;height:1080px;transform-origin:top center';
      document.body.append(labels);
      const ctx=document.createElement('canvas').getContext('2d');
      // Mirror the actual canvas glyph bounds as DOM rectangles: names use the
      // production fitter, neighbour insets and camera, including the TV shift.
      window.draw=async(step)=>{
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
          if(cell.kind==='counter')nameText(ctx,cell.label,x+space[21],y+space[34],TILE-space[34]);
          else {
            const left=nameInset(TUTORIAL_LEVEL,tile,-1),right=nameInset(TUTORIAL_LEVEL,tile,1);
            nameText(ctx,displayName(cell.ingredient??cell.stationType),x+left,y+(cell.ingredient?space[34]:100),TILE-left-right,cell.ingredient?2:1);
          }
        }
        tv.update({phase:'tutorial',tutorial:{step,done:[]},level:TUTORIAL_LEVEL},innerWidth,innerHeight);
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
      for (let step = 0; step < steps; step++) {
        await page.evaluate(async step => { await (Reflect.get(window, 'draw') as (step: number) => Promise<void>)(step); }, step);
        const result = await page.evaluate(step => {
          const ring = document.querySelector('.tr-tutorial-ring')?.getBoundingClientRect();
          if (!ring) throw Error('Missing ring');
          const targets = [[30], [10], [11, 12, 13], [14]][step] ?? [];
          const labels = [...document.querySelectorAll<HTMLElement>('[data-label]')];
          return {
            tiles: [...new Set(labels.map(label => Number(label.dataset.tile)))],
            collisions: labels.filter(label => !targets.includes(Number(label.dataset.tile))).filter(label => {
              const r = label.getBoundingClientRect();
              return ring.left < r.right && ring.right > r.left && ring.top < r.bottom && ring.bottom > r.top;
            }).map(label => label.dataset.label),
          };
        }, step);
        expect(result.tiles).toEqual([10, 11, 12, 13, 14]);
        expect(result.collisions, `${String(width)}×${String(height)}, step ${String(step + 1)}`).toEqual([]);
      }
      await page.close();
    }
  } finally { await browser.close(); }
}, 60000);
