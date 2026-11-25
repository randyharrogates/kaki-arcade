import { expect, it } from 'vitest';
import { acceptanceLane, acceptanceBracket } from './acceptance-geometry';
import { projectY, TILE, DEPTH } from './model';
import { versusProjectY } from './versus-model';
import { PLAQUE_Y } from './panels';
import { THEMES } from '../../../packages/ui/src/themes';

import { TARGET_PLAQUE_TOP } from './target-highlight';

function distance(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const t = Math.max(0, Math.min(1, ((x-ax)*(bx-ax)+(y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)));
  return Math.hypot(x-ax-t*(bx-ax), y-ay-t*(by-ay));
}
it('NFR-A11Y keeps all eight badges inside their lane and clear of every arm and stacked plaque in both cameras', () => {
  const halfStroke=THEMES.console.panel.edge.width/2;
  expect(acceptanceBracket.y+acceptanceBracket.height-21+halfStroke).toBeLessThanOrEqual(TARGET_PLAQUE_TOP-2);
  const boxes = Array.from({length:8}, (_, lane) => acceptanceLane(lane));
  for (const camera of [projectY, versusProjectY]) for (let row=0; row<6; row++) {
    const origin = camera(row, 6)-21;
    for (const box of boxes) {
      const b=box.badge;
      expect(b.x-b.radius).toBeGreaterThan(box.x+halfStroke);
      expect(b.x+b.radius).toBeLessThan(box.x+box.width-halfStroke);
      expect(b.y-b.radius).toBeGreaterThan(box.y+halfStroke);
      expect(b.y+b.radius).toBeLessThan(box.y+box.height-halfStroke);
      for (const other of [...boxes, {...acceptanceBracket, badge: {x:-999,y:-999,radius:0}}]) {
        for (const [x,y,sx,sy] of [[other.x,other.y,1,1],[other.x+other.width,other.y,-1,1],[other.x,other.y+other.height,1,-1],[other.x+other.width,other.y+other.height,-1,-1]]) {
          if(x===undefined||y===undefined||sx===undefined||sy===undefined)throw Error('Missing corner');
          for (const [bx,by] of [[x+sx*other.arm,y],[x,y+sy*other.arm]]) {
            if(bx===undefined||by===undefined)throw Error('Missing arm');
            expect(distance(b.x,b.y,x,y,bx,by)-b.radius-halfStroke).toBeGreaterThan(0);
          }
        }
        if (other !== box) expect(Math.hypot(b.x-other.badge.x,b.y-other.badge.y)).toBeGreaterThan(b.radius+other.badge.radius);
      }
      // C1-style full word band, rather than only the glyph's narrow ink bounds.
      for (const neighbour of [row-1,row,row+1]) {
        const top=camera(neighbour,6)+Math.min(PLAQUE_Y,66), bottom=camera(neighbour,6)+Math.max(PLAQUE_Y+34,108);
        const badgeTop=origin+b.y-b.radius, badgeBottom=origin+b.y+b.radius;
        expect(badgeBottom < top || badgeTop > bottom).toBe(true);
      }
      // Actual raster origin is tile x -21. Check both adjacent tiles.
      for (const direction of [-1, 1]) for (const adjacent of boxes) {
        const left=box.x-halfStroke, right=box.x+box.width+halfStroke;
        const neighbourLeft=adjacent.x+direction*TILE-halfStroke;
        const neighbourRight=adjacent.x+adjacent.width+direction*TILE+halfStroke;
        expect(direction===1 ? right < neighbourLeft : left > neighbourRight).toBe(true);
        expect(direction===1 ? b.x+b.radius < neighbourLeft : b.x-b.radius > neighbourRight).toBe(true);
      }
      for(const shape of [box,acceptanceBracket]) {
        expect(shape.x-21-halfStroke).toBeGreaterThan(0);
        expect(shape.x+shape.width-21+halfStroke).toBeLessThan(TILE);
        for(const neighbour of [row-1,row,row+1]) {
          const top=camera(neighbour,6)+Math.min(PLAQUE_Y,66), bottom=camera(neighbour,6)+Math.max(PLAQUE_Y+34,108);
          expect(origin+shape.y+shape.height+halfStroke < top || origin+shape.y-halfStroke > bottom).toBe(true);
        }
        for(const direction of [-1,1]) for(const adjacent of [...boxes,acceptanceBracket]) {
          expect(direction===1 ? shape.x+shape.width+halfStroke < adjacent.x+direction*TILE-halfStroke : shape.x-halfStroke > adjacent.x+adjacent.width+direction*TILE+halfStroke).toBe(true);
        }
      }
    }
  }
  expect(TILE*DEPTH).toBe(103.92);
});

it('TR-033 sampler top-right and bottom-right bracket strokes overlap lane exclusion boxes and must remain eligible',()=>{
  const b=acceptanceBracket;
  for(const y of [b.y,b.y+b.height]) {
    const x=b.x+b.width;
    expect(Array.from({length:8},(_,i)=>acceptanceLane(i)).some(box=>x>=box.x-1&&x<=box.x+box.width+1&&y>=box.y-1&&y<=box.y+box.height+1)).toBe(true);
    expect(x+THEMES.console.panel.edge.width/2).toBeLessThan(TILE+42);
    expect(y+THEMES.console.panel.edge.width/2).toBeLessThan(Math.ceil(TILE*DEPTH)+42);
  }
});
