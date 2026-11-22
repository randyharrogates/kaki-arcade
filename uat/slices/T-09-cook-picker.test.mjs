import '../../tools/uat/register.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const { cookHeaderGeometry } = await import('./T-09-cook-picker.mjs');

/** @typedef {'seat' | 'nickname' | 'player' | 'status' | 'link' | 'session'} Part */
function fixture() {
  /** @param {number} left @param {number} width */
  const node = (left, width, textContent = '') => ({
    rect: { left, right: left + width, top: 0, bottom: 34, width },
    textContent, scrollWidth: width, clientWidth: width, scrollHeight: 34, clientHeight: 34,
    getBoundingClientRect() { return this.rect; },
    /** @param {string} attr */
    getAttribute(attr) { return attr === 'role' ? 'status' : this.textContent; },
    querySelector() { return { textContent: 'Connected' }; },
  });
  const nodes = {
    seat: node(0, 34), nickname: node(42, 45, 'Cook 1'), player: node(0, 87),
    status: node(100, 90, 'Cap · ○ to take'), link: node(203, 80), session: node(296, 55),
  };
  /** @type {Record<string, Part>} */
  const selectors = {
    '.ka-controller-seat': 'seat', '.ka-controller-player strong': 'nickname',
    '.ka-controller-player': 'player', '.ka-controller-heading': 'status',
    '.ka-controller-link': 'link', '.phone-session-button': 'session',
  };
  const header = /** @type {Element} */ (/** @type {unknown} */ ({
    /** @param {string} selector */
    querySelector: selector => { const part = selectors[selector]; return part ? nodes[part] : null; },
  }));
  return { nodes, header };
}

await test('TR-064/TR-061: old all-pairs detects seat/player containment; distinct parts fit', () => {
  const { nodes, header } = fixture();
  /** @type {Part[]} */
  const parts = ['seat', 'player', 'status', 'link', 'session'];
  const oldOverlaps = parts.flatMap((label, i) => parts.slice(i + 1).flatMap(other => {
    const a = nodes[label].rect, b = nodes[other].rect;
    return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
      ? [`${label}/${other}`] : [];
  }));
  assert.deepEqual(oldOverlaps, ['seat/player']);
  assert.deepEqual(cookHeaderGeometry(header).overlappingPairs, []);
  assert.equal(cookHeaderGeometry(header).overlap, false);
});

/** @type {[Part, Part][]} */
const pairs = [
  ['seat', 'nickname'], ['player', 'status'], ['player', 'link'], ['player', 'session'],
  ['status', 'link'], ['status', 'session'], ['link', 'session'],
];
for (const [a, b] of pairs) {
  await test(`TR-064/TR-061: real ${a}/${b} overlap remains a failure with named evidence`, () => {
    const { nodes, header } = fixture();
    nodes[b].rect = { ...nodes[a].rect };
    const geometry = cookHeaderGeometry(header);
    assert.equal(geometry.overlap, true);
    assert.ok(geometry.overlappingPairs.includes(`${a}/${b}`));
  });
}

await test('TR-064/TR-061: preserve 1 px tolerance, detect overlap beyond it', () => {
  const { nodes, header } = fixture();
  nodes.nickname.rect = { ...nodes.nickname.rect, left: 33 };
  assert.equal(cookHeaderGeometry(header).overlap, false);
  nodes.nickname.rect.left = 32.9;
  assert.deepEqual(cookHeaderGeometry(header).overlappingPairs, ['seat/nickname']);
});

// TR-064: a cook-picker drive must outlive the acknowledgement and release on failure.
const { stick } = await import('./T-17-one-level.mjs');
for (const fails of [false, true]) {
  await test(`picker stick releases after acknowledgement ${fails ? 'failure' : 'success'}`, async () => {
    /** @type {string[]} */ const events = [];
    const phone = {
      /** @param {string} selector */
      locator(selector) {
        assert.equal(selector, '.ka-layout-engine:not(.ka-layout-ghost) .ka-stick');
        return { async boundingBox() { await Promise.resolve(); return { x: 0, y: 0, width: 200, height: 200 }; } };
      },
      mouse: {
        async move() { await Promise.resolve(); events.push('move'); },
        async down() { await Promise.resolve(); events.push('down'); },
        async up() { await Promise.resolve(); events.push('up'); },
      },
    };
    const drive = stick(/** @type {import('playwright').Page} */ (/** @type {unknown} */ (phone)), -1, 0, async () => {
      await Promise.resolve();
      assert.deepEqual(events, ['move', 'down', 'move']);
      events.push('acknowledgement');
      if (fails) throw new Error('host did not move');
    });
    if (fails) await assert.rejects(drive, /host did not move/);
    else await drive;
    assert.deepEqual(events, ['move', 'down', 'move', 'acknowledgement', 'up']);
  });
}
