import { enterLevelPlay, readyPhones } from '../../tools/uat/cook-picker.js';
import { resizeViewport } from '../../tools/uat/viewport.js';
import { tvAction } from '../../tools/uat/tv-select.js';
import { chooseLevel, stick } from './T-17-one-level.mjs';
import assert from 'node:assert/strict';
/** TR-064 TR-061; D-355, D-359, D-362. @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function cookPicker(h) {
  assert.equal(h.maxPhones,4,'Use --phones 4');
  await h.createRoom();
  const phones=[];
  for(let i=0;i<3;i++) {
    const phone=await h.newPhone(); phones.push(phone);
    await resizeViewport(phone, {width:844,height:390});
    await h.openJoin(phone,`Cook ${String(i+1)}`);
    await phone.getByRole('button',{name:'Join',exact:true}).click();
    await h.waitSeated(phone,`Cook ${String(i+1)}`);
  }
  const leader=phones[0],second=phones[1];assert.ok(leader&&second);
  await tvAction(h, leader, 'Pick a game');
  await h.host.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
  await tvAction(h, leader, 'Select');
  await tvAction(h, leader, 'Start');
  await chooseLevel(h,leader);
  for(const size of [{width:390,height:844},{width:667,height:375},{width:844,height:390}]) {
    await resizeViewport(leader, size);
    await leader.locator('.ka-layout-engine[data-fits="true"]').waitFor();
    assert.equal(await leader.locator('.ka-layout-engine button').count(),2);
    await h.shot(`phone-remote-${String(size.width)}`,leader);
  }
  await resizeViewport(leader, {width:844,height:390});
  for(const size of [{width:1920,height:1080},{width:1280,height:720}]) {
    await resizeViewport(h.host, size);await h.shot(`tv-picker-${String(size.width)}`);
  }
  // Seat 2 starts on Uncle. Move left to Cap, taken by Seat 1, to inspect refusal.
  await leader.locator('[data-part="circle"] button').click();
  await stick(second,-1,0,55);
  // D-355: taken ownership is shown on the TV tile, readiness in its seat footer.
  const cap = h.host.locator('.tr-cook-card').filter({has: h.host.getByText('Cap',{exact:true})});
  await cap.getByText('✓ Taken · Seat 1',{exact:true}).waitFor();
  await h.until(async () => {
    const badge = await h.host.locator('.tr-cook-cursor').getByLabel('Seat 2',{exact:true}).boundingBox();
    const tile = await cap.boundingBox();
    return !!badge && !!tile && badge.x >= tile.x && badge.x + badge.width <= tile.x + tile.width
      && badge.y >= tile.y && badge.y + badge.height <= tile.y + tile.height;
  },{label:'Seat 2 TV cursor reaches the taken Cap tile',timeoutMs:5000});
  await h.host.locator('.tr-cook-person').filter({has: h.host.getByLabel('Seat 1',{exact:true})}).getByText('Cook 1 · Cap · ✓ Ready',{exact:true}).waitFor();
  await second.locator('[data-part="circle"] button').click();
  await cap.getByText('✓ Taken · Seat 1',{exact:true}).waitFor();
  await h.host.getByText('Cook 2 · choosing',{exact:true}).waitFor();
  await h.shot('phone-taken',second);
  await stick(second,1,0,55);
  await second.getByText('You are on Uncle · Circle to take',{exact:true}).waitFor();
  const fourth=await h.newPhone(); phones.push(fourth);
  await resizeViewport(fourth, {width:844,height:390});
  await h.openJoin(fourth,'Cook 4');await fourth.getByRole('button',{name:'Join',exact:true}).click();
  // A joiner receives the lowest head not assigned to an existing seat.
  await fourth.getByText('You are on Makcik · Circle to take',{exact:true}).waitFor();
  await h.shot('phone-join-lowest-free',fourth);await h.shot('tv-join-during-pick');
  await stick(fourth,0,1,55);
  await fourth.getByText('You are on Songkok · Circle to take',{exact:true}).waitFor();
  // Release Seat 1 before taking all cooks through the shared Circle flow.
  await leader.locator('[data-part="cross"] button').click();
  await leader.getByText('You are on Cap · Circle to take',{exact:true}).waitFor();
  await h.host.getByText('Cook 1 · choosing',{exact:true}).waitFor();
  await readyPhones(phones,h.host);
  await enterLevelPlay(phones,h.host);
  await h.host.locator('.tr-cook-picker[hidden]').waitFor({state:'attached'});
  await h.shot('tv-round-picked-heads');
}
