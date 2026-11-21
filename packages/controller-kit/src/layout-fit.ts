import type { Size } from '@kaki/ui';
/** D-328: fit the required canvas uniformly and centre it inside the available area. */
export function layoutFit(area: Size, needed: Size) {
  const scale = needed.width > 0 && needed.height > 0 ? Math.min(1, area.width / needed.width, area.height / needed.height) : 1;
  return { scale, left: scale < 1 ? (area.width - needed.width * scale) / 2 : 0,
    top: scale < 1 ? (area.height - needed.height * scale) / 2 : 0 };
}
