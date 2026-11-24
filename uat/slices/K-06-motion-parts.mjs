import assert from 'node:assert/strict';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction } from '../../tools/uat/tv-select';
import { chooseLevel } from './T-17-one-level.mjs';
import { prepareController } from '../../tools/uat/controller';
/** CTRL-003/007: paired transport; diagnostic layouts only for unrequested kit parts.
 * Permission shim exercises the iPhone-style branch, not native iOS permission UI.
 * @param {import('../../tools/uat/harness').Harness} h */
export default async function motionParts(h) {
  const phone=await h.newPhone();
  await phone.addInitScript(()=>{
    for(const sensor of [window.DeviceMotionEvent,window.DeviceOrientationEvent]) {
      if(typeof sensor === 'function') Object.defineProperty(sensor,'requestPermission',{configurable:true,value:()=>Promise.resolve('granted')});
    }
  });
  for(const [width,height,mode] of /** @type {[number,number,string][]} */ ([[844,390,'wok-refuse'],[844,390,'tilt-refuse'],[844,390,'tilt-enable'],[844,390,'shake-enable'],[844,390,'wok-enable'],[844,390,'swipe'],[390,844,'portrait']])) {
    await h.step(`CTRL-003 CTRL-007 ${mode} ${String(width)}x${String(height)}`,async()=>{
      assert.ok(width && height);
      await h.newRoom();await h.resetPhone(phone);await resizeViewport(phone,{width:844,height:390});
      await h.openJoin(phone,'Motion');await phone.getByRole('button',{name:'Join',exact:true}).click();await h.waitSeated(phone,'Motion');
      await h.host.evaluate(async ({path,mode})=>{
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Vite source module has the checked game-module contract.
        const {tabaoRush}=/** @type {typeof import('../../games/tabao-rush/src/index')} */ (await import(path));
        const layout=tabaoRush.controllerLayout.bind(tabaoRush),step=tabaoRush.step.bind(tabaoRush);
        /** @type {unknown[]} */ const seen=[];
        Reflect.set(window,'k19Seen',seen);
        tabaoRush.controllerLayout=(state,id)=>{
          const original=layout(state,id);
          if(state.phase !== 'play' || !original.controls.some(c=>c.kind==='shake') || mode.startsWith('wok') || mode==='portrait')return original;
          return {...original,controls:mode==='swipe' ? [{kind:'swipe',id:'k19-swipe',label:'Swipe'}] : [{kind:'stick',id:'move'},{kind:'button',id:'circle',button:'face-right',label:'Act'},...(mode.startsWith('tilt') ? [{kind:/** @type {const} */ ('tilt'),id:'k19-tilt'}] : [{kind:/** @type {const} */ ('shake'),id:'k19-shake',button:/** @type {const} */ ('face-right')}])]};
        };
        tabaoRush.step=(state,inputs,dt)=>{
          if(Reflect.get(window,'k19Clear') === true){seen.length=0;Reflect.set(window,'k19Clear',false);}
          for(const action of inputs.actions) seen.push({...action});
          for(const frame of inputs.frames.values()) if(frame.axes[2] || frame.axes[3] || (frame.held & ((1<<5)|(1<<11))))seen.push({held:frame.held,axes:[...frame.axes]});
          return step(state,inputs,dt);
        };
      },{path:`/@fs${new URL('../../games/tabao-rush/src/index.ts',import.meta.url).pathname}`,mode});
      await tvAction(h,phone,'Pick a game');
      await h.until(()=>h.host.locator('[data-game="tabao-rush"][data-focused="true"]').isVisible(),{label:'Intended game focused',timeoutMs:10000});
      assert.equal(await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').isVisible(),true);
      await tvAction(h,phone,'Select');await tvAction(h,phone,'Start');
      await chooseLevel(h,phone,'kopitiam-first-shift');
      const prompt=phone.getByRole('button',{name:'Tap to enable motion',exact:true});
      const tutorial=h.host.locator('.tr-tutorial');
      const available=await phone.evaluate(()=>typeof window.DeviceMotionEvent === 'function' && typeof window.DeviceOrientationEvent === 'function');
      if(mode.endsWith('enable')) assert.ok(available,'Enable cases require sensor constructors');
      const answerMotion=async()=>{
        await h.until(()=>prompt.isVisible(),{label:'CTRL-007 tap-to-enable step',timeoutMs:15000});
        await h.shot(`CTRL-007-${mode}-prompt-${String(width)}`,phone);
        await phone.getByRole('button',{name:mode.endsWith('enable')?'Tap to enable motion':'Not now',exact:true}).click();
      };
      const ready=phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button');
      await h.until(()=>ready.isVisible(),{label:'Cook ready controller',timeoutMs:15000});
      await h.settleAnimations(phone);
      for(let attempt=0;attempt<5 && !await tutorial.isVisible() && !await prompt.isVisible() && !await h.host.locator('.tr-cook-picker[hidden]').count();attempt++) {
        await ready.click(); await h.host.waitForTimeout(300);
      }
      await h.until(()=>h.host.locator('.tr-cook-picker[hidden]').count(),{label:'Cook picker exit',timeoutMs:15000});
      assert.equal(await h.host.locator('.tr-cook-picker[hidden]').count(),1);
      await h.until(async()=>await tutorial.isVisible() || await h.host.locator('.tr-tutorial[hidden]').count()>0,{label:'Tutorial or play',timeoutMs:15000});
      // The tutorial already requests shake, including swipe and portrait setup.
      if(available) await answerMotion();
      else h.note('Sensor constructors unavailable; fallback only, emulation impossible',1);
      for(let attempt=0;attempt<5 && await tutorial.isVisible();attempt++) {
        await h.settleAnimations(phone);
        await phone.getByRole('button',{name:'Skip tutorial',exact:true}).click();
        await h.host.waitForTimeout(300);
      }
      await h.until(()=>h.host.locator('.tr-tutorial[hidden]').count(),{label:'Live play',timeoutMs:15000});
      await resizeViewport(phone,{width,height});
      if(height>width) {
        await h.check('CTRL-003 CTRL-007 portrait gameplay unsupported (D-454)',async()=> { assert.equal(await phone.locator('.ka-controller-portrait').isVisible(),true); });
        h.note('Portrait gameplay has rotate prompt; motion step cannot be displayed',1);
        await h.shot(`CTRL-007-${mode}-portrait-rotate`,phone);return;
      }
      await h.host.evaluate(()=>Reflect.set(window,'k19Clear',true));
      if(mode==='swipe') {
        const target=phone.locator('[data-part="k19-swipe"] > div');
        await h.until(()=>target.isVisible(),{label:'CTRL-003 swipe mounted',timeoutMs:15000});
        await prepareController(phone); await h.settleAnimations(phone);
        const box=await target.boundingBox();assert.ok(box);
        const fingers=await h.thumbs(phone);
        try {await fingers.drag([{x:box.x+box.width/4,y:box.y+box.height/2},{x:box.x+box.width*3/4,y:box.y+box.height/2}]);}finally{await fingers.dispose();}
        await h.check('CTRL-003 swipe arrives at host',async()=>{
          await h.until(()=>h.host.evaluate(()=>{
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Window diagnostic is populated by the typed host step wrapper above.
            const seen=/** @type {{control?:string,value?:unknown}[]} */ (/** @type {unknown} */ (Reflect.get(window,'k19Seen')));
            return seen.some(action=>action.control==='k19-swipe' && action.value==='right');
          }),{label:'Host receives swipe',timeoutMs:5000});
          assert.equal(await h.host.evaluate(()=>{
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Window diagnostic is populated by the typed host step wrapper above.
            const seen=/** @type {{control?:string,value?:unknown}[]} */ (/** @type {unknown} */ (Reflect.get(window,'k19Seen')));
            return seen.find(action=>action.control==='k19-swipe')?.value;
          }),'right');
        });
        await h.shot(`CTRL-003-swipe-${String(width)}`,phone);return;
      }
      // Shake permission/refusal survives layout changes; diagnostic tilt is a new sensor.
      if(available && mode.startsWith('tilt')) await answerMotion();
      if(mode.endsWith('refuse') || !available) {
        await h.check('CTRL-007 button alternative wording',async()=>{
          await h.until(async()=>(await phone.locator('.ka-motion-status').innerText()).includes('off. Use the'),{label:'Motion fallback',timeoutMs:5000});
          if(!mode.startsWith('tilt'))assert.match(await phone.locator('.ka-motion-status').innerText(),/Circle|○/i);
        });
        await prepareController(phone); await h.settleAnimations(phone);
        const circle=phone.locator('[data-target="circle"]');
        const fingers=await h.thumbs(phone);const box=await circle.boundingBox();assert.ok(box);
        try {await fingers.down({x:box.x+box.width/2,y:box.y+box.height/2});
          await h.check('CTRL-007 Circle alternative reaches host',async()=>h.until(()=>h.host.evaluate(()=>{
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Window diagnostic is populated by the typed host step wrapper above.
            const seen=/** @type {{held?:number}[]} */ (/** @type {unknown} */ (Reflect.get(window,'k19Seen')));
            return seen.some(frame=>((frame.held ?? 0)&(1<<5))!==0);
          }),{label:'Fallback input received',timeoutMs:5000}));
        }finally{await fingers.dispose();}
      } else {
        const angle=await phone.evaluate(()=>screen.orientation.angle);
        await phone.evaluate(kind=>{
          if(kind==='tilt-enable') {
            window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:0,gamma:0}));
            window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{beta:15,gamma:15}));
          } else window.dispatchEvent(new DeviceMotionEvent('devicemotion',{acceleration:{x:20,y:0,z:0}}));
        },mode);
        await h.check('CTRL-007 enabled status',async()=>{
          const want=mode==='tilt-enable'?'Tilt on.':'Shake on.';
          await phone.locator('.ka-motion-status').filter({hasText:want}).waitFor({timeout:1000}).catch(()=>undefined);
          assert.equal(await phone.locator('.ka-motion-status').innerText(),mode==='tilt-enable'?'Tilt on.':'Shake on.');
        });
        await h.check('CTRL-003 emulated sensor reaches host',async()=>h.until(()=>h.host.evaluate(({tilt,angle})=>{
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- Window diagnostic is populated by the typed host step wrapper above.
            const seen=/** @type {{held?:number,axes?:number[]}[]} */ (/** @type {unknown} */ (Reflect.get(window,'k19Seen')));
          return seen.some(frame=>tilt
            ? (frame.axes?.[2] ?? 0)*(angle===180 || angle===270 || angle===-90 ? -1 : 1)>0 && (frame.axes?.[3] ?? 0)*(angle===90 || angle===180 ? -1 : 1)>0
            : ((frame.held ?? 0)&(1<<11))!==0);
        },{tilt:mode==='tilt-enable',angle}),{label:'Specific sensor input received',timeoutMs:5000}));
      }
      await h.shot(`CTRL-003-CTRL-007-${mode}-${String(width)}`,phone);
    },180000,{independent:true});
  }
}
