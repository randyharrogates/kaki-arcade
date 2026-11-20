import { expect, it } from 'vitest';
import { clientRectToBoard } from './board';
for (const [width, height] of [[1920, 1080], [1280, 720], [1600, 1200]] as const) it(`PLAT-034 converts ${String(width)} × ${String(height)} including letterboxing`, () => {
  const scale = Math.min(width / 1920, height / 1080);
  expect(clientRectToBoard({ x: 300 * scale + (width - 1920 * scale) / 2, y: 150 * scale + (height - 1080 * scale) / 2, width: 120 * scale, height: 60 * scale }, width, height)).toEqual({ x: 300, y: 150, width: 120, height: 60 });
});
