import './stage.css';
import { fullHouse, stage } from './stage.js';
import { ConsoleScreen } from '../../games/tabao-rush/host/index.ts';
export async function fullRoom() {
    document.getElementById('board-style')?.remove();
    document.body.innerHTML='<div id="app"></div>';
    document.body.className='ka-surface';
    const mount=ConsoleScreen.mount.bind(ConsoleScreen);
    ConsoleScreen.mount=(root,initial)=>{
        let native,world;
        function update(o){
            if(o.view.phase==='play'&&o.view.level.id===fullHouse&&!o.view.versus){
                if(!world){
                    native?.destroy();native=undefined;root.replaceChildren();
                    world=stage(root,o.detail);
                }
                world.update(o.view,o);
            }else{
                if(world){world.destroy();world=undefined;}
                if(!native)native=mount(root,o);
                else native.update(o);
            }
        }
        update(initial);
        return {ready:native?.ready??Promise.resolve(),update,pause(){native?.pause();},
            destroy(){native?.destroy();world?.destroy();}};
    };
    await import('../../apps/web/src/main.tsx');
}
