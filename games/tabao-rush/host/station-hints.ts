import { ingredientName } from '../src/rules/ingredient-names';
import { Sprite, Texture, type Container } from 'pixi.js';
import { space } from '../../../packages/ui/src/scale';
import { fontStack } from '../../../packages/ui/src/type';
import { THEMES } from '../../../packages/ui/src/themes';
import { stationLabel } from '../src/rules/route';
import type { Level } from '../src/rules/state';
import { TILE, projectX, projectY, type View } from './model';
import { PLAQUE_Y } from './plaque-layout';
import { versusProjectY } from './versus-model';

export const TIMBER_LEVEL = 'kopitiam-first-shift';
interface Hint { sprite: Sprite; name: string; tile: number; trolley: boolean }
const theme = THEMES['tabao-rush'].panel;

export function stationName(level: Level, tile: number) {
  if(tile===level.extinguisherTile)return 'Extinguisher';
  const twist=level.twists?.find(t=>t.tiles?.includes(tile));
  if(twist?.kind==='shared-pantry')return twist.tiles?.[0]===tile?ingredientName(twist.ingredient??'Ingredient'):'Plates';
  if(twist?.kind==='pass-counter')return 'Pass counter';
  if(twist?.kind==='sabo')return 'Sabo hatch';
  if(twist?.kind==='trade-across')return 'Throw across';
  if(twist?.kind==='gold-order')return 'Gold order';
  return stationLabel(level,tile);
}

/** Reuse the simulation's first-boundary, facing-and-reach target. All lettering is
 * rasterised during preparation. Multiple cooks pointing at one tile share its hint. */
export function createStationHints(stage: Container, levels: readonly Level[], laterShifts: boolean, versus: boolean) {
  const textures = new Map<string, Texture>();
  const entries = new Map<string, Map<number, Hint>>();
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) throw Error('Canvas unavailable');
  const font = 'bold ' + String(space[21]) + 'px ' + fontStack.body;
  measure.font = font;
  for (const level of levels) {
    if (!laterShifts && level.id !== TIMBER_LEVEL && level.id !== 'tutorial') continue;
    const tiles = new Map<number, Hint>();
    entries.set(level.id, tiles);
    const trolleyPath=level.twists?.find(t=>t.kind==='moving-trolley')?.path;
    for (const [tile] of level.tiles.entries()) {
      const trolley=trolleyPath?.includes(tile)===true;
      const name = trolley?'Trolley':stationName(level, tile);
      if (!name) continue;
      let texture = textures.get(name);
      if (!texture) {
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(TILE-space[5], Math.ceil(measure.measureText(name).width)+2*space[8]);
        canvas.height = space[34];
        const ctx = canvas.getContext('2d');
        if (!ctx) throw Error('Canvas unavailable');
        const fill = ctx.createLinearGradient(0, 0, 0, canvas.height);
        fill.addColorStop(0, theme.from); fill.addColorStop(1, theme.to);
        ctx.fillStyle = fill; ctx.strokeStyle = theme.edge.colour; ctx.lineWidth = theme.edge.width;
        ctx.beginPath(); ctx.roundRect(2, 2, canvas.width-4, canvas.height-4, space[8]); ctx.fill(); ctx.stroke();
        ctx.font = font; ctx.fillStyle = theme.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(name, canvas.width/2, canvas.height/2, canvas.width-2*space[8]);
        texture = Texture.from(canvas); textures.set(name, texture);
      }
      const sprite = new Sprite(texture);
      sprite.visible = false;
      const centre = projectX(tile%level.width+0.5, level.width);
      const right = centre + space[21];
      const width = texture.source.pixelWidth;
      const x = right+width <= projectX(level.width,level.width) ? right : centre-space[21]-width;
      const lift = space[13];
      sprite.position.set(x, (versus ? versusProjectY : projectY)(Math.floor(tile/level.width), level.height)+PLAQUE_Y-lift);
      sprite.zIndex = 20001;
      stage.addChild(sprite); tiles.set(tile, { sprite, name, tile, trolley });
    }
  }
  const active: Hint[] = [];
  const targets = new Int32Array(8).fill(-1);
  let previous: Map<number, Hint> | undefined;
  return {
    textures: [...textures.values()],
    update(view: View) {
      const current = view.phase === 'play' || view.phase === 'tutorial' ? entries.get(view.level.id) : undefined;
      let changed = previous !== current;
      for (let index=0;index<targets.length;index++) {
        const target = current ? view.cooks[index]?.targetTile ?? -1 : -1;
        const tile = current?.get(target)?.trolley && target!==view.trolley?.tile ? -1 : target;
        if (targets[index] !== tile) { targets[index]=tile; changed=true; }
      }
      if (!changed) return;
      previous=current;
      // eslint-disable-next-line @typescript-eslint/prefer-for-of -- Publication adds no iterator allocations (PERF-001).
      for (let i = 0; i < active.length; i++) {
        const hint=active[i];
        if (hint) hint.sprite.visible=false;
      }
      active.length = 0;
      // eslint-disable-next-line @typescript-eslint/prefer-for-of -- Keep the eight-slot target scan allocation-free.
      for (let index = 0; index < targets.length; index++) {
        const hint=current?.get(targets[index] ?? -1);
        if (hint && !hint.sprite.visible) { hint.sprite.visible=true; active.push(hint); }
      }
    },
    active,
    destroy() { for (const texture of textures.values()) texture.destroy(true); },
  };
}
