import { writeFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { ControllerLayout } from '@kaki/platform';
import type { HostMessage } from '@kaki/protocol';
import { STEP_MS } from '@kaki/platform';
import { rabakz, QUESTION_DATA, questionData } from '../../../games/rabakz/src';
import type { Question } from '../../../games/rabakz/src';
import { makeRoom } from '../../../packages/platform/src/session/testing.fixture';
import { createSessionAdapter } from './session-adapter';
import type { LoadedGame, SessionDisplay } from './session-adapter';
import { sessionLinks } from './session-links';
import { viewChannel } from './view-channel';

function required<T>(value: T | undefined | null): T { if (value === undefined || value === null) throw Error('Missing fixture value'); return value; }

const questions: Question[] = Array.from({ length: 10 }, (_, i) => ({ id: `q${String(i)}`, prompt: `Question ${String(i)}`,
  options: [`Right ${String(i)}`, `Wrong A ${String(i)}`, `Wrong B ${String(i)}`, `Wrong C ${String(i)}`],
  correct: 0, category: 'General', difficulty: 'easy', type: 'multiple-choice', region: 'general' }));
async function fixture() {
  const links = sessionLinks(), room = makeRoom(8, true);
  const receipts: Record<string, unknown>[] = [];
  vi.stubGlobal('__kakiSoakPressReceipt', (receipt: Record<string, unknown>) => { receipts.push(receipt); });
  let now = 0; let frame: (ms: number) => void = () => { /* Installed by adapter. */ };
  let display: SessionDisplay | null = null;
  const sent: { at: number; id: string; message: HostMessage }[] = [];
  const channels = new Map(room.players.map(p => [p.connectionId, viewChannel(p.connectionId)]));
  for (const p of room.players) links.peer(p.connectionId, { bindInput() { /* Action-only scenario. */ }, sendHost(message) {
    return required(channels.get(p.connectionId)).send(message, wire => { sent.push({ at: now, id: p.connectionId, message: structuredClone(wire) }); return true; });
  } });
  const adapter = createSessionAdapter({ transport: links.transport, load: () => Promise.resolve({ game: rabakz as LoadedGame }),
    prepare: () => Promise.resolve({ settings: { length: 10, difficulty: 'mixed', timePerQuestion: 20 },
      context: { data: { 'categories.json': { budgetBytes: 0, categories: [{ id: 'general', title: 'General', region: 'general', plain: { easy: 50, medium: 50, hard: 50 }, pictures: { easy: 0, medium: 0, hard: 0 }, bytes: 0, largestPicture: 0 }] }, [QUESTION_DATA]: questionData(questions) }, saved: null, teams: true, firstInRoom: false } }),
    assets: () => Promise.resolve(), seed: () => 42, display: next => { display = next; }, event(e) { expect(e.type).not.toBe('error'); },
    frames: { subscribe(fn) { frame = fn; return () => { frame = () => undefined; }; } } });
  links.setup(room, adapter.buffer);
  await adapter.start('rabakz', room);
  function latest(id: string, t: 'layout' | 'view') { const found = sent.findLast(s => s.id === id && s.message.t === t); if (!found || (found.message.t !== 'layout' && found.message.t !== 'view')) throw Error('Missing send'); return found.message; }
  return { links, adapter, sent, receipts, get now() { return now; }, get view() { return display?.view as ReturnType<typeof rabakz.publicView>; },
    advance(ms: number) { now += ms; frame(ms); },
    elapse(ms: number) { now += ms; },
    layout(id = 'c8') { return (latest(id, 'layout') as Extract<HostMessage, { t: 'layout' }>).layout as unknown as ControllerLayout; },
    tap(id: string, value: string, rev = latest(id, 'layout').rev, viewRev = latest(id, 'view').rev, control = 'answer') {
      links.control(id, required(channels.get(id)).receive({ v: 1, t: 'action', rev, viewRev, data: { control, value } }));
    },
    stop() { adapter.stop(); links.stop(); vi.unstubAllGlobals(); } };
}

type Fixture = Awaited<ReturnType<typeof fixture>>;
function snapshots(f: Fixture, since: number) {
  const current = new Map<string, { rev: number; viewRev: number; layout: ControllerLayout }>();
  return f.sent.flatMap(entry => {
    const previous = current.get(entry.id);
    const message = entry.message;
    if (message.t !== 'layout' && message.t !== 'view') return [];
    const next = message.t === 'layout' ? { rev: message.rev, viewRev: previous?.viewRev ?? -1,
      layout: message.layout as unknown as ControllerLayout } : previous ? { ...previous, viewRev: message.rev } : undefined;
    if (!next) return [];
    current.set(entry.id, next);
    return entry.at >= since ? [{ at: entry.at - since, id: entry.id, sent: message.t, ...next }] : [];
  });
}
async function questionStart() {
  const f = await fixture();
  f.tap('c1', 'skip', undefined, undefined, 'skip'); f.advance(STEP_MS);
  while (f.view.phase !== 'question') f.advance(STEP_MS);
  const opening = f.now;
  const options = required(f.view.question).options;
  const wrong = options.flatMap((label, i) => label.startsWith('Wrong') ? [String(i)] : []);
  const right = String(options.findIndex(label => label.startsWith('Right')));
  f.tap('c1', required(wrong[0])); f.advance(STEP_MS);
  f.tap('c2', required(wrong[1])); f.advance(STEP_MS);
  for (let i = 0; i < 58; i++) f.advance(STEP_MS);
  return { f, opening, right, wrong };
}

it('C-93 accepts retained enabled answers from every question-start layout/view pair, eight real players (PLAT-030, PERF-030)', async () => {
  const { f, opening, right } = await questionStart();
  try {
    const sequence = snapshots(f, opening);
    const phone = sequence.filter(s => s.id === 'c8');
    expect(phone.map(s => [Math.round(s.at), s.sent, s.rev, s.viewRev])).toEqual([
      [0, 'layout', 2, 1], [0, 'view', 2, 2], [17, 'layout', 3, 2], [33, 'layout', 4, 2],
    ]);
    // One second of real output retained by a phone; press each snapshot and
    // deliver 8 ms later. No simulation step between trials: admission cannot
    // disable the answer and contaminate another trial.
    const results = phone.map(snapshot => {
      const before = f.links.tapDrops.superseded;
      const pressAt = f.now;
      const receiptStart = f.receipts.length;
      f.elapse(8);
      f.tap(snapshot.id, right, snapshot.rev, snapshot.viewRev);
      return { rev: snapshot.rev, viewRev: snapshot.viewRev, pressAt, deliveredAt: f.now,
        refused: f.links.tapDrops.superseded !== before, receipts: f.receipts.slice(receiptStart) };
    });
    if (process.env.C93_EVIDENCE) writeFileSync(process.env.C93_EVIDENCE, JSON.stringify({ sequence, results }, null, 2));
    expect(results.map(r => r.refused)).toEqual([false, false, false, false]);
    f.advance(STEP_MS);
    expect(f.view.players[7]?.pick).toBeNull(); // Picks stay private during the tie window.
    const answer = f.layout().controls.find(c => c.id === 'answer');
    expect(answer?.kind === 'options' && answer.options.every(o => o.state === 'disabled')).toBe(true);
  } finally { f.stop(); }
});

it('C-93 rejects previous-question, disabled and absent options after the same sequence (PLAT-030, CTRL-001)', async () => {
  const { f, right, wrong } = await questionStart();
  try {
    const before = f.links.tapDrops.superseded;
    f.tap('c8', right, 0, 0);
    f.tap('c8', required(wrong[0]), 2, 1);
    f.tap('c8', 'absent', 2, 1);
    expect(f.links.tapDrops.superseded - before).toBe(3);
    f.advance(STEP_MS);
    const answer = f.layout().controls.find(c => c.id === 'answer');
    expect(answer?.kind === 'options' && answer.options.find(o => o.id === right)?.state).toBe('plain');
  } finally { f.stop(); }
});

it.each([0, 1, 2, 3])('C-93 fresh question-start pair %i arrives 8 ms after press (PLAT-030)', async stage => {
  const f = await fixture();
  try {
    f.tap('c1', 'skip', undefined, undefined, 'skip'); f.advance(STEP_MS);
    while (f.view.phase !== 'question') f.advance(STEP_MS);
    const opening = f.now;
    const options = required(f.view.question).options;
    const wrong = options.flatMap((label, i) => label.startsWith('Wrong') ? [String(i)] : []);
    if (stage >= 2) { f.tap('c1', required(wrong[0])); f.advance(STEP_MS); }
    if (stage >= 3) { f.tap('c2', required(wrong[1])); f.advance(STEP_MS); }
    const pair = required(snapshots(f, opening).filter(s => s.id === 'c8')[stage]);
    f.elapse(8);
    f.tap('c8', String(options.findIndex(label => label.startsWith('Right'))), pair.rev, pair.viewRev);
    expect(f.links.tapDrops.superseded).toBe(0);
    f.advance(STEP_MS);
    const answer = f.layout().controls.find(c => c.id === 'answer');
    expect(answer?.kind === 'options' && answer.options.every(o => o.state === 'disabled')).toBe(true);
  } finally { f.stop(); }
});
