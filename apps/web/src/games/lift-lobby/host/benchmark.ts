import type { PlayerInfo } from '@kaki/platform';
import type { MountedHostScreen } from '../../../session-adapter';
import { initLift } from '../src/rules';
import { prepareArt } from './artwork';
import type { RoomArt } from './artwork';
import { makeScene } from './scene';

export async function loadBenchmarkAssets(detail: 'full' | 'half') {
  return { images: await prepareArt(8,detail === 'half'), detail };
}
export const benchmarkScene: NonNullable<MountedHostScreen['benchmarkScene']> = (root, opts) => {
  const { images,detail } = opts.assets as { images: RoomArt; detail: 'full' | 'half' };
  const players = Array.from({length:8}, (_,i): PlayerInfo => ({
    id:'mover-' + String(i), seat:i + 1, name:String(i + 1), colour:'seat-1', team:i % 2 === 0 ? 0 : 1,
  }));
  const state = initLift(players,{stage:8},true,null);
  const panes = state.arenas.map(arena => {
    const canvas = document.createElement('canvas');
    canvas.style.width = String(opts.width / 2) + 'px';
    canvas.style.height = String(opts.height) + 'px';
    root.append(canvas);
    const draw = makeScene(canvas,images,8,detail === 'half',true);
    const context = canvas.getContext('2d');
    return {arena,canvas,draw,context};
  });
  let tick = 0;
  return {
    draw() {
      for (const p of panes) {
        for (const mover of p.arena.movers) mover.angle = tick / 30 + mover.seat;
        p.draw(p.arena,++tick);
        p.context?.getImageData(0,0,1,1);
      }
    },
    destroy() { for (const p of panes) p.canvas.remove(); },
  };
};
