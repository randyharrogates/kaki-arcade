import manifest from './art/manifest.json';

interface Occluder {
  rect: { x: number; y: number; w: number; h: number };
  polygon: number[][];
}

interface ArtworkManifest {
  width: number;
  height: number;
  origin: number[];
  xAxis: number[];
  yAxis: number[];
  zAxis: number[];
  cell: { w: number; h: number; pivot: number[]; directions: number };
  furnitureDirections?: number;
  furnitureRows: Record<string, number>;
  moverRows: Record<string, number[]>;
  occluders?: Record<string, Occluder[]>;
}
export const art: ArtworkManifest = manifest;
const urls = import.meta.glob<string>('./art/*.webp', { eager: true, import: 'default', query: '?url&no-inline' });
const cache = new Map<string, Promise<HTMLImageElement>>();
function decode(name: string) {
  const key = './art/' + name + '.webp';
  const cached = cache.get(key);
  if (cached) return cached;
  const url = urls[key];
  if (!url) throw new Error('Missing Lift Lobby artwork: ' + name);
  const image = new Image();
  image.src = url;
  const pending = image.decode().then(() => image).catch((error: unknown) => { cache.delete(key); throw error; });
  cache.set(key, pending);
  return pending;
}

export async function prepareArt(stage: number, half = false) {
  const suffix = half ? '-half' : '';
  const key = 'stage-' + String(stage) + suffix;
  // Release the previous camera and resolution while retaining the end-of-job illustration.
  for (const name of cache.keys()) {
    if (![key,'furniture' + suffix,'movers' + suffix,'lorry-receipt'].includes(name.slice('./art/'.length,-'.webp'.length))) cache.delete(name);
  }
  const [background, furniture, movers, receipt] = await Promise.all([decode(key), decode('furniture' + suffix), decode('movers' + suffix), decode('lorry-receipt')]);
  return { background, furniture, movers, receipt };
}
export type RoomArt = Awaited<ReturnType<typeof prepareArt>>;

export function project(x: number, y: number, z = 0) {
  return {
    x: (art.origin[0] ?? 0) + x * (art.xAxis[0] ?? 0) + y * (art.yAxis[0] ?? 0) + z * (art.zAxis[0] ?? 0),
    y: (art.origin[1] ?? 0) + x * (art.xAxis[1] ?? 0) + y * (art.yAxis[1] ?? 0) + z * (art.zAxis[1] ?? 0),
  };
}

export function wallMasks(stage: number) {
  return (art.occluders?.[String(stage)] ?? []).map(wall => {
    const mask = new Path2D();
    mask.rect(0, 0, art.width, art.height);
    for (const [index, pair] of wall.polygon.entries()) {
      if (index === 0) mask.moveTo(pair[0] ?? 0, pair[1] ?? 0);
      else mask.lineTo(pair[0] ?? 0, pair[1] ?? 0);
    }
    mask.closePath();
    return { ...wall.rect, mask };
  });
}
