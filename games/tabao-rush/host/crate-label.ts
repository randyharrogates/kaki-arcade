import { space } from '../../../packages/ui/src/scale';
import { TUTORIAL_TARGETS } from '../src/rules/tutorial';
import type { Level } from '../src/rules/state';
import { TILE, DEPTH } from './model';

/** TR-055: only other target rings constrain a crate's ordinary label band.
 * Include the full Chop group, descender extension and required ink gap.
 * Ingredient rings reserve their maximum outset, including isolated crates. */
export function isolatedTutorialCrate(level:Level,tile:number):boolean {
  const entry=level.tiles[tile];
  if(entry?.kind!=='station'||!entry.ingredient||!entry.isolatedCrateLabel)return false;
  const x=(tile%level.width)*TILE,y=Math.floor(tile/level.width)*TILE*DEPTH;
  return !TUTORIAL_TARGETS.some((target,step)=>{
    if(target===tile)return false;
    const chop=step===1||step===4;
    return level.tiles.some((other,index)=>{
      if(chop ? other.kind!=='station'||other.stationType!=='chop' : index!==target)return false;
      const outset=other.kind==='station'&&other.ingredient?space[21]:space[8];
      const margin=outset+space[13],bottom=other.kind==='station'&&!other.ingredient?space[13]:0;
      const left=(index%level.width)*TILE,top=Math.floor(index/level.width)*TILE*DEPTH;
      return left-margin<=x+TILE&&left+TILE+margin>=x&&top-margin<=y+TILE*DEPTH&&top+TILE*DEPTH+bottom+margin>=y;
    });
  });
}

