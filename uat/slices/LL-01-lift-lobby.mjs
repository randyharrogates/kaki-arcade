import assert from 'node:assert/strict';
import { selectLiftCrew } from '../../tools/uat/lift-crew.js';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { changeSetting, focusedMarkerSeat, pickGame, remotePress, settingRow, tvAction } from '../../tools/uat/tv-select.js';
import { walkPoints } from '../../tools/uat/walk.js';

/** @typedef {import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView} LiftView */
/** The dev host exposes its rendered public view. All mutations travel through real controllers.
 * @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function liftLobby(h) {
  assert.equal(h.maxPhones, 8, 'Run Lift Lobby with --phones 8');
  const names = ['Mei','Ben','Jia','Sal','Ali','Rui','Kai','Tim'].slice(0, h.maxPhones);
  /** @type {import('playwright').Page[]} */
  const phones = [];
  await h.createRoom();
  for (const name of names) phones.push((await h.joinPhone(name)).page);
  const [driver, second] = phones;
  assert.ok(driver && second);
  const game = h.host.locator('.ll-game').last();
  const read = () => game.evaluate(root => (/** @type {HTMLElement & {__liftView: LiftView}} */ (root)).__liftView);
  /** @param {'coop'|'versus'} expected @param {number} stage */
  const mode = async (expected, stage = 1) => {
    await selectLiftCrew(h, phones);
    await h.until(() => game.evaluate((root,id) => {
      const node = /** @type {HTMLElement & {__liftView?: LiftView}} */ (root);
      return !node.closest('[inert],.outgoing,[data-prepared]') && node.dataset.liftStage === String(id.stage)
        && node.dataset.liftMode === id.expected && node.__liftView?.stage === id.stage && node.__liftView.mode === id.expected;
    }, {stage,expected}), {label:expected+' live job '+String(stage),timeoutMs:15000});
    const view = await read();
    const count = expected === 'versus' ? 2 : 1;
    const rooms = game.locator('.ll-arena canvas');
    assert.equal(await rooms.count(), count);
    await h.until(() => rooms.evaluateAll((canvases,n) => canvases.length === n && canvases.every(node => {
      const canvas = /** @type {HTMLCanvasElement} */ (node);
      const ctx = canvas.getContext('2d');
      if (!ctx || canvas.width < 100 || canvas.height < 100) return false;
      const colours = new Set();
      for (let x=1;x<6;x++) for (let y=1;y<6;y++) {
        const [r,g,b,a] = ctx.getImageData(Math.floor(canvas.width*x/6),Math.floor(canvas.height*y/6),1,1).data;
        if (a) colours.add([r,g,b].join(','));
      }
      return colours.size >= 6;
    }),count), {label:'Every arena canvas has painted its room',timeoutMs:15000});
    assert.equal(view.stage, stage);
    assert.deepEqual(view.arenas.flatMap(a => a.movers.map(m => m.name)).sort(), [...names].sort());
    return view;
  };
  const deliver = async () => {
    /** @param {LiftView} view */
    const arenaOf = view => {
      const arena = view.arenas.find(a => a.movers.some(m => m.name === names[0]));
      assert.ok(arena);
      return arena;
    };
    const who = async () => {
      const mover = arenaOf(await read()).movers.find(m => m.name === names[0]);
      assert.ok(mover);
      return mover;
    };
    const before = arenaOf(await read());
    const carton = before.items.find(i => i.kind === 'box' && i.id === 0);
    assert.ok(carton);
    const grip = driver.getByRole('button', {name:'Grip / drop',exact:true});
    await walkPoints(driver, who, [{x:carton.x - 0.87,y:carton.y}]);
    await grip.click();
    await h.until(async () => (await who()).holding === carton.id, {label:'Grip carton',timeoutMs:5000});
    // This doorway occupies y=5.6..9, and the lorry bed starts at x=16.35.
    await walkPoints(driver, who, [{x:3.4,y:7.15},{x:16.9,y:7.15}]);
    await grip.click();
    await h.until(async () => arenaOf(await read()).items.some(i => i.id === carton.id && i.delivered), {label:'Carton aboard',timeoutMs:5000});
    const final = await read();
    assert.equal(arenaOf(final).score, before.score + 100);
    if (final.mode === 'versus') assert.equal(final.arenas.find(a => a.team !== before.team)?.score, 0);
  };
  /** @param {'coop'|'versus'} expected */
  const finish = async expected => {
    const countdown = (await read()).remaining;
    // Let the production fixed-step simulation expire naturally with all eight transports live.
    const allowed = (countdown + 75) * 1000;
    const finalHint = h.host.locator('.game-final-hint').filter({hasText:'Continue'});
    await h.step(expected+' expires on the production clock', async () => {
      await finalHint.waitFor({timeout:allowed});
      await h.until(async () => (await read()).over, {label:'Final public job report',timeoutMs:10000});
    }, allowed + 15000);
    const end = await read();
    const crew = end.arenas.find(a=>a.movers.some(m=>m.name===names[0]));
    assert.ok(crew);
    await h.step(expected+' job report score', async () => {
      await h.check('The delivered carton carried 100 points to the final job report', () => { assert.equal(crew.score,100); });
    });
    const reports = game.locator('.ll-report:visible');
    assert.equal(await reports.count(), end.arenas.length);
    assert.match(await reports.first().innerText(), /Delivered/);
    await h.shot(expected+'-job-report');
    const results = h.host.getByRole('main',{name:'Results',exact:true});
    await remotePress(h,second,'Circle',() => results.isVisible(),'Continue from the job report',{expect:'group'});
    await results.waitFor();
    if (expected === 'versus') {
      const rows = results.locator('.results-ranking > li[data-team]');
      assert.equal(await rows.count(),2);
      assert.equal(await rows.first().getAttribute('data-team'),String(crew.team));
      assert.equal(await rows.first().locator('strong').innerText(),'100');
      assert.equal(await rows.nth(1).locator('strong').innerText(),'0');
      assert.equal(await rows.first().locator(':scope > span').first().innerText(),'1');
    } else {
      const summary = await results.locator('.results-winner').innerText();
      await h.step('Co-op shared results summary', async () => {
        await h.check('Co-op job summary reports a delivery', () => { assert.match(summary,/1 \/ \d+ delivered/i); });
      });
      assert.equal(await results.locator('.results-ranking > li').count(),names.length);
    }
    await h.shot(expected+'-shared-final-scores');
  };
  await pickGame(h, driver, 'lift-lobby');
  assert.match(await settingRow(h,'Job').innerText(), /First Flat/);
  await h.shot('job-board-first-flat');
  await tvAction(h, second, 'Start');
  await mode('coop');
  await h.shot('shared-first-flat');
  await h.shot('phone-moving-controls', driver);
  const backToSetup = async () => {
    await tvAction(h, second, 'Menu');
    await h.host.getByRole('dialog',{name:'Paused'}).getByRole('button',{name:'Back to game setup'}).click();
    await settingRow(h,'Job').waitFor();
  };
  const jobs = ['1. First Flat', '2. Shophouse Shuffle', '3. Lift Lobby Jam','4. Pasar Packdown',
    '5. Office Hours','6. Wedding Clear-Out','7. Rain at the Depot','8. The Last Lorry'];
  for (const [i,job] of jobs.entries()) {
    if (i === 0) continue;
    await backToSetup();
    await changeSetting(h,second,'Job',job,jobs);
    await tvAction(h,second,'Start');
    await mode('coop',i+1);
    await h.shot('shared-job-'+String(i+1));
  }
  await backToSetup();
  await tvAction(h, second,'Teams');
  /** @param {number} stage */
  const startVersus = async stage => {
    await tvAction(h, second,'Start');
    const teamScreen = h.host.getByRole('main',{name:'Team setup',exact:true});
    await teamScreen.waitFor();
    const teamStart = teamScreen.locator('footer button[data-focused="true"]');
    for (let i=0; i<12 && !(await teamStart.isVisible()); i++) {
      const seat = await focusedMarkerSeat(h);
      await remotePress(h,second,'Down',async () => await teamStart.isVisible() || await focusedMarkerSeat(h) !== seat,'Focus team Start',{expect:'move',delta:1});
    }
    await remotePress(h,second,'Circle',async () => !(await teamScreen.isVisible()) && await h.host.locator('[data-lift-crew-picker]:visible').count() === 1,'Start two crews',{expect:'group'});
    const versus = await mode('versus',stage);
    for (const a of versus.arenas) assert.equal(a.movers.length,4);
  };
  // Travel back down the job board. Finish First Flat last with independent scores.
  for (let i=jobs.length-1;i>=0;i--) {
    const job = jobs[i]; assert.ok(job);
    if (i < jobs.length-1) await backToSetup();
    // The pause menu may restore a job's settings from its saved console state.
    const teams = await settingRow(h,'Teams').locator('dd').innerText();
    if (/^Off\b/.test(teams)) await tvAction(h,second,'Teams');
    await changeSetting(h,second,'Job',job,jobs);
    await startVersus(i+1);
    await h.shot('two-crew-job-'+String(i+1));
  }
  await h.step('One crew scores independently', deliver, 60000, {independent:true});
  await h.shot('versus-independent-score');
  await finish('versus');
  await tvAction(h,second,'Back to game picker');
  await pickGame(h,driver,'lift-lobby');
  const teams = await settingRow(h,'Teams').locator('dd').innerText();
  if (/^On\b/.test(teams)) await tvAction(h,second,'Teams');
  await changeSetting(h,second,'Job',jobs[0] ?? '1. First Flat',jobs);
  await tvAction(h,second,'Start');
  await mode('coop');
  // Film the actual shared camera while a joined phone moves, grips and delivers.
  const recorder = await game.locator('.ll-room').evaluateHandle(element => {
    const source = /** @type {HTMLCanvasElement} */ (element).captureStream(24);
    const recorder = new MediaRecorder(source,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2400000});
    /** @type {Blob[]} */
    const parts = [];
    recorder.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
    /** @type {Promise<Blob>} */
    const stopped = new Promise(resolve => { recorder.onstop = () => {
      source.getTracks().forEach(track => { track.stop(); });
      resolve(new Blob(parts,{type:'video/webm'}));
    }; });
    recorder.start();
    return {recorder,stopped};
  });
  try {
    await h.step('Co-op crew loads first carton', deliver, 60000, {independent:true});
  } finally {
    const film = await recorder.evaluate(async state => {
      state.recorder.stop();
      const blob = await state.stopped;
      const reader = new FileReader();
      /** @type {Promise<string>} */
      const encoded = new Promise((resolve,reject) => {
        reader.onload = () => { if (typeof reader.result === 'string') resolve(reader.result); else reject(new Error('Film encoding failed')); };
        reader.onerror = reject;
      });
      reader.readAsDataURL(blob);
      return (await encoded).split(',')[1];
    });
    assert.ok(film);
    await writeFile(join(h.evidence,'first-flat-phone-delivery.webm'),Buffer.from(film,'base64'));
    await recorder.dispose();
  }
  await h.shot('shared-carton-score');
  await finish('coop');
}
