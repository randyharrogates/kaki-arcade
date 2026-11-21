import { isLocalSeat } from '@kaki/platform';
import type { RoomState } from '@kaki/platform';

/** PLAT-024/025: keyboard copy belongs to the local keyboard leader. */
export function keyboardLeader(room: Pick<RoomState, 'players' | 'leader'>, device: 'keyboard' | 'controller'): boolean {
  const leader = room.players.find(player => player.seat === room.leader);
  return device === 'keyboard' && !!leader && isLocalSeat(leader);
}

/** PLAT-024: preserve the action while eliding a leader name to the header band. */
export function fitPickerHeading(text: string, width: number, measure: (text: string) => number): string {
  if (measure(text) <= width) return text;
  const split = text.indexOf(' starts with ');
  const suffix = split < 0 ? '' : text.slice(split);
  const name = Array.from(split < 0 ? text : text.slice(0, split));
  while (name.length && measure(`${name.join('')}…${suffix}`) > width) name.pop();
  return `${name.join('')}…${suffix}`;
}
