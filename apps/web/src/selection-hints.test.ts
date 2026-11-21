import { expect, it } from 'vitest';
import { createRoom, LOCAL_CONNECTION } from '@kaki/platform';
import type { RoomState } from '@kaki/platform';
import { fitPickerHeading, keyboardLeader } from './selection-hints';

function room(connectionId: string): RoomState {
  return { ...createRoom(), leader: 1, players: [{ seat: 1, connectionId, name: 'Leader', colour: 0, disconnectedAt: null, seatToken: 'test', deviceId: connectionId, midGameJoin: false, team: null, quality: null }] };
}

it('PLAT-024/025 gives keyboard hints only to the local keyboard leader', () => {
  expect(keyboardLeader(room(LOCAL_CONNECTION), 'keyboard')).toBe(true);
  expect(keyboardLeader(room(LOCAL_CONNECTION), 'controller')).toBe(false);
  expect(keyboardLeader(room('phone'), 'keyboard')).toBe(false);
  expect(keyboardLeader(createRoom(), 'keyboard')).toBe(false);
});

it('PLAT-024 fits the heading while retaining the confirmation action and full text when it fits', () => {
  const text = 'Abcdefghijkl starts with ○';
  const measure = (value: string) => value.length;
  expect(fitPickerHeading(text, text.length, measure)).toBe(text);
  const fitted = fitPickerHeading(text, 20, measure);
  expect(fitted).toBe('Abcde… starts with ○');
  expect(measure(fitted)).toBeLessThanOrEqual(20);
});

it('PLAT-020 fits headings without a separator and preserves the action at the narrowest widths', () => {
  const measure = (value: string) => value.length;
  expect(fitPickerHeading('Choose a game', 7, measure)).toBe('Choose…');
  expect(fitPickerHeading('Alex starts with ○', 1, measure)).toBe('… starts with ○');
});

it('PLAT-020 trims a trailing emoji by code point without leaving a lone surrogate', () => {
  const text = 'Alex😀 starts with ○';
  const measure = (value: string) => value.length;
  expect(fitPickerHeading(text, text.length - 1, measure)).toBe('Alex… starts with ○');
});
