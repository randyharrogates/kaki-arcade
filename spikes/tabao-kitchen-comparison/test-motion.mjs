import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {phoneShift} from './phone-fixture.mjs';

const out=new URL('../../uat/evidence/T-86-kitchen-comparison/mobile-motion/',import.meta.url);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']});
try{
    const {page,field}=await phoneShift(browser,process.argv[2]);
    const results=await field.evaluate(async(node,path)=>{
        const {kitchen}=await import(path+'kitchen.js');
        const {stage}=await import(path+'stage.js');
        const {motionHistory}=await import(path+'kitchen-motion.js');
        const base=node.currentView, w=base.level.width;
        const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=900;
        const draw=kitchen(canvas);
        const labels=['Laksa simmer / noodles','Pour and fill','Spread kaya','Cup settle / lift set','Dash with bowl','Throw and catch','Wok fold','Chopping contact','Plate slide'];
        const sheet=document.createElement('canvas');sheet.width=950;sheet.height=labels.length*157;
        const ctx=sheet.getContext('2d');ctx.fillStyle='#352a24';ctx.fillRect(0,0,sheet.width,sheet.height);
        const raw=(id,ingredient)=>({id,ingredient,kind:'raw',processes:[]});
        const broth={...raw(700,'laksa-broth'),kind:'cooked',processes:['pot']};
        const noodles={...raw(701,'noodles'),kind:'cooked',processes:['pot']};
        const bread={...raw(702,'bread'),kind:'cooked',processes:['grill']};
        const cup={id:703,container:'cup',kind:'dish',contents:[{...raw(707,'kopi'),kind:'cooked',processes:['drinks']}]};
        const plate={id:704,kind:'dish',container:'plate',contents:[bread]};
        const bowl={id:705,kind:'plate',container:'bowl',contents:[]};
        const served={...plate,contents:[{...bread,processes:['grill','spread']}],cup};
        let final, servedFrame;
        for(const [row,name] of labels.entries()){
            const type=['pot','plating','plating','plating','chop','chop','wok','chop','serving'][row];
            const st=base.stations.find(s=>s.type===type),tile=st.tile;
            const x=tile%w+.5,z=Math.floor(tile/w)+.5;
            const side=z>3?-1:1, dir=side>0?6:2;
            let centreX=x,centreZ=z+side*.26;
            const time=[1,5,11,20,29];
            for(const [col,tick] of time.entries()){
                let stationFood=null,working=false,events=[],services=[];
                const c={...base.cooks[0],x,y:z+side*.82,facing:dir,targetTile:tile,vx:0,vy:0};
                const players=[...base.players],cooks=[c],items=[];
                const held=(food,who=c)=>items.push({...food,place:{kind:'held',cook:who.id}});
                let work=tick*5;
                if(row===0){stationFood={...broth,contents:tick>=11?[noodles]:[]};work=tick<5?6:180;}
                if(row===1){stationFood=tick<5?bowl:{...bowl,kind:'dish',contents:[broth,noodles]};if(tick<5)held({...broth,contents:[noodles]});}
                if(row===2){working=true;stationFood=tick<29?plate:served;work=tick*6;}
                if(row===3){if(tick<20)stationFood=tick<5?plate:served;else held(served);}
                if(row===4){c.targetTile=null;c.facing=0;c.x=4+(tick>=5?1:0);c.y=2.7;centreX=4.55;centreZ=2.7;
                    if(tick>=5)c.dashReadyAt=64;held({...bowl,kind:'dish',contents:[broth,noodles]});}
                if(row===5){c.x=4;c.y=2.6;c.facing=0;c.targetTile=null;centreX=4.8;centreZ=2.6;
                    const other={...c,id:'catcher',x:5.65,facing:4};cooks.push(other);players.push({...players[0],id:other.id,seat:2});
                    const fruit=raw(711,'pineapple');
                    if(tick===1)held(fruit);
                    else if(tick<20)items.push({...fruit,place:{kind:'flight',thrower:c.id,startStep:4,duration:18,start:{x:4.45,y:2.6},end:{x:5.4,y:2.6}}});
                    else held(fruit,other);
                }
                if(row===6){stationFood={...raw(710,'kway-teow'),kind:'chopped',processes:['chop']};working=tick>1;}
                if(row===7){stationFood={...raw(712,'cucumber'),kind:tick===29?'chopped':'raw'};working=tick<29;}
                if(row===8){
                    if(tick<5)held(served);
                    if(tick===5){events=[{type:'served',order:800,dish:'kaya-toast',kitchen:base.kitchens[0].id,cook:c.id,seat:1,step:4}];
                        services=[{type:'served',dish:'kaya-toast',cook:c.id,counter:tile,step:4}];}
                    // The pass is on the right edge, with its aisle to the left.
                    c.x=x-.8;c.y=z;c.facing=0;centreX=x-.30;centreZ=z;
                }
                if(stationFood){stationFood={...stationFood,place:{kind:'counter',tile}};items.push(stationFood);}
                const view={...base,tick,cooks,players,items,orderEvents:events,serviceEvents:services,stations:base.stations.map(s=>s.tile===tile?
                    {...s,contents:stationFood,worker:working?1:null,progress:work,total:180,status:work>=180?'done':'working'}:s)};
                draw(view);
                if(row===8&&col===0)final=view;
                if(row===8&&col===1)servedFrame=view;
                const dz=centreZ-base.level.height/2+.6,h=.59,f=1.52/w*960/(1-(dz*.66913+h*.74314)/14);
                const px=960+(centreX-w/2)*f,py=450-(h*.66913-dz*.74314-.20)*f;
                const wide=row===5||row===4?243:160;
                ctx.drawImage(canvas,px-wide/2,py-62,wide,wide*.69,col*190,row*157+24,190,131);
            }
            ctx.fillStyle='white';ctx.font='16px sans-serif';ctx.fillText(name,8,row*157+18);
        }
        draw.destroy();
        const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:9999';document.body.append(host);
        const ui=stage(host), k=base.kitchens[0], order={...k.orders[0],id:800,dish:'kaya-toast'};
        ui.update({...final,kitchens:[{...k,orders:[order,{...order,id:801}]}]});
        ui.update({...servedFrame,kitchens:[{...k,orders:[{...order,id:801}]}]});
        const stamp=host.querySelector('.ticket-stamp');
        if(!stamp||host.querySelector('header [data-order="800"]')||!host.querySelector('header [data-order="801"]'))throw Error('Incorrect ticket exit');
        const history=motionHistory();
        const source={...final,kitchens:[{...k,completed:0,expired:0,orders:[order,{...order,id:801}]}]};
        history.update(source,false);
        const after={...servedFrame,orderEvents:[],serviceEvents:[],kitchens:[{...k,completed:1,expired:0,orders:[{...order,id:801}]}]};
        if(history.update(after,false)[0]?.order!==800||!history.servings.size)throw Error('Missed service between publications');
        if(history.update({...after,tick:10,kitchens:[{...k,completed:1,expired:1,orders:[]}]},false).length)throw Error('Stamped expired order');
        const gift={...served,place:{kind:'held',cook:final.cooks[0].id}};
        history.update({...source,tick:20,items:[gift]},false);
        history.update({...source,tick:22,items:[{...gift,place:{kind:'held',cook:'receiver'}}]},false);
        if(!history.clips.has('release'+gift.place.cook)||!history.clips.has('carry'+gift.id))throw Error('Missed close catch');
        const counter=final.stations.find(s=>s.type==='plating');
        history.update({...source,tick:40,items:[gift]},false);
        history.update({...source,tick:42,stations:[{...counter,contents:gift}],items:[{...gift,place:{kind:'counter',tile:counter.tile}}]},false);
        if(history.clips.has('cup'+gift.id))throw Error('Reassembled finished set');
        for(const animation of host.querySelector('.served-ticket').getAnimations({subtree:true})){animation.pause();animation.currentTime=120;}
        return {pixels:sheet.toDataURL().split(',')[1],stamp:stamp.textContent};
    },'/@fs'+new URL('./',import.meta.url).pathname);
    assert.equal(results.stamp,'Served');
    await writeFile(new URL('action-frames.png',out),Buffer.from(results.pixels,'base64'));
    const ticket=page.locator('.served-ticket').last();
    await ticket.screenshot({path:new URL('served-ticket.png',out).pathname,animations:'allow'});
    await ticket.evaluate(n=>n.getAnimations({subtree:true}).forEach(a=>a.play()));
    await page.waitForFunction(()=>!document.querySelector('.ticket-stamp'));
    console.log('Nine action sequences and exact served ticket verified');
}finally{await browser.close();}
