import type { Size } from '@kaki/ui';
/** D-328: fit the required canvas uniformly and centre it inside the available area. */
export function layoutFit(area: Size, needed: Size) {
  const scale = needed.width > 0 && needed.height > 0 ? Math.min(1, area.width / needed.width, area.height / needed.height) : 1;
  return { scale, left: scale < 1 ? (area.width - needed.width * scale) / 2 : 0,
    top: scale < 1 ? (area.height - needed.height * scale) / 2 : 0 };
}

/** Absolute part border box; face borders are included by layout.css border-box sizing. */
export function layoutPartStyle(box: Size & { left:number; top:number }) {
  return { left:`${String(box.left)}px`,top:`${String(box.top)}px`,
    width:`${String(box.width)}px`,height:`${String(box.height)}px` };
}
