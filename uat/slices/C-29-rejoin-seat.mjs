import assert from 'node:assert/strict';
import { loadAnswerMap, observeRabakz, readRabakz } from '../../tools/uat/rabakz-oracle.js';
import { pickGame, tvAction } from '../../tools/uat/tv-select.js';
import { resizeViewport } from '../../tools/uat/viewport.js';

/** PLAT-007, PLAT-020, PLAT-023, PLAT-034, PLAT-035. Real TV and three independent browser profiles.
 * @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function rejoinSeat(h) {
  await observeRabakz(h.host);
  await h.createRoom();
  const names = ['Mei', 'Randy', 'Cloud'];
  const pages = [];
  for (const name of names) pages.push((await h.joinPhone(name)).page);
  const [first, second, third] = pages;
  assert.ok(first && second && third);
  await pickGame(h, second, 'rabakz');
  await tvAction(h, third, 'Start');
  await h.host.locator('.rz-question').waitFor();
  const recovery = h.host.getByRole('dialog', { name: 'Reconnect players', exact: true });
  const qrButton = h.host.getByRole('button', { name: 'Show join QR code', exact: true });
  const answerMap = await loadAnswerMap(h.host);
  const q = (await readRabakz(h.host)).question;
  assert.ok(q);
  const correct = answerMap[q.id]; assert.ok(correct);
  await qrButton.click();
  await recovery.getByRole('button', { name: 'Close QR code', exact: true }).waitFor();
  await second.getByRole('button', { name: correct, exact: true }).click();
  await h.host.locator('.rz-frame[data-reveal="true"]').waitFor();
  await h.host.keyboard.press('ArrowDown');
  await h.host.keyboard.press('Escape');
  await recovery.waitFor({ state: 'detached' });
  assert.equal(await qrButton.evaluate(button => document.activeElement === button), true);
  assert.equal(await h.host.locator('.host-pause:not([inert])').count(), 0);
  const earned = (await readRabakz(h.host)).players.find(player => player.name === 'Randy')?.score;
  assert.ok(earned && earned > 0);
  const profiles = pages.map(phone => phone.context());
  const identities = await Promise.all(pages.map(phone => phone.locator('.ka-controller-player').innerText()));
  await Promise.all([second.close(), third.close()]);
  await h.host.waitForTimeout(4500);
  assert.equal(await recovery.count(), 0);
  assert.equal(await h.host.locator('.host-pause:not([inert])').count(), 0);
  await h.shot('continues-with-one-controller');
  await first.close();
  await recovery.getByRole('heading', { name: 'Scan to reconnect' }).waitFor();
  for (const [width,height] of [[1920,1080],[1280,720]]) {
    assert.ok(width && height);
    await resizeViewport(h.host, {width,height});
    assert.equal(await recovery.locator('strong').textContent(), h.code.match(/.{1,4}/g)?.join(' '));
    await h.shot('room-qr-' + String(width));
  }
  const returning = await Promise.all(profiles.map(profile => profile.newPage()));
  await Promise.all(returning.map((phone,i) => phone.goto(h.origin + (i === 1 ? '/play' : '/play?code=' + h.code))));
  await Promise.all(returning.map(async (phone,i) => {
    await phone.locator('.ka-controller-player').waitFor({timeout:45000});
    assert.equal(await phone.locator('.ka-controller-player').innerText(), identities[i]);
  }));
  for (const [i, phone] of returning.entries()) await h.shot('same-seat-' + String(i + 1), phone);
  await recovery.waitFor({state:'detached'});
  const players = (await readRabakz(h.host)).players;
  assert.equal(players.length, 3);
  assert.equal(players.find(p => p.name === 'Randy')?.score, earned);
  const cloud = returning[2]; assert.ok(cloud);
  await cloud.close();
  await h.host.waitForTimeout(4500);
  const replacement = await h.newPhone();
  await h.openJoin(replacement, 'New');
  await replacement.getByRole('button', {name:'Join',exact:true}).click();
  await replacement.getByRole('heading', {name:'Are you one of these players?',exact:true}).waitFor();
  assert.equal(await replacement.getByRole('button', {name:/Mei|Randy/}).count(), 0);
  await h.shot('offline-seat-choice', replacement);
  await replacement.getByRole('button', {name:/Cloud/}).click();
  await replacement.locator('.ka-controller-player').waitFor();
  assert.equal(await replacement.locator('.ka-controller-player').innerText(), identities[2]);
  const guest = returning[1]; assert.ok(guest);
  await guest.getByRole('button', {name:'Menu',exact:true}).click();
  const pause = h.host.getByRole('dialog', {name:'Paused',exact:true});
  await pause.waitFor();
  await h.shot('manual-pause-destinations');
  const returningFirst = returning[0]; assert.ok(returningFirst);
  await returningFirst.close();
  const again = await profiles[0]?.newPage(); assert.ok(again);
  await again.goto(h.origin + '/play?code=' + h.code);
  await again.locator('.ka-controller-player').waitFor({timeout:45000});
  await pause.waitFor();
  await pause.getByRole('button', {name:'Back to game setup',exact:true}).click();
  await h.host.getByRole('heading', {name:'Rabakz',exact:true}).first().waitFor();
  await h.shot('same-game-setup');
}
