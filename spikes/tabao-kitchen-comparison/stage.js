import { kitchen } from './kitchen.js';
import { colourFor } from '../../games/tabao-rush/host/view-model.ts';
import { stationName } from '../../games/tabao-rush/host/station-hints.ts';
import { routeChips } from '../../games/tabao-rush/host/text.ts';
import { RECIPES } from '../../games/tabao-rush/src/rules/recipes.ts';
import { createKitchenSound } from '../../games/tabao-rush/host/sound.ts';

export const fullHouse = 'zi-char-full-house';
const recipes = new Map(RECIPES.map(r => [r.id,r]));
const routes=new Map(RECIPES.map(r=>[r.id,routeChips(r.id).map(step=>step.word).join(' → ')]));
const title = s => s?.replaceAll('-',' ') || '';
const paper = '#fff3db', ink = '#38291e', danger = '#b33828';
function clock(ticks) {
    const s = Math.ceil(ticks/60);
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function chip(ctx,x,y,text,background,foreground,size=16) {
    ctx.font='bold '+size+'px "DM Sans", sans-serif';
    const w=ctx.measureText(text).width+12;
    ctx.fillStyle=background;
    ctx.beginPath();ctx.roundRect(x-w/2,y-size,w,size+7,5);ctx.fill();
    ctx.fillStyle=foreground;ctx.textAlign='center';ctx.fillText(text,x,y);
}
function projection(canvas,level) {
    const {width:w,height:h}=canvas;
    const scale=Math.min(1.52/level.width,1.55/(level.height*.74+1.5)*h/w);
    return (x,y,z)=>{
        const dz=z-level.height/2+.6, depth=dz*.66913+y*.74314;
        const factor=scale*w/2/(1-depth/14);
        return [w/2+(x-level.width/2)*factor,h/2-(y*.66913-dz*.74314-.20)*factor];
    };
}
const art=import.meta.glob('../../assets/src/tabao-rush/items/{icon-*,item-*-raw}.png',{eager:true,import:'default',query:'?url'});
function picture(file,description) {
    const image=document.createElement('img');
    image.src=art['../../assets/src/tabao-rush/items/'+file+'.png'];
    image.alt=description;
    return image;
}
function gauge(ctx,x,y,fraction) {
    const w=61,h=13,left=x-w/2,top=y-h;
    ctx.fillStyle='#473528';ctx.beginPath();ctx.roundRect(left-2,top-2,w+4,h+4,8);ctx.fill();
    ctx.fillStyle='#f7e9c9';ctx.beginPath();ctx.roundRect(left,top,w,h,6);ctx.fill();
    ctx.fillStyle='#ad9c83';ctx.beginPath();ctx.roundRect(left+3,top+3,w-6,h-6,4);ctx.fill();
    const fill=Math.max(0,Math.min(1,fraction))*(w-6);
    if(fill>0){ctx.fillStyle='#33775d';ctx.beginPath();ctx.roundRect(left+3,top+3,fill,h-6,Math.min(3,fill/2));ctx.fill();}
    ctx.fillStyle='#f7e9c9';for(const n of [1,2,3])ctx.fillRect(left+3+(w-6)*n/4,top+3,1,3);
}
function marks(ctx,canvas,v) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const point=projection(canvas,v.level);
    const stations=new Map(v.stations.map(s=>[s.tile,s]));
    for(let i=0;i<v.level.tiles.length;i++) {
        const t=v.level.tiles[i];
        if(t.kind!=='station' && i!==v.level.extinguisherTile)continue;
        const s=stations.get(i),name=stationName(v.level,i);
        const x=i%v.level.width+.5,z=Math.floor(i/v.level.width)+.5;
        const [px,py]=point(x,.59,z+.30);
        const text=s?.type==='dish-rack'?name+' '+s.supply.length:name;
        if(text)chip(ctx,px,py,text,ink,paper,14);
        if(!s)continue;
        const [ax,ay]=point(x,1.03,z);
        if(s.fire||s.warning||s.status==='burnt'||s.rejection){
            const label=s.fire?'FIRE':s.warning?'Collect now':s.rejection?title(s.rejection.code):'Burnt';
            chip(ctx,ax,ay,label,danger,'white',16);
        } else if(s.contents&&s.total>0) {
            if(s.status==='done')chip(ctx,ax,ay,'Ready','#355c49','white',15);
            else {
                gauge(ctx,ax,ay-5,s.progress/s.total);
            }
        }
    }
    v.cooks.forEach((cook,index)=>{
        const player=v.players.find(p=>p.id===cook.id);
        if(!player)return;
        const [x,y]=point(cook.x,1.24,cook.y);
        const carry=v.items.find(item=>item.place.kind==='held'&&item.place.cook===cook.id);
        const cargo=carry?.ingredient??carry?.container??carry?.kind;
        chip(ctx,x,y,String(player.botSeat??player.seat)+(cargo?' · '+title(cargo):''),colourFor(v,index),'#211810',17);
        if(cook.targetTile!==null&&!player.bot){
            const t=cook.targetTile, tx=t%v.level.width, tz=Math.floor(t/v.level.width);
            ctx.strokeStyle=colourFor(v,index);ctx.lineWidth=4;ctx.beginPath();
            [[.05,.05],[.95,.05],[.95,.95],[.05,.95]].forEach(([a,b],j)=>{
                const [sx,sy]=point(tx+a,.60,tz+b);if(j===0)ctx.moveTo(sx,sy);else ctx.lineTo(sx,sy);
            });
            ctx.closePath();ctx.stroke();
        }
    });
}
export function stage(root,detail='full') {
    const panel=document.createElement('section');panel.className='full-kitchen';panel.dataset.fullStage='true';
    panel.innerHTML='<header><div class="shift-title"><strong>Zi char full house</strong><span></span></div><div class="shift-tickets" aria-label="Orders"></div><div class="shift-totals"></div></header><div class="shift-world"><canvas aria-label="Live 3D kitchen"></canvas><canvas aria-hidden="true"></canvas></div><footer></footer>';
    root.append(panel);
    const [world,labels]=panel.querySelectorAll('canvas');
    world.width=detail==='half'?960:1920;world.height=detail==='half'?450:900;
    labels.width=1920;labels.height=900;
    const ctx=labels.getContext('2d'), draw=kitchen(world),sound=createKitchenSound();
    const tickets=panel.querySelector('.shift-tickets'), totals=panel.querySelector('.shift-totals'), foot=panel.querySelector('footer'), time=panel.querySelector('.shift-title span');
    let signature='', lastTick=-1;
    function update(v,options={}) {
        if(lastTick===v.tick)return;
        lastTick=v.tick;panel.dataset.tick=String(v.tick);
        panel.currentView=v;
        draw(v);marks(ctx,labels,v);sound(v,options.sound,options.soundHistory);
        const k=v.kitchens[0];if(!k)return;
        const key=k.orders.map(o=>o.id+'-'+o.dish).join('/');
        if(signature!==key){
            signature=key;tickets.replaceChildren();
            for(const o of k.orders.slice(0,6)){
                const card=document.createElement('article'),name=document.createElement('strong'),bar=document.createElement('progress');
                name.textContent=recipes.get(o.dish)?.name??o.dish;
                const dish=picture('icon-'+o.dish,'');dish.className='ticket-dish';
                const ingredients=document.createElement('span');ingredients.className='ticket-ingredients';
                for(const {ingredient} of recipes.get(o.dish)?.ingredients??[]){
                    const id=ingredient==='drink'?'kopi':ingredient;
                    ingredients.append(picture('item-'+id+'-raw',ingredient));
                }
                bar.setAttribute('aria-label',name.textContent+' time remaining');
                card.append(dish,name,ingredients,bar);tickets.append(card);
            }
        }
        [...tickets.children].forEach((el,i)=>{
            const o=k.orders[i];el.lastChild.max=o.total;el.lastChild.value=o.remaining;
            el.classList.toggle('urgent',o.warning||o.remaining/o.total<.25);
        });
        time.textContent=clock(v.timer.remaining)+' remaining';
        totals.textContent='Score '+k.score+'   ·   '+k.stars+' ★';
        const order=k.orders.reduce((best,o)=>!best||o.remaining<best.remaining?o:best,null);
        const r=order&&recipes.get(order.dish);
        const route=r?r.name+'   /   '+routes.get(r.id):'Waiting for the next ticket';
        foot.textContent=options.keyboard ? (route+(options.clue?'   ·   '+options.clue:'')).replaceAll('✕','Space').replaceAll('○','E') : route;
    }
    return {update,destroy(){draw.destroy();panel.remove();}};
}
