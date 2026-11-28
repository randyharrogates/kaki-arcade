// Follow item identities across published snapshots. The simulation still owns all transfers.
import { flightPose, TILE } from '../../games/tabao-rush/host/model.ts';

import { checkRecipe } from '../../games/tabao-rush/src/rules/recipes.ts';

function serviceReceipts(previous,view){
    const events=(view.orderEvents??[]).filter(e=>e.step>=previous.tick);
    const receipts=events.filter(e=>e.type==='served');
    for(const k of view.kitchens){
        const old=previous.kitchens.find(o=>o.id===k.id);
        if(!old)continue;
        let missing=k.completed-old.completed-receipts.filter(e=>e.kitchen===k.id).length;
        for(const o of old.orders){
            if(missing<=0)break;
            if(k.orders.some(next=>next.id===o.id)||events.some(e=>e.kitchen===k.id&&e.order===o.id))continue;
            if(k.expired>old.expired && o.remaining<=view.tick-previous.tick)continue;
            const dish=previous.items.find(i=>i.place.kind==='held' && !view.items.some(n=>n.id===i.id)
                && (!view.versus || previous.cooks.some(c=>c.id===i.place.cook&&c.kitchen===k.id))
                && !receipts.some(e=>e.cook===i.place.cook) && checkRecipe(i).dish===o.dish);
            receipts.push({type:'served',order:o.id,dish:o.dish,kitchen:k.id,step:view.tick,cook:dish?.place.cook});
            missing--;
        }
    }
    return receipts;
}

export function motionHistory(){
    let previous;
    const clips=new Map(), servings=new Map();
    function start(key,tick,duration,extra={}){
        clips.set(key,{start:tick,end:tick+duration,...extra});
    }
    function update(view,reduced){
        if(!previous || previous.level.id!==view.level.id || view.tick<previous.tick){
            clips.clear();servings.clear();previous=view;return [];
        }
        if(previous.tick===view.tick)return [];
        const served=serviceReceipts(previous,view);
        if(reduced){clips.clear();servings.clear();previous=view;return served;}
        for(const [key,clip] of clips)if(view.tick>=clip.end)clips.delete(key);
        for(const [key,clip] of servings)if(view.tick>=clip.end)servings.delete(key);
        const before=new Map(previous.items.map(i=>[i.id,i]));
        for(const i of view.items){
            const old=before.get(i.id), from=old?.place;
            if(from?.kind==='held' && (i.place.kind==='flight'||(i.place.kind==='held'&&i.place.cook!==from.cook))){
                start('release'+from.cook,view.tick,14);
            }
            if(i.place.kind!=='held')continue;
            if(from?.kind==='held'&&from.cook!==i.place.cook){
                const giver=previous.cooks.find(c=>c.id===from.cook);
                if(giver)start('carry'+i.id,view.tick,13,heldPosition(old,giver,previous,{clips}));
            }
            if(from?.kind==='flight' && from.thrower!==i.place.cook){
                const p=flightPose(before.get(i.id),previous.tick,{});
                start('carry'+i.id,view.tick,13,{x:p.x,z:p.y,y:.13+p.release*.4+p.height/TILE});
            }else if(from?.kind==='counter' && i.cup){
                start('carry'+i.id,view.tick,14,{x:from.tile%view.level.width+.5,z:Math.floor(from.tile/view.level.width)+.5,y:.65});
            }
        }
        for(const s of view.stations){
            const now=s.contents;
            if(!now)continue;
            const old=before.get(now.id);
            if(now.cup && old && now.cup.id!==old.cup?.id)start('cup'+now.id,view.tick,15);
            const was=old?.id===now.id?old.contents:undefined;
            if(now.container==='bowl' && now.contents?.some(f=>f.ingredient==='laksa-broth') && !was?.some(f=>f.ingredient==='laksa-broth')){
                const broth=now.contents.find(f=>f.ingredient==='laksa-broth');
                const cook=before.get(broth.id)?.place;
                if(cook?.kind==='held')start('pour'+now.id,view.tick,23,{cook:cook.cook,tile:s.tile});
            }
            if(old && now.contents?.some(f=>f.ingredient==='noodles') && !was?.some(f=>f.ingredient==='noodles') &&
                (s.type==='pot'||now.container==='bowl'))start('noodles'+now.id,view.tick,16);
        }
        for(const e of served){
            if(e.type!=='served'||e.step<previous.tick||view.tick-e.step>=24)continue;
            const id=e.kitchen+'-'+e.order;
            if(servings.has(id))continue;
            const dish=previous.items.find(i=>i.place.kind==='held'&&i.place.cook===e.cook);
            const cook=previous.cooks.find(c=>c.id===e.cook);
            const tile=view.serviceEvents?.find(s=>s.type==='served'&&s.cook===e.cook&&s.step===e.step)?.counter??cook?.targetTile;
            if(dish&&cook&&view.stations.some(s=>s.type==='serving'&&s.tile===tile))servings.set(id,{dish,cook,tile,start:e.step,end:e.step+24});
        }
        previous=view;
        return served;
    }
    return {update,clips,servings};
}
export const progress=(clip,tick)=>Math.max(0,Math.min(1,(tick-clip.start)/(clip.end-clip.start)));
export function heldPosition(i,c,view,history){
    const angle=c.facing*Math.PI/4;
    const x=c.x+.39*Math.cos(angle),z=c.y+.39*Math.sin(angle);
    const clip=history.clips.get('carry'+i.id);
    if(!clip)return {x,z,y:.48};
    const t=1-(1-progress(clip,view.tick))**2;
    return {x:clip.x+(x-clip.x)*t,z:clip.z+(z-clip.z)*t,y:clip.y+(.48-clip.y)*t+.09*Math.sin(Math.PI*t)};
}
