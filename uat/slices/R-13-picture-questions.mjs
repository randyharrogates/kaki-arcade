import { resizeViewport } from '../../tools/uat/viewport.js';
import { tvAction } from '../../tools/uat/tv-select.js';
// RZ-002, RZ-021, RZ-024: real two-phone picture questions, preload and attribution.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { performance } from 'node:perf_hooks';

/** @param {string} file */
const picturePath = file => `/${file.replace(/^\/+/, '')}`;

/** @param {import('../../tools/uat/harness.ts').Harness} h */
export default async function pictureQuestions(h) {
  assert.equal(h.maxPhones, 2, 'Use --phones 2');
  /** @typedef {ReturnType<typeof import('../../games/rabakz/src/rules/views').publicView>} Public */
  /** @typedef {import('../../content/rabakz/src/schema').Question} Question */
  /** @type {{page:string,url:string,duringPlay:boolean,finished:boolean,finishedAt:number|null}[]} */
  const network = [];
  let playing = false;
  /** @type {number|null} Node monotonic milliseconds, shared with requestfinished. */
  let playBoundaryAt = null;
  /** @type {Set<string>} */
  let pictureFiles = new Set();
  /** @param {import('playwright').Page} page @param {string} label */
  function observe(page, label) {
    /** @type {Map<import('playwright').Request, (typeof network)[number]>} */
    const requests = new Map();
    page.on('request', request => {
      const path = decodeURIComponent(new URL(request.url()).pathname);
      if (request.resourceType() !== 'image' && ![...pictureFiles].some(file => path.endsWith(picturePath(file)))) return;
      const entry = { page: label, url: request.url(), duringPlay: playing, finished: false, finishedAt: /** @type {number|null} */ (null) };
      network.push(entry); requests.set(request, entry);
    });
    page.on('requestfinished', request => {
      const entry = requests.get(request);
      if (entry) { entry.finished = true; entry.finishedAt = performance.now(); }
    });
  }
  observe(h.host, 'tv');
  // R-08/R-19 read-only public-view observer, plus a boundary AFTER asset readiness,
  // BEFORE runner assignment/first simulation frame. No bank, rules or wire alteration.
  await h.host.exposeBinding('r13PlayBoundary', () => { playBoundaryAt = performance.now(); playing = true; });
  await h.host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch(), source = await response.text();
    assert.equal(source.split('runner = next;').length, 2, 'Exactly one session start seam');
    await route.fulfill({ response, body: source.replace('runner = next;', `
      Reflect.set(window, 'r13PreplayResources', performance.getEntriesByType('resource').map(e => e.toJSON()));
      Reflect.set(window, 'r13PlayStart', performance.now());
      await Reflect.get(window, 'r13PlayBoundary')();
      runner = next;
      Reflect.set(window, 'r13Public', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);
    `) });
  });
  const view = () => h.host.evaluate(() => {
    /** @type {unknown} */
    const candidate = Reflect.get(window, 'r13Public');
    const getter = /** @type {(() => Public | null) | undefined} */ (candidate);
    return getter?.() ?? null;
  });
  /** @param {() => Promise<boolean>} predicate @param {string} label */
  async function until(predicate, label) {
    for (let i = 0; i < 400; i++) {
      if (await predicate()) return;
      await h.host.clock.runFor(100);
      await h.host.waitForTimeout(25); // Let real WebRTC deliver while TV time is paused.
    }
    assert.fail(`Timed out: ${label}`);
  }
  // Explicitly exceed 80 s for any outer step containing createRoom.
  await h.step('R-13 real room and two fresh phone seats', async () => {
    await h.createRoom();
  }, 120000);
  const phones = [];
  for (const name of ['R13Mango', 'R13Fern']) {
    const phone = await h.newPhone(); observe(phone, name); phones.push(phone);
    // newPhone gives an isolated context: no remembered seat or stale leader identity.
    await h.openJoin(phone, name);
    await phone.getByRole('button', { name: 'Join', exact: true }).click();
    await h.waitSeated(phone, name);
    await phone.emulateMedia({ reducedMotion: 'reduce' });
  }
  const leader = phones[0]; assert.ok(leader);
  /** @param {string} name */
  const click = name => tvAction(h, leader, name);
  await resizeViewport(h.host, { width: 1920, height: 1080 });
  await h.host.emulateMedia({ reducedMotion: 'reduce' });
  await click('Pick a game');
  for (const id of ['peek-poker', 'rabakz']) {
    await click('Next');
    await h.host.locator(`[data-game="${id}"][data-focused="true"]`).waitFor();
  }
  await click('Select');
  await h.host.locator('.game-tile[data-expanded="true"] .game-setup-mirror').waitFor();

  // No picture-only setting exists. Search with the actual pure production selector,
  // then apply R-06's existing Uint32 seed override. Never substitute question data.
  const selection = await h.host.evaluate(async paths => {
    const bankPath = '/@id/__x00__virtual:rabakz-bank';
    /** @type {unknown} */
    const rawBank = await import(bankPath);
    /** @type {unknown} */
    const rawSelect = await import(paths.select);
    /** @type {unknown} */
    const rawRng = await import(paths.rng);
    const bankModule = /** @type {{default:{index:import('../../content/rabakz/src/schema').BankIndex,files:{name:string,text:string}[]}}} */ (rawBank);
    const bank = bankModule.default;
    const { selectQuestions } = /** @type {typeof import('../../content/rabakz/src/select')} */ (rawSelect);
    const { createRng, nextFloat } = /** @type {typeof import('../../packages/sim-core/src/rng')} */ (rawRng);
    const chunks = bank.index.categories.map(entry => {
      const file = bank.files.find(file => file.name === entry.file); assertFile(file);
      return { category: entry.id, hash: entry.hash, data: /** @type {unknown} */ (JSON.parse(file.text)) };
    });
    /** @param {{text:string}|undefined} file @returns {asserts file is {text:string}} */
    function assertFile(file) { if (!file) throw new Error('Missing built chunk'); }
    for (let seed = 1; seed <= 100000; seed++) {
      const rng = createRng(seed);
      const selected = selectQuestions({ index: bank.index, chunks, recentlyUsed: [],
        settings: { count: 10, categories: 'mixed', difficulty: 'mixed', region: 'mixed' }, random: () => nextFloat(rng) });
      if (!selected.ok) throw new Error(`Selection failed: ${selected.reason}`);
      const early = selected.questions.slice(0, 5).filter(q => q.picture);
      if (new Set(early.map(q => q.picture?.file)).size < 3) continue;
      for (const key of Object.keys(localStorage)) if (key.startsWith('kaki.host-device.game.rabakz.')) localStorage.removeItem(key);
      const original = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = array => {
        if (array instanceof Uint32Array && array.length === 1) { array[0] = seed; return array; }
        return original(array);
      };
      return { seed, questions: selected.questions, bankPictureCount: bank.index.categories.reduce((sum, c) => sum + c.pictures.length, 0) };
    }
    throw new Error('No seed puts three different pictures in the first five questions');
  }, {
    select: `/@fs${new URL('../../content/rabakz/src/select.ts', import.meta.url).pathname}`,
    rng: `/@fs${new URL('../../packages/sim-core/src/rng.ts', import.meta.url).pathname}`,
  });
  pictureFiles = new Set(selection.questions.flatMap(q => q.picture ? [q.picture.file] : []));
  assert.ok(selection.bankPictureCount >= 60, 'RZ-024 shipped bank has at least 60 pictures');
  await writeFile(join(h.evidence, 'picture-selection.json'), JSON.stringify(selection, null, 2) + '\n');
  await h.host.clock.install();
  /** @type {Question[]} */
  const shown = [];
  try {
    await h.step('Start real Rabakz match with preloaded pictures', async () => {
      await click('Start');
      await h.host.locator('.rz-question').waitFor();
      await h.host.clock.pauseAt(await h.host.evaluate(() => Date.now()) + 50);
      assert.ok(playing, 'Observed the asset-ready session boundary');
      const preplay = await h.host.evaluate(() => {
        /** @type {unknown} */
        const start = Reflect.get(window, 'r13PlayStart');
        /** @type {unknown} */
        const resources = Reflect.get(window, 'r13PreplayResources');
        return {
        start: /** @type {number} */ (start),
        resources: /** @type {{name:string,responseEnd:number}[]} */ (resources),
        };
      });
      assert.ok(playBoundaryAt !== null, 'Recorded the network observer play boundary');
      const boundary = playBoundaryAt;
      const pictures = [...pictureFiles].map(file => ({
        file,
        requests: network.filter(r => r.page === 'tv' && decodeURIComponent(new URL(r.url).pathname).endsWith(picturePath(file)))
          .map(r => ({ ...r, finishRelativeToBoundary: r.finishedAt === null ? null : r.finishedAt - boundary })),
      }));
      await writeFile(join(h.evidence, 'picture-preload.json'), JSON.stringify({
        clock: 'Node performance.now() milliseconds', boundary, pictures, timelineDiagnostic: preplay,
      }, null, 2) + '\n');
      for (const picture of pictures) {
        assert.ok(picture.requests.some(r => r.finished && r.finishedAt !== null && r.finishedAt < boundary && !r.duringPlay), `${picture.file} finished loading BEFORE play`);
      }
      assert.deepEqual(network.filter(r => r.duringPlay), [], 'No picture request during play on TV or phones');
    }, 120000);
    for (let round = 1; round <= 5 && shown.length < 3; round++) await h.step(`R-13 question ${String(round)}`, async () => {
      await until(async () => { const v = await view(); return v?.round === round && v.phase === 'question'; }, 'question');
      const current = await view(); assert.ok(current?.question);
      const q = current.question;
      const oracle = selection.questions[round - 1]; assert.ok(oracle);
      assert.equal(q.id, oracle.id, 'Real match follows recorded production selection');
      const panel = leader.locator('.ka-layout-engine:not(.ka-layout-ghost)');
      // Wait for this question's labels, not a persistent Skip control/stale layout.
      for (const option of q.options) await panel.getByRole('button', { name: option, exact: true }).waitFor();
      const frame = h.host.locator('.rz-block:not([inert]) .rz-frame');
      if (q.picture) {
        assert.ok(!shown.some(old => old.picture?.file === q.picture?.file), 'Different photograph');
        assert.equal(await frame.locator('.rz-option').count(), 4, 'Four TV options');
        // False data attributes are absent, never data-reveal="false".
        assert.equal(await frame.getAttribute('data-reveal'), null, 'Question has not revealed');
        const image = frame.locator('.rz-media img');
        await image.waitFor({ state: 'visible' });
        const loaded = await image.evaluate(node => {
          const img = /** @type {HTMLImageElement} */ (node);
          return { complete: img.complete, width: img.naturalWidth, height: img.naturalHeight, src: img.currentSrc, alt: img.alt };
        });
        assert.ok(loaded.complete && loaded.width > 0 && loaded.height > 0, 'Decoded photograph, not broken-image alt text');
        assert.ok(decodeURIComponent(new URL(loaded.src).pathname).endsWith(picturePath(q.picture.file)), 'Displayed photo matches question');
        assert.equal(loaded.alt, q.picture.alt);
        assert.deepEqual(network.filter(r => r.duringPlay), [], 'No picture request during play on TV or phones');
        const label = `picture-${String(shown.length + 1)}-${q.id}`;
        // Paused simulation keeps TV and phone on the same question during both shots.
        // The TV clock is paused, so requestAnimationFrame never fires there: skip the frame-based settle
        // (reduced motion is emulated, so nothing is mid-transition) and look at every still instead.
        await h.shot(`${label}-tv`, h.host, undefined, false);
        await h.shot(`${label}-phone`, leader);
        shown.push(oracle);
        const right = oracle.options[oracle.correct]; assert.ok(right);
        // One tap, then pump and observe acknowledgement; never blindly resend a
        // potentially accepted answer into the following layout (dropped-tap pitfall).
        await panel.getByRole('button', { name: right, exact: true }).click();
        await until(async () => (await view())?.phase === 'reveal', 'correct answer acknowledgement');
        const revealed = await view(); assert.ok(revealed);
        assert.equal(revealed.correct, q.options.indexOf(right));
        assert.ok(revealed.players.some(p => p.name === 'R13Mango' && p.score > 0), 'Phone answer awarded points');
        await frame.locator('[data-correct="true"]').waitFor();
        assert.ok(await image.evaluate(node => /** @type {HTMLImageElement} */ (node).naturalWidth > 0), 'Reveal retains decoded photo');
        await h.shot(`${label}-reveal-tv`, h.host, undefined, false);
        await h.shot(`${label}-reveal-phone`, leader);
      } else {
        // Awkward path: both phones abstain; real question timer expires.
        await until(async () => (await view())?.phase === 'reveal', 'unanswered question expires');
      }
      if (shown.length < 3) await until(async () => (await view())?.phase !== 'reveal', 'next question');
    }, 120000);
    assert.equal(shown.length, 3, 'Three distinct picture questions captured');
    assert.deepEqual(network.filter(r => r.duringPlay), [], 'Nothing loads during play');
    // Keep match paused; a separate real page avoids disrupting pairing/the clock.
    playing = false;
    const credits = await h.host.context().newPage();
    try {
      await h.step('RZ-021 visible credits for all three shown pictures', async () => {
        await credits.goto(`${h.origin}/credits`);
        await credits.getByRole('heading', { name: 'Credits', exact: true }).waitFor();
        for (const [index, q] of shown.entries()) {
          assert.ok(q.picture);
          const source = credits.locator('a');
          // Match href directly, without interpolating externally supplied URLs into CSS.
          const links = await source.evaluateAll(nodes => nodes.map(node => ({ href: /** @type {HTMLAnchorElement} */ (node).href })));
          const position = links.findIndex(link => link.href === q.picture?.sourceUrl);
          assert.ok(position >= 0, `Visible source link for ${q.id}`);
          const link = source.nth(position);
          const row = link.locator('xpath=ancestor::*[self::li or self::tr or self::article or self::section][1]');
          const text = (await row.innerText()).normalize('NFKC').replace(/[\s\u00a0]+/g, ' ');
          for (const value of [q.picture.credit, q.picture.licence]) assert.ok(text.includes(value.normalize('NFKC').replace(/[\s\u00a0]+/g, ' ')), `${q.id} credits include ${value}`);
          await link.scrollIntoViewIfNeeded();
          await h.shot(`picture-${String(index + 1)}-credits`, credits, undefined, false); // Same context, same paused clock.
        }
      });
    } finally { await credits.close(); }
  } finally {
    await writeFile(join(h.evidence, 'picture-network.json'), JSON.stringify(network, null, 2) + '\n');
    await h.host.clock.resume();
  }
}
