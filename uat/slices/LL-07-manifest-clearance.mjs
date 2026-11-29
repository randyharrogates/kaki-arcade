import assert from 'node:assert/strict';
import stages from '../../apps/web/src/games/lift-lobby/src/stages.json' with {type:'json'};
import { selectLiftCrew } from '../../tools/uat/lift-crew.js';
import { changeSetting, focusedMarkerSeat, pickGame, remotePress, settingRow, tvAction } from '../../tools/uat/tv-select.js';

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function manifestClearance(h) {
  assert.equal(h.maxPhones,8);
  await h.createRoom();
  await startLastLorry(h,true,true);
  const game = h.host.locator('.ll-game').last();
  await h.until(() => game.evaluate(el => {
    const chip = document.querySelector('.room-code-chip-layer .room-code-chip');
    if (!chip || getComputedStyle(chip).visibility === 'hidden' || el.querySelectorAll('.ll-cargo').length < 6)
      return false;
    const c = chip.getBoundingClientRect();
    return [...el.querySelectorAll('.ll-tally,.ll-manifest,.ll-challenge,.ll-room,.ll-timer,.ll-brief')].every(node => {
      const r = node.getBoundingClientRect();
      return r.width > 0 && (r.right <= c.left || r.left >= c.right || r.bottom <= c.top || r.top >= c.bottom);
    });
  }),{label:'Room code clears both floors, instructions and shipping manifests',timeoutMs:10000});
  await h.shot('both-team-manifests-and-room-code');
}

/** @param {import('../../tools/uat/harness.ts').Harness} h @param {boolean} versus @param {boolean} photograph */
export async function startLastLorry(h,versus,photograph) {
  return startMovingJob(h,versus,photograph,8,2);
}

/** @param {import('../../tools/uat/harness.ts').Harness} h @param {boolean} versus @param {boolean} photograph @param {number} stage @param {2|4} crewCount @param {boolean} [readTutorial] */
export async function startMovingJob(h,versus,photograph,stage,crewCount,readTutorial=false) {
  const phones = [];
  for (const name of ['Mei','Ben','Jia','Sal','Ali','Rui','Kai','Tim'].slice(0,h.maxPhones))
    phones.push((await h.joinPhone(name)).page);
  const phone = phones[0];
  assert.ok(phone);
  await pickGame(h,phone,'lift-lobby');
  const jobs = stages.map(stage=>String(stage.id)+'. '+stage.name);
  await changeSetting(h,phone,'Job',jobs[stage-1] ?? '',jobs);
  const teamsEnabled = /^On\b/.test(await settingRow(h,'Teams').locator('dd').innerText());
  if (teamsEnabled !== versus) await tvAction(h,phone,'Teams');
  if (versus && h.maxPhones>=4) await changeSetting(h,phone,'Crew count',String(crewCount)+' crews',['2 crews','4 crews']);
  else assert.equal(crewCount,2);
  await tvAction(h,phone,'Start');
  if (versus) {
    const teams = h.host.getByRole('main',{name:'Team setup',exact:true});
    await teams.waitFor();
    const start = teams.locator('footer button[data-focused="true"]');
    for (let i=0;i<12 && !(await start.isVisible());i++) {
      const prior = await focusedMarkerSeat(h);
      await remotePress(h,phone,'Down',async () => await start.isVisible() || await focusedMarkerSeat(h) !== prior,
        'Focus crew start',{expect:'move',delta:1});
    }
    await remotePress(h,phone,'Circle',async () => !(await teams.isVisible()),'Start job',{expect:'group'});
  }
  await selectLiftCrew(h, phones, photograph, readTutorial);
  return phones;
}
