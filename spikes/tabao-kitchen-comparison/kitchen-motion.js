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
                const giver=previous.cooks.find(c=>c.id===from.cook);
                const origin=giver?heldPosition(old,giver,previous,{clips}):null;
                start('release'+from.cook,view.tick,18,{item:i.id,origin,kind:i.place.kind==='flight'?'throw':'handoff'});
            }
            if(i.place.kind!=='held')continue;
            if(from?.kind==='held'&&from.cook!==i.place.cook){
                const giver=previous.cooks.find(c=>c.id===from.cook);
                if(giver){
                    const receiver=view.cooks.find(c=>c.id===i.place.cook);
                    const fromPoint=heldPosition(old,giver,previous,{clips});
                    const meet=receiver?{x:(giver.x+receiver.x)/2,z:(giver.y+receiver.y)/2,y:.70}:fromPoint;
                    start('carry'+i.id,view.tick,18,{...fromPoint,meet});
                }
            }
            if(from?.kind==='flight' && from.thrower!==i.place.cook){
                const p=flightPose(before.get(i.id),previous.tick,{});
                start('carry'+i.id,view.tick,13,{x:p.x,z:p.y,y:.13+p.release*.4+p.height/TILE});
            }else if(from?.kind==='counter' || from?.kind==='floor'){
                start('carry'+i.id,view.tick,14,{x:from.tile%view.level.width+.5,z:Math.floor(from.tile/view.level.width)+.5,y:from.kind==='floor'?.09:.65,low:from.kind==='floor'});
            }
        }
        for(const cook of view.cooks){
            const old=previous.items.find(i=>i.place.kind==='held' && i.place.cook===cook.id);
            const held=view.items.find(i=>i.place.kind==='held' && i.place.cook===cook.id);
            const tile=previous.cooks.find(c=>c.id===cook.id)?.targetTile;
            if(tile==null)continue;
            const target=view.stations.find(s=>s.tile===tile);
            if(held&&!old&&!clips.has('carry'+held.id)){
                start('carry'+held.id,view.tick,12,{x:tile%view.level.width+.5,z:Math.floor(tile/view.level.width)+.5,y:target?.type==='dish-rack'?.71:.60});
            }
            if(old&&!held&&!clips.has('release'+cook.id)){
                const next=view.items.find(i=>i.id===old.id);
                if(next?.place.kind==='held'||next?.place.kind==='flight')continue;
                start('place'+cook.id,view.tick,16,{cook:cook.id,tile,kind:target?.type??'counter',item:target?.contents?.id});
            }
        }
        for(const s of view.stations){
            const prior=previous.stations.find(p=>p.tile===s.tile);
            if((s.type==='grill' && s.turned && !prior?.turned) || (s.type==='wok' && s.worker!=null)){
                const actor=view.players.find(p=>p.seat===s.worker)?.id;
                if(actor)start('work'+actor,view.tick,16,{cook:actor,tile:s.tile,kind:s.type,item:s.contents?.id});
            }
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
        for(const e of view.serviceEvents??[]){
            if(e.type==='rejected'&&e.step>=previous.tick&&view.tick-e.step<14)
                start('refused'+e.cook,e.step,14,{tile:e.counter});
        }
        for(const e of served){
            if(e.type!=='served'||e.step<previous.tick||view.tick-e.step>=24)continue;
            const id=e.kitchen+'-'+e.order+(e.order===-1?'-'+e.step:'');
            if(servings.has(id))continue;
            const dish=previous.items.find(i=>i.place.kind==='held'&&i.place.cook===e.cook);
            const cook=previous.cooks.find(c=>c.id===e.cook);
            const tile=view.serviceEvents?.find(s=>s.type==='served'&&s.cook===e.cook&&s.step===e.step)?.counter??cook?.targetTile;
            if(dish&&cook&&tile!=null&&(e.order===-1||view.stations.some(s=>s.type==='serving'&&s.tile===tile)))servings.set(id,{dish,cook,tile,origin:heldPosition(dish,cook,previous,{clips}),start:e.step,end:e.step+24});
        }
        previous=view;
        return served;
    }
    return {update,clips,servings};
}
export const progress=(clip,tick)=>Math.max(0,Math.min(1,(tick-clip.start)/(clip.end-clip.start)));
// The first four ticks gather and release from the carrying hand; the
// published flight remains authoritative for catches, collisions and landing.
export function throwGrip(t){
    const keys=[[0,.23,.13,.647],[.14,.12,.19,.71],[.30,.46,.07,.80],[.52,.48,-.02,.76],[1,.09,.19,.59]];
    const i=keys.findIndex(k=>k[0]>=t);
    if(i<=0)return keys[i===0?0:keys.length-1].slice(1);
    const a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0]),v=u*u*(3-2*u);
    return a.slice(1).map((n,k)=>n+(b[k+1]-n)*v);
}
export function heldPosition(i,c,view,history){
    const angle=c.facing*Math.PI/4;
    const vessel=!!i.container || ['dish','dirty-plate','plate'].includes(i.kind);
    const side=vessel?0:.13,forward=vessel?.27:.23;
    const x=c.x+forward*Math.cos(angle)-side*Math.sin(angle),z=c.y+forward*Math.sin(angle)+side*Math.cos(angle);
    const height=vessel?.625:.61;
    const clip=history.clips.get('carry'+i.id);
    const refused=history.clips.get('refused'+c.id);
    if(refused){
        const t=Math.sin(Math.PI*progress(refused,view.tick));
        return {x:x-.11*t*Math.cos(angle),z:z-.11*t*Math.sin(angle),y:height+.08*t};
    }
    if(!clip)return {x,z,y:height};
    const phase=progress(clip,view.tick);
    let start=clip,end={x,z,y:height},u=phase;
    if(clip.meet){
        if(phase<.45){end=clip.meet;u=phase/.45;}
        else{start=clip.meet;u=(phase-.45)/.55;}
    }
    const t=u*u*(3-2*u);
    return {x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t,y:start.y+(end.y-start.y)*t+.03*Math.sin(Math.PI*t)};
}
