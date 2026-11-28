import assert from 'node:assert/strict';
import { changeSetting, focusedMarkerSeat, pickGame, remotePress, settingRow, tvAction } from '../../tools/uat/tv-select.js';
import { walkPoints } from '../../tools/uat/walk.js';

/** @typedef {import('../../apps/web/src/games/lift-lobby/src/index.ts').LiftView} LiftView */
/** The dev host exposes its rendered public view. All mutations travel through real controllers.
 * @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function liftLobby(h) {
  assert.ok(h.maxPhones >= 4, 'Run Lift Lobby with four or eight phones');
  const names = ['Mei','Ben','Jia','Sal','Ali','Rui','Kai','Tim'].slice(0, h.maxPhones);
  const phones = [];
  await h.createRoom();
  for (const name of names) phones.push((await h.joinPhone(name)).page);
  const [driver, second] = phones;
  assert.ok(driver && second);
  const game = h.host.locator('.ll-game').last();
  const read = () => game.evaluate(root => (/** @type {HTMLElement & {__liftView: LiftView}} */ (root)).__liftView);
  /** @param {'coop'|'versus'} expected @param {number} stage */
  const mode = async (expected, stage = 1) => {
    await h.until(async () => (await read()).mode === expected, {label: expected + ' public match',timeoutMs:15000});
    const view = await read();
    const count = expected === 'versus' ? 2 : 1;
    const rooms = game.locator('.ll-arena canvas');
    assert.equal(await rooms.count(), count);
    await h.until(() => rooms.evaluateAll(canvases => canvases.every(node => {
      const canvas = /** @type {HTMLCanvasElement} */ (node);
      const ctx = canvas.getContext('2d');
      if (!ctx || canvas.width < 100 || canvas.height < 100) return false;
      const colours = new Set();
      for (let x=1;x<6;x++) for (let y=1;y<6;y++) {
        const [r,g,b,a] = ctx.getImageData(Math.floor(canvas.width*x/6),Math.floor(canvas.height*y/6),1,1).data;
        if (a) colours.add([r,g,b].join(','));
      }
      return colours.size >= 6;
    })), {label:'Every arena canvas has painted its room',timeoutMs:15000});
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
  await pickGame(h, driver, 'lift-lobby');
  assert.match(await settingRow(h,'Job').innerText(), /First Flat/);
  await tvAction(h, second, 'Start');
  await mode('coop');
  await h.shot('shared-first-flat');
  await h.shot('phone-moving-controls', driver);
  await h.step('Co-op crew loads first carton', deliver, 60000, {independent:true});
  await h.shot('shared-carton-score');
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
  await changeSetting(h,second,'Job',jobs[0] ?? '1. First Flat',jobs);
  await tvAction(h, second,'Teams');
  await tvAction(h, second,'Start');
  const teamStart = h.host.locator('.team-screen footer button[data-focused="true"]');
  for (let i=0; i<12 && !(await teamStart.isVisible()); i++) {
    const seat = await focusedMarkerSeat(h);
    await remotePress(h,second,'Down',async () => await teamStart.isVisible() || await focusedMarkerSeat(h) !== seat,'Focus team Start',{expect:'move',delta:1});
  }
  await remotePress(h,second,'Circle',async () => await game.locator('.ll-arena').count() === 2,'Start two crews',{expect:'group'});
  const versus = await mode('versus');
  for (const a of versus.arenas) assert.ok(a.movers.length >= 1 && a.movers.length <= 4);
  await h.shot('two-crew-first-flat');
  await h.step('One crew scores independently', deliver, 60000, {independent:true});
  await h.shot('versus-independent-score');
}
