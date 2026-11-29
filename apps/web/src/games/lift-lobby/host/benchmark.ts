import type { PlayerInfo } from '@kaki/platform';
import type { MountedHostScreen } from '../../../session-adapter';
import { initLift } from '../src/rules';
import { prepareArt } from './artwork';
import type { RoomArt } from './artwork';
import { makeScene, roomRasterWidth } from './scene';

export async function loadBenchmarkAssets(detail: 'full' | 'half') {
  return { images: await prepareArt(8), detail };
}
export const benchmarkScene: NonNullable<MountedHostScreen['benchmarkScene']> = (root, opts) => {
  const { images,detail } = opts.assets as { images: RoomArt; detail: 'full' | 'half' };
  const teams = [0,1,2,3] as const;
  const players = teams.flatMap(team => [team + 1, team + 5].map((seat):PlayerInfo => ({
    id:'mover-' + String(seat), seat, name:String(seat), colour:'seat-1', team,
  })));
  const state = initLift(players,{stage:8},true,null);
  const panes = state.arenas.map(arena => {
    const canvas = document.createElement('canvas');
    canvas.style.width = String(opts.width / 2) + 'px';
    canvas.style.height = String(opts.height / 2) + 'px';
    root.append(canvas);
    // The benchmark root stays detached. Its physical dimensions are already DPR-adjusted.
    const width = roomRasterWidth(opts.width / 2, opts.height / 2, 1);
    const draw = makeScene(canvas,images,8,detail === 'half','quadrant',undefined,width);
    const context = canvas.getContext('webgl2');
    return {arena,canvas,draw,context};
  });
  let tick = 0;
  const pixel = new Uint8Array(4);
  return {
    draw() {
      tick++;
      for (const p of panes) {
        for (const mover of p.arena.movers) mover.angle = tick / 30 + mover.seat;
        p.draw(p.arena,tick);
        if (p.context) p.context.readPixels(0,0,1,1,p.context.RGBA,p.context.UNSIGNED_BYTE,pixel);
      }
    },
    destroy() { for (const p of panes) {p.draw.dispose();p.canvas.remove();} },
  };
};
