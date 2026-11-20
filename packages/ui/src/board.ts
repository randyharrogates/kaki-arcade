import { tv } from './scale';
/** PLAT-034: convert a client rectangle using the TV fit scale and letterbox offset. */
export function clientRectToBoard(rect: { x: number; y: number; width: number; height: number }, width: number, height: number) {
  const scale = Math.min(width / tv.width, height / tv.height);
  return { x: (rect.x - (width - tv.width * scale) / 2) / scale,
    y: (rect.y - (height - tv.height * scale) / 2) / scale,
    width: rect.width / scale, height: rect.height / scale };
}
