import { expect, it, vi } from 'vitest';
import type { HostMessage } from '@kaki/protocol';
import { viewChannel } from './view-channel';
it('PLAT-025 shell and session views share wire revisions; stale actions cannot cross the boundary', () => {
  const channel = viewChannel(); const sent: HostMessage[] = [];
  const send = (m: HostMessage) => { sent.push(m); return true; };
  channel.send({ v: 1, t: 'view', rev: 1, view: { kind: 'team-setup' } }, send);
  const action = { v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'teams-switch' } };
  expect(channel.receive(action)).toMatchObject({ viewRev: 1 });
  channel.send({ v: 1, t: 'view', rev: 1, view: null }, send);
  expect(sent.map(m => m.t === 'view' ? m.rev : -1)).toEqual([0, 1]);
  expect(channel.receive(action)).toBeNull();
  expect(channel.receive({ ...action, viewRev: 1 })).toMatchObject({ viewRev: 1 });
});

it('PLAT-011 room removal bypasses private-view revisions without admitting other stale actions', () => {
  const channel = viewChannel();
  channel.send({ v: 1, t: 'view', rev: 7, view: null }, () => true);
  const action = { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'remove-player', seat: 2 } };
  expect(channel.receive(action)).toEqual(action);
  expect(channel.receive({ ...action, data: { control: 'teams-switch' } })).toBeNull();
  expect(channel.receive({ ...action, data: { control: 'console-quit' } })).toBeNull();
  expect(channel.receive({ ...action, viewRev: 9 })).toBeNull();
});

it('PLAT-011 roster views preserve the current game action revision', () => {
  const channel = viewChannel(); const sent: HostMessage[] = []; const revisionSpaces: (boolean | undefined)[] = [];
  const send = (message: HostMessage, revisioned?: boolean) => { sent.push(message); revisionSpaces.push(revisioned); return true; };
  channel.send({ v: 1, t: 'view', rev: 7, view: { kind: 'game' } }, send);
  channel.send({ v: 1, t: 'view', rev: 99, view: { kind: 'room-players', players: [] } }, send);
  expect(sent[1]).toMatchObject({ rev: 99 });
  expect(revisionSpaces).toEqual([undefined, false]);
  expect(channel.receive({ v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'play' } })).toMatchObject({ viewRev: 7 });
});
it('PLAT-011 CTRL-001 settings views preserve picker actions without admitting stale numeric revisions', () => {
  const channel = viewChannel(); const sent: HostMessage[] = []; const revisionSpaces: (boolean | undefined)[] = [];
  const send = (message: HostMessage, revisioned?: boolean) => { sent.push(message); revisionSpaces.push(revisioned); return true; };
  channel.send({ v: 1, t: 'view', rev: 6, view: null }, send);
  channel.send({ v: 1, t: 'view', rev: 7, view: { kind: 'game' } }, send);
  const settings: HostMessage = { v: 1, t: 'view', rev: 0, view: { kind: 'console-settings', screen: 'lobby' } };
  channel.send(settings, send);
  expect(sent[2]).toEqual(settings);
  expect(revisionSpaces).toEqual([undefined, undefined, false]);
  const action = { v: 1, t: 'action', rev: 0, viewRev: 1, data: { control: 'console-menu', key: 'Enter' } };
  expect(channel.receive(action)).toEqual({ ...action, viewRev: 7 });
  expect(channel.receive({ ...action, viewRev: 0 })).toBeNull();
  channel.send({ v: 1, t: 'view', rev: 8, view: null }, send);
  expect(sent.findLast(m => m.t === 'view')).toMatchObject({ rev: 2 });
  expect(channel.receive(action)).toBeNull();
});

it('PLAT-034 PLAT-035 name lists and waiting status bypass game revisions; only the room claim bypasses action fencing', () => {
  const channel = viewChannel(); const sent: (boolean | undefined)[] = [];
  const send = (_m: HostMessage, revisioned?: boolean) => { sent.push(revisioned); return true; };
  channel.send({ v: 1, t: 'view', rev: 7, view: null }, send);
  for (const kind of ['rejoin-seats', 'rejoin-waiting']) channel.send({ v: 1, t: 'view', rev: 0, view: { kind, players: [] } }, send);
  expect(sent).toEqual([undefined, false, false]);
  expect(channel.receive({ v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'rejoin-seat', seat: 2 } })).toMatchObject({ data: { seat: 2 } });
  expect(channel.receive({ v: 1, t: 'action', rev: 0, viewRev: 0, data: { control: 'play' } })).toMatchObject({ viewRev: 7 });
});

it('PLAT-020 PLAT-025 PLAT-006 fresh shell controls bypass absent views while game and stale numeric actions stay fenced', () => {
  const channel = viewChannel();
  const action = { v: 1, t: 'action', rev: 0, viewRev: null, data: { control: 'console-menu', key: 'ArrowRight' } };
  expect(channel.receive(action)).toEqual(action);
  const settings = { ...action, data: { control: 'console-settings-open' } };
  expect(channel.receive(settings)).toEqual(settings);
  expect(channel.receive({ ...action, viewRev: 0 })).toBeNull();
  expect(channel.receive({ ...action, data: { control: 'play' } })).toBeNull();
  channel.send({ v: 1, t: 'view', rev: 7, view: null }, () => true);
  expect(channel.receive({ ...action, viewRev: 9 })).toBeNull();
});


it('C-80 maps an arbitrarily old consecutive game view but fences resets and shell actions (CTRL-001, PLAT-030)', () => {
  const channel = viewChannel('phone');
  for (let rev = 10; rev < 100; rev++) channel.send({ v: 1, t: 'view', rev, view: null }, () => true);
  const action = { v: 1, t: 'action', rev: 7, viewRev: 0, data: { control: 'answer', value: '2' } };
  expect(channel.receive(action)).toEqual({ ...action, viewRev: 10 });
  // A failed send never changes the translation fence.
  channel.send({ v: 1, t: 'view', rev: 0, view: null }, () => false);
  expect(channel.receive(action)).toEqual({ ...action, viewRev: 10 });
  const receipts: Record<string, unknown>[] = [];
  vi.stubGlobal('__kakiSoakPressReceipt', (receipt: Record<string, unknown>) => { receipts.push(receipt); });
  try {
    expect(channel.receive({ ...action, data: { control: 'teams-switch' } })).toBeNull();
    channel.send({ v: 1, t: 'view', rev: 0, view: null }, () => true);
    expect(channel.receive(action)).toBeNull();
    expect(channel.receive({ ...action, viewRev: 999 })).toBeNull();
    expect(receipts.map(r => r.reason)).toEqual(Array(3).fill('view-revision-unmapped'));
  } finally { vi.unstubAllGlobals(); }
});

it('PERF-030 unmapped view sends a named refusal on the receipt path', () => {
  const channel = viewChannel('c1'); const send = vi.fn(() => true);
  channel.send({ v: 1, t: 'view', rev: 1, view: null }, send);
  expect(channel.receive({ v: 1, t: 'action', rev: 7, viewRev: 99, data: { control: 'answer', value: '0' } })).toBeNull();
  expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ t: 'action-receipt', rev: 7, control: 'answer', reason: 'view-revision-unmapped' }));
});
