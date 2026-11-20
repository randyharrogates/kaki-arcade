import type { AssetManifest } from '../../../tools/assets/manifest';
import { ROUND_LEVEL } from '../src/levels/round';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { Rectangle, Texture } from 'pixi.js';
export interface Layer {frame:string;slot?:string;anchor?:[number,number];scale?:number;order:number}
export interface Frame {
  rect: [number, number, number, number]; trim: [number, number]; sourceSize: [number, number]; anchor: [number, number];
  anchors: Record<string, [number, number]>; metadata: { composition?: Layer[]; bakedOutline?: boolean; handsInFront?: boolean; reducedMotionFrame?: string; portionScales?: Record<string, number>; contentCompositions?: Record<string,Layer[]>; servedComposition?: {container:string;variants:Record<string,Layer[]>} };
}
export interface Animation { action: string; releaseFrame?:number; fps: number; loop: boolean; strideTiles?: number; directions?: Record<string, string[]>; frames?: string[] }
export interface Packed { frame: Frame; texture: Texture }
export interface Assets {
  frames: Map<string,Packed>; animations: Map<string,Animation>; divisor: number; portraits: Map<string,string>;
  levelBackgrounds?: AssetManifest['levelBackgrounds']; manifestDecodedBytes?: number | undefined; destroy(): void;
}
export async function preload(detail: 'full' | 'half', levelId = ROUND_LEVEL.id): Promise<Assets> {
  const url = new URL('../../../assets/dist/manifest.json', import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('Wok Kaki manifest unavailable');
  const manifest = await response.json() as AssetManifest;
  const frames = new Map<string, Packed>(), animations = new Map<string, Animation>(), pages: Texture[] = [];
  const divisor = detail === 'half' ? 2 : 1;
  const reachableSets = new Set([levelId,TUTORIAL_LEVEL.id].map(id=>manifest.levelBackgrounds?.[id]?.set));
  const backgroundSets = new Set(Object.values(manifest.levelBackgrounds ?? {}).map(record=>record.set));
  for (const atlas of manifest.atlases) {
    if (!atlas.set.startsWith('tabao-rush-')) continue;
    if (backgroundSets.has(atlas.set) && !reachableSets.has(atlas.set)) continue;
    const image = new Image(); image.src = new URL(atlas[detail].file, url).href; await image.decode();
    const page = Texture.from(image); pages.push(page);
    for (const [id, frame] of Object.entries(atlas.frames)) {
      const [x,y,w,h] = frame.rect;
      frames.set(id, { frame, texture: new Texture({ source: page.source, frame: new Rectangle(x/divisor,y/divisor,w/divisor,h/divisor) }) });
    }
  }
  for (const [set, data] of Object.entries(manifest.sets)) if (set.startsWith('tabao-rush-')) for (const animation of data.animations) animations.set(`${set}:${animation.action}`, animation as Animation);
  const portraits = new Map<string,string>();
  for (const round of Object.values(manifest.rounds)) for (const file of round.files) {
    const match = /^portrait-([a-z]+(?:-mask)?)\./.exec(file.file);
    if (!match?.[1] || portraits.has(match[1])) continue;
    const image = new Image(); image.src = new URL(file.file,url).href; await image.decode(); portraits.set(match[1],image.src);
  }
  if (portraits.size !== 16) throw new Error('Incomplete cook portraits');
  if (!frames.has('head-cap-e') || !frames.has('idle-e-0') || !frames.has('fire-0')) throw new Error('Incomplete Wok Kaki atlas');
  return { frames, animations, divisor, portraits, levelBackgrounds: Object.fromEntries(Object.entries(manifest.levelBackgrounds ?? {}).filter(([,record])=>reachableSets.has(record.set))), manifestDecodedBytes: manifest.rounds[levelId]?.totals[detail].gpuBytes, destroy() { for (const f of frames.values()) f.texture.destroy(); for (const p of pages) p.destroy(true); } };
}
