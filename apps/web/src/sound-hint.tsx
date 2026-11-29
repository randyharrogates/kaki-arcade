import type { ComponentChildren } from 'preact';
import { useSoundRunning } from './sound-state';
import type { ObservableSound } from './sound-state';

export function SoundHint({ sound, children, phonesOnly = false }: { sound: ObservableSound; phonesOnly?: boolean; children: ComponentChildren }) {
  return <>{useSoundRunning(sound) ? children : phonesOnly ? 'Click this screen to turn on sound' : 'Click or press a key on this screen to turn on sound'}</>;
}
