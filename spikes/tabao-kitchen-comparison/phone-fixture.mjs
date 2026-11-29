import '../../tools/perf/hooks.mjs';
import {Harness} from '../../tools/uat/harness.ts';
import {joinPhones,chooseLevel,stick} from '../../uat/slices/T-17-one-level.mjs';
import {tvAction} from '../../tools/uat/tv-select.ts';
import {readyPhones} from '../../tools/uat/cook-picker.ts';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

export async function unlockFestival(phone, passcode) {
    await phone.getByRole('button',{name:'Unlock Festival cooks',exact:true}).click();
    await phone.getByLabel('Festival passcode').fill(passcode);
    await phone.getByRole('button',{name:'Unlock for everyone',exact:true}).click();
}

export async function highlightCook(phone, moves) {
    for (const [x,y,name] of moves) {
        await stick(phone,x,y,()=>phone.getByText(name+' · ○ to take',{exact:true}).waitFor({timeout:5000}));
    }
}

export async function phoneShift(browser,origin,festivalPass){
    const h=new Harness(browser,origin,await mkdtemp(join(tmpdir(),'kitchen-phone-')),'mobile',1,{});
    h.nativeHostClock=true;
    await h.init();
    // Exercise the old shared link too. It must open the pairing lobby.
    await h.host.route(origin+'/host',r=>r.fulfill({status:302,headers:{location:'/kitchen-comparison.html?shift=1'}}));
    await h.createRoom();
    const page=h.host;
    await page.keyboard.press('KeyJ');
    await page.keyboard.press('Enter');
    const phone=(await joinPhones(h,1))[0];
    await phone.locator('[data-part="console-menu-choose"] button').click();
    await page.locator('[data-game="tabao-rush"][data-focused="true"]').waitFor();
    await tvAction(h,phone,'Select');await tvAction(h,phone,'Start');
    await chooseLevel(h,phone,7);
    if(festivalPass){
        await unlockFestival(phone,festivalPass);
        await page.getByText('Jun',{exact:true}).first().waitFor();
        await highlightCook(phone,[[0,1,'Bun'],[0,1,'Mei'],[1,0,'Nur'],[1,0,'Kavi'],[1,0,'Jun']]);
    }
    await readyPhones([phone],page);
    const field=page.locator('[data-full-stage]'),skip=phone.getByRole('button',{name:'Skip tutorial',exact:true});
    await Promise.race([skip.waitFor(),field.waitFor()]);
    if(await skip.isVisible())await skip.click();
    await field.waitFor();
    assert.equal(await field.evaluate(n=>n.currentView.players.filter(p=>!p.bot).length),1);
    const position=()=>field.evaluate(n=>{const c=n.currentView.cooks[0];return [c.x,c.y,c.dashReadyAt];});
    const before=await position();
    await page.keyboard.down('KeyD');await page.keyboard.press('KeyQ');await page.waitForTimeout(150);
    await page.keyboard.up('KeyD');await page.keyboard.press('Escape');
    assert.deepEqual(await position(),before,'TV keys must not move or dash the phone cook');
    assert.equal(await page.locator('.host-pause:not([inert])').count(),0);
    const button=id=>phone.locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="'+id+'"] button');
    const steer=(x,y,predicate,arg)=>stick(phone,x,y,()=>page.waitForFunction(predicate,arg,{timeout:5000}));
    return {page,field,phone,button,steer};
}
