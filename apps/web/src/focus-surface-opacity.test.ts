import { expect, it } from 'vitest';
import { focusSurfaceOpacity } from './focus-surface-opacity';

it('PLAT-024 follows entrance and exit opacity without double-counting shared ancestors', () => {
  const ring = {} as HTMLElement;
  const shared = { contains: () => true } as unknown as HTMLElement;
  const panel = { parentElement: shared, contains: () => false } as unknown as HTMLElement;
  const target = { parentElement: panel, contains: () => false } as unknown as HTMLElement;
  let fade = 0;
  const opacity = (node: HTMLElement) => node === panel ? fade : 1;
  for (fade of [0, 0.2, 0.8, 1, 0.8, 0.2, 0]) {
    expect(focusSurfaceOpacity(target, ring, opacity)).toBe(fade);
  }
  expect(focusSurfaceOpacity(target, ring, () => 1)).toBe(1);
  expect(focusSurfaceOpacity(target, ring, () => 0.5)).toBe(0.25);
});
