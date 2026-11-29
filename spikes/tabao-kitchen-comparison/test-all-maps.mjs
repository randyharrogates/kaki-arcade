import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, sep } from 'node:path';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

const root=new URL('../../',import.meta.url).pathname;
const output=process.env.KITCHEN_MAP_OUTPUT ? pathToFileURL(resolve(process.env.KITCHEN_MAP_OUTPUT)+sep) : new URL('../../uat/evidence/T-86-kitchen-comparison/3d-only-maps/',import.meta.url);
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']});
try{
    const page=await browser.newPage({viewport:{width:1200,height:675}});
    const legacyDownloads=[];
    page.on('request',request=>{
        if (/tabao-rush-(?:cook-body|cook-heads|level-).*\.webp(?:$|\?)/.test(request.url())) legacyDownloads.push(request.url());
    });
    await page.addInitScript(()=>{
        const proto=WebGL2RenderingContext.prototype;
        const original=proto.drawElements;
        proto.drawElements=function(...args){
            if(this.canvas.getAttribute('aria-label')==='Live 3D kitchen')this.canvas.dataset.cookDraws=String(1+Number(this.canvas.dataset.cookDraws??0));
            return original.apply(this,args);
        };
    });
    await page.goto(process.argv[2]+'/host');
    const names=await page.evaluate(async root=>{
        const load=path=>import('/@fs'+root+path);
        const {sessionRegistrations}=await load('apps/web/src/game-registry.ts');
        const screen=await sessionRegistrations['tabao-rush'].screen();
        const {LEVELS,ARENAS}=await load('games/tabao-rush/src/levels/catalogue.ts');
        const {loadLevel}=await load('games/tabao-rush/src/levels/loader.ts');
        const {tutorialKitchen}=await load('games/tabao-rush/src/rules/tutorial.ts');
        const {tabaoRush}=await load('games/tabao-rush/src/rules/game.ts');
        const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:99999';document.body.append(host);
        const maps=[null,...LEVELS,...ARENAS];
        const players=[0,1].map(team=>({id:'seat-'+(team+1),name:'Cook '+(team+1),seat:team+1,team,colour:'seat-'+(team+1)}));
        let instance,provider;
        window.inspectMap=async i=>{
            const def=maps[i],teams=def?.kitchens.length===2;
            const {state,problems}=loadLevel(def??LEVELS[0],5,teams?players:players.map(({team,...p})=>p));
            if(!state)throw Error(problems.join(', '));
            const view=tabaoRush.publicView(def?{...state,phase:'play'}:tutorialKitchen({...state,tutorial:{step:1}}));
            const options={view,width:1200,height:675,contentBounds:p=>{provider=p;}};
            if(instance)instance.update(options);else instance=screen.mount(host,options);
            await instance.ready;
            const panel=host.querySelector('.full-kitchen');
            if(panel?.currentView!==view || host.querySelectorAll('.full-kitchen').length!==1)throw Error('Stage mount '+i);
            if(!Number(panel.querySelector('canvas').dataset.cookDraws))throw Error('Missing skinned 3D cook draw on '+i);
            if(panel.querySelector('.shift-title strong').textContent!==view.level.name)throw Error('Map name '+i);
            if(!provider?.().length)throw Error('No room chip bounds');
            if(!def && !panel.querySelector('footer').textContent.includes('Chop'))throw Error('Tutorial prompt');
            if(teams){
                for(const k of view.kitchens){
                    const q=panel.querySelector('[data-kitchen="'+k.id+'"]');
                    if(!q||q.querySelectorAll('article').length!==k.orders.length)throw Error('Missing team queue '+k.id);
                }
                // Matching IDs and dishes across kitchens must remove only the served team's ticket.
                const [red,blue]=view.kitchens,order={...red.orders[0],id:170,dish:'chicken-rice',total:900,remaining:800};
                instance.update({...options,view:{...view,tick:1,kitchens:[red,blue].map(k=>({...k,orders:[order]}))}});
                instance.update({...options,view:{...view,tick:2,kitchens:[{...red,orders:[order]},{...blue,completed:1,orders:[]}],
                    orderEvents:[{type:'served',step:1,kitchen:blue.id,order:170,dish:order.dish,cook:players[1].id}]}});
                if(!panel.querySelector('[data-kitchen="team-0"] [data-order="170"]') || panel.querySelector('[data-kitchen="team-1"] [data-order="170"]') || !panel.querySelector('.ticket-stamp'))throw Error('Cross-team receipt');
                instance.update({...options,view:{...view,tick:30}});
                await new Promise(resolve=>setTimeout(resolve,550));
            }
            await Promise.all([...panel.querySelectorAll('img')].map(img=>img.decode()));
        };
        return maps.map(d=>d?.name??'Tutorial');
    },root);
    const shots=[];
    for(const [i,name] of names.entries()){
        await page.evaluate(i=>window.inspectMap(i),i);
        shots.push((await page.screenshot()).toString('base64'));
        console.log(name);
    }
    assert.equal(shots.length,12);
    assert.deepEqual(legacyDownloads,[]);
    const sheet=await browser.newPage({viewport:{width:1440,height:1080}});
    await sheet.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(3,1fr)">'+shots.map(s=>'<img style="width:480px;height:270px" src="data:image/png;base64,'+s+'">').join(''));
    await sheet.screenshot({path:new URL('catalogue.jpg',output).pathname});
}finally{await browser.close();}
