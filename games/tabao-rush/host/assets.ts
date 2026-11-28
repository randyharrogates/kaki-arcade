import { validateStationArt } from './station-art';
import { matchingBake, type StationAnchors } from './bake';
import { ARENAS, FULL_KITCHEN, LEVELS } from '../src/levels/catalogue';
import { compileLevel } from '../src/levels/loader';
import type { AssetManifest } from '../../../tools/assets/manifest';
import { ROUND_LEVEL } from '../src/levels/round';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { Rectangle, Texture } from 'pixi.js';
export interface Layer {frame:string;slot?:string;anchor?:[number,number];scale?:number;order:number}
export interface Frame {
  rect: [number, number, number, number]; trim: [number, number]; sourceSize: [number, number]; anchor: [number, number];
  anchors: Record<string, [number, number]>; metadata: { stateLayers?: Record<string,string[]>; stationKind?: string; supportedStates?: string[]; composition?: Layer[]; bakedOutline?: boolean; handsInFront?: boolean; reducedMotionFrame?: string; portionScales?: Record<string, number>; contentCompositions?: Record<string,Layer[]>; servedComposition?: {container:string;variants:Record<string,Layer[]>} };
}
export interface Animation { action: string; releaseFrame?:number; fps: number; loop: boolean; strideTiles?: number; directions?: Record<string, string[]>; frames?: string[] }
export interface Packed { frame: Frame; texture: Texture; divisor?: number }
export interface Assets {
  frames: Map<string,Packed>; animations: Map<string,Animation>; divisor: number; portraits: Map<string,string>;
  stationAnchors?: StationAnchors;
  levelBackgrounds?: AssetManifest['levelBackgrounds']; manifestDecodedBytes?: number | undefined; destroy(): void;
}
export async function preload(detail: 'full' | 'half', levelId = ROUND_LEVEL.id): Promise<Assets> {
  const url = new URL('../../../assets/dist/manifest.json', import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('Wok the Fudge manifest unavailable');
  const manifest = await response.json() as AssetManifest;
  const frames = new Map<string, Packed>(), animations = new Map<string, Animation>(), pages: Texture[] = [];
  let extraDecodedBytes=0;
  const divisor = detail === 'half' ? 2 : 1;
  const chosen = [ROUND_LEVEL, TUTORIAL_LEVEL, ...[...LEVELS, FULL_KITCHEN, ...ARENAS].map(compileLevel)].find(level => level.id === levelId);
  const reachableLevels = ARENAS.some(arena => arena.id === levelId) ? [chosen] : [chosen, TUTORIAL_LEVEL];
  const stationAnchors: StationAnchors = {};
  for (const level of reachableLevels) {
    const record = level && manifest.levelBackgrounds?.[level.id];
    if (!level || !record) continue;
    try {
      const response = await fetch(new URL(record.stationAnchors, url));
      if (response.ok) stationAnchors[level.id] = await response.json() as StationAnchors[string];
    } catch { /* Missing sidecars fall back to generated kitchens. */ }
  }
  const reachableRecords = reachableLevels.flatMap(level => {
    if (!level) return [];
    const record = matchingBake(level, manifest.levelBackgrounds, stationAnchors);
    return record && manifest.atlases.some(atlas => atlas.set === record.set && atlas.frames[record.set]) ? [[level.id, record] as const] : [];
  });
  const reachableSets = new Set(reachableRecords.map(([, record]) => record.set));
  const backgroundSets = new Set(Object.values(manifest.levelBackgrounds ?? {}).map(record=>record.set));
  for (const atlas of manifest.atlases) {
    if (atlas.set === 'tabao-rush-level-previews' || !atlas.set.startsWith('tabao-rush-')) continue;
    if (backgroundSets.has(atlas.set) && !reachableSets.has(atlas.set)) continue;
    // D-391: cards need full-detail portions and glyphs, decoded before ready.
    const atlasDetail=['tabao-rush-step-icons','tabao-rush-items'].includes(atlas.set)?'full':detail;
    if(detail==='half'&&atlasDetail==='full')extraDecodedBytes+=atlas.full.gpuBytes-atlas.half.gpuBytes;
    const frameDivisor=atlasDetail==='half'?2:1;
    const image = new Image(); image.src = new URL(atlas[atlasDetail].file, url).href; await image.decode();
    const page = Texture.from(image); pages.push(page);
    for (const [id, frame] of Object.entries(atlas.frames)) {
      const [x,y,w,h] = frame.rect;
      frames.set(id, { frame, divisor:frameDivisor, texture: new Texture({ source: page.source, frame: new Rectangle(x/frameDivisor,y/frameDivisor,w/frameDivisor,h/frameDivisor) }) });
    }
  }
  for (const [set, data] of Object.entries(manifest.sets)) if (set.startsWith('tabao-rush-')) for (const animation of data.animations) animations.set(`${set}:${animation.action}`, animation as Animation);
  const portraits = new Map<string,string>();
  for (const round of Object.values(manifest.rounds)) for (const file of round.files) {
    const match = /^portrait-([a-z]+(?:-mask)?)\./.exec(file.file);
    if (!match?.[1] || portraits.has(match[1])) continue;
    const image = new Image();
    let source = new URL(file.file,url).href;
    if (match[1].endsWith('-mask')) {
      const response = await fetch(new URL(source));
      if (!response.ok) throw new Error('Cook portrait mask unavailable');
      const bytes = new Uint8Array(await response.arrayBuffer());
      source = `data:image/webp;base64,${btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''))}`;
    }
    image.src = source; await image.decode(); portraits.set(match[1],source);
  }
  if (portraits.size !== 16) throw new Error('Incomplete cook portraits');
  if (!frames.has('head-cap-e') || !frames.has('idle-e-0') || !frames.has('fire-0') || !frames.has('station-trolley')) throw new Error('Incomplete Wok the Fudge atlas');
  validateStationArt({frames,animations,divisor,portraits,destroy(){/* Validation owns no textures. */}});
  return { frames, animations, divisor, portraits, stationAnchors, levelBackgrounds: Object.fromEntries(reachableRecords), manifestDecodedBytes: manifest.rounds[levelId] ? manifest.rounds[levelId].totals[detail].gpuBytes+extraDecodedBytes : undefined, destroy() { for (const f of frames.values()) f.texture.destroy(); for (const p of pages) p.destroy(true); } };
}
