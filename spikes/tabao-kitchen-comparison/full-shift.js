import './stage.css';
import { fullHouse, stage } from './stage.js';
import { ConsoleScreen } from '../../games/tabao-rush/host/index.ts';
import { createRound } from '../../games/tabao-rush/src/rules/game.ts';
import { startRound } from '../../games/tabao-rush/src/rules/tutorial.ts';
import { BUTTON, createTick, EMPTY_SETUP, STEP_MS } from '../../packages/platform/src/index.ts';
import { createSoundEngine } from '../../packages/platform/src/sound.ts';
import { recipeInstruction } from '../../games/tabao-rush/src/rules/recipe-instruction.ts';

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
export function quickShift(){
    document.getElementById('board-style')?.remove();
    document.body.className='quick-stage';
    document.body.innerHTML='<main><div class="play-frame"><div class="shift-curtain"><h1>Zi char full house</h1><p>Lead seven kitchen helpers through a 3½-minute shift.</p><button type="button">Start shift</button></div></div><nav><span>Move: WASD / arrows · Pick up: Space · Work: hold E · Dash: Q · Throw: R</span><button id="pause">Pause</button><a href="?room=full">Pair phones</a></nav></main>';
    const frame=document.querySelector('.play-frame'), curtain=frame.querySelector('.shift-curtain'), start=curtain.querySelector('button'),pause=document.querySelector('#pause');
    const human={id:'seat-1',seat:1,name:'You',colour:'seat-1'};
    const game=createRound({levelId:fullHouse});
    function seed(){
        const lobby={...game.init(808,[human],{},EMPTY_SETUP),teamSize:8};
        return startRound(game.step(lobby,createTick({leader:human.id}),STEP_MS));
    }
    let state=seed(),world=stage(frame),playing=false,finished=false,last=0,debt=0,raf=0,sound,audio;
    const held=new Set();
    const buttons={Space:BUTTON.FACE_BOTTOM,KeyE:BUTTON.FACE_RIGHT,KeyQ:BUTTON.FACE_LEFT,KeyR:BUTTON.FACE_TOP};
    const keys=new Set([...Object.keys(buttons),'KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']);
    let pressed=0;
    const show=()=>world.update(game.publicView(state),{sound,keyboard:true,clue:recipeInstruction(state,human.id)});
    function draw(t){
        debt+=Math.min(100,t-last);last=t;
        const axis=(a,b)=>Number(held.has(a)||held.has(b));
        while(debt>=STEP_MS && !game.isOver(state)){
            let mask=0;for(const code of held)if(code in buttons)mask|=1<<buttons[code];
            const axes=[axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft'),axis('KeyS','ArrowDown')-axis('KeyW','ArrowUp'),0,0];
            const pad={held:mask,pressed,released:0,seq:state.tick%65536,age:0,axes};
            state=game.step(state,createTick({leader:human.id,frames:new Map([[human.id,pad]])}),STEP_MS);
            pressed=0;debt-=STEP_MS;
        }
        show();
        if(game.isOver(state)){
            const k=state.kitchens[0];playing=false;finished=true;held.clear();pressed=0;
            curtain.hidden=false;curtain.querySelector('h1').textContent='Shift complete';
            curtain.querySelector('p').textContent=k.score+' points · '+k.completed+' orders served';
            start.textContent='Play again';pause.disabled=true;return;
        }
        raf=requestAnimationFrame(draw);
    }
    function resume(){
        if(playing)return;
        if(finished){state=seed();world.destroy();world=stage(frame);finished=false;show();}
        if(!audio && window.AudioContext){audio=new AudioContext();sound=createSoundEngine(audio);}
        audio?.resume().catch(()=>{});
        playing=true;last=performance.now();debt=0;curtain.hidden=true;pause.disabled=false;
        frame.tabIndex=-1;frame.focus();raf=requestAnimationFrame(draw);
    }
    function stop(){
        if(!playing)return;
        cancelAnimationFrame(raf);playing=false;held.clear();pressed=0;curtain.hidden=false;
        curtain.querySelector('h1').textContent='Shift paused';curtain.querySelector('p').textContent='';start.textContent='Resume';pause.disabled=true;
    }
    start.onclick=resume;pause.onclick=stop;pause.disabled=true;
    window.addEventListener('keydown',e=>{
        if(e.code==='Escape'&&playing){stop();return;}
        if(!playing||!keys.has(e.code))return;
        e.preventDefault();
        if(!held.has(e.code)&&e.code in buttons)pressed|=1<<buttons[e.code];
        held.add(e.code);
    });
    window.addEventListener('keyup',e=>held.delete(e.code));window.addEventListener('blur',stop);
    show();
}
