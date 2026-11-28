import { ConsoleScreen } from '../../../games/tabao-rush/host';
import type { View } from '../../../games/tabao-rush/host/model';
import type { Options } from '../../../games/tabao-rush/host/screen';
import { stage } from '../../../spikes/tabao-kitchen-comparison/stage.js';
import '../../../spikes/tabao-kitchen-comparison/stage.css';

export const KitchenScreen: typeof ConsoleScreen = {
  showsJoinAddress: ConsoleScreen.showsJoinAddress,
  mount(root: HTMLElement, initial: Options) {
    let native: ReturnType<typeof ConsoleScreen.mount> | undefined;
    let world: ReturnType<typeof stage> | undefined;
    let map: string | undefined;
    function update(options: Options) {
      const view = options.view as View;
      if (view.phase === 'play' || view.phase === 'tutorial') {
        if (!world || map !== view.level.id) {
          native?.destroy();
          native = undefined;
          world?.destroy();
          world = stage(root, options.detail);
          map = view.level.id;
        }
        world.update(view, options);
      } else {
        world?.destroy();
        world = undefined;
        if (native) native.update(options);
        else native = ConsoleScreen.mount(root, options);
      }
    }
    update(initial);
    return { ready: native?.ready ?? Promise.resolve(), update, pause() { native?.pause(); },
      destroy() { native?.destroy(); world?.destroy(); } };
  },
};
