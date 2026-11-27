import assert from 'node:assert/strict';
import bank from '../../apps/web/src/games/turing-terrain/src/secrets.json' with { type: 'json' };
import { pickGame, tvAction, changeSetting } from '../../tools/uat/tv-select';

/** @param {import('../../tools/uat/harness').Harness} h */
export default async function terrain(h) {
  await h.createRoom();
  /** @type {import("playwright").Page[]} */
  const phones = [];
  for (const name of ['Ari', 'Mei', 'Jo']) {
    const phone = await h.newPhone();
    await h.openJoin(phone, name);
    await phone.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(phone, name);
    phones.push(phone);
  }
  const leader = phones[0]; assert.ok(leader);
  await pickGame(h, leader, 'turing-terrain');
  await changeSetting(h, leader, 'Setter turns each', 1);
  await changeSetting(h, leader, 'Similarity target', '95', ['85','90','95']);
  await h.shot('leader-setup', h.host);
  await tvAction(h, leader, 'Start');
  const setters = [];
  for (let n = 0; n < phones.length; n++) {
    /** @type {import("playwright").Page} */
    const setter = await Promise.race(phones.map(async phone => {
      await phone.getByRole('textbox', { name: 'Your clue' }).waitFor({ timeout: 40000 });
      return phone;
    }));
    setters.push(phones.indexOf(setter));
    const secret = await setter.locator('.ka-private-block').first().innerText();
    const noun = bank.find(item => item.word.toLowerCase() === secret.trim().toLowerCase());
    assert.ok(noun, 'Setter owns a bank word');
    const other = phones.filter(phone => phone !== setter);
    const [first, second] = other; assert.ok(first && second);
    for (const page of [h.host, ...other]) assert.equal(await page.getByText(secret.trim(), {exact:true}).count(), 0);
    /** @param {string} text */
    const submitClue = async text => {
      await setter.getByRole('textbox', { name:'Your clue' }).fill(text);
      await setter.getByRole('button', {name:'Send clue'}).click();
    };
    if (n===0) {
      await h.shot('private-setter', setter);
      await submitClue(secret.trim());
      await setter.getByText('That clue contains the secret word.', {exact:true}).first().waitFor();
      await submitClue('electric toothbrush');
      await h.host.getByText('electric toothbrush', { exact:true }).first().waitFor();
    }
    const anchor=noun.anchors[0]; assert.ok(anchor);
    await submitClue(anchor);
    await first.getByRole('textbox', {name:'Your guess'}).waitFor();
    await first.getByRole('textbox', {name:'Your guess'}).fill(noun.forms.at(-1) ?? noun.word);
    await first.getByRole('button', {name:'Lock in',exact:true}).click();
    await first.getByText('Guess locked in', {exact:true}).first().waitFor();
    if (!n) await h.shot('one-locked', h.host);
    await second.getByRole('textbox', {name:'Your guess'}).fill(noun.word);
    await second.getByRole('button', {name:'Lock in',exact:true}).click();
    await h.host.getByText(noun.word, {exact:true}).first().waitFor();
    if (!n) {
      await h.host.getByText('+1', {exact:true}).first().waitFor();
      await h.shot('simultaneous-winners', h.host);
    }
  }
  assert.equal(new Set(setters).size, 3);
  await h.host.getByRole('main', {name:'Results'}).waitFor({timeout: 15000});
  await h.shot('completed-match',h.host);
}
