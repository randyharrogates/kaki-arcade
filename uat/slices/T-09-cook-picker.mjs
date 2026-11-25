import { sampleRoomCodeResize, roomCodeVisibility } from '../../tools/uat/room-code-visibility';
import { PLAYER_COLOURS } from '../../packages/ui/src/colour';
import { postconditions } from '../../tools/uat/postconditions';
import { enterLevelPlay, readyPhones } from '../../tools/uat/cook-picker';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction } from '../../tools/uat/tv-select';
import { chooseLevel, stick } from './T-17-one-level.mjs';
import assert from 'node:assert/strict';
/** CTRL-008: measure distinct header parts without treating parent/child containment as overlap.
 * @param {Element} header
 */
export function cookHeaderGeometry(header) {
  const status = header.querySelector('.ka-controller-heading');
  const name = header.querySelector('.ka-controller-player strong');
  const link = header.querySelector('.ka-controller-link');
  const seat = header.querySelector('.ka-controller-seat');
  const player = header.querySelector('.ka-controller-player');
  const session = header.querySelector('.phone-session-button');
  // Seat and nickname are siblings inside player; never compare a child
  // with its containing player box. Keep all pairs between outer parts.
  /** @type {[string, Element | null][]} */
  const outer = [['player', player], ['status', status], ['link', link], ['session', session]];
  /** @type {[string, Element | null, string, Element | null][]} */
  const pairs = [['seat', seat, 'nickname', name], ...outer.flatMap(([label, node], i) =>
    outer.slice(i + 1).map(([otherLabel, other]) => /** @type {[string, Element | null, string, Element | null]} */ ([label, node, otherLabel, other])))];
  const overlappingPairs = pairs.flatMap(([label, node, otherLabel, other]) => {
    const a = node?.getBoundingClientRect(), b = other?.getBoundingClientRect();
    return a?.width && b?.width && a.left < b.right - 1 && b.left < a.right - 1
      && a.top < b.bottom - 1 && b.top < a.bottom - 1 ? [`${label}/${otherLabel}`] : [];
  });
  return {
    status: status?.textContent,
    instructionFits: !!status && status.scrollWidth <= status.clientWidth + 1 && status.scrollHeight <= status.clientHeight + 1,
    name: name?.textContent, title: name?.getAttribute('title'),
    nameFits: !!name && (name.scrollWidth <= name.clientWidth + 1 || name.getAttribute('title') === name.textContent && getComputedStyle(name).textOverflow === 'ellipsis'),
    connected: link?.querySelector('.ka-controller-word')?.textContent, role: link?.getAttribute('role'),
    overlap: overlappingPairs.length > 0, overlappingPairs,
  };
}
/** TR-064 TR-061; D-355, D-359, D-362. @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function cookPicker(h) {
  /** @type {Error[]} */ const appFaults = [];
  const check = postconditions(h, appFaults);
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
    if (size.height > size.width) {
      await leader.getByText('Turn your phone sideways', {exact:true}).waitFor();
      await check('D-377/D-454 portrait cook picker hides controller buttons', async () => {
        assert.equal(await leader.locator('.phone-game-controls button:visible').count(), 0);
      });
    } else {
    await leader.locator('.ka-layout-engine[data-fits="true"]').waitFor();
    // CTRL-001/D-465: the standard controller always draws all four face buttons; unused ones are dimmed (disabled).
    await check('T-09-cook-picker post-condition 27', async () => {
      const buttons = leader.locator('.ka-layout-engine:not(.ka-layout-ghost) button');
      assert.equal(await buttons.count(),4);
      const enabled = await buttons.evaluateAll(list => list.filter(b => !(/** @type {HTMLButtonElement} */(b)).disabled && b.getAttribute('aria-disabled') !== 'true').map(b => b.textContent.trim()).sort());
      assert.deepEqual(enabled,['Back','Choose']);
    });
    }
    await check(`CTRL-008 D-431–434 cook-picker header ${String(size.width)}`, async () => {
      await check(`CTRL-008 seat, nickname and seat colour ${String(size.width)}`, async () => {
        assert.equal(await leader.locator('.ka-controller-seat').innerText(), '1');
        assert.equal(await leader.locator('.ka-controller-player strong').innerText(), 'Cook 1');
        assert.equal(await leader.locator('.ka-controller-seat').evaluate((seat, colour) => {
          const probe = document.createElement('span'); probe.style.backgroundColor = colour;
          document.body.append(probe); const expected = getComputedStyle(probe).backgroundColor; probe.remove();
          return getComputedStyle(seat).backgroundColor === expected;
        }, PLAYER_COLOURS[0].colour), true);
      });
      const geometry = await leader.locator('.ka-controller-header').evaluate(cookHeaderGeometry);
      await check(`cook header status ${String(size.width)}`, () => { assert.equal(geometry.status, 'Cap · ○ to take'); });
      await check(`cook header instructionFits ${String(size.width)}`, () => { assert.equal(geometry.instructionFits, true, JSON.stringify(geometry)); });
      await check(`cook header nameFits ${String(size.width)}`, () => { assert.equal(geometry.nameFits, true, JSON.stringify(geometry)); });
      await check(`cook header role ${String(size.width)}`, () => { assert.equal(geometry.role, 'status'); });
      await check(`cook header connected ${String(size.width)}`, () => { assert.equal(geometry.connected, 'Connected'); });
      await check(`cook header overlap ${String(size.width)}`, () => { assert.equal(geometry.overlap, false, JSON.stringify(geometry)); });
    });
    await h.shot(`phone-remote-${String(size.width)}`,leader);
  }
  await resizeViewport(leader, {width:844,height:390});
  for(const size of [{width:1920,height:1080},{width:1280,height:720}]) {
    const changed = await h.host.evaluate(size => innerWidth !== size.width || innerHeight !== size.height, size);
    const probeStyle = await h.host.addStyleTag({content:'.room-code-chip:not([data-outgoing]){pointer-events:auto}'});
    const from = await h.host.evaluate(() => ({width:innerWidth,height:innerHeight}));
    await check(`PLAT-034 room code visible and uncovered ${String(size.width)}`, async () => {
      const sampled = changed ? await sampleRoomCodeResize(h.host, from, size, 3, resizeViewport) : null;
      if (sampled && sampled.attemptLog.length > 1) {
        h.note('room-code resize attempts', sampled.attemptLog.length);
        h.note(`room-code resize attempt log ${JSON.stringify(sampled.attemptLog)}`, sampled.attemptLog.length);
      }
      if (sampled) {
        assert.ok(sampled.frames > 2, JSON.stringify(sampled));
        assert.equal(sampled.outcome, 'pass', JSON.stringify(sampled));
        assert.ok(sampled.passed, JSON.stringify(sampled));
        assert.ok(sampled.elapsed >= 377, JSON.stringify(sampled));
        assert.deepEqual(sampled.failures, []);
      }
      assert.deepEqual(await h.host.evaluate(roomCodeVisibility), {present:true,visible:true,uncovered:true,readable:true});
      assert.equal((await h.host.locator('.room-code-chip:not([data-outgoing]) strong').innerText()).replace(/\s/g,''), h.code);
    });
    await resizeViewport(h.host, size);
    await probeStyle.evaluate(node => node.parentNode?.removeChild(node));
    await h.shot(`tv-picker-${String(size.width)}`);
  }
  // Seat 2 starts on Uncle. Move left to Cap, taken by Seat 1, to inspect refusal.
  await leader.locator('[data-part="circle"] button').click();
  // D-355: taken ownership is shown on the TV tile, readiness in its seat footer.
  const cap = h.host.locator('.tr-cook-card').filter({has: h.host.getByText('Cap',{exact:true})});
  await cap.getByText('✓ Taken · Seat 1',{exact:true}).waitFor();
  await stick(second,-1,0,() => h.until(async () => {
    const badge = await h.host.locator('.tr-cook-cursor').getByLabel('Seat 2',{exact:true}).boundingBox();
    const tile = await cap.boundingBox();
    return !!badge && !!tile && badge.x >= tile.x && badge.x + badge.width <= tile.x + tile.width
      && badge.y >= tile.y && badge.y + badge.height <= tile.y + tile.height;
  },{label:'Seat 2 TV cursor reaches the taken Cap tile',timeoutMs:5000}));
  await h.host.locator('.tr-cook-person').filter({has: h.host.getByLabel('Seat 1',{exact:true})}).getByText('Cook 1 · Cap · ✓ Ready',{exact:true}).waitFor();
  await second.locator('[data-part="circle"] button').click();
  await cap.getByText('✓ Taken · Seat 1',{exact:true}).waitFor();
  await h.host.getByText('Cook 2 · choosing',{exact:true}).waitFor();
  await h.shot('phone-taken',second);
  await stick(second,1,0,() => h.until(async () => await second.getByText('Uncle · ○ to take',{exact:true}).isVisible(),{label:'Seat 2 returns to Uncle with stick held',timeoutMs:5000}));
  await second.getByText('Uncle · ○ to take',{exact:true}).waitFor();
  const fourth=await h.newPhone(); phones.push(fourth);
  await resizeViewport(fourth, {width:844,height:390});
  await h.openJoin(fourth,'Cook 4');await fourth.getByRole('button',{name:'Join',exact:true}).click();
  // A joiner receives the lowest head not assigned to an existing seat.
  await fourth.getByText('Makcik · ○ to take',{exact:true}).waitFor();
  await h.shot('phone-join-lowest-free',fourth);await h.shot('tv-join-during-pick');
  await stick(fourth,0,1,() => h.until(async () => await fourth.getByText('Songkok · ○ to take',{exact:true}).isVisible(),{label:'Seat 4 reaches Songkok with stick held',timeoutMs:5000}));
  await fourth.getByText('Songkok · ○ to take',{exact:true}).waitFor();
  // Release Seat 1 before taking all cooks through the shared Circle flow.
  await leader.locator('[data-part="cross"] button').click();
  await leader.getByText('Cap · ○ to take',{exact:true}).waitFor();
  await h.host.getByText('Cook 1 · choosing',{exact:true}).waitFor();
  await readyPhones(phones,h.host);
  await enterLevelPlay(phones,h.host);
  await h.host.locator('.tr-cook-picker[hidden]').waitFor({state:'attached'});
  await h.shot('tv-round-picked-heads');
  if (appFaults.length) throw new AggregateError(appFaults, 'T-09-cook-picker: App faults found; independent post-conditions completed');
}
