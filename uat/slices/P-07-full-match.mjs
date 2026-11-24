import { observePhoneWire, phoneWire, assertControllerMessages } from './X-23-wire.mjs';
import { pressOnce } from '../../tools/uat/press-once';
import { resizeViewport } from '../../tools/uat/viewport';
import { tvAction } from '../../tools/uat/tv-select';
// PP-001..013, PP-020..022, PP-030..032, PLAT-033 (see slice note for limits).
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/** @typedef {{phase:string,round:number,totalRounds:number,seconds:number,grid:string[]|null,shared:string[]|null,sharedCount:number,sharedFaceDown:boolean,swap:{kind:string,from:number,to:number}|null,players:{id:string,name:string,seat:number,score:number,locked:boolean,picks:number[]|null}[],hands:{id:string,name:string,points:number,cards:string[]}[],standings:{id:string,score:number,place:number}[]}} View */
/** @typedef {{round:number,hands:string,cards:number,selected:(string|null)[],text:string}} DOMFrame */
const HAND_NAMES = ['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
/** @param {string} phase */
const preReveal = phase => ['memorise','swap','pick'].includes(phase);
/** @template T @param {T|null|undefined} value @param {string} name @returns {T} */
function required(value, name) {
  assert.ok(value !== undefined && value !== null, `Missing ${name}`);
  return value;
}
/** PP-005/007 CTRL-001/002: inspect occupied blocks and actual text, excluding fade ghosts.
 * @param {import('playwright').Page} phone
 * @param {'pick'|'panel'} mode */
async function assertPrivatePlacement(phone, mode) {
  await phone.waitForFunction(() => !document.querySelector('.ka-layout-engine:not(.ka-layout-ghost) .ka-private-ghost'));
  await phone.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const faults = await phone.evaluate(mode => {
    const engine = document.querySelector('.ka-layout-engine:not(.ka-layout-ghost)');
    if (!engine) return ['Missing live controller'];
    const panel = engine.querySelector('.ka-private-panel:not(.ka-private-ghost)');
    const blocks = [...(panel?.querySelectorAll(':scope > .ka-private-block:not(.ka-private-ghost)') ?? [])];
    const slots = [...engine.querySelectorAll('.ka-stick-slot, .ka-layout-face')];
    /** @param {Element} node */
    const rect = node => node.getBoundingClientRect();
    /** @param {DOMRect} a @param {DOMRect} b */
    const overlaps = (a,b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    /** @param {Element} node */
    const identity = node => {
      const box = node.getBoundingClientRect();
      return { tag: node.tagName.toLowerCase(), class: node.getAttribute('class'),
        data: Object.fromEntries([...node.attributes].filter(a => a.name.startsWith('data-')).map(a => [a.name, a.value])),
        ariaLabel: node.getAttribute('aria-label'), text: node.textContent,
        rect: { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height },
        client: [node.clientWidth, node.clientHeight], scroll: [node.scrollWidth, node.scrollHeight],
        overflow: [getComputedStyle(node).overflowX, getComputedStyle(node).overflowY],
        parent: node.parentElement ? { tag: node.parentElement.tagName.toLowerCase(), class: node.parentElement.getAttribute('class'), target: node.parentElement.getAttribute('data-target'), ariaLabel: node.parentElement.getAttribute('aria-label') } : null };
    };
    if (mode === 'pick') {
      const parts = [...engine.querySelectorAll('.ka-layout-part')];
      const engineBox = rect(engine);
      const headers = [...document.querySelectorAll('.ka-controller-header')];
      const cells = parts.flatMap(part => [...part.querySelectorAll('[data-target]')]);
      const labels = parts.flatMap(part => [...part.querySelectorAll('button span')]).filter(span => span.textContent.trim());
      const faults = [];
      for (const part of parts) {
        const box = rect(part);
        if (box.left < engineBox.left || box.top < engineBox.top || box.right > engineBox.right || box.bottom > engineBox.bottom) faults.push('Pick part outside engine');
        for (const header of headers) if (overlaps(box, rect(header))) faults.push('Pick part overlaps controller header');
      }
      if (!parts.length || !cells.length) faults.push('Missing pick controls');
      if (!cells.some(cell => cell.getAttribute('aria-label') === 'Lock in')) faults.push('Missing Lock in');
      for (const group of [parts,cells,labels]) for (const [i,node] of group.entries()) {
        const box = rect(node);
        if (!box.width || !box.height || getComputedStyle(node).visibility !== 'visible') {
          faults.push(`Hidden pick content ${JSON.stringify(identity(node))}`); continue;
        }
        if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) faults.push(`Pick content outside viewport ${JSON.stringify(identity(node))}`);
        if (node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2) faults.push(`Pick content clips ${JSON.stringify(identity(node))}`);
        const parent = node.matches('[data-target]') ? node.closest('.ka-layout-part') : node.closest('[data-target]') ?? node.closest('.ka-layout-part');
        if (parent && parent !== node) {
          const bounds = rect(parent);
          if (box.left < bounds.left || box.top < bounds.top || box.right > bounds.right || box.bottom > bounds.bottom) faults.push(`Pick content outside its control ${JSON.stringify({ element: identity(node), parent: identity(parent) })}`);
        }
        for (const other of group.slice(i+1)) if (!node.contains(other) && !other.contains(node) && overlaps(box,rect(other))) faults.push('Pick controls overlap');
      }
      return faults;
    }
    const faults = panel ? [] : ['Missing private panel'];
    if (panel && getComputedStyle(panel).visibility !== 'visible') faults.push('Private panel is hidden');
    for (const [i,block] of blocks.entries()) {
      const occupied = [block,...block.querySelectorAll('.ka-layout-card, .ka-layout-text > span, .ka-private-stat-label, .ka-private-stat-value')];
      for (const [index,node] of occupied.entries()) {
        for (const sibling of occupied.slice(index+1)) {
          if (!node.contains(sibling) && !sibling.contains(node) && overlaps(rect(node),rect(sibling))) faults.push(`Private block ${String(i)} has overlapping content`);
        }
        const box = rect(node);
        if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) faults.push(`Private block ${String(i)} outside viewport`);
        for (const slot of [...slots,...blocks.filter(other => other !== block)]) if (overlaps(box,rect(slot))) faults.push(`Private block ${String(i)} overlaps ${slot.className}`);
        if (node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2) faults.push(`Private block ${String(i)} clips ${JSON.stringify(identity(node))}`);
      }
    }
    return faults;
  }, mode);
  assert.deepEqual(faults, [], 'Private cards, text and control slots never overlap');
}
/** Independent five-card oracle; no game evaluator or private simulation state. @param {string[]} cards */
function rank(cards) {
  const values = cards.map(c => '23456789TJQKA'.indexOf(c[0] ?? '') + 2).sort((a,b) => b-a);
  const groups = [...new Set(values)].map(v => ({v,n:values.filter(x => x === v).length})).sort((a,b) => b.n-a.n || b.v-a.v);
  const flush = cards.every(c => c[1] === cards[0]?.[1]);
  const unique = [...new Set(values)];
  const straight = unique.length === 5 ? (required(unique[0], 'highest rank') - required(unique[4], 'lowest rank') === 4 ? required(unique[0], 'straight rank') : unique.join() === '14,5,4,3,2' ? 5 : 0) : 0;
  const counts = groups.map(g => g.n).join();
  const category = flush && straight ? 8 : counts === '4,1' ? 7 : counts === '3,2' ? 6 : flush ? 5 : straight ? 4 : counts === '3,1,1' ? 3 : counts === '2,2,1' ? 2 : counts === '2,1,1,1' ? 1 : 0;
  const kickers = straight && (category === 8 || category === 4) ? [straight] : groups.map(g => g.v);
  return { category, strength: [category,...kickers,...Array.from({length:5-kickers.length},()=>0)].reduce((n,v) => n*15+v,0) };
}
/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function fullMatch(h) {
  assert.ok([3,8].includes(h.maxPhones), 'Use --phones 3 or 8');
  assert.ok(h.maxBytes <= 24*1024*1024, 'Evidence cap must be at most --max-mb 24');
  /** @type {import('playwright').Page[]} */ const phones = [];
  /** @type {(View & {receivedAt:number,hostClockAt:number})[]} */ const views = [];
  /** @type {{seat:number,round:number,gapMs:number,phoneReceivedAt:number,hostRevealReceivedAt:number,hostRevealClockAt:number}[]} */ const boundaryRows = [];
  /** @type {{seat:number,phone:number,host:number,phase:string}[]} */ const roundSkew = [];
  /** @type {{seat:number,phase:string,round:number,hostPhase:string,hostRound:number,viewCount:number,taps:number,receivedAt:number,message:unknown}[]} */ const received = [];
  /** @type {number[][]} */ let pairs = [];
  /** @type {View|undefined} */ let current;
  const taps = Array.from({length:h.maxPhones},()=>0);
  await h.host.exposeFunction('p07Public', /** @param {View} view @param {number} hostClockAt */ (view,hostClockAt) => { current = view; views.push({...view,receivedAt:performance.now(),hostClockAt}); });
  // Existing P-03 public output seam. Observe only; do not replace results or rules.
  await h.host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch(), source = await response.text();
    const marker = /publicView\(view\)\s*\{/;
    assert.ok(marker.test(source), 'P-03 public observation seam matches');
    await route.fulfill({response,body:source.replace(marker, `publicView(view) {
      window.p07View = structuredClone(view); window.p07Public(view, Date.now());`)});
  });
  // Every rendered pick frame, including transient DOM changes, is retained compactly.
  const observeDOM = () => {
    Reflect.set(window, 'p07Frames', []);
    const sample = () => {
      /** @type {unknown} */ const raw = Reflect.get(window, 'p07View');
      const view = /** @type {View|undefined} */ (raw);
      /** @type {unknown} */ const rawFrames = Reflect.get(window, 'p07Frames');
      const frames = /** @type {DOMFrame[]} */ (rawFrames);
      if (view?.phase === 'pick' || Reflect.get(window, 'p07Phase') === 'pick') {
        frames.push({round:view?.round ?? Number(Reflect.get(window,'p07Round')),
          hands:document.querySelector('.pp-hands')?.textContent ?? '',
          cards:document.querySelectorAll('.ka-private-panel:not(.ka-private-ghost) .ka-layout-card-face').length,
          selected:[...document.querySelectorAll('.ka-layout-engine:not(.ka-layout-ghost) [data-state="selected"]')].map(n => n.getAttribute('data-target')),
          text:document.body.innerText});
      }
      requestAnimationFrame(sample);
    }; requestAnimationFrame(sample);
  };
  await h.host.addInitScript(observeDOM);
  /** @returns {Promise<View>} */ const view = async () => {
    return h.host.evaluate(() => {
      /** @type {unknown} */ const raw = Reflect.get(window, 'p07View');
      return /** @type {View} */ (raw);
    });
  };
  /** @param {string} name @param {()=>Promise<void>|void} action */
  const step = (name, action) => h.step(name, async () => {
    const endpoint = new RegExp('^'+h.signalOrigin.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/^http/,'(?:https?|wss?)')+'/rooms/[A-Z0-9]{8}/host$');
    h.expectError(/^Failed to load resource: the server responded with a status of 426 \(Upgrade Required\)$/, 'host', endpoint);
    h.expectError(/^net::ERR_ABORTED$/, 'host', endpoint);
    await action();
  }, 120000);
  /** @param {string} phase */ const advance = async phase => {
    for (let i=0;i<900;i++) {
      if ((await view()).phase === phase) return;
      await h.host.clock.runFor(100);
    } throw Error(`Did not reach ${phase}`);
  };
  /** @param {string} name @param {import('playwright').Page} page */
  const still = async (name,page) => {
    await h.shot(name,page);
  };
  /** @param {string} label */ const shots = async label => {
    await h.host.clock.runFor(600);
    await still(`${label}-tv`,h.host);
    for (const [i,phone] of phones.entries()) await still(`${label}-phone${String(i+1)}`,phone);
  };
  try {
    await h.createRoom();
    await step('Lobby: all phones join through real pairing', async () => {
      for (let i=0;i<h.maxPhones;i++) {
        const phone = await h.newPhone(); phones.push(phone);
        await resizeViewport(phone, {width:844,height:390});
        // CSS-resolution stills avoid ninefold pixel duplication from mobile DPR 3.
        const screenshot=phone.screenshot.bind(phone);
        phone.screenshot=options=>screenshot({...options,scale:'css'});
        await phone.addInitScript(observePhoneWire);
        await phone.addInitScript(observeDOM);
        await phone.exposeFunction('p07Received', /** @param {unknown} message @param {string} phase @param {number} round */ (message,phase,round) => {
          received.push({receivedAt:performance.now(),seat:i+1,phase,round,hostPhase:current?.phase ?? 'lobby',hostRound:current?.round ?? 0,viewCount:views.length,taps:required(taps[i], `tap count for seat ${String(i+1)}`),message});
        });
        await phone.route('**/src/phone-browser.ts', async route => {
          const response = await route.fetch(), source = await response.text();
          const marker = /onControl:\s*\(?message\)?\s*=>\s*\{\s*options\.onControl\(message\);?\s*\}/;
          assert.ok(marker.test(source),'P-03 decoded message observation seam matches');
          await route.fulfill({response,body:source.replace(marker, `onControl: message => {
            if(message.t === 'layout') {
              const controls = message.layout.controls;
              if(controls.some(c=>c.kind==='grid')) window.p07Phase='pick';
              else if(controls.length===5 && ['unused-stick','unused-face-right','unused-face-bottom','unused-face-left','unused-face-top'].every(id=>controls.some(c=>c.id===id && c.disabled===true))) window.p07Phase='reveal';
              else if(controls.some(c=>c.text==='Watch the TV')) {
                if(window.p07Phase!=='memorise') window.p07Round=(window.p07Round ?? 0)+1;
                window.p07Phase='memorise';
              } else if(controls.some(c=>c.text==='Scores on the TV')) window.p07Phase='scoreboard';
            }
            window.p07Received(message,window.p07Phase ?? 'lobby',window.p07Round ?? 0);
            options.onControl(message);
          }`)});
        });
        await h.openJoin(phone,`Player ${String(i+1)}`);
        await phone.getByRole('button',{name:'Join',exact:true}).click();
        await h.waitSeated(phone,`Player ${String(i+1)}`);
      }
    });
    const leader = phones[0]; assert.ok(leader);
    await step('Picker → default five rounds → Start real Ali Bomb',async () => {
      await tvAction(h, leader, 'Pick a game');
      await tvAction(h, leader, 'Next');
      await h.host.locator('[data-game="peek-poker"][data-focused="true"]').waitFor();
      await tvAction(h, leader, 'Select');
      await tvAction(h, leader, 'Start');
      await h.host.locator('.pp-table[data-phase="memorise"]').waitFor();
      await h.host.clock.install();
      await h.host.clock.pauseAt(await h.host.evaluate(() => new Date(Date.now()+50)));
      assert.equal((await view()).totalRounds,5);
    });
    const totals = Array.from({length:h.maxPhones},()=>0);
    for(let round=1;round<=5;round++) {
      const startIndex = views.length-1;
      taps.fill(0);
      let grid = /** @type {string[]} */ ([]), shared = /** @type {string[]} */ ([]);
      await step(`R${String(round)} PP-002/003/004/011: deal, memorise timer and swap difficulty`,async () => {
        const v=await view(); assert.equal(v.phase,'memorise'); assert.equal(v.round,round);
        const seconds=required([20,16,12,10,8][round-1], 'memorise duration');
        assert.ok(v.seconds <= seconds && v.seconds >= seconds-1);
        assert.ok(v.grid); grid=[...v.grid];
        assert.equal(v.shared,null); assert.equal(v.sharedCount,3); assert.equal(v.sharedFaceDown,true);
        assert.equal(grid.length,16);
        assert.equal(new Set(grid).size,16);
        assert.ok(grid.every(c=>/^[2-9TJQKA][CDHS]$/.test(c)));
        if(round===1 || round===5) await shots(`r${String(round)}-memorise`);
        await advance(round>=3 ? 'swap' : 'pick');
        shared=[...required((await view()).shared, 'shared faces after grid hides')];
        assert.equal(shared.length,3); assert.equal(new Set([...grid,...shared]).size,19);
        assert.ok(shared.every(c=>/^[2-9TJQKA][CDHS]$/.test(c)));
        assert.equal((await view()).sharedFaceDown,false);
        /** @type {{kind:string,from:number,to:number}[]} */ const swaps=[];
        while((await view()).phase==='swap') {
          const swap=(await view()).swap; assert.ok(swap);
          swaps.push(swap); assert.equal(swap.kind,round===4?'rows':'cards');
          if(round===5) await shots(`r5-swap${String(swaps.length)}`);
          const width=swap.kind==='rows'?4:1;
          for(let i=0;i<width;i++) {const a=swap.from*width+i,b=swap.to*width+i; [grid[a],grid[b]]=[required(grid[b], 'swap destination card'),required(grid[a], 'swap source card')];}
          // Seek to just past this 2 s swap; shots consumed 600 ms.
          await h.host.clock.runFor(round===5?1400:2000);
        }
        assert.equal(swaps.length,round<3?0:round===5?2:1);
        assert.equal((await view()).phase,'pick'); assert.equal((await view()).seconds,20);
      });
      // Two players deliberately tie for the strongest possible hand, with different lock times.
      /** @type {[number,number]} */ let best=[0,1], strength=-1;
      for(let a=0;a<16;a++) for(let b=a+1;b<16;b++) {
        const value=rank([required(grid[a], 'first candidate card'),required(grid[b], 'second candidate card'),...shared]).strength;
        if(value>strength) {strength=value;best=[a,b];}
      }
      pairs=phones.map((_,i)=> i<2?best:[best[0],(best[0]+i+1)%16]);
      await step(`R${String(round)} NET-001 PP-005/006/021: no early pick; early and late private picks; TV lock seats only`,async () => {
        if(round===1 || round===5) await shots(`r${String(round)}-pick`);
        for(const i of [1,0,...Array.from({length:phones.length-3},(_,n)=>n+2)]) {
          const phone=required(phones[i], `phone ${String(i+1)}`);
          for(const cell of (pairs[i] ?? [])) {
            taps[i]=required(taps[i], 'tap count')+1;
            await pressOnce(h, phone, phone.getByRole('button',{name:`Card ${String(cell+1)}`,exact:true}),
              () => phone.locator(`[data-target="grid:${String(cell)}"][data-state="selected"]`).isVisible(), `Card ${String(cell+1)}`);
          }
          if(i===0) {
            assert.equal(await phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-state="selected"]').count(),2);
            assert.equal(await phone.getByRole('button',{name:'Lock in',exact:true}).getAttribute('aria-disabled'),'false');
            if (round === 1) {
              for (const [width,height] of /** @type {const} */ ([[667,375],[844,390],[932,430]])) {
                await resizeViewport(phone,{width,height});
                await assertPrivatePlacement(phone, 'pick');
              }
              await resizeViewport(phone,{width:844,height:390});
            } else await assertPrivatePlacement(phone, 'pick');
            if(round===1) await still('r1-phone1-two-selected',phone);
            await h.host.clock.runFor(5000);
          }
          await phone.getByRole('button',{name:'Lock in',exact:true}).click();
          await h.host.clock.runFor(100);
          const v=await view(); assert.equal(v.phase,'pick');
          assert.equal(required(v.players[i], 'locking player').locked,true);
          assert.equal(await h.host.locator('.pp-player').nth(i).locator('span').last().innerText(),'Picked');
        }
        if(round===1 || round===5) await shots(`r${String(round)}-locked`);
        assert.equal((await view()).players.at(-1)?.locked,false);
        await advance('reveal');
      });
      await step(`R${String(round)} PP-020/021 PLAT-033: every pre-reveal public view is secret`,() => {
        const publicFrames=views.slice(startIndex).filter(v=>['memorise','swap','pick'].includes(v.phase));
        assert.ok(publicFrames.some(v=>v.phase==='pick'));
        for(const v of publicFrames) {
          assert.ok(v.players.every(p=>p.picks===null)); assert.deepEqual(v.hands,[]);
          assert.deepEqual(v.shared,v.phase==='memorise'?null:shared);
          assert.equal(v.sharedFaceDown,v.phase==='memorise');
          if(v.phase!=='memorise') assert.equal(v.grid,null);
        }
        });
      await step(`R${String(round)} NET-001 PP-020: every decoded control-channel message is secret before reveal`,async () => {
        for (const [index, phone] of phones.entries()) await h.check(`NET-001 seat ${String(index + 1)}: raw phone messages contain only controller protocol`, async () => { assertControllerMessages((await phoneWire(phone)).received); });
        for(let seat=1;seat<=phones.length;seat++) assert.ok(received.some(r=>r.round===round && r.seat===seat && r.phase==='pick'),'Every phone received pick frames');
        const rows=received.filter(r=>(r.round===round || r.hostRound===round) && (preReveal(r.phase) || preReveal(r.hostPhase)));
        for(const row of rows) {
          // Round tags race like phase tags: a phone that has not yet decoded a round reports 0, and either
          // side can lead at a round boundary. The allow-list below applies to every such row regardless.
          if(row.round!==row.hostRound) {
            assert.ok(row.round===0 || Math.abs(row.round-row.hostRound)===1,
              `Seat ${String(row.seat)} round skew: phone round ${String(row.round)}, host round ${String(row.hostRound)}`);
            roundSkew.push({seat:row.seat,phone:row.round,host:row.hostRound,phase:row.phase});
          }
          const m=/** @type {{t:string,v:number,rev:number,control:string,value:string|number|null,reason:string|null,revision:number,players:number,phase:string,leader:boolean,team:null,layout:{revision:number,privatePick?:boolean,feedback?:'success'|'error',controls:{kind:string,id:string,text:string,cells:{state:string,faceDown:boolean}[],options:{state:string}[]}[]},view:{revision:number,blocks:{kind:string,value:number}[]}|null}} */ (row.message);
          if(row.phase === 'reveal' || (['scoreboard','over'].includes(row.phase) && preReveal(row.hostPhase))) {
            assert.equal(row.phase, 'reveal', 'Only reveal may lead the host pre-reveal phase');
            // These callbacks arrive on independent channels; only a bounded host lag is allowed.
            let reveal=views.find(v=>v.round===row.round && v.phase==='reveal' && Math.abs(v.receivedAt-row.receivedAt)<=500);
            while(!reveal && performance.now()<row.receivedAt+500) {
              await new Promise(resolve=>setTimeout(resolve,10));
              reveal=views.find(v=>v.round===row.round && v.phase==='reveal' && v.receivedAt>=row.receivedAt);
            }
            reveal ??= views.find(v=>v.round===row.round && v.phase==='reveal' && Math.abs(v.receivedAt-row.receivedAt)<=500);
            assert.ok(reveal,'Host reveal must arrive within 500 ms of a reveal row');
            const gapMs=Math.abs(reveal.receivedAt-row.receivedAt);
            assert.ok(gapMs<=500,'Host reveal must arrive within 500 ms');
            const player=reveal.players.find(p=>p.seat===row.seat);
            const hand=reveal.hands.find(hand=>hand.id===player?.id);
            assert.ok(hand,'Receiving seat has a revealed hand');
            boundaryRows.push({seat:row.seat,round:row.round,gapMs,phoneReceivedAt:row.receivedAt,
              hostRevealReceivedAt:reveal.receivedAt,hostRevealClockAt:reveal.hostClockAt});
            if(m.t==='layout') {
              assert.deepEqual(m,{v:1,t:'layout',rev:m.rev,layout:{revision:m.layout.revision,controls:[
                {kind:'stick',id:'unused-stick',disabled:true},
                ...['face-right','face-bottom','face-left','face-top'].map(button=>({kind:'button',id:`unused-${button}`,button,label:({'face-right':'Circle','face-bottom':'Cross','face-left':'Square','face-top':'Triangle'})[button],disabled:true})),
              ]}});
              continue;
            }
            if(m.t==='view') {
              const cards=hand.cards.map((card,i)=>({id:`card-${String(i)}`,label:card.startsWith('T')?'10':card[0],mark:['club','diamond','heart','spade']['CDHS'.indexOf(required(card[1], 'card suit'))]}));
              const blocks=[{kind:'cards',cards},{kind:'text',text:hand.name},{kind:'stat',label:'Points',value:hand.points},
                ...(row.seat===phones.length?[{kind:'text',text:'Missing picks were filled at random',tone:'note'}]:[])];
              assert.deepEqual(m,{v:1,t:'view',rev:m.rev,view:{revision:required(m.view, 'boundary private view').revision,blocks}},'Boundary reveal contains only the receiving seat’s own hand');
              continue;
            }
            // Non-reveal messages still have to pass the original pre-reveal allow-list.
          }
          const strings = /** @param {unknown} value */ value => {
            if(typeof value==='string') assert.ok(!/^[2-9TJQKA][CDHS]$/.test(value),'No card code anywhere');
            else if(value && typeof value==='object') for(const v of Object.values(value)) strings(v);
          };
          strings(m);
          if(m.t==='room') {
            assert.equal(typeof m.players,'number');
            assert.ok(Number.isInteger(m.players) && m.players>=0 && m.players<=8);
            assert.deepEqual(Object.keys(m).sort(),['v','t','phase','players','leader','team'].sort());
            assert.equal(m.phase,'playing'); assert.equal(typeof m.leader,'boolean'); assert.equal(m.team,null);
          } else if(m.t==='layout') {
            assert.deepEqual(Object.keys(m).sort(),['v','t','rev','layout'].sort());
            const privatePick = m.layout.controls[0]?.kind === 'grid';
            const locked = m.layout.controls[0]?.text === 'Locked in';
            assert.deepEqual(Object.keys(m.layout).sort(),['revision','controls',...(privatePick ? ['privatePick'] : []),...(locked ? ['feedback'] : [])].sort());
            if (privatePick) assert.equal(m.layout.privatePick,true);
            if (locked) assert.equal(m.layout.feedback,'success');
            const controls=m.layout.controls;
            if(controls[0]?.kind==='grid') {
              assert.equal(controls.length,2);
              assert.deepEqual(controls[0],{kind:'grid',id:'grid',rows:4,cols:4,cells:controls[0].cells});
              assert.equal(controls[0].cells.length,16);
              let selected=0;
              for(const [i,c] of controls[0].cells.entries()) {
                assert.ok(['plain','selected'].includes(c.state));
                assert.deepEqual(c,{faceDown:true,state:c.state});
                if(c.state==='selected') {selected++;assert.ok(row.seat<phones.length && required(pairs[row.seat-1], 'receiving seat picks').includes(i));}
              }
              assert.ok(selected<=row.taps,'Selected cells cannot exceed taps so far');
              const state=required(required(required(controls[1], 'lock control').options[0], 'lock option').state, 'lock option state');
              assert.ok(['plain','disabled'].includes(state));
              assert.deepEqual(controls[1],{kind:'options',id:'lock',size:'large',options:[{id:'go',label:'Lock in',state}]});
            } else if (row.phase === 'reveal') {
              assert.deepEqual(controls,[{kind:'stick',id:'unused-stick',disabled:true},
                .../** @type {const} */ (['face-right','face-bottom','face-left','face-top']).map((button,index)=>({kind:'button',id:`unused-${button}`,button,label:['Circle','Cross','Square','Triangle'][index],disabled:true}))], 'Reveal has exactly five disabled standard controls, no private cards on the wire');
            } else {
              assert.equal(required(controls[0], 'watch control').text, row.phase === 'pick' ? 'Locked in' : 'Watch the TV');
              assert.deepEqual(controls,[{kind:'text',id:'watch',text:required(controls[0], 'watch control').text,tone:'title'},
                {kind:'stick',id:'unused-stick',disabled:true},
                .../** @type {const} */ (['face-right','face-bottom','face-left','face-top']).map((button,index)=>({kind:'button',id:`unused-${button}`,button,label:['Circle','Cross','Square','Triangle'][index],disabled:true}))]);
            }
          } else if(m.t==='view') {
            assert.deepEqual(Object.keys(m).sort(),['v','t','rev','view'].sort());
            // A cleared private view (view: null) carries nothing and is allowed.
            if(m.view===null) continue;
            // D-355/D-375: the shell roster carries public leader/name/seat/connection data.
            const shell=/** @type {{kind?: unknown, leaderName?: unknown, players?: Record<string, unknown>[], message?: unknown, countdown?: unknown}} */ (/** @type {unknown} */ (m.view));
            // PLAT-008/034: exact shell rejoin payload, with public names only.
            if(shell.kind==='rejoin-waiting') {
              assert.deepEqual(Object.keys(shell).sort(),['countdown','kind','message']);
              assert.ok(shell.countdown===null || (typeof shell.countdown==='number' && Number.isInteger(shell.countdown) && shell.countdown>=1 && shell.countdown<=3));
              const names=required(current, 'TV public view').players.map(p=>p.name);
              const messages=names.flatMap(a=>[`Waiting for ${a} to rejoin`,...names.filter(b=>b!==a).map(b=>`Waiting for ${a} and ${b} to rejoin`)]);
              for(let count=3;count<=names.length;count++) messages.push(`Waiting for ${String(count)} players to rejoin`);
              assert.ok(shell.message===null || (typeof shell.message==='string' && messages.includes(shell.message)), 'Waiting message contains only public player names or a public player count');
              continue;
            }
            if(shell.kind==='room-players') {
              assert.deepEqual(Object.keys(shell).sort(),['kind','leaderName','players']);
              // D-355/D-375: public leader identity and roster go to every phone.
              assert.equal(typeof shell.leaderName,'string');
              assert.equal(shell.leaderName,required(current, 'TV public view').players.find(p=>p.seat===1)?.name);
              assert.ok(Array.isArray(shell.players));
              for(const p of shell.players) {
                assert.deepEqual(Object.keys(p).sort(),['connected','name','seat']);
                assert.equal(typeof p.connected,'boolean');
                assert.ok(typeof p.seat==='number' && Number.isInteger(p.seat) && p.seat>=1 && p.seat<=8);
                assert.equal(typeof p.name,'string');
              }
              continue;
            }
            assert.deepEqual(Object.keys(m.view).sort(),['revision','blocks'].sort());
            const blocks=m.view.blocks;
            if(blocks[0]?.kind==='stat') {
              assert.ok(Number.isInteger(blocks[0].value) && blocks[0].value>=0 && blocks[0].value<=20);
              assert.deepEqual(blocks,[{kind:'stat',label:'Seconds',value:blocks[0].value}]);
            } else assert.deepEqual(blocks,[{kind:'text',text:'Watch the TV for the reveal'}]);
          } else if(m.t==='action-receipt') {
            // D-442: only the pressing connection receives its own action echo.
            // rev is the layout revision, not an input seq; null reason means accepted.
            assert.deepEqual(Object.keys(m).sort(),['v','t','rev','control','value','reason'].sort());
            assert.equal(m.v,1);
            assert.ok(typeof m.rev==='number' && Number.isSafeInteger(m.rev) && m.rev>=0);
            assert.equal(typeof m.control,'string');
            assert.ok(['grid','lock'].includes(m.control),'Receipt control belongs to this phone’s pick layout');
            assert.ok(row.seat<phones.length && row.taps>0,'Idle phone receives no other player’s receipt');
            if(m.control==='grid') {
              assert.ok(typeof m.value==='number' && Number.isInteger(m.value) && m.value>=0 && m.value<16);
              assert.ok(required(pairs[row.seat-1], 'receipt seat picks').includes(m.value),'Receipt echoes only this seat’s own grid press');
            } else assert.equal(m.value,'go');
            // D-445 explicit game-rule reasons; layout refusals narrowed to this game's targets.
            assert.ok(m.reason===null || (typeof m.reason==='string' && [
              'closed','wrong-cycle','wrong-question','disabled','invalid-answer',
              'no control "grid" in the layout','no control "lock" in the layout','option "go" is disabled',
            ].includes(m.reason)), 'Receipt reason is accepted or a named D-445 game-rule refusal');
          } else if(m.t==='picker-state') {
            // The console's final starting acknowledgement can arrive after the first game layout.
            assert.deepEqual(m,{v:1,t:'picker-state',revision:m.revision,screen:'starting',leaderName:'Player 1',game:{id:'peek-poker',name:'Ali Bomb',blurb:'Memorise the grid, then pick two cards to make the best hand.',min:1,max:8},reason:null,failed:false});
          } else assert.fail(`Unexpected pre-reveal message: ${m.t}`);
          assert.ok(!/"picks"|"hands"|"players":\[/.test(JSON.stringify(m)),'Deny patterns remain a second line');
        }
        process.stdout.write(`R${String(round)} secrecy: ${String(boundaryRows.filter(row=>row.round===round).length)} boundary rows, ${String(roundSkew.length)} round-skew rows so far\n`);
        const idle=rows.filter(r=>r.seat===phones.length).map(r=>/** @type {{t:string,layout?:{controls:{kind:string,cells:{state:string}[]}[]}}} */ (r.message)).filter(m=>m.t==='layout' && m.layout?.controls[0]?.kind==='grid');
        assert.equal(idle.length,1,'Idle seat receives exactly one grid per round');
        assert.ok(required(required(required(idle[0], 'idle grid message').layout, 'idle layout').controls[0], 'idle grid control').cells.every(c=>c.state==='plain'));
      });
      await step(`R${String(round)} PP-020/021: every sampled pick DOM frame has no early reveal`,async () => {
        for(const [i,page] of [h.host,...phones].entries()) {
          const frames=await page.evaluate(r=>{
            /** @type {unknown} */ const raw = Reflect.get(window,'p07Frames');
            return (/** @type {DOMFrame[]} */ (raw)).filter(f=>f.round===r);
          },round);
          assert.ok(frames.length>0,`Pick DOM frames captured for page ${String(i)}`);
          for(const f of frames) {
            assert.equal(f.hands,''); assert.equal(f.cards,0);
            assert.ok(!/Missing picks|Points|[♣♦♥♠]/.test(f.text),'No early reveal DOM');
            // The seat badge digit sits beside the player's name and is not a card rank.
            if(i>0) { const left=f.text.replace(/\b([1-8])\s+Player \1\b|Player \d+|Seconds\s+\d+/g,''); const hit=/\b(?:[2-9TJQKA]|10)\b/.exec(left); assert.ok(!hit,`No early phone card ranks: "${hit?.[0] ?? ''}" in ${JSON.stringify(left.slice(Math.max(0,(hit?.index ?? 0)-60),(hit?.index ?? 0)+60))}`); }
            for(const name of HAND_NAMES) assert.ok(!new RegExp(`\\b${name}\\b`,'i').test(f.text),'No early hand name');
            if(i>0) for(const target of f.selected) assert.ok(required(pairs[i-1], 'DOM seat picks').includes(Number(target?.split(':')[1])) && i<phones.length);
          }
        }
      });
      await step(`R${String(round)} PP-007/008/009/010: reveal, random fill, poker points and speed tie`,async () => {
        const v=await view(); assert.deepEqual(v.grid,grid);
        const evaluated=v.players.map(p=>{assert.ok(p.picks?.length===2 && p.picks[0]!==p.picks[1]);return rank([...required(p.picks, 'revealed picks').map(i=>required(grid[i], 'picked card')),...shared]);});
        const top=Math.max(...evaluated.map(r=>r.strength));
        const fastest=[1,0,...Array.from({length:phones.length-3},(_,n)=>n+2)].find(i=>required(evaluated[i], 'evaluated hand').strength===top) ?? -1;
        for(const [i,p] of v.players.entries()) {
          if(i<phones.length-1) assert.deepEqual(p.picks,(pairs[i] ?? []));
          const bonus=required(evaluated[i], 'evaluated hand').strength===top?(i===fastest?3:1):0;
          const base=[1,2,3,4,5,6,8,10,13][required(evaluated[i], 'evaluated hand').category]; assert.ok(base); const gained=base+bonus;
          totals[i]=(totals[i] ?? 0)+gained; assert.equal(p.score,totals[i]);
          const hand=v.hands.find(hand=>hand.id===p.id);assert.ok(hand);
          assert.equal(hand.points,gained); assert.deepEqual(hand.cards,[...required(p.picks, 'revealed picks').map(n=>required(grid[n], 'revealed card')),...shared]);
          await required(phones[i], 'reveal phone').getByText('Points',{exact:true}).waitFor();
          const faces=required(phones[i], 'reveal phone').locator('.ka-private-panel:not(.ka-private-ghost) .ka-layout-card-face');
          await faces.nth(4).waitFor();
          if (round === 1) {
            for (const [width,height] of /** @type {const} */ ([[667,375],[844,390],[932,430]])) {
              await resizeViewport(required(phones[i], 'reveal phone'),{width,height});
              await assertPrivatePlacement(required(phones[i], 'reveal phone'), 'panel');
            }
            await resizeViewport(required(phones[i], 'reveal phone'),{width:844,height:390});
          } else await assertPrivatePlacement(required(phones[i], 'reveal phone'), 'panel');
          assert.deepEqual(await faces.locator('span:first-child').allTextContents(),hand.cards.map(c=>c.startsWith('T')?'10':c[0]));
          assert.deepEqual(await faces.locator('span:last-child').allTextContents(),hand.cards.map(c=>'♣♦♥♠'['CDHS'.indexOf(required(c[1], 'card suit'))]));
        }
        // Independent oracle: this scenario locks in this sequence; the idle seat fills last.
        const locks=[1,0,...Array.from({length:phones.length-3},(_,n)=>n+2)];
        const expected=v.players.map((p,i)=>{
          const hand=required(evaluated[i], 'oracle hand');
          const base=required([1,2,3,4,5,6,8,10,13][hand.category], 'oracle base points');
          const points=base+(hand.strength===top?(i===fastest?3:1):0);
          const lock=locks.indexOf(i);
          return {id:p.id,seat:p.seat,strength:hand.strength,points,
            lock:lock<0?Number.MAX_SAFE_INTEGER:lock};
        }).sort((a,b)=>b.strength-a.strength || b.points-a.points || a.lock-b.lock || a.seat-b.seat);
        assert.deepEqual(v.hands.map(hand=>hand.id),expected.map(hand=>hand.id));
        assert.equal(v.hands[0]?.id,v.players[1]?.id,'Speed winner first among equal best hands');
        for(let i=1;i<v.hands.length;i++) assert.ok(rank(required(v.hands[i-1], 'previous ranked hand').cards).strength>=rank(required(v.hands[i], 'ranked hand').cards).strength,'Hands ranked best to worst');
        await phones.at(-1)?.getByText('Missing picks were filled at random',{exact:true}).waitFor();
        if(round===1) await h.frameStrip('reveal',h.host,{frames:6,everyMs:0,checkFrame:async()=>{await h.host.clock.runFor(60);}});
        if(round===1 || round===5) await shots(`r${String(round)}-reveal`);
        const sharedSeats=v.players.filter(p=>p.picks?.includes(best[0])).map(p=>p.seat);
        if(sharedSeats.length>=5) {await still(`r${String(round)}-seat-markers-${String(sharedSeats.length)}`,h.host);}
        await writeFile(join(h.evidence,`round-${String(round)}.json`),JSON.stringify({public:v,pairs,sharedSeats,totals},null,2));
        await advance('scoreboard');
      });
      await step(`R${String(round)} PP-032: scoreboard and every phone’s own place and score`,async () => {
        await h.host.getByRole('list',{name:'Running scoreboard',exact:true}).waitFor();
        assert.equal(await h.host.locator('.pp-score-row').count(),phones.length);
        for(const row of await h.host.locator('.pp-score-row').all()) {
          const seat=Number(await row.locator('.pp-seat').innerText())-1;
          const expected=1+totals.filter(t=>t>required(totals[seat], 'seat total')).length;
          const tied=totals.filter(t=>t===totals[seat]).length>1;
          assert.deepEqual(await row.locator('strong').allTextContents(),[`${tied?'=':''}${String(expected)}`,String(totals[seat])]);
        }
        for(const [i,phone] of phones.entries()) {
          const place=1+totals.filter(t=>t>required(totals[i], 'phone total')).length;
          const tied=totals.filter(t=>t===totals[i]).length>1;
          await phone.getByText('Place',{exact:true}).waitFor();
          const panel=phone.locator('.ka-private-panel:not(.ka-private-ghost)');
          await panel.locator('.ka-private-stat-value').filter({hasText:new RegExp(`^${tied?'=':''}${String(place)}$`)}).first().waitFor();
          // The reveal's Points stat crossfades out (DESIGN §3 overlap); assert the settled panel.
          await panel.locator('.ka-private-stat-value').nth(2).waitFor({state:'detached'});
          assert.deepEqual(await panel.locator('.ka-private-stat-value').allTextContents(),[`${tied?'=':''}${String(place)}`,String(totals[i])]);
        }
        if(round===1 || round===5) await shots(`r${String(round)}-scoreboard`);
        await advance(round===5?'over':'memorise');
        // Complete countdown sequences prove durations despite intentionally varied input timing.
        for(const [phase,seconds] of [['memorise',[20,16,12,10,8][round-1]],['pick',20],['reveal',8],['scoreboard',5]]) {
          const seen=[...new Set(views.filter(v=>v.round===round && v.phase===phase).map(v=>v.seconds))].filter(n=>n>0).sort((a,b)=>a-b);
          assert.deepEqual(seen,Array.from({length:Number(seconds)},(_,i)=>i+1),`${String(phase)} countdown duration`);
        }
        for(const snapshot of views.filter(v=>v.round===round)) assert.deepEqual(snapshot.shared,snapshot.phase==='memorise'?null:shared,'Shared cards hidden until grid hides, then unchanged');
      });
    }
    await step('PP-001/032: final podium at 1920 and 1280, own final stats, Continue → picker',async () => {
      await h.host.getByRole('list',{name:'Final podium',exact:true}).waitFor();
      assert.equal(await h.host.locator('.pp-score-row').count(),phones.length);
      for(const row of await h.host.locator('.pp-score-row').all()) {
        const seat=Number(await row.locator('.pp-seat').innerText())-1;
        const place=1+totals.filter(t=>t>required(totals[seat], 'seat total')).length;
        const tied=totals.filter(t=>t===totals[seat]).length>1;
        assert.deepEqual(await row.locator('strong').allTextContents(),[`${tied?'=':''}${String(place)}`,String(totals[seat])]);
      }
      for(const width of [1920,1280]) {
        await resizeViewport(h.host, {width,height:width===1920?1080:720});
        await h.host.clock.runFor(600);
        await still(`podium-${String(width)}`,h.host);
      }
      for(const [i,phone] of phones.entries()) {
        // Phone results: the console-menu phone shows 'Place x · Score y' in .phone-menu-stats; other phones show .phone-results (D-355).
        const stats=phone.locator('.phone-results, .phone-menu-stats').filter({hasText:/Place .*Score /}).first();
        await stats.waitFor();
        const place=1+totals.filter(t=>t>required(totals[i], 'phone total')).length;
        const tied=totals.filter(t=>t===totals[i]).length>1;
        const text=(await stats.innerText()).replace(/\s+/g,' ');
        assert.deepEqual([/Place (\S+)/.exec(text)?.[1],/Score (\S+)/.exec(text)?.[1]],[`${tied?'=':''}${String(place)}`,String(totals[i])]);
        await still(`podium-phone${String(i+1)}`,phone);
      }
      await tvAction(h, leader, 'Continue');
      await h.host.clock.runFor(600);
      await tvAction(h, leader, 'Back to game picker');
      await h.host.clock.runFor(600);
      await h.host.getByRole('main',{name:'Game picker',exact:true}).waitFor();
      await still('continue-picker',h.host);
    });
    await step('PP-022: every player locks; reveal begins with pick time remaining', async () => {
      // An extra round preserves all five existing timeout/random-fill cases.
      for (let move = 0; move < 3 && !await h.host.locator('[data-game="peek-poker"][data-focused="true"]').count(); move++) await tvAction(h, leader, 'Next');
      await h.host.locator('[data-game="peek-poker"][data-focused="true"]').waitFor();
      await tvAction(h, leader, 'Select');
      await tvAction(h, leader, 'Start');
      await advance('pick');
      const start = await h.host.evaluate(() => Date.now());
      const seconds = (await view()).seconds;
      for (const [i, phone] of phones.entries()) {
        for (const cell of [0, 1]) await pressOnce(h, phone, phone.getByRole('button', { name: `Card ${String(cell + 1)}`, exact: true }),
          () => phone.locator(`[data-target="grid:${String(cell)}"][data-state="selected"]`).isVisible(), `PP-022 Card ${String(cell + 1)}`);
        await phone.getByRole('button', { name: 'Lock in', exact: true }).click();
        await h.until(async () => (await view()).players[i]?.locked === true, { label: `PP-022 seat ${String(i + 1)} locked`, stepMs: 16, timeoutMs: 10000 });
        assert.equal((await view()).players[i]?.locked, true, `PP-022 seat ${String(i + 1)} locked`);
      }
      await h.until(async () => (await view()).phase !== 'pick', { label: 'PP-022 immediate reveal', stepMs: 16, timeoutMs: 1000 });
      const remaining = seconds - ((await h.host.evaluate(() => Date.now())) - start) / 1000;
      await writeFile(join(h.evidence, 'pp022-early-lock.json'), JSON.stringify({ pickSeconds: seconds, remainingSecondsAtChange: remaining, gameSecondsAtChange: (await view()).seconds, lastGamePickSeconds: views.filter(v => v.phase === 'pick').at(-1)?.seconds, phase: (await view()).phase }, null, 2));
      assert.equal((await view()).phase, 'reveal');
      assert.ok(remaining > 5, `App fault PP-022: only ${String(remaining)} seconds remained`);
      assert.ok((await view()).players.every(player => player.locked), 'Every player locked');
      await still('all-locked-early-reveal-tv', h.host);
    });
  } finally {
    const dom=[];
    for(const page of [h.host,...phones]) if(!page.isClosed()) dom.push(await page.evaluate(()=> /** @type {unknown} */ (Reflect.get(window,'p07Frames'))));
    await writeFile(join(h.evidence,'secrecy.json.gz'),gzipSync(JSON.stringify({views,received,boundaryRows,roundSkew,dom,current})));
    await h.host.clock.resume();
  }
}
