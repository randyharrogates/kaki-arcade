import {modelBytes,modelSource} from './kitchen-model-data';
import {festivalCostumes} from './festival-costumes';
import { ConsoleScreen } from '../../../games/tabao-rush/host';
import type { View } from '../../../games/tabao-rush/host/model';
import type { Options } from '../../../games/tabao-rush/host/screen';
import { stage } from '../../../spikes/tabao-kitchen-comparison/stage.js';
import '../../../spikes/tabao-kitchen-comparison/stage.css';

const portraits=new Map(Object.entries(import.meta.glob<string>('../../../assets/src/models/portraits/*.webp',{eager:true,query:'?url',import:'default'})).map(([path,url])=>[path.split('/').pop()?.replace('.webp','')??'',url]));

export const KitchenScreen: typeof ConsoleScreen = {
  showsJoinAddress: ConsoleScreen.showsJoinAddress,
  mount(root: HTMLElement, initial: Options) {
    let native: ReturnType<typeof ConsoleScreen.mount> | undefined;
    let world: ReturnType<typeof stage> | undefined;
    let map: string | undefined;
    function prepare(view:View) {
      return Promise.all(view.players.map(player=>{
        const source=modelSource(view.heads?.[player.id]??'cap',festivalCostumes.get(player.seat));
        return source?modelBytes(source):Promise.resolve();
      }));
    }
    function update(options: Options) {
      const view = options.view as View;
      if(view.phase!=='play'&&view.phase!=='tutorial'){
        for(const player of view.players){
          const style=view.heads?.[player.id]??'cap';
          const source=modelSource(style,festivalCostumes.get(player.seat));
          if(source)void modelBytes(source).catch(()=>{ /* The kitchen retries on demand. */ });
        }
      }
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
        else native = ConsoleScreen.mount(root, {...options,portraits});
      }
    }
    const modelsReady=prepare(initial.view as View);
    update(initial);
    return { ready: Promise.all([modelsReady,native?.ready]).then(()=>undefined), update, pause() { native?.pause(); },
      destroy() { native?.destroy(); world?.destroy(); } };
  },
};
