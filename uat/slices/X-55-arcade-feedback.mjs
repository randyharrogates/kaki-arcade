import assert from 'node:assert/strict';
import { loadAnswerMap, observeRabakz, readRabakz } from '../../tools/uat/rabakz-oracle';
import { pickGame, tvAction } from '../../tools/uat/tv-select';
import { cross, joinPhones, start, view, walk } from './T-17-one-level.mjs';

/** @param {import('../../tools/uat/harness').Harness} h */
export default async function feedback(h) {
  await h.createRoom();
  const [cook] = await joinPhones(h, 1);
  assert.ok(cook);
  await h.step('Use the last clean cup on Zi char full house', async () => {
    await start(h, [cook], 7);
    const kitchen = await view(h.host);
    const rack = kitchen.level.tiles.findIndex(tile => tile.kind === 'station' && tile.stationType === 'dish-rack' && tile.container === 'cup');
    assert.ok(rack >= 0);
    const surfaces = kitchen.stations.filter(s => s.type === 'plating' && !s.contents);
    const cups = kitchen.stations.find(station => station.tile === rack)?.supply.length;
    assert.ok(cups && cups <= surfaces.length);
    for (let i = 0; i < cups; i++) {
      await walk(h, cook, rack);
      await cross(h, cook);
      const counter = surfaces[i];
      assert.ok(counter);
      await walk(h, cook, counter.tile);
      await cross(h, cook);
    }
    await walk(h, cook, rack);
    assert.equal((await view(h.host)).stations.find(s => s.tile === rack)?.supply.length, 0);
    await cook.locator('.ka-controller-heading').filter({hasText:'Clean cup on counter'}).waitFor();
    await h.shot('empty-cup-rack-tv');
    await h.shot('empty-cup-rack-phone', cook);
  }, 120000, {independent:true});

  await observeRabakz(h.host);
  await h.newRoom();
  await h.resetPhone(cook);
  const [leader, guest] = await joinPhones(h, 2, [cook]);
  assert.ok(leader && guest);
  await h.step('Check a Rabakz submission on the TV and both phones', async () => {
    await pickGame(h, leader, 'rabakz');
    const answers = await loadAnswerMap(h.host);
    await tvAction(h, leader, 'Start');
    await h.host.locator('.rz-question').waitFor();
    const { question } = await readRabakz(h.host);
    assert.ok(question);
    const right = answers[question.id];
    assert.ok(right);
    const wrong = question.options.find(option => option !== right);
    assert.ok(wrong);
    await leader.getByRole('button', {name:wrong,exact:true}).click();
    await leader.getByText('Locked out', {exact:true}).first().waitFor();
    const current = await readRabakz(h.host);
    assert.equal(current.players.filter(p => p.answered).length, 1);
    assert.ok(current.players.every(p => p.pick === null && p.answers === null));
    await h.host.getByText('1 / 2 answered', {exact:true}).first().waitFor();
    assert.equal(await leader.getByRole('button', {name:wrong, pressed:true}).getAttribute('data-confirmed'), 'true');
    assert.equal(await guest.locator('button[data-confirmed]').count(), 0);
    await h.shot('answered-count');
    await h.shot('private-submission', leader);
    const anotherWrong = question.options.find(option => option !== right && option !== wrong);
    assert.ok(anotherWrong);
    await guest.getByRole('button', {name:anotherWrong,exact:true}).click();
    await leader.getByText('Try again', {exact:true}).first().waitFor();
    assert.equal(await leader.getByRole('button', {name:right,exact:true}).evaluate(button => getComputedStyle(button).outlineStyle), 'solid');
    await h.shot('answers-reopened', leader);
    await guest.getByRole('button', {name:right,exact:true}).click();
    await h.host.getByText('2 / 2 answered', {exact:true}).first().waitFor();
    await h.shot('reveal');
  });
}
