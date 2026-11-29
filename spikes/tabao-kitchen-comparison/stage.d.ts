import type { View } from '../../games/tabao-rush/host/model';
import type { Sound } from '@kaki/platform';
import type { SoundHistory } from '../../games/tabao-rush/host/sound';
export function stage(root: HTMLElement, detail?: 'full' | 'half'): {
  prepare(view: View): Promise<unknown>;
  update(view: View, options?: { sound?: Sound | undefined; soundHistory?: SoundHistory | undefined }, modelsReady?: boolean): void;
  destroy(): void;
};
