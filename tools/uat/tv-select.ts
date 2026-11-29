import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { withClockPaused, withClockRunning } from './helpers.js';
import { prepareController, prepareLobbyUtility } from './controller.js';
import type { Page, Locator } from 'playwright';
import type { Harness } from './harness';

/** Performance runs must keep the real display clock through menu navigation. */
function withMenuClock<T>(h: Harness, action: () => Promise<T>) {
  return h.nativeHostClock ? action() : withClockPaused(h.host, action);
}

// Preserve the two-argument cook helper API used by existing slices.
export const selectionHarnesses = new WeakMap<Page, Harness>();
export type RemoteKey = 'Up' | 'Down' | 'Left' | 'Right' | 'Circle' | 'Cross';
export const visible = async (node: Locator): Promise<boolean> => await node.count() === 1 && await node.isVisible();
/** PLAT-020/025, D-355: pure navigation decisions shared by UAT callers. */
export function rowDirection(labels: readonly string[], current: string, target: string): 'Up' | 'Down' | null {
  assert.ok(labels.includes(target), `Missing TV row ${target}`);
  assert.ok(labels.includes(current), `Missing focused TV row ${current}`);
  return current === target ? null : labels.indexOf(target) > labels.indexOf(current) ? 'Down' : 'Up';
}
export function valueDirection(current: number, target: number): 'Left' | 'Right' | null {
  assert.ok(Number.isFinite(current) && Number.isFinite(target), 'Settings values must be finite');
  return current === target ? null : current < target ? 'Right' : 'Left';
}
export function remoteControl(phone: Page, key: RemoteKey): Locator {
  const engine = phone.locator('.ka-layout-engine:not(.ka-layout-ghost)');
  return key === 'Circle' || key === 'Cross'
    ? engine.locator(`[data-part="console-menu-${key === 'Circle' ? 'choose' : 'back'}"] button`)
    : engine.locator('[data-part="console-menu-stick"] .ka-stick');
}
/** CTRL-001: one physical stick deflection and release is one menu step. */
export async function remoteStep(phone: Page, key: RemoteKey): Promise<void> {
  const node = remoteControl(phone, key);
  if (key === 'Circle' || key === 'Cross') { await node.click(); return; }
  const box = await node.boundingBox();
  assert.ok(box, 'Menu stick has bounds');
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  const distance = Math.min(box.width, box.height) / 3;
  await phone.mouse.move(x, y); await phone.mouse.down();
  try { await phone.mouse.move(x + (key === 'Right' ? distance : key === 'Left' ? -distance : 0),
    y + (key === 'Down' ? distance : key === 'Up' ? -distance : 0), { steps: 3 }); }
  finally { await phone.mouse.up(); }
}
export interface HighlightState { group: string; index: number; count: number; wrap: boolean; expected?: number | undefined; liftRows?: readonly string[] }
export type RemoteEffect =
  | { expect: 'move'; delta: number }
  | { expect: 'value'; delta: number | 'toggle'; read?: () => Promise<number> }
  | { expect: 'group' | 'open' }
  | { expect: 'state' };
/** PLAT-020/025: compare against the original state, never the last retry. */
export function assertRemoteEffect(effect: RemoteEffect, before: HighlightState | null, after: HighlightState | null,
  beforeValue: number | null, afterValue: number | null, done: boolean): void {
  assert.ok(done, 'Expected effect must remain present after settling');
  if (effect.expect === 'group' || effect.expect === 'open') return;
  assert.ok(before && after, 'Expected highlight group must remain mounted');
  assert.equal(after.group, before.group, 'Unexpected highlight group change');
  let rowShift = 0;
  if (effect.expect === 'value' && effect.delta === 'toggle' && before.liftRows?.[before.index] === 'Teams') {
    assert.ok(after.liftRows, 'Shift House setup must remain visible');
    assert.equal(after.liftRows[after.index], 'Teams', 'Crew count toggle moved focus off Teams');
    assert.ok(beforeValue === 0 || beforeValue === 1);
    assert.equal(afterValue, 1 - beforeValue, 'Teams must switch between Off and On');
    const off = beforeValue === 0 ? before.liftRows : after.liftRows;
    const on = beforeValue === 0 ? after.liftRows : before.liftRows;
    assert.ok(!off.includes('Crew count'), 'Crew count must be hidden with Teams off');
    const at = off.indexOf('Teams');
    assert.deepEqual(on, [...off.slice(0,at), 'Crew count', ...off.slice(at)], 'Only Crew count may appear before Teams');
    rowShift = beforeValue === 0 ? 1 : -1;
  }
  assert.equal(after.count, before.count + rowShift, 'Unexpected highlight group membership change');
  if (effect.expect === 'move') {
    assert.equal(Math.abs(effect.delta), 1, 'Move must declare exactly one step');
    const expected = before.expected ?? (before.wrap ? (before.index + effect.delta + before.count) % before.count
      : Math.max(0, Math.min(before.count - 1, before.index + effect.delta)));
    assert.equal(after.index, expected, 'retry double-moved or overshot the highlight');
  } else {
    assert.equal(after.index, before.index + rowShift, 'Value/state press moved the highlight');
    if (effect.expect === 'value') {
      assert.ok(effect.delta === 'toggle' || Math.abs(effect.delta) === 1, 'Value must declare exactly one notch');
      assert.ok(typeof beforeValue === 'number' && typeof afterValue === 'number' && Number.isFinite(beforeValue) && Number.isFinite(afterValue), 'Value notch must be finite');
      assert.equal(effect.delta === 'toggle' ? Math.abs(afterValue - beforeValue) : afterValue - beforeValue, effect.delta === 'toggle' ? 1 : effect.delta, 'retry changed value by more than one notch');
    } else {
      assert.ok(Number.isFinite(beforeValue) && Number.isFinite(afterValue), 'State notch must be finite');
      assert.equal(afterValue, beforeValue, 'Refused state press changed row value');
    }
  }
}
/** Authoritative TV readings mapped to option indices, not numeric distance.
 * X-14 games/rabakz/src/index.ts supplies Questions, clock and difficulty order;
 * apps/web/src/settings-screen.tsx supplies select order and 5% volume notches.
 * Other game choices pass their own read function from changeSetting.
 */
export async function settingNotch(host: Page): Promise<number> {
  return host.evaluate(() => {
    const option = document.querySelector('.tv-setting-option[data-focused="true"]');
    if (option) return Number(option.textContent.trim().startsWith('✓'));
    const row = document.querySelector('.setup-mirror-row[data-focused="true"], .settings-screen:not([inert]) .settings-row[data-selected="true"]');
    if (!row) throw new Error('Missing focused value row');
    const select = row.querySelector('select');
    if (select) return select.selectedIndex;
    const output = row.querySelector('output');
    if (output) return Number.parseFloat(output.textContent) / 5;
    const label = row.querySelector('dt')?.textContent.trim();
    const value = (row.querySelector('.setup-mirror-value > strong:not(.setup-value-outgoing)') ?? row.querySelector('dd'))?.textContent.trim() ?? '';
    const options: Record<string, string[]> = { Questions: ['10', '30', '50'], 'Time per question': ['15 s', '20 s', '30 s'],
      Difficulty: ['Easy', 'Mixed', 'Hard'], Rounds: ['3', '5', '7'], 'Score curve': ['Rising', 'Steady'], Teams: ['Off', 'On'] };
    const values = options[label ?? ''];
    const index = values?.findIndex(v => value === v || value.startsWith(v + ' ·')) ?? -1;
    if (index < 0) throw new Error(`Unknown value notch: ${label ?? 'unknown row'}: ${value}`);
    return index;
  });
}
/** A retry is allowed only after an authoritative-effect wait expires. Advances paused TV clocks.
 * X-14 r3: X-11 uses the same locator, click and host-focus predicate. Both use
 * newPhone's 844x390 touch/mobile legacy iPhone context; X-11 additionally clears
 * reconnect storage (newRoom/resetPhone), seats sequentially, and navigates before
 * installing/pausing the clock. C-16 likewise fails before clock installation.
 * The supplied X-batch/.../X-11-tv-selection/batch-1121/run.json actually records
 * the same five-press failures, not a passing reference. Do not bypass the phone
 * with host keyboard input or infer acknowledgement from the remote mounting.
 */
export async function remotePress(h: Harness, phone: Page, key: RemoteKey, done: () => Promise<boolean>, label: string, effect?: RemoteEffect): Promise<void> {
  selectionHarnesses.set(h.host, h);
  await h.step(label, async () => {
  let presses = 0;
  try { await withMenuClock(h, async () => {
    if (!effect) h.note(`${label}: undeclared effect; done predicate only (${key})`, 1);
    const before = effect && effect.expect !== 'group' && effect.expect !== 'open' ? await highlight(h.host, effect.expect === 'move' ? key : 'Down') : null;
    const readValue = effect?.expect === 'value' ? effect.read ?? (() => settingNotch(h.host))
      : effect?.expect === 'state' ? () => settingNotch(h.host) : null;
    const opening = effect?.expect === 'group' || effect?.expect === 'open';
    const initialGroup = opening ? await openedGroupState(h.host) : null;
    let freshOpen: string | null = null;
    const observedDone = async () => {
      if (effect?.expect === 'group' || effect?.expect === 'open') {
        const state = await openedGroupState(h.host);
        if (freshOpen === null && state !== null && state.split('\n')[0] !== initialGroup?.split('\n')[0]) freshOpen = state;
      }
      return done();
    };
    const beforeValue = readValue ? await readValue() : null;
    const validate = async () => {
      if (!effect || presses === 0) return;
      await h.confirmStable(() => Promise.resolve(true));
      const after = effect.expect === 'group' || effect.expect === 'open' ? null : await highlight(h.host, effect.expect === 'move' ? key : 'Down');
      await h.check(`${label}: expected ${effect.expect} effect`, async () => {
        const afterValue = readValue ? await readValue() : null;
        assertRemoteEffect(effect, before, after, beforeValue, afterValue, await done());
        if (presses > 1 && freshOpen !== null) {
          assert.equal(await openedGroupState(h.host), freshOpen, 'retry acted inside the opened group');
        }
      });
    };
    for (let attempt = 0; attempt < 5; attempt++) {
      if (await observedDone()) { await validate(); return; }
      await h.until(async () => await observedDone() || await visible(remoteControl(phone, key)), { label: `${label}: remote mounted`, timeoutMs: 15000 });
      if (await observedDone()) { await validate(); return; }
      await prepareController(phone);
      presses++;
      await remoteStep(phone, key);
      try { await h.until(observedDone, { label, timeoutMs: 1800 }); await validate(); return; }
      catch (error) { if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error; }
    }
    assert.ok(await observedDone(), `${label}: no host acknowledgement after five presses`);
    await validate();
  }); } finally { h.note(`${label} presses`, presses); }
  });
}
/** Snapshot only actionable destinations, including every tick/value and focused row. */
async function openedGroupState(host: Page): Promise<string | null> {
  return host.evaluate(() => {
    const group = document.querySelector('.tv-setting-choices') ?? document.querySelector('.game-tile[data-expanded="true"] .game-setup-mirror');
    if (!(group instanceof HTMLElement) || group.offsetParent === null) return null;
    const nodes = [...group.querySelectorAll('.tv-setting-option, .setup-mirror-row')];
    return (group.matches('.tv-setting-choices') ? 'choices\n' : 'setup\n') + JSON.stringify(nodes.map(node => ({
      focused: node.getAttribute('data-focused'),
      value: node.matches('.tv-setting-option') ? node.textContent.trim()
        : (node.querySelector('.setup-mirror-value > strong:not(.setup-value-outgoing)') ?? node.querySelector('dd'))?.textContent.trim(),
    })));
  });
}
/** PLAT-025 / D-466(1): UAT's independent marker destination model. */
export function markerHighlight(markers: readonly { team: number; seat: number; focused: boolean }[], key: RemoteKey): HighlightState {
  const vertical = key === 'Up' || key === 'Down';
  const upper = Math.max(1, ...[0, 1].map(team => markers.filter(n => n.team === team).length));
  const positions = markers.map((n, index) => ({ index, column: n.team % 2,
    row: markers.filter(other => other.team === n.team && other.seat <= n.seat).length + (n.team > 1 ? upper + 2 : 0) }));
  const index = markers.findIndex(n => n.focused);
  const current = positions[index];
  const destination = !current ? key === 'Up' ? [...positions].sort((a,b) => b.row-a.row || a.column-b.column)[0] : undefined
    : !vertical ? positions.filter(p => p.column === (key === 'Left' ? 0 : 1)).sort((a,b) => Math.abs(a.row-current.row)-Math.abs(b.row-current.row) || a.row-b.row)[0] ?? current
    : positions.filter(p => p.column === current.column && (key === 'Up' ? p.row < current.row : p.row > current.row)).sort((a,b) => key === 'Up' ? b.row-a.row : a.row-b.row)[0] ?? (key === 'Down' ? positions.filter(p => p.column > current.column).sort((a,b) => a.column-b.column || a.row-b.row)[0] : positions.filter(p => p.column < current.column).sort((a,b) => b.column-a.column || b.row-a.row)[0] ?? current);
  return { group: 'team markers', index, count: markers.length, wrap: false, expected: destination?.index ?? -1 };
}
/** Lists whose arrows mean one adjacent item; capture the starting index across retries. */
async function highlight(host: Page, key: RemoteKey) {
  const snapshot = await host.evaluate(key => {
    const vertical = key === 'Up' || key === 'Down';
    const markers = [...document.querySelectorAll<HTMLElement>('.team-player')].map(n => ({
      team: Number(n.dataset.team), seat: Number(n.dataset.seat), focused: n.dataset.focused === 'true', held: n.dataset.held === 'true',
    }));
    if (markers.length && !markers.some(n => n.held)) return { markers };
    const groups = [
      { selector: '.settings-screen:not([inert]) .settings-row', wrap: true, vertical: true },
      { selector: '.game-tile', wrap: true, vertical: false },
      { selector: '.setup-mirror-row[data-focused]', wrap: false, vertical: true },
      { selector: '.tv-setting-choices .tv-setting-option', wrap: false, vertical: true },
      { selector: '.host-pause:not([inert]) button:not(:disabled):not([tabindex="-1"]), .host-pause:not([inert]) [role="slider"]', wrap: true, vertical: true },
    ];
    // Nested choice panels take precedence over their parent settings row.
    for (const group of groups.reverse()) {
      if (group.vertical !== vertical) continue;
      const nodes = [...document.querySelectorAll(group.selector)].filter(n => n instanceof HTMLElement && n.offsetParent !== null);
      const index = nodes.findIndex(n => n.getAttribute('data-focused') === 'true' || n.getAttribute('data-selected') === 'true' || n === document.activeElement);
      if (index >= 0) {
        const tile = group.selector === '.setup-mirror-row[data-focused]'
          ? nodes[index]?.closest('.game-tile[data-game="lift-lobby"][data-expanded="true"]') : null;
        const liftRows = tile && tile.querySelectorAll('.picker-players > li').length >= 4
          ? nodes.map(node => node.querySelector('dt')?.textContent.trim() ?? '') : undefined;
        return { group: group.selector, index, count: nodes.length, wrap: group.wrap, expected: undefined, ...(liftRows ? {liftRows} : {}) };
      }
    }
    return null;
  }, key);
  return snapshot && 'markers' in snapshot ? markerHighlight(snapshot.markers, key) : snapshot;
}
const expanded = (h: Harness) => h.host.locator('.game-tile[data-expanded="true"]');
const rows = (h: Harness) => expanded(h).locator('.setup-mirror-row');
const focusedRow = (h: Harness) => rows(h).filter({ has: h.host.locator('dt') }).and(h.host.locator('[data-focused="true"]'));
/** Wait for the final settings layout, including games with no setup rows. */
export async function waitSettingsSettled(h: Harness): Promise<void> {
  await h.until(async () => await visible(expanded(h)) &&
    !(await expanded(h).locator('.setup-mirror-problem').allTextContents()).some(text => text.includes('Loading settings…')),
  { label: 'TV settings loaded', timeoutMs: 15000 });
}
export async function focusSetting(h: Harness, phone: Page, label: string): Promise<void> {
  await waitSettingsSettled(h);
  await h.until(async () => await focusedRow(h).count() === 1, { label: 'TV settings loaded', timeoutMs: 15000 });
  for (let i = 0; i < 16; i++) {
    const current = await focusedRow(h).locator('dt').innerText();
    const direction = rowDirection(await rows(h).locator('dt').allTextContents(), current, label);
    if (!direction) return;
    await remotePress(h, phone, direction, async () => await focusedRow(h).locator('dt').innerText() !== current, `Focus ${label}`, { expect: 'move', delta: (['Up', 'Left'].includes(direction) ? -1 : 1) });
  }
  assert.fail(`Could not focus ${label}`);
}
export const settingRow = (h: Harness, label: string): Locator => rows(h).filter({ has: h.host.getByText(label, { exact: true }) });
export async function changeSetting(h: Harness, phone: Page, label: string, target: string | number, choices?: readonly string[]): Promise<void> {
  await focusSetting(h, phone, label);
  for (let i = 0; i < 60; i++) {
    const before = (await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').first().innerText()).trim();
    if (before === String(target)) return;
    const direction = choices ? rowDirection(choices, before, String(target)) === 'Up' ? 'Left' : 'Right'
      : valueDirection(Number.parseFloat(before), Number(target));
    assert.ok(direction);
    await remotePress(h, phone, direction, async () => (await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText()).trim() !== before, `Change ${label} to ${String(target)}`, { expect: 'value', delta: direction === 'Left' ? -1 : 1, ...(choices ? { read: async () => choices.indexOf((await settingRow(h, label).locator('.setup-mirror-value > strong:not(.setup-value-outgoing)').innerText()).trim()) } : {}) });
  }
  assert.fail(`Could not set ${label} to ${String(target)}`);
}
export async function pickGame(h: Harness, phone: Page, game: string): Promise<void> {
  await tvAction(h, phone, 'Pick a game');
  await h.until(() => visible(h.host.locator('.game-tile[data-focused="true"]')), { label: 'TV picker mounted', timeoutMs: 15000 });
  for (let i = 0; i < 12 && !await visible(h.host.locator(`[data-game="${game}"][data-focused="true"]`)); i++) await tvAction(h, phone, 'Next');
  assert.ok(await visible(h.host.locator(`[data-game="${game}"][data-focused="true"]`)), `TV picker contains ${game}`);
  await tvAction(h, phone, 'Select');
}
// C-85: page-local bounded collectors; sequence boundaries avoid fake-clock timestamps.
function installMenuReceipts() {
  if (Reflect.get(window, '__uatMenuReceipts')) return;
  const state = { sequence: 0, entries: [] as { sequence: number; receipt: unknown }[] };
  Reflect.set(window, '__uatMenuReceipts', state);
  const previous = Reflect.get(window, '__kakiSoakPressReceipt') as ((receipt: unknown) => void) | undefined;
  Reflect.set(window, '__kakiSoakPressReceipt', (receipt: unknown) => {
    state.entries.push({ sequence: ++state.sequence, receipt });
    if (state.entries.length > 200) state.entries.shift();
    previous?.(receipt);
  });
}
export function installMenuSends() {
  if (Reflect.get(window, '__uatMenuSends')) return;
  const state = { sequence: 0, entries: [] as { sequence: number; raw: string; sent: boolean }[] };
  Reflect.set(window, '__uatMenuSends', state);
  // Capture before Playwright installs a fake clock; traffic uses real elapsed seconds.
  const now = performance.now.bind(performance);
  const traffic = { buckets: new Map<number, Map<string, number>>(), now };
  Reflect.set(window, '__uatControlTraffic', traffic);
  // Invoked below with the original channel as receiver through Reflect.apply.
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const send = RTCDataChannel.prototype.send;
  RTCDataChannel.prototype.send = function (data: string | Blob | ArrayBuffer | ArrayBufferView<ArrayBuffer>) {
    const second = Math.floor(now() / 1000);
    for (const key of traffic.buckets.keys()) if (key <= second - 30) traffic.buckets.delete(key);
    let type = typeof data === 'string' ? 'non-json' : 'binary';
    let control: string | null = null;
    if (typeof data === 'string') {
      try {
        const message = JSON.parse(data) as { t?: unknown; data?: { control?: unknown } } | null;
        type = typeof message?.t === 'string' ? message.t : 'missing-t';
        if (type === 'action' && typeof message?.data?.control === 'string') control = message.data.control;
      } catch { /* Count malformed payloads too; native send still decides validity. */ }
    }
    const kind = JSON.stringify([this.label, type, control]);
    const bucket = traffic.buckets.get(second) ?? new Map<string, number>();
    bucket.set(kind, (bucket.get(kind) ?? 0) + 1);
    traffic.buckets.set(second, bucket);
    const entry = this.label === 'kaki-control' && typeof data === 'string'
      ? { sequence: ++state.sequence, raw: data, sent: false } : null;
    if (entry) {
      state.entries.push(entry);
      if (state.entries.length > 200) state.entries.shift();
    }
    // Preserve the native send and its thrown errors, including overloads.
    Reflect.apply(send, this, [data]);
    if (entry) entry.sent = true;
  };
}
interface TrafficCount { second: number; channel: string; t: string; control: string | null; count: number }
/** NFR-TEST: snapshot all phones, including followers, without affecting input. */
export async function captureControlTraffic(h: Harness, reason: string) {
  const phones = await Promise.all(h.phones.map(async (phone, index) => {
    try {
      const snapshot = await phone.evaluate(() => {
        const state = Reflect.get(window, '__uatControlTraffic') as {
          now: () => number; buckets: Map<number, Map<string, number>>;
        } | undefined;
        if (!state) return { second: null, counts: [] as TrafficCount[] };
        const second = Math.floor(state.now() / 1000);
        const counts: TrafficCount[] = [];
        for (const [time, bucket] of state.buckets) {
          if (time <= second - 30) { state.buckets.delete(time); continue; }
          for (const [kind, count] of bucket) {
            const [channel, t, control] = JSON.parse(kind) as [string, string, string | null];
            counts.push({ second: time, channel, t, control, count });
          }
        }
        return { second, counts };
      });
      return { phone: index + 1, url: phone.url(), ...snapshot };
    } catch (error) { return { phone: index + 1, url: phone.url(), error: String(error), counts: [] as TrafficCount[] }; }
  }));
  const topThree = phones.flatMap(phone => phone.counts.map(count => ({ phone: phone.phone, ...count, ratePerSecond: count.count })))
    .sort((a, b) => b.ratePerSecond - a.ratePerSecond)
    .filter((entry, index, all) => all.findIndex(other => other.phone === entry.phone && other.channel === entry.channel && other.t === entry.t && other.control === entry.control) === index)
    .slice(0, 3);
  const snapshot = { reason, capturedAt: new Date().toISOString(), retentionSeconds: 30, rate: 'peak sends per one-second bucket (includes thrown sends)', phones, topThree };
  const history = trafficWindows.get(h) ?? [];
  history.push(snapshot);
  trafficWindows.set(h, history);
  await writeFile(join(h.evidence, 'control-traffic.json'), JSON.stringify(history, null, 2) + '\n');
  return topThree;
}
const trafficWindows = new WeakMap<Harness, unknown[]>();
const menuWindows = new WeakMap<Harness, unknown[]>();
async function menuSnapshot(page: Page, key: string) {
  return page.evaluate(key => {
    const state = Reflect.get(window, key) as { sequence: number; entries: unknown[] };
    return { sequence: state.sequence, entries: state.entries.slice() };
  }, key);
}
/** Semantic names make migrations readable; every selection still uses the real phone remote. */
export async function tvAction(h: Harness, phone: Page, action: string): Promise<void> {
  selectionHarnesses.set(h.host, h);
  const host = h.host;
  const picker = () => visible(host.getByRole('main', { name: 'Game picker', exact: true }));
  if (action === 'Menu') {
    // phone.ts sessionCommand sends console-pause; paused menuScreen mounts the TV remote.
    // Keep the game running while awaiting the authoritative acknowledgement.
    await host.evaluate(installMenuReceipts);
    await phone.evaluate(installMenuSends);
    const windows = menuWindows.get(h) ?? [];
    menuWindows.set(h, windows);
    const dropped: unknown[] = [];
    await h.step('Menu acknowledgement', () => withClockRunning(host, async () => {
      const acknowledged = async () => await visible(host.getByRole('dialog', { name: 'Paused', exact: true })) ||
        await visible(phone.locator('.phone-game-page[data-menu="true"][data-paused="true"]'));
      for (let attempt = 1; attempt <= 5; attempt++) {
        if (await acknowledged()) return;
        await prepareController(phone);
        const context = await phone.evaluate(() => ({
          layoutRevision: document.querySelector('.ka-layout-engine:not(.ka-layout-ghost)')?.getAttribute('data-revision') ?? null,
          phase: document.querySelector('.phone-game-page')?.getAttribute('data-paused') === 'true' ? 'paused' : 'playing',
          age: typeof Reflect.get(window, '__uatLastLayoutAt') === 'number' ? Math.round(performance.now() - Number(Reflect.get(window, '__uatLastLayoutAt'))) : -1,
        }));
        const hostStart = await menuSnapshot(host, '__uatMenuReceipts');
        const phoneStart = await menuSnapshot(phone, '__uatMenuSends');
        const startedAt = new Date().toISOString();
        let accepted = false;
        try {
          await phone.getByRole('button', { name: 'Menu', exact: true }).click();
          await h.until(acknowledged, { label: 'Menu acknowledged', timeoutMs: 1800 });
          accepted = true;
        }
        catch (error) {
          if (!(error instanceof Error) || !error.message.includes('phase wait timed out')) throw error;

        }
        finally {
          const hostEnd = await menuSnapshot(host, '__uatMenuReceipts');
          const phoneEnd = await menuSnapshot(phone, '__uatMenuSends');
          const window = {
            phone: phone.url(), attempt, startedAt, endedAt: new Date().toISOString(), context, acknowledged: accepted,
            phoneStart: phoneStart.sequence, phoneEnd: phoneEnd.sequence,
            hostStart: hostStart.sequence, hostEnd: hostEnd.sequence,
            phoneSent: phoneEnd.entries.filter(entry => (entry as { sequence: number }).sequence > phoneStart.sequence),
            hostReceipts: hostEnd.entries.filter(entry => (entry as { sequence: number }).sequence > hostStart.sequence),
            // C-80 exposes no getter for the mapper's latest per-connection wire revision.
            hostLatestViewRevision: null,
            hostLatestViewRevisionStatus: 'not exposed by existing development observers',
            phoneTruncated: phoneEnd.sequence - phoneStart.sequence > 200,
            hostTruncated: hostEnd.sequence - hostStart.sequence > 200,
          };
          const topThree = await captureControlTraffic(h, `Menu attempt ${String(attempt)}: ${accepted ? 'acknowledged' : 'dropped'}`);
          windows.push({ ...window, topThree });
          if (!accepted) {
            dropped.push(window);
            h.note(`dropped press: Menu (attempt ${String(attempt)}, ${context.phase}, ${String(context.age)} ms since last layout) ${JSON.stringify({ ...window, topThree })}`, attempt);
          }
          await writeFile(join(h.evidence, 'menu-press-receipts.json'), JSON.stringify(windows, null, 2) + '\n');
        }
        if (accepted) return;
      }
      assert.ok(await acknowledged(), `Menu: no acknowledgement after five presses ${JSON.stringify(dropped)}`);
    }));
    return;
  }
  if (action === 'Pick a game') {
    // The TV is authoritative: the outgoing lobby button can remain visible
    // briefly after open. Never click it again when the picker already exists.
    if (await picker()) return;
    await remotePress(h, phone, 'Circle', picker, 'Open TV picker', { expect: 'group' }); return;
  }
  if (action === 'Resume' || action === 'Quit to picker') {
    await focusPauseControl(h, phone, action);
    const dialog = host.getByRole('dialog', { name: 'Paused', exact: true });
    await remotePress(h, phone, 'Circle', action === 'Resume' ? async () => !await visible(dialog) : picker, action, { expect: 'group' }); return;
  }
  if (action === 'Next' || action === 'Previous') {
    const before = await host.locator('.game-tile[data-focused="true"]').getAttribute('data-game');
    await remotePress(h, phone, action === 'Next' ? 'Right' : 'Left', async () => await host.locator('.game-tile[data-focused="true"]').getAttribute('data-game') !== before, 'TV game highlight moves', { expect: 'move', delta: (['Up', 'Left'].includes(action === 'Next' ? 'Right' : 'Left') ? -1 : 1) }); return;
  }
  if (action === 'Select') {
    await remotePress(h, phone, 'Circle', () => visible(expanded(h)), 'TV expands game', { expect: 'group' });
    await waitSettingsSettled(h); return;
  }
  if (action === 'Teams') {
    await focusSetting(h, phone, 'Teams');
    const before = await settingRow(h, 'Teams').locator('dd').innerText();
    // D-349: with five or more Rabakz players Teams is required and Circle rightly changes nothing.
    if (/\bRequired\b/.test(before)) { if (!/^On\b/.test(before)) throw new Error(`Required Teams row is not On: ${before}`); return; }
    await remotePress(h, phone, 'Circle', async () => await settingRow(h, 'Teams').locator('dd').innerText() !== before, 'TV Teams toggles', { expect: 'value', delta: 'toggle' }); return;
  }
  if (action === 'Start') {
    if (await visible(host.locator('.team-screen'))) {
      for (let i = 0; i < 12 && !await visible(host.locator('.team-screen footer button[data-focused="true"]')); i++) {
        const before = await focusedMarkerSeat(h);
        await remotePress(h, phone, 'Down', async () => await visible(host.locator('.team-screen footer button[data-focused="true"]')) || await focusedMarkerSeat(h) !== before, 'Focus TV team Start', { expect: 'move', delta: 1 });
      }
      await remotePress(h, phone, 'Circle', () => teamMatchStarted(h), 'Start team match', { expect: 'group' }); return;
    }
    await waitSettingsSettled(h);
    if (await rows(h).count() > 0) await focusSetting(h, phone, '○ Start');
    await remotePress(h, phone, 'Circle', async () => await visible(host.locator('.team-screen')) || !await picker() || await host.getByText('Starting…', { exact: true }).count() > 0, 'Start selected game', { expect: 'group' }); return;
  }
  if (action === 'Back') {
    await remotePress(h, phone, 'Cross', async () => await expanded(h).count() === 0, 'Collapse TV settings', { expect: 'group' }); return;
  }
  if (action === 'Back to game picker') {
    await remotePress(h, phone, 'Cross', picker, 'Results back to picker', { expect: 'group' }); return;
  }
  if (action === 'Play again') {
    await remotePress(h, phone, 'Circle', async () => !await visible(host.getByRole('main', { name: 'Results', exact: true })), 'Results play again', { expect: 'group' }); return;
  }
  if (action === 'Continue') {
    // A running scoreboard can auto-advance before the caller reaches Continue.
    // Pause the read/press pair so a new question cannot be confirmed accidentally.
    await withMenuClock(h, async () => {
      const before = await continueState(h);
      if (before === 'question' || before === 'results') return;
      await remotePress(h, phone, 'Circle', async () => await continueState(h) !== before, 'Continue TV scoreboard', { expect: 'group' });
    });
    return;
  }
  if (['Settings', 'Change name', 'Leave'].includes(action)) await prepareLobbyUtility(phone);
  await phone.getByRole('button', { name: action, exact: true }).click();
}

/** Pause remotes share TV focus; a follower can navigate but cannot activate leader-only Quit. */
export async function focusPauseControl(h: Harness, phone: Page, action: string): Promise<void> {
  const host = h.host;
  await h.until(() => visible(host.getByRole('dialog', { name: 'Paused', exact: true })), { label: 'TV paused', timeoutMs: 15000 });
  const focused = () => host.evaluate(() => document.activeElement?.textContent.trim() ?? '');
  for (let i = 0; i < 8 && await focused() !== action; i++) {
    const before = await focused();
    await remotePress(h, phone, 'Down', async () => await focused() !== before, `Focus TV ${action}`, { expect: 'move', delta: 1 });
  }
  assert.equal(await focused(), action);
}

/** PLAT-022/025: only an incoming game phase acknowledges team Start.
 * until advances a paused fake clock; an absent/hidden outgoing team layer proves nothing.
 */
export async function teamMatchStarted(h: Harness): Promise<boolean> {
  return h.host.locator('.rz-question, .pp-table, [role="region"][aria-label="Cook picker"]')
    .evaluateAll(nodes => nodes.some(node => !node.closest('.outgoing, .rz-results-outgoing, [inert], [data-prepared]')));
}

/** Read phase identity only: countdowns, scores and animation styles cannot acknowledge a press. */
async function continueState(h: Harness): Promise<string> {
  return h.host.evaluate(() => {
    const live = (selector: string) => [...document.querySelectorAll(selector)].filter(n => !n.closest('.outgoing, .rz-results-outgoing, [inert], [data-prepared]'));
    if (live('main[aria-label="Results"]').length) return 'results';
    if (live('.game-final-hint').length) return 'final';
    const board = live('.rz-results')[0];
    if (board) return `board:${board.querySelector('h1')?.textContent ?? ''}`;
    const frame = live('.rz-frame')[0];
    return frame?.hasAttribute('data-reveal') ? 'reveal' : 'question';
  });
}
export async function canContinue(h: Harness): Promise<boolean> {
  const phase = await continueState(h);
  return phase === 'final' || phase.startsWith('board:') || phase === 'reveal';
}

/** D-424 / RZ-007: qualify individual titles with their verified tab; exclude its aggregate. */
export function categoryLabels(group: string, texts: readonly string[]): string[] {
  const labels = texts.map(text => text.replace(/^[✓□]\s*/, '').trim());
  assert.equal(labels[0], group === 'Singapore' ? 'All of Singapore' : 'Mixed', 'Category aggregate row');
  assert.ok(labels.slice(1).every(label => label && !label.includes(' · ')), 'Tab category titles are unqualified');
  return labels.slice(1).map(label => `${group} · ${label}`);
}

/** D-355: multi-choice rows expose a single reading-order list on the TV. */
export async function setCategories(h: Harness, phone: Page, wanted: readonly string[]): Promise<void> {
  await focusSetting(h, phone, 'Categories');
  const panel = h.host.locator('.game-tile[data-expanded="true"] .tv-setting-choices');
  await remotePress(h, phone, 'Circle', () => visible(panel), 'Open TV categories', { expect: 'group' });
  const tabs = panel.locator('.tv-setting-tabs [role="tab"]');
  const groups = await tabs.allTextContents();
  assert.deepEqual(groups, ['Around the world', 'Singapore'], 'D-424 category tabs');
  const options = panel.locator('.tv-setting-option');
  const found: string[] = [], selected: string[] = [];
  for (const group of groups) {
    const tab = tabs.filter({ hasText: new RegExp(`^${group}$`) });
    if (await tab.getAttribute('aria-selected') !== 'true') {
      await remotePress(h, phone, group === 'Singapore' ? 'Right' : 'Left',
        async () => await tab.getAttribute('aria-selected') === 'true', `Open ${group} categories`, { expect: 'group' });
    }
    assert.equal(await panel.locator('.tv-setting-list').getAttribute('aria-label'), group);
    const labels = categoryLabels(group, await options.allTextContents());
    found.push(...labels);
    for (const [offset, label] of labels.entries()) {
      const index = offset + 1; // Mixed / All of Singapore is an aggregate, never an individual category.
      let remaining = labels.length + 1;
      while (remaining-- > 0) {
        const current = await options.evaluateAll(nodes => nodes.findIndex(n => n.getAttribute('data-focused') === 'true'));
        assert.ok(current >= 0, 'Category focus exists');
        if (current === index) break;
        const next = current + (current < index ? 1 : -1);
        await remotePress(h, phone, current < index ? 'Down' : 'Up',
          async () => await options.nth(next).getAttribute('data-focused') === 'true', 'Focus category',
          { expect: 'move', delta: current < index ? 1 : -1 });
      }
      const option = options.nth(index), chosen = wanted.includes(label);
      assert.equal(await option.getAttribute('data-focused'), 'true', `Focused ${label}`);
      if ((await option.innerText()).startsWith('✓') !== chosen) await remotePress(h, phone, 'Circle',
        async () => (await option.innerText()).startsWith('✓') === chosen, `Toggle ${label}`, { expect: 'value', delta: 'toggle' });
      if ((await option.innerText()).startsWith('✓')) selected.push(label);
    }
  }
  for (const label of wanted) assert.ok(found.includes(label), `Missing TV category ${label}`);
  assert.deepEqual(selected.sort(), [...wanted].sort(), 'Exactly the requested categories are ticked across both tabs');
  await remotePress(h, phone, 'Cross', async () => await panel.count() === 0, 'Close TV categories', { expect: 'group' });
}

/** PLAT-025: an absent focus is a state, not a locator wait. Keep until free to advance the clock. */
export async function focusedMarkerSeat(h: Harness): Promise<string | null> {
  return h.host.locator('.team-player[data-focused="true"]').evaluateAll(nodes => nodes[0]?.getAttribute('data-seat') ?? null);
}

/** PLAT-025: two-team marker focus follows columns and seat order, as the TV shows them. */
export async function focusMarker(h: Harness, phone: Page, seat: number): Promise<void> {
  const marker = h.host.locator(`.team-player[data-seat="${String(seat)}"]`);
  const team = await marker.getAttribute('data-team');
  assert.ok(team === '0' || team === '1', 'This UAT marker helper is for two teams');
  if (await marker.getAttribute('data-focused') === 'true') return;
  const focus = h.host.locator('.team-player[data-focused="true"]');
  const signature = () => focusedMarkerSeat(h);
  const move = async (key: RemoteKey) => {
    const before = await signature();
    await remotePress(h, phone, key, async () => await signature() !== before, `Phone focuses team marker ${String(seat)}`, { expect: 'move', delta: key === 'Up' ? -1 : 1 });
  };
  if (!await focus.count()) await move('Up');
  for (let i = 0; i < 8; i++) {
    if (await marker.getAttribute('data-focused') === 'true') return;
    const current = Number(await focus.getAttribute('data-seat'));
    await move(await focus.getAttribute('data-team') !== team ? (team === '1' ? 'Down' : 'Up') : current < seat ? 'Down' : 'Up');
  }
  assert.fail(`Could not focus team marker ${String(seat)}`);
}
export async function moveMarker(h: Harness, phone: Page, seat: number, team: number, refused = false): Promise<void> {
  await focusMarker(h, phone, seat);
  const marker = h.host.locator(`.team-player[data-seat="${String(seat)}"]`);
  await remotePress(h, phone, 'Circle', async () => await marker.getAttribute('data-held') === 'true', 'Pick up TV marker', { expect: 'group' });
  await remotePress(h, phone, team === 0 ? 'Left' : 'Right', async () => refused
    ? await h.host.locator('.team-screen footer [role="status"]').filter({ hasText: /needs at least one player/ }).count() === 1
    : await marker.getAttribute('data-team') === String(team), 'Move held TV marker', { expect: 'group' });
  await remotePress(h, phone, 'Circle', async () => await marker.getAttribute('data-held') === 'false', 'Drop TV marker', { expect: 'group' });
}
