import type { Rect, Point } from './stages';
export interface Body extends Point {
  w: number;
  h: number;
  angle: number;
}
export function bounds(body: Body) {
  const c = Math.abs(Math.cos(body.angle)), s = Math.abs(Math.sin(body.angle));
  return { dx: (c * body.w + s * body.h) / 2, dy: (s * body.w + c * body.h) / 2 };
}
export function inside(body: Body, area: Rect) {
  const { dx, dy } = bounds(body);
  return body.x - dx >= area.x && body.x + dx <= area.x + area.w
    && body.y - dy >= area.y && body.y + dy <= area.y + area.h;
}
export function pointInside(p: Point, r: Rect) {
  return p.x >= r.x && p.y >= r.y && p.x <= r.x + r.w && p.y <= r.y + r.h;
}
export function distanceToBody(p: Point, body: Body) {
  const dx = p.x - body.x, dy = p.y - body.y, c = Math.cos(body.angle), s = Math.sin(body.angle);
  return Math.hypot(Math.max(0, Math.abs(dx * c + dy * s) - body.w / 2), Math.max(0, Math.abs(dy * c - dx * s) - body.h / 2));
}
export function bodyOf(rect: Rect): Body {
  return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2, w: rect.w, h: rect.h, angle: 0 };
}
/** Separating axes keep rotated furniture flush against jambs and other loads. */
export function overlaps(a: Body, b: Body) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const ca = Math.cos(a.angle), sa = Math.sin(a.angle), cb = Math.cos(b.angle), sb = Math.sin(b.angle);
  const c = Math.abs(ca * cb + sa * sb), s = Math.abs(sa * cb - ca * sb);
  return Math.abs(dx * ca + dy * sa) * 2 < a.w + b.w * c + b.h * s
    && Math.abs(-dx * sa + dy * ca) * 2 < a.h + b.w * s + b.h * c
    && Math.abs(dx * cb + dy * sb) * 2 < b.w + a.w * c + a.h * s
    && Math.abs(-dx * sb + dy * cb) * 2 < b.h + a.w * s + a.h * c;
}
