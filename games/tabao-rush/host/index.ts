import { showsJoinAddress } from './join-address';
import { createSelectorScreen } from './level-select';
import { createScreen } from './screen';
import type { Options } from './screen';
export const ConsoleScreen = {
  showsJoinAddress,
  mount(root: HTMLElement, initial: Options) {
    let latest=initial, destroyed=false;
    let screen: Awaited<ReturnType<typeof createScreen>> | Awaited<ReturnType<typeof createSelectorScreen>>;
    const selector = (initial.view as { phase?: string }).phase === 'level-select';
    const ready=(selector ? createSelectorScreen(root,initial,()=>destroyed) : createScreen(root,initial,()=>destroyed)).then(prepared=>{screen=prepared; if(destroyed) screen?.destroy(); else screen?.update(latest);});
    return {ready,pause(){if(screen && 'pause' in screen) screen.pause();},update(options:Options){latest=options;screen?.update(options);},destroy(){destroyed=true;screen?.destroy();}};
  },
};
export { publicViewKey, createPublicViewKey } from './view-key';
