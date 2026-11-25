import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { VNode } from 'preact';
import { tvType, space, lineHeight } from '@kaki/ui';
import { RoomCode } from './room-code';
import { adaptiveCorner } from './room-code-layout';
import { roomSlot } from '../../../games/tabao-rush/host/card-layout';
import { showsJoinAddress } from '../../../games/tabao-rush/host/join-address';
import { kitchenFit } from '../../../games/tabao-rush/host/content-bounds';
import { plaqueTypeLayout, rejectionTypeSize, seatTypeSize } from '../../../games/tabao-rush/host/type-layout';
vi.mock('preact/hooks',()=>({
  useState:(initial:unknown)=>[initial===null?adaptiveCorner([]):typeof initial==='function'?(initial as ()=>unknown)():initial,vi.fn()],
  useRef:()=>({current:null}),useEffect:vi.fn(),useLayoutEffect:vi.fn(),
}));
const css=(path:string)=>readFileSync(path,'utf8');
it('NFR-A11Y required DOM and kitchen text is at least 34 per 1080 lines at both window sizes and camera fits',()=>{
  const sheets={
    cook:css('games/tabao-rush/host/cook-picker.css'),setup:css('apps/web/src/style.css'),
    choices:css('apps/web/src/game-setup.css'),removal:css('apps/web/src/remove-player.css'),
    settings:css('apps/web/src/settings-screen.css'),code:css('apps/web/src/room-code.css'),
  };
  const required:[string,string][]=[
    ['cook','tr-cook-hint'],['cook','tr-cook-taken'],['cook','tr-cook-person'],['cook','tr-cook-team'],
    ['setup','game-metadata p'],['setup','picker-players li'],['setup','picker-players .seat-number'],
    ['choices','setup-mirror-problem'],['choices','tv-setting-choices'],
    ['removal','lobby .seat-content .connection'],['removal','lobby .remove-confirm'],['settings','settings-preview p'],['code','room-code-chip strong'],['code','room-code-chip span'],
  ];
  for(const [sheet,selector] of required){
    const rules=[...sheets[sheet as keyof typeof sheets].matchAll(/([^{}]+)\{([^{}]+)\}/g)].filter(m=>m[1]?.includes('.'+selector)&&/font(?:-size)?:/.test(m[2]??''));
    const last=rules.at(-1)?.[2]??'';
    expect(last,selector).toContain('--ka-type-34');
    expect(last,selector).not.toContain('--ka-type-21');
    const token=/--ka-type-(\d+)/.exec(last)?.[1];
    const size=Number(token);
    for(const height of [1080,720])expect(Math.ceil(size*height/1080)*1080/height,selector).toBeGreaterThanOrEqual(34);
  }
  for(const versus of [false,true])for(const height of [1080,720]){
    const fit=kitchenFit(versus?15:11,6,versus).scale;
    // Name paint consumes plaqueTypeLayout; rejection and seat paint consume their role sizes.
    const roles={...Object.fromEntries(['station','ingredient','counter','trolley','twist'].map(role=>[role,plaqueTypeLayout(fit).size])),rejection:rejectionTypeSize(fit),seat:seatTypeSize(fit)};
    for(const [role,size] of Object.entries(roles))expect(size*fit*(height/1080)*1080/height,role).toBeGreaterThanOrEqual(34);
  }
  const captions=[
    {path:'apps/web/src/settings-screen.css',selector:'.settings-meter',reason:'Optional audio-level caption; the setting value is shown separately.'},
    {path:'apps/web/src/unsupported.css',selector:'.unsupported .unsupported-details',reason:'Optional missing-feature diagnostic for support; the browser action is body text.'},
    {path:'games/rabakz/host/screen.css',selector:'.rz-photo-credit',reason:'Photographer attribution; not needed to answer the question.'},
  ];
  for(const caption of captions){
    const rule=[...css(caption.path).replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]+)\}/g)].find(m=>m[1]?.trim()===caption.selector&&/font(?:-size)?:/.test(m[2]??''));
    expect(rule?.[2],caption.reason).toContain('--ka-type-21');
  }
  expect(sheets.settings).toContain('.settings-meter { font-size: var(--ka-type-21); }');
  expect(sheets.settings).not.toContain('.settings-preview p, .settings-meter');
});
it.each([1920,1280])('PLAT-034 grouped code-only play chip respects the unchanged room reservation at %i',width=>{
  const displays={get:()=>({gameId:'tabao-rush',Screen:()=>null,view:{phase:'play'}})} as unknown as Parameters<typeof RoomCode>[0]['displays'];
  const tree=RoomCode({displays,codeGroups:['ABCD','EFGH'],joinLink:'http://127.0.0.1:6950/play',playing:true});
  const aside=(tree?.props as {children:VNode}).children;
  const strong=(aside.props as {children:VNode}).children;
  expect(strong.props).toMatchObject({children:'ABCD EFGH'});
  const box=roomSlot(false),scale=width/1920;
  expect(box).toMatchObject({width:301,height:89});
  expect((tvType.body*lineHeight.display+2*space[13])*scale).toBeLessThanOrEqual(box.height*scale);
  expect((9*tvType.body*.6+2*space[13])*scale).toBeLessThanOrEqual(box.width*scale);
});
it('PLAT-034 join address and grouping remain available in shell setup and cook picker without a top bar',()=>{
  for(const phase of ['setup','pick']){
    // Wok Kaki declares its cook picker's join address (X-37; D-489); the shell no longer guesses from the phase name.
    const displays={get:()=>({gameId:'tabao-rush',Screen:Object.assign(()=>null,{showsJoinAddress}),view:{phase}})} as unknown as Parameters<typeof RoomCode>[0]['displays'];
    const tree=RoomCode({displays,codeGroups:['ABCD','EFGH'],joinLink:'http://127.0.0.1:6950/play',playing:phase==='pick',showJoin:phase==='setup'});
    const aside=(tree?.props as {children:VNode}).children;
    const children=(aside.props as {children:VNode[]}).children;
    expect(children[0]?.props).toMatchObject({children:'ABCD EFGH'});
    expect(children[1]?.props).toMatchObject({children:['127.0.0.1:6950','/play']});
  }
  expect(css('apps/web/src/room-code.tsx')).not.toContain('type-join-ribbon');
});
