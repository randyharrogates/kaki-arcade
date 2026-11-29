import { clientRectToBoard } from '../../packages/ui/src/board.ts';
import { createAcceptanceGrid } from '../../games/tabao-rush/host/station-glow.ts';
import { kitchen } from './kitchen.js';
import { colourFor,lunchRushStep } from '../../games/tabao-rush/host/view-model.ts';
import { stationName } from '../../games/tabao-rush/host/station-hints.ts';
import { routeChips } from '../../games/tabao-rush/host/text.ts';
import { RECIPES, assemblyAction, checkRecipe } from '../../games/tabao-rush/src/rules/recipes.ts';
import { createKitchenSound } from '../../games/tabao-rush/host/sound.ts';

import { TROLLEY_WARNING,TROLLEY_CADENCE } from '../../games/tabao-rush/src/rules/trolley.ts';
import { TUTORIAL_CHECKLIST,TUTORIAL_STEPS,TUTORIAL_TARGETS } from '../../games/tabao-rush/src/rules/tutorial.ts';
import { teamTheme } from '../../games/tabao-rush/host/versus-model.ts';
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
function marks(ctx,canvas,v,accepted) {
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
        if(s.type==='plating' && s.contents?.container==='plate' && s.contents.contents?.some(f=>f.ingredient==='bread') && !s.fire && !s.rejection){
            const plate=s.contents, recipe=checkRecipe(plate);
            const hint=assemblyAction(plate)?.action==='spread'?'Spread kaya':!plate.cup?'Add filled cup':('dish' in recipe?'Lift whole plate':'Check ingredients');
            chip(ctx,ax,ay-19,hint,'#355c49','white',15);
        }
        if(s.fire||s.warning||s.status==='burnt'||s.rejection){
            const label=s.fire?'FIRE':s.warning?'Collect now':s.rejection?title(s.rejection.code):'Burnt';
            chip(ctx,ax,ay,label,danger,'white',16);
        } else if(s.contents&&s.total>0) {
            if(s.status==='done'){
                const broth=s.type==='pot'&&s.contents.ingredient==='laksa-broth';
                const next=broth?(s.contents.contents?.length?'Take laksa':'Add raw noodles'):'Ready';
                chip(ctx,ax,ay,next,'#355c49','white',15);
            }
            else {
                gauge(ctx,ax,ay-5,s.progress/s.total);
            }
        }
    }
    for(const twist of v.level.twists??[]){
        if(!v.versus || twist.kind==='pass-counter')continue;
        for(const [index,tile] of (twist.tiles??[]).entries()){
            const pantry=twist.kind==='shared-pantry';
            const [px,py]=point(tile%v.level.width+.5,pantry?.47:.75,Math.floor(tile/v.level.width)+(pantry?.93:.5));
            const label=twist.kind==='shared-pantry'?(index===0?title(twist.ingredient)+' '+(v.pantry?.ingredient??0):'Plates '+(v.pantry?.plates??0)):
                twist.kind==='gold-order'?(v.gold?.dish?'Gold · '+title(v.gold.dish):'Gold order'):
                twist.kind==='trade-across'?'Trade':twist.kind==='sabo'?'Sabo':'';
            if(label)chip(ctx,px,py,label,ink,paper,15);
        }
    }
    if(v.tutorial){
        const tile=TUTORIAL_TARGETS[v.tutorial.step];
        if(tile!==undefined){
            const targets=v.tutorial.step===1||v.tutorial.step===4?v.stations.filter(s=>s.type==='chop').map(s=>s.tile):[tile];
            ctx.strokeStyle='#ffcc53';ctx.lineWidth=5;
            for(const t of targets){
                ctx.beginPath();[[.04,.04],[.96,.04],[.96,.96],[.04,.96]].forEach(([u,w],index)=>{
                    const [px,py]=point(t%v.level.width+u,.62,Math.floor(t/v.level.width)+w);
                    if(index===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
                });ctx.closePath();ctx.stroke();
            }
            const [px,py]=point(tile%v.level.width+.5,1.18,Math.floor(tile/v.level.width)+.5);
            chip(ctx,px,py,'▼ '+TUTORIAL_STEPS[v.tutorial.step].title,'#355c49','white',19);
        }
    }
    // Display all accepting destinations, including shared ones. Each number identifies its cook.
    v.stations.forEach((station,si)=>{
        const seats=[];
        v.cooks.forEach((cook,ci)=>{
            if(!accepted[si*8+ci])return;
            const player=v.players.find(p=>p.id===cook.id);
            if(player)seats.push({number:player.botSeat??player.seat,colour:colourFor(v,ci)});
        });
        if(!seats.length)return;
        const tx=station.tile%v.level.width,tz=Math.floor(station.tile/v.level.width);
        ctx.strokeStyle=seats.length===1?seats[0].colour:paper;ctx.lineWidth=4;
        ctx.beginPath();
        for(const [u,w] of [[0,0],[0,1],[1,0],[1,1]]){
            const a=.07+.86*u,b=.07+.86*w;
            for(const [j,k,move] of [[a+.17*(1-2*u),b,true],[a,b,false],[a,b+.17*(1-2*w),false]]){
                const [px,py]=point(tx+j,.62,tz+k);if(move)ctx.moveTo(px,py);else ctx.lineTo(px,py);
            }
        }
        ctx.stroke();
        seats.forEach((seat,i)=>{
            const n=Math.min(4,seats.length), [px,py]=point(tx+.5,.74,tz+.42);
            chip(ctx,px+(i%4-(n-1)/2)*19,py+Math.floor(i/4)*19,String(seat.number),seat.colour,ink,14);
        });
    });
    v.cooks.forEach((cook,index)=>{
        const player=v.players.find(p=>p.id===cook.id);
        if(!player)return;
        const [x,y]=point(cook.x,1.53,cook.y);
        const carry=v.items.find(item=>item.place.kind==='held'&&item.place.cook===cook.id);
        const cargo=carry?.ingredient??carry?.container??carry?.kind;
        chip(ctx,x,y,String(player.botSeat??player.seat)+(cargo?' · '+title(cargo):''),colourFor(v,index),'#211810',17);
        if(!player.bot && cook.actions){
            const keys=['✕','○'];
            const prompts=[cook.actions.cross,cook.actions.circle].flatMap((verb,i)=>
                verb && verb!=='nothing'?[keys[i]+' '+verb.replaceAll('-',' ')]:[]);
            if(prompts.length)chip(ctx,x,y-24,prompts.join(' · '),ink,paper,15);
        }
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
    const panel=document.createElement('section');panel.className='full-kitchen';
    panel.innerHTML='<header><div class="shift-title"><strong></strong><span></span></div><div class="shift-queues" aria-label="Orders"></div><div class="shift-totals"></div></header><div class="shift-world"><canvas aria-label="Live 3D kitchen"></canvas><canvas aria-hidden="true"></canvas></div><footer></footer>';
    const [world,labels]=panel.querySelectorAll('canvas');
    world.width=detail==='half'?960:1920;world.height=detail==='half'?450:900;
    labels.width=1920;labels.height=900;
    const ctx=labels.getContext('2d'), draw=kitchen(world),sound=createKitchenSound();
    root.append(panel);
    const queues=panel.querySelector('.shift-queues'), totals=panel.querySelector('.shift-totals'), foot=panel.querySelector('footer'), time=panel.querySelector('.shift-title span');
    const exits=document.createElement('div');exits.className='ticket-exits shift-tickets';panel.append(exits);
    let acceptance;
    const rows=new Map();
    let lastTick=-1,registerBounds,boundsKey;
    function measureBounds(){
        const rect=labels.getBoundingClientRect(),level=panel.currentView.level,project=projection(labels,level);
        const corners=[0,level.width].flatMap(x=>[0,level.height].flatMap(z=>[-.2,1.65].map(y=>project(x,y,z))));
        const xs=corners.map(p=>rect.left+p[0]*rect.width/labels.width),ys=corners.map(p=>rect.top+p[1]*rect.height/labels.height);
        const boxes=[{x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)}];
        for(const el of panel.querySelectorAll('.shift-title,.shift-queue>strong,.shift-queue article,.shift-totals,footer,.shift-queues[data-group]')){
            if(el.textContent.trim())boxes.push(el.getBoundingClientRect());
        }
        return boxes.map(box=>clientRectToBoard(box,innerWidth,innerHeight));
    }
    function register(options,key){
        if(registerBounds===options.contentBounds && key===boundsKey)return;
        if(registerBounds!==options.contentBounds)registerBounds?.(null);
        registerBounds=options.contentBounds;boundsKey=key;registerBounds?.(measureBounds);
    }
    function update(v,options={},modelsReady=false) {
        if(!modelsReady && lastTick===v.tick && panel.currentView===v)return;
        lastTick=v.tick;panel.dataset.tick=String(v.tick);
        panel.currentView=v;panel.toggleAttribute('data-full-stage',v.phase==='play');
        if(!acceptance)acceptance=createAcceptanceGrid(v.stations.length);
        acceptance.update(v);const served=draw(v);marks(ctx,labels,v,acceptance.accepted);sound(v,options.sound,options.soundHistory);
        panel.querySelector('.shift-title strong').textContent=v.level.name??title(v.level.id);
        panel.dataset.teams=String(!!v.versus);
        if(v.tutorial){
            time.textContent='Step '+(v.tutorial.step+1)+' of '+TUTORIAL_STEPS.length;
            const step=TUTORIAL_STEPS[v.tutorial.step];
            foot.textContent=(step?.instruction??'')+' · Skip at the top of your phone';
            if(step && queues.dataset.group!==String(step.group)){
                queues.dataset.group=String(step.group);
                queues.textContent=TUTORIAL_CHECKLIST.map((label,i)=>(i<step.group?'✓ ':i===step.group?'▶ ':'')+label).join('   ·   ');
            }
            register(options,'tutorial'+v.tutorial.step);
            return;
        }
        const warning=lunchRushStep(v)!==undefined?' · Lunch rush':v.trolley && v.tick>=TROLLEY_WARNING && v.tick<TROLLEY_WARNING+TROLLEY_CADENCE?' · Trolley coming':'';
        time.textContent=clock(v.timer.remaining)+' remaining'+warning;
        const routesByKitchen=[];
        for(const k of v.kitchens){
            const teamIndex=v.level.kitchenIds?.indexOf(k.id)??0;
            const team=v.versus?teamTheme(teamIndex):null;
            let row=rows.get(k.id);
            if(!row){
                const group=document.createElement('section'),score=document.createElement('strong'),tickets=document.createElement('div');
                group.className='shift-queue';group.dataset.kitchen=k.id;tickets.className='shift-tickets';
                if(team){group.style.borderColor=team.colour;group.append(score);}
                group.append(tickets);queues.append(group);row={tickets,score,signature:null};rows.set(k.id,row);
            }
            const {tickets}=row;
            if(team){
                const standing=v.standings?.find(s=>s.team===teamIndex);
                row.score.textContent=team.label+' · '+(standing?.score??k.score)+' · '+k.stars+' ★';
            }
            const key=k.orders.map(o=>o.id+'-'+o.dish).join('/');
            if(row.signature!==key){
                // Keep a visual copy at its original slot while the live order list advances.
                for(const event of served){
                    if(event.kitchen!==k.id)continue;
                    const source=tickets.querySelector('[data-order="'+event.order+'"]');
                    if(!source)continue;
                    const r=source.getBoundingClientRect(), host=panel.getBoundingClientRect();
                    if(!host.width||!host.height)continue;
                    const copy=source.cloneNode(true);
                    copy.removeAttribute('data-order');copy.className='served-ticket';
                    copy.setAttribute('aria-hidden','true');
                    const stamp=document.createElement('b');stamp.textContent='Served';stamp.className='ticket-stamp';
                    copy.append(stamp);
                    Object.assign(copy.style,{left:100*(r.left-host.left)/host.width+'%',top:100*(r.top-host.top)/host.height+'%',
                        width:100*r.width/host.width+'%',height:100*r.height/host.height+'%'});
                    exits.append(copy);
                    copy.addEventListener('animationend',e=>{if(e.target===copy)copy.remove();});
                }
                row.signature=key;tickets.replaceChildren();
                for(const o of k.orders.slice(0,6)){
                    const card=document.createElement('article'),name=document.createElement('strong'),bar=document.createElement('progress');
                    card.dataset.order=String(o.id);name.textContent=recipes.get(o.dish)?.name??o.dish;
                    const dish=picture('icon-'+o.dish,'');dish.className='ticket-dish';
                    const ingredients=document.createElement('span');ingredients.className='ticket-ingredients';
                    for(const {ingredient} of recipes.get(o.dish)?.ingredients??[]){
                        const id=ingredient==='drink'?'kopi':ingredient;
                        ingredients.append(picture('item-'+id+'-raw',ingredient));
                    }
                    bar.setAttribute('aria-label',name.textContent+' time remaining');
                    card.append(dish,name,ingredients);
                    if(o.dish==='laksa'){
                        const help=document.createElement('small');help.className='ticket-method';
                        help.textContent='Soup: broth first. When ready, add raw noodles. Serve in a bowl.';
                        card.append(help);
                    }
                    card.append(bar);tickets.append(card);
                }
            }
            [...tickets.children].forEach((el,i)=>{
                const o=k.orders[i];el.lastChild.max=o.total;el.lastChild.value=o.remaining;
                el.classList.toggle('urgent',o.warning||o.remaining/o.total<.25);
            });
            if(!team)totals.textContent='Score '+k.score+'   ·   '+k.stars+' ★';
            const order=k.orders.reduce((best,o)=>!best||o.remaining<best.remaining?o:best,null);
            const r=order&&recipes.get(order.dish);
            const route=r?r.name+'   /   '+(r.id==='laksa'?'Cook broth at Soup → Add raw noodles when ready → Put laksa in a bowl at Plate → Serve':routes.get(r.id)):'Waiting for the next ticket';
            routesByKitchen.push(team?team.label+' · '+route:route);
        }
        foot.textContent=routesByKitchen.join('     |     ');
        register(options,Array.from(rows.values(),r=>r.signature).join('|')+warning);
    }
    return {prepare:draw.prepare,update,destroy(){registerBounds?.(null);draw.destroy();panel.remove();}};
}
