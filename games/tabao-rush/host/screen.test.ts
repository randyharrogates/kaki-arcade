import { FLOOR_TAG_DEPTH } from './floor-tags';
import { HUD_GOLD } from './content-bounds';
import { cardPosition, scorePopPlacement, coopNoticeSlot, sideNoticeSlot } from './card-layout';
import { cardLayout } from './card-layout';
import type { Item } from '../src/rules/state';
import { readFileSync } from 'node:fs';
import { THEMES } from '../../../packages/ui/src/themes';
import { glyphWidths } from './text-widths.fixture';
import { RECIPE_LABELS } from './view-model';
/* eslint-disable @typescript-eslint/no-empty-function, @typescript-eslint/require-await -- Minimal Pixi/DOM stubs count allocations without a browser. */
/// <reference lib="dom" />
import { required } from '../src/levels/journey.fixture';
import { afterEach, expect, it, vi } from 'vitest';
import ts from 'typescript';
import type * as Pixi from 'pixi.js';
import { fileURLToPath } from 'node:url';
import { loadLevel } from '../src/levels/loader';
import { FULL_KITCHEN } from '../src/levels/catalogue';
import { tabaoRush } from '../src/rules/playing.fixture';
import { projectX, projectY, TILE } from './model';
import type { ContentBounds } from '../../../packages/platform/src/game/presentation';
import type { AssetManifest } from '../../../tools/assets/manifest';
import type { Assets, Packed } from './assets';
import type { View } from './model';
const assetConfig=vi.hoisted(()=>({override:undefined as Assets|undefined}));
const preloadCalls=vi.hoisted(()=>vi.fn());
const preparedTextures=vi.hoisted(()=>({values:[] as unknown[]}));
const apps=vi.hoisted(()=>({stages:[] as {children:{position:{x:number;y:number};scale:{x:number;y:number};children:{zIndex:number;visible:boolean}[]}[]}[]}));
const imageReadback={getImageData:()=>({data:new Uint8ClampedArray(0)}),createImageData:(width:number,height:number)=>({data:new Uint8ClampedArray(width*height*4)})};
const metrics=vi.hoisted(()=>({nodes:0,textures:0,rasters:0,writes:0,sorts:0,encodes:0,uploads:0}));
vi.mock('./tutorial',()=>({TUTORIAL_OFFSET:367,createTutorial:()=>({update(){},destroy(){}})}));
vi.mock('./cook-picker',()=>({createCookPicker:()=>({update(){},destroy(){}})}));
vi.mock('pixi.js/prepare',()=>({}));
vi.mock('pixi.js',()=>{
  class Point{x=0;y=0;set(x:number,y=x){this.x=x;this.y=y;}}
  class Container{
    children:Container[]=[];parent:Container|undefined;position=new Point();scale=new Point();pivot=new Point();zIndex=0;visible=true;alpha=1;sortableChildren=false;
    getBounds():{x:number;y:number;width:number;height:number}{
      const boxes=this.children.filter(c=>c.visible&&c.alpha>0).map(c=>c.getBounds());
      if(!boxes.length)return {x:this.x,y:this.y,width:0,height:0};
      const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
      return {x:x+this.x,y:y+this.y,width:Math.max(...boxes.map(b=>b.x+b.width))-x,height:Math.max(...boxes.map(b=>b.y+b.height))-y};
    }
    get x(){return this.position.x;}get y(){return this.position.y;}
    constructor(){metrics.nodes++;this.children.sort=(...args:Parameters<Container[]['sort']>)=>{metrics.sorts++;return Array.prototype.sort.apply(this.children,args) as Container[];};}
    removeChild(node:Container){this.children.splice(this.children.indexOf(node),1);node.parent=undefined;}
    addChild(...nodes:Container[]){for(const node of nodes){this.children.push(node);node.parent=this;}}
  }
  class Texture{dynamic=false;frame={width:0,height:0};orig={width:0,height:0};source={pixelWidth:89,pixelHeight:89,update(){metrics.uploads++;},resize(width:number,height:number){this.pixelWidth=width;this.pixelHeight=height;}};update(){}constructor(){metrics.textures++;}static from(canvas:{width:number;height:number}){const t=new Texture();t.source.pixelWidth=canvas.width;t.source.pixelHeight=Math.floor(canvas.height);return t;}destroy(){}}
  class Sprite extends Container{override getBounds(){return {x:this.x,y:this.y,width:(this.texture?.source.pixelWidth ?? 0)*(this.scale.x||1),height:(this.texture?.source.pixelHeight ?? 0)*(this.scale.y||1)};}texture:Texture|undefined;tint=0;constructor(texture?:Texture){super();this.texture=texture;}}
  class Application{stage=new Container();canvas={style:{},setAttribute(){}};renderer={prepare:{async upload(textures:unknown[]){preparedTextures.values=textures;}}};async init(){apps.stages.push(this.stage);}stop(){}render(){}destroy(_view?:boolean,options?:{children?:boolean}){if(!options?.children)return;const clear=(node:Container)=>{for(const child of node.children)clear(child);if(node instanceof Sprite)node.texture=null as unknown as Texture;};clear(this.stage);}}
  class Rectangle { constructor(readonly x:number,readonly y:number,readonly width:number,readonly height:number){} }
  return {Container,Texture,Sprite,Application,Rectangle};
});
vi.mock('./assets',async()=>{
  const {Texture}=await import('pixi.js');
  const packed={texture:new Texture(),frame:{rect:[0,0,89,89],trim:[0,0],sourceSize:[89,89],anchor:[0,0],anchors:{root:[0,0],hands:[0,-55],head:[0,-89]},metadata:{handsInFront:true}}};
  return {preload:async(...args:unknown[])=>{preloadCalls(...args);return assetConfig.override ?? ({frames:new Map(['body','head-cap-e','head-cap-e-mask','item-chicken-raw','fire-0'].map(id=>[id,packed])),animations:new Map([['tabao-rush-effects:fire',{fps:1,frames:['fire-0']}],['tabao-rush-cook-body:idle',{action:'idle',fps:1,loop:true,directions:{e:['body']}}],['tabao-rush-cook-body:carry-walk',{action:'carry-walk',fps:1,loop:true,directions:{e:['body']}}]]),divisor:1,destroy(){}});}};
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();assetConfig.override=undefined;});
it('TR-030 continues to atlas preparation after a font failure and propagates an atlas error', async () => {
  const load = vi.fn().mockRejectedValueOnce(new Error('Font unavailable')).mockResolvedValue([]);
  vi.stubGlobal('document', { fonts: { load, ready: Promise.resolve() } });
  preloadCalls.mockImplementationOnce(() => { throw new Error('Atlas unavailable'); });
  const { createScreen } = await import('./screen');
  const options = { view: { phase: 'tutorial' }, width: 1920, height: 1080 };
  await expect(createScreen({} as HTMLElement, options, () => false)).rejects.toThrow('Atlas unavailable');
  expect(load).toHaveBeenCalledTimes(3);
});
it('drives the mounted update through changing cooks, items, station progress and panels without growing render storage (PERF-001)',async()=>{
  const drawn:string[]=[];
  const ctx=new Proxy({fillText:(value:string)=>{drawn.push(value);},measureText:(value:string)=>({width:value.length*8,actualBoundingBoxAscent:25,actualBoundingBoxDescent:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get(target,key){return key in target?target[key as keyof typeof target]:()=>{};}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement(){metrics.rasters++;return {width:0,height:0,getContext:()=>ctx,toDataURL:()=>{metrics.encodes++;return ''}};}});
  vi.stubGlobal('matchMedia',()=>({matches:false}));let render:FrameRequestCallback=()=>{};vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback)=>{render=callback;return 1;});vi.stubGlobal('cancelAnimationFrame',()=>{});
  const dataset=new Proxy<Record<string,string>>({},{set(target,key,value:string){metrics.writes++;target[String(key)]=value;return true;}});
  const root={append(){},dataset,style:{}} as unknown as HTMLElement;
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const view=tabaoRush.publicView(state) as View;
  // Prepare views outside the measured update path; no unchanged-view identity tautology.
  const views=Array.from({length:32},(_,i)=>({...view,tick:120+i,cooks:view.cooks.map(c=>({...c,x:2+i/32,y:3,facing:0 as const})),items:[{id:1,kind:'raw' as const,ingredient:'chicken' as const,place:{kind:'held' as const,cook:'a'}}],kitchens:[{id:'coop',score:120,tips:20,stars:2,orders:Array.from({length:6},(_,n)=>({id:n,dish:'chicken-rice',remaining:2400-i*60,total:3600,warning:false,arrivalStep:0}))}],orderEvents:[{type:'served' as const,kitchen:'coop',order:i%6,dish:'chicken-rice',step:120+i,cook:'a',seat:1,points:100,tip:i%2?12:0,delta:100}],stations:view.stations.map(s=>({...s,progress:i+1,total:60}))}));
  const {createScreen}=await import('./screen');const screen=await createScreen(root,{view:views[0],width:1920,height:1080},()=>false);expect(screen).toBeDefined();expect(Number(root.dataset.trTextureBytes)).toBeGreaterThan(0);
  // TR-055: backdrop is a fixed sibling; tutorial exit only selects uploaded textures.
  const { TUTORIAL_LEVEL } = await import('../src/rules/tutorial');
  expect(() => screen?.update({view:{...view,level:structuredClone(view.level)},width:1920,height:1080})).not.toThrow();
  expect(() => screen?.update({view:{...view,level:{...view.level,id:'unprepared'}},width:1920,height:1080})).toThrow('Kitchen was not prepared before ready');
  const prepared = { ...metrics };
  screen?.update({ view: { ...view, phase: 'tutorial', level: TUTORIAL_LEVEL, tutorial: { step: 0 } }, width: 1920, height: 1080 });
  render(performance.now()+1000);
  const scene = apps.stages[apps.stages.length-1];
  expect(scene?.children[0]?.position.x).toBe(0);
  const {tutorialKitchenFit,kitchenDrawnBounds}=await import('./content-bounds');
  const practice=tutorialKitchenFit(kitchenDrawnBounds(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height));
  expect(scene?.children[1]?.position.x).toBe(practice.x);
  expect(scene?.children[1]?.position.y).toBe(practice.y);
  expect(scene?.children[1]?.scale.x).toBe(practice.scale);
  expect(scene?.children[1]?.children.length).toBeGreaterThan(0);
  screen?.update({ view, width: 1920, height: 1080 });
  expect(metrics.encodes).toBe(prepared.encodes);
  expect(metrics.textures).toBe(prepared.textures);
  for(const next of views)screen?.update({view:next,width:1920,height:1080});
  const before={...metrics};
  for(let i=0;i<3600;i++){screen?.update({view:views[i%32],width:1920,height:1080});render(performance.now()+16);}
  expect(metrics.nodes).toBe(before.nodes);expect(metrics.textures).toBe(before.textures);expect(metrics.rasters).toBe(before.rasters);expect(metrics.writes).toBe(before.writes);expect(metrics.sorts).toBe(before.sorts);
  expect(drawn).toContain('Tip +12');expect(drawn).toContain('+100');expect(metrics.encodes).toBe(before.encodes);expect(drawn.some(value=>value.startsWith('Tips '))).toBe(false);
  const {createPanels}=await import('./panels');const {Container}=await import('pixi.js');
  const stage=new Container();const panels=createPanels(stage,{frames:new Map(),animations:new Map()} as Parameters<typeof createPanels>[1],view.stations.length);
  const north=view.stations.find(s=>Math.floor(s.tile/view.level.width)===0);if(!north)throw new Error('North station');
  panels.update({...view,cooks:view.cooks.map(c=>({...c,x:north.tile%view.level.width+0.5,y:1.5}))},false);
  const seat=stage.children.find(s=>s.zIndex>=30000&&s.zIndex<40000);expect(seat).toBeDefined();
  expect(stage.children.every(s=>s.zIndex<40000||s.zIndex===100000)).toBe(true);
  expect(panels.stations[view.stations.indexOf(north)]?.sprite.zIndex).toBeLessThan(seat?.zIndex ?? 0);
  expect(panels.stations.every(s=>s.cue.sprite.zIndex<(seat?.zIndex ?? 0)&&s.note.sprite.zIndex<(seat?.zIndex ?? 0))).toBe(true);
  expect(seat?.position.x).toBe(projectX(north.tile%view.level.width+0.5,view.level.width)-27.5);
  const firstCook=view.cooks[0];if(!firstCook)throw new Error('Cook');
  for(const x of [1.2,1.5,2.2,view.level.width-1.2]){
    panels.update({...view,cooks:[{...firstCook,x,y:1.5},{...firstCook,x:x+0.4,y:1.5,id:'b'}]},false);
    const markers=stage.children.filter(s=>s.zIndex>=30000&&s.zIndex<40000&&s.visible);
    expect(markers[0]?.position.x).toBe(projectX(x,view.level.width)-27.5);
    expect((markers[1]?.position.x ?? 0)-(markers[0]?.position.x ?? 0)).toBeCloseTo(0.4*TILE);
  }
  panels.update({...view,cooks:[{...firstCook,x:2.5,y:1.56},{...firstCook,x:2.5,y:1.2,id:'b'}]},false);
  const depthMarkers=stage.children.filter(s=>s.zIndex>=30000&&s.zIndex<40000&&s.visible);
  expect(depthMarkers[0]?.zIndex).toBeGreaterThan(depthMarkers[1]?.zIndex ?? Infinity);
  const cookDepth=projectY(1.5,view.level.height)*10;
  expect(panels.stations[view.stations.indexOf(north)]?.sprite.zIndex).toBeLessThan(cookDepth);
  expect(panels.stations.every(s=>s.cue.sprite.zIndex>cookDepth&&s.cue.sprite.zIndex<30000)).toBe(true);
  expect(drawn.some(value=>['Empty','Work','Done','Fire','Burnt'].includes(value))).toBe(false);
  panels.update({...view,players:view.players.map(p=>({...p,bot:true}))},false);
  expect(drawn).toContain('Bot 1');
  const firstPlayer=view.players[0];if(!firstPlayer)throw new Error('Player');
  const beforeSeatMove=drawn.length;
  panels.update({...view,cooks:[firstCook],players:[{...firstPlayer,bot:true,seat:7,botSeat:1}]},false);
  expect(drawn.slice(beforeSeatMove)).not.toContain('Bot 7');
  // A raw progress sweep publishes only the eight changes in visible cell count.
  const working:View['stations'][number]={...north,type:'chop',status:'working',fire:false,total:800,progress:0};
  const sweep={...view,orderEvents:[],stations:[working]};
  const isolated=createPanels(new Container(),{frames:new Map(),animations:new Map()} as Parameters<typeof createPanels>[1],1);
  isolated.update(sweep,false);const uploads=metrics.uploads,acceptanceRebuilds=isolated.glows.rebuilds;
  for(let progress=1;progress<=800;progress++){working.progress=progress;isolated.update(sweep,false);}
  expect(isolated.glows.rebuilds).toBe(acceptanceRebuilds);
  expect(metrics.uploads-uploads).toBe(8); // One retained ring upload per visible eighth.
  working.status='done';isolated.update({...sweep,tick:900},false);
  isolated.render(907,false);expect(isolated.stations[0]?.cue.sprite.scale.x).toBeGreaterThan(1);
  isolated.render(914,false);expect(isolated.stations[0]?.cue.sprite.scale.x).toBe(1);
  isolated.render(907,true);expect(isolated.stations[0]?.cue.sprite.scale.x).toBe(1);
  const burning={...view,tick:200,orderEvents:[],stations:view.stations.map(s=>({...s,fire:true,worker:null})),cooks:view.cooks.map(c=>({...c,y:view.level.height-1.5,facing:0 as const}))};
  const {versusProjectY}=await import('./versus-model');
  for(const versusCamera of [false,true]){
  const camera=versusCamera?versusProjectY:projectY;
  screen?.update({view:{...burning,versus:versusCamera},width:1920,height:1080});
  const actual=apps.stages[0]?.children[1]?.children ?? [];
  const { fireDepth } = await import('./cook-drawing');
  const fireKeys=burning.stations.map(s=>fireDepth(camera(Math.floor(s.tile/view.level.width),view.level.height)));
  const fires=actual.filter(s=>s.visible&&fireKeys.includes(s.zIndex));
  expect(fires.length).toBeGreaterThan(0);
  const expectedCook=camera(view.level.height-1.5,view.level.height)*10-1;
  const cookSprites=actual.filter(s=>s.visible&&Math.abs(s.zIndex-expectedCook)<0.2);
  expect(cookSprites.length).toBeGreaterThan(0);
  const deepestCook=Math.max(...cookSprites.map(s=>s.zIndex));
  for(const fire of fires){
    const station=required(burning.stations[fireKeys.indexOf(fire.zIndex)]);
    const northOfCook=Math.floor(station.tile/view.level.width)<view.level.height-1.5;
    if(northOfCook)expect(fire.zIndex).toBeLessThan(deepestCook);
    else expect(fire.zIndex).toBeGreaterThan(deepestCook);
    expect(fire.zIndex).toBeLessThan(panels.stations[0]?.cue.sprite.zIndex ?? 0);
  }
  expect(fires.some(fire=>fire.zIndex<expectedCook)).toBe(true);
  expect(fires.some(fire=>fire.zIndex>deepestCook)).toBe(true);
  }
  const remount=createPanels(new Container(),{frames:new Map(),animations:new Map()} as Parameters<typeof createPanels>[1],1);
  remount.update({...sweep,tick:900},false);remount.render(907,false);expect(remount.stations[0]?.cue.sprite.scale.x).toBe(1);remount.destroy();
  working.rejection={code:'dirty'};isolated.update({...sweep,tick:915},false);
  const note=isolated.stations[0]?.note.sprite,held=[note?.x,note?.y];
  isolated.render(916,false);isolated.update({...sweep,tick:916,cooks:view.cooks.map(c=>({...c,x:7,y:4}))},false);
  expect([note?.x,note?.y]).toEqual(held);
  for(let i=0;i<isolated.hud.length;i++){
    const panel=isolated.hud[i];expect(panel?.canvas.width).toBe([185,177,191][i]);
    expect(panel?.texture.dynamic).toBe(true);
    expect(panel?.texture.frame.width).toBe(panel?.drawnWidth);
    if(i===1){const previous=isolated.hud[0];expect(panel?.drawnBox.y).toBe(previous?.drawnBox.y);expect((panel?.drawnBox.x ?? 0)-(previous?.drawnBox.x ?? 0)-(previous?.drawnBox.width ?? 0)).toBe(21);}
    if(i===2){const previous=isolated.hud[0];expect(panel?.drawnBox.x).toBe(cardPosition(false,0,3));expect(panel?.drawnBox.y).toBe((previous?.drawnBox.y ?? 0)+(previous?.drawnBox.height ?? 0)+5);}
  }
  const beforeTypeChange=metrics.uploads;working.type=working.type==='sink'?'chop':'sink';isolated.update({...sweep,tick:917},false);expect(metrics.uploads-beforeTypeChange).toBe(1);
  isolated.destroy();
  panels.destroy();screen?.destroy();
  const { ConsoleScreen } = await import('./index');
  const mounted=ConsoleScreen.mount(root,{view,width:1920,height:1080});
  mounted.update({view:{...view,level:{...view.level,id:'not-prepared'}},width:1920,height:1080});
  await expect(mounted.ready).rejects.toThrow('Kitchen was not prepared before ready');
  mounted.destroy();
});
function scanHotPath(planted?:string){
  const forbidden:string[]=[];
  const options={target:ts.ScriptTarget.Latest,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,strict:true,skipLibCheck:true};
  const host=ts.createCompilerHost(options),read=host.readFile.bind(host);
  host.readFile=path=>{
    const source=read(path);
    return planted&&path.endsWith('/host/station-cue.ts')?source?.replace('return Math.min(normalY+54.5',planted+';return Math.min(normalY+54.5'):source;
  };
  const program=ts.createProgram(['screen.ts','panels.ts','view-model.ts','model.ts','text.ts','item-model.ts','station-cue.ts'].map(file=>fileURLToPath(new URL(file,import.meta.url))),options,host);
  const checker=program.getTypeChecker();
  // Follow local/imported calls with their publication context; arbitrary !== guards do not qualify.
  const dirtyGuards=new Set([
    'hudSeconds!==vm.seconds','hudScore!==vm.score','hudStars!==vm.stars',
    // Versus rasters upload only when their displayed values change.
    'versus.visible&&row.dirty','versus.visible&&i<versus.count&&piece.dirty','gold&&(goldDish!==dish||goldNextAt!==(view.gold?.nextAt ?? -1))',
    'card.patience!==patience||card.urgency!==urgency',
    // Station badge repaints only on a visible state or eighth-step change.
    'levelChanged||r.type!==station.type||r.status!==station.status||r.fire!==station.fire||r.cells!==cells',
    // Guard covers held identities, station contents/fire/done, level, cook count and order IDs.
    'acceptanceChanged',
    'r.nameLevel!==view.level||r.nameTile!==station.tile||r.nameType!==station.type',
    'r.rejection!==rejection','colour!==r.colour||seat!==r.seat||!!player?.bot!==r.bot',
    // DOM picker work runs only before play or once at its exit.
    "view.phase==='pick'||previous.phase==='pick'",
    'level!==view.level','r.note.sprite.visible&&r.notePending',
    'hidden!==overflow.count',
    "view.phase==='tutorial'||previous.phase==='tutorial'",
    'cached.name!==name','!backgroundTexture || previous.level!==view.level',
    'viewportWidth!==options.width||viewportHeight!==options.height',
    '(import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV',
  ]);
  const seen=new Set<string>();
  const walk=(node:ts.Node,dirty:boolean):void=>{
    const source=node.getSourceFile();
    if(ts.isThrowStatement(node))return; // Exceptional exits do not allocate during a successful tick.
    if(ts.isBlock(node)){
      let changed=dirty;
      for(const statement of node.statements){
        walk(statement,changed);
        if(ts.isIfStatement(statement)&&statement.expression.getText(source)==='known'&&ts.isContinueStatement(statement.thenStatement))changed=true;
        if(ts.isIfStatement(statement)&&statement.expression.getText(source)==='model.id===item.id&&model.kind===item.kind&&model.ingredient===item.ingredient&&model.container===item.container&&model.contents===item.contents&&model.cup===item.cup&&model.processes===item.processes'&&ts.isReturnStatement(statement.thenStatement))changed=true;
      }
      return;
    }
    if(ts.isConditionalExpression(node)&&node.condition.getText(source)==='station.rejection===r.rejectionRef'){
      walk(node.condition,dirty);walk(node.whenTrue,dirty);walk(node.whenFalse,true);return;
    }
    if(ts.isIfStatement(node)){
      walk(node.expression,dirty);walk(node.thenStatement,dirty||dirtyGuards.has(node.expression.getText(source)));if(node.elseStatement)walk(node.elseStatement,dirty);return;
    }
    if(!dirty&&(ts.isObjectLiteralExpression(node)||ts.isArrayLiteralExpression(node)||ts.isNewExpression(node)||ts.isArrowFunction(node)||ts.isFunctionExpression(node)||ts.isForOfStatement(node)))forbidden.push(`${source.fileName}:allocation:${String(source.getLineAndCharacterOfPosition(node.pos).line+1)}`);
    const plus=ts.isBinaryExpression(node)&&[ts.SyntaxKind.PlusToken,ts.SyntaxKind.PlusEqualsToken].includes(node.operatorToken.kind)&&(checker.getTypeAtLocation(node).flags&ts.TypeFlags.StringLike)!==0;
    const call=ts.isCallExpression(node);
    const conversion=call&&(node.expression.getText(source)==='String'||ts.isPropertyAccessExpression(node.expression)&&['padStart','toFixed','join','toString','toLocaleString'].includes(node.expression.name.text));
    if(!dirty&&(ts.isTemplateExpression(node)||ts.isNoSubstitutionTemplateLiteral(node)||plus||conversion))forbidden.push(`${source.fileName}:string:${String(source.getLineAndCharacterOfPosition(node.pos).line+1)}`);
    if(call){
      const declaration=checker.getResolvedSignature(node)?.declaration;
      if(declaration&&'body' in declaration&&declaration.body&&!declaration.getSourceFile().isDeclarationFile&&!declaration.getSourceFile().fileName.includes('/node_modules/')){
        const key=`${declaration.getSourceFile().fileName}:${String(declaration.pos)}:${String(dirty)}`;
        if(!seen.has(key)){seen.add(key);walk(declaration.body,dirty);}
      }
    }
    ts.forEachChild(node,child=>{walk(child,dirty);});
  };
  for(const path of program.getRootFileNames()){
    const source=program.getSourceFile(path);if(!source)continue;
    const roots=(node:ts.Node):void=>{if((ts.isFunctionDeclaration(node)||ts.isMethodDeclaration(node))&&node.name&&['update','render'].includes(node.name.getText(source))&&node.body)walk(node.body,false);else ts.forEachChild(node,roots);};roots(source);
  }
  return forbidden;
}
it('rejects reachable per-tick strings and allocations (PERF-001)',()=>{expect(scanHotPath()).toEqual([]);});
it.each([
  ['compound string addition','let tag="";tag+=normalY','string'],
  ['toFixed','normalY.toFixed(2)','string'],
  ['join','[normalY].join()','string'],
  ['toString','normalY.toString()','string'],
  ['toLocaleString','normalY.toLocaleString()','string'],
  ['object literal','const allocation={normalY}','allocation'],
])('rejects planted %s in reachable station-cue.ts (PERF-001)',(_name,planted,rule)=>{
  expect(scanHotPath(planted).some(failure=>failure.includes(`station-cue.ts:${rule}:`))).toBe(true);
});

it('keeps real Pixi HUD drawn width equal to layout through score changes without resizing the source (TR-001)',async()=>{
  const {Texture,TextureSource,Sprite}=await vi.importActual<typeof Pixi>('pixi.js');
  const {setHudWidth}=await import('./panels');
  const source=new TextureSource({width:377,height:102});const texture=new Texture({source,dynamic:true});const sprite=new Sprite(texture);
  for(const width of [178,233,144,377,178]){sprite.didViewUpdate=false;setHudWidth(texture,width);expect(sprite.didViewUpdate).toBe(true);expect(sprite.width).toBe(width);expect(texture.frame.width).toBe(width);expect(source.width).toBe(377);}
  sprite.destroy();texture.destroy(true);
});

it('fits a composed counter dish in full-resolution coordinates with half-detail textures (TR-040, TR-041)',async()=>{
  const {Texture}=await import('pixi.js');
  const baseTexture=new Texture(),layerTexture=new Texture();
  const base:Packed={texture:baseTexture,frame:{rect:[0,0,100,80],trim:[10,20],sourceSize:[100,80],anchor:[50,40],anchors:{},metadata:{}}};
  const layer:Packed={texture:layerTexture,frame:{rect:[0,0,40,20],trim:[0,0],sourceSize:[40,20],anchor:[20,10],anchors:{},metadata:{bakedOutline:true}}};
  assetConfig.override={frames:new Map<string,Packed>([
    ['container-plate-clean',base],['portion-rice-cooked',layer],
    ['dish-chicken-rice-plated',{...base,frame:{...base.frame,metadata:{composition:[{frame:'portion-rice-cooked',anchor:[80,10],order:1}]}}}],
  ]),animations:new Map(),portraits:new Map(),divisor:2,manifestDecodedBytes:0,destroy(){}};
  const ctx=new Proxy({measureText:()=>({width:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:false}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {servedDishes}=await import('../dev/served-dishes.fixture');
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const item=servedDishes()[0];if(!item)throw new Error('Dish');
  const view={...tabaoRush.publicView(state) as View,items:[{...item,place:{kind:'counter' as const,tile:0}}]};
  const {createScreen}=await import('./screen');
  const screen=await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080},()=>false);
  const stage=apps.stages.at(-1)?.children[1] as unknown as {children:{texture:unknown;position:{x:number;y:number};scale:{x:number};zIndex:number}[]};
  const plate=stage.children.find(n=>n.texture===baseTexture),food=stage.children.find(n=>n.texture===layerTexture);
  expect(plate).toBeDefined();expect(food).toBeDefined();
  expect(plate?.scale.x).toBeCloseTo(1.1);expect(food?.scale.x).toBeCloseTo(1.1);
  expect(plate?.position.x).toBeCloseTo(projectX(0.5,view.level.width)+13-27.5);
  expect(plate?.position.y).toBeCloseTo(projectY(0.5,view.level.height)-34-16.5);
  expect((food?.zIndex ?? 0)-(plate?.zIndex ?? 0)).toBeCloseTo(0.0001);
  screen?.destroy();
});

it('counts uploaded RGBA sources once across atlas frames (PERF-024)', async () => {
  const { uploadedTextureBytes } = await import('./screen');
  const source = { pixelWidth: 1920, pixelHeight: 1080 };
  const other = { pixelWidth: 512, pixelHeight: 256 };
  expect(uploadedTextureBytes([{source},{source},{source:other}] as TextureLike[] as unknown as Pixi.Texture[])).toBe((1920*1080+512*256)*4);
});
interface TextureLike { source: {pixelWidth:number;pixelHeight:number} }

it.each([{divisor:1,stale:false},{divisor:2,stale:false},{divisor:1,stale:true},{divisor:1,stale:false,missingAnchors:true}])('TR-051 validates baked bodies before drawing ($divisor, stale=$stale, missing anchors=$missingAnchors)', async ({divisor,stale,missingAnchors}) => {
  const {Texture}=await import('pixi.js');
  const {ROUND_LEVEL}=await import('../src/levels/round');
  const texture=new Texture();
  const frame:Packed['frame']={rect:[0,0,1920,1080],trim:[13,21],sourceSize:[1920,1080],anchor:[0,0],anchors:{},metadata:{}};
  const ids=ROUND_LEVEL.tiles.flatMap(t=>t.kind==='station'&&t.stationId?[t.stationId]:[]);
  const assets:Assets={manifestDecodedBytes:0,frames:new Map([['baked',{texture,frame}]]),animations:new Map(),portraits:new Map(),divisor,stationAnchors:{[ROUND_LEVEL.id]:{stations:ROUND_LEVEL.tiles.flatMap((tile,i)=>tile.kind==='station'&&tile.stationId?[{id:tile.stationId,tile:i}]:[])}},levelBackgrounds:{[stale ? 'zi-char-test-kitchen' : ROUND_LEVEL.id]:{type:'level-background',set:'baked',look:'terrazzo',bakedBodies:ids,stationAnchors:'',collisionMap:''}},destroy(){}};
  const rawTexture=new Texture();
  const riceImage={};
  if(missingAnchors){
    assets.stationAnchors={};
    Object.assign(rawTexture.source,{resource:riceImage});
    Object.assign(rawTexture.frame,{x:13,y:21,width:55,height:34});
    assets.frames.set('item-rice-raw',{texture:rawTexture,frame});
  }
  assetConfig.override=assets;
  const canvases:{width:number;height:number;words:string[];images:unknown[]}[]=[];
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>{
    const canvas={width:0,height:0,words:[] as string[],images:[] as unknown[],getContext:()=>ctx,toDataURL:()=>''};
    const ctx=new Proxy({drawImage:(image:unknown)=>canvas.images.push(image),fillText:(word:string)=>canvas.words.push(word),measureText:()=>({width:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
    canvases.push(canvas);return canvas;
  }});
  vi.stubGlobal('innerWidth',1920);vi.stubGlobal('innerHeight',1080);
  vi.stubGlobal('matchMedia',()=>({matches:false}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {FIRST_KITCHEN}=await import('../src/levels/catalogue');
  const state=loadLevel(stale ? FULL_KITCHEN : FIRST_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const view={...tabaoRush.publicView(state) as View,phase:'play' as const};
  const {createScreen}=await import('./screen');
  let provider:ContentBounds|null=null;
  const publishBounds=vi.fn((next:ContentBounds|null)=>{provider=next;});
  const root={append(){},dataset:{},style:{},querySelectorAll:()=>[],querySelector:()=>null} as unknown as HTMLElement;
  const screen=await createScreen(root,{view,width:1920,height:1080,contentBounds:publishBounds},()=>false);
  const stage=apps.stages.at(-1)?.children[1] as unknown as {children:{texture?:Pixi.Texture;position:{x:number;y:number};pivot:{x:number;y:number};visible:boolean;scale:{x:number};zIndex:number}[]};
  const background=stage.children.find(n=>n.zIndex===-1);
  if(missingAnchors){
    expect(background?.texture).not.toBe(texture);
    const fallback=canvases.find(c=>c.width===1920&&c.images.includes(riceImage));
    expect(fallback).toBeDefined();
    expect((root as unknown as {__trObserve():{labels:{text:string}[]}}).__trObserve().labels.map(sign=>sign.text)).toEqual(['Chicken','Cucumber']);
    screen?.destroy();return;
  }
  if(stale){expect(view.roundLevelId).toBeUndefined();expect(view.level.id).toBe('zi-char-test-kitchen');expect(background?.texture).not.toBe(texture);expect(background?.scale.x).toBe(1);screen?.destroy();return;}
  expect(background?.texture).toBe(texture);expect(background?.scale.x).toBe(divisor);
  expect(background?.position).toMatchObject({x:13,y:21});
  const labels=stage.children.filter(n=>n.visible&&n.pivot.y===68&&n.zIndex>0&&n.zIndex<20000&&n.texture?.source.pixelHeight===104);
  expect(labels).toHaveLength(0);
  for(const word of ['Chicken','Cucumber','Rice'])expect(canvases.filter(c=>c.height===104).some(c=>c.words.includes(word))).toBe(false);
  const observed=(root as unknown as {__trObserve():{stationSymbols:{operation:string}[];labels:unknown[]}}).__trObserve();
  expect(observed.labels).toEqual([]);
  expect(observed.stationSymbols.map(s=>s.operation)).toEqual(view.stations.filter(s=>s.type!=='dish-rack'&&s.type!=='return-counter').map(s=>s.type));
  expect(view.stations.every(station=>station.status==='empty')).toBe(true);
  expect(stage.children.some(n=>n.zIndex===20000&&n.visible)).toBe(false);
  // Only console backdrop and tutorial fallback allocate full-board canvases.
  expect(canvases.filter(c=>c.width===1920&&c.height===1080)).toHaveLength(2);
  const boxes=(provider as unknown as ContentBounds)();
  expect(boxes.some(b=>b.width===1920&&b.height===1080)).toBe(false);
  const {adaptiveCorner}=await import('../../../apps/web/src/room-code-layout');
  const {kitchenFit}=await import('./content-bounds');
  const fitted=kitchenFit(view.level.width,view.level.height);
  // The published reservation is the union of the drawn and destination edges.
  const b=fitted.bounds;
  expect(boxes).toContainEqual({...b,width:(b.x+b.width)-b.x,height:(b.y+b.height)-b.y});
  expect(fitted.bounds.y+fitted.bounds.height).toBeLessThanOrEqual(cardLayout(false,fitted.sideHud).y-5);
  const {intersects}=await import('../../../apps/web/src/room-code-layout');
  const room=adaptiveCorner(boxes);expect('fallback' in room && room.fallback).toBe(false);
  for(const box of boxes)expect(intersects(room.rect,box)).toBe(false);
  const {TUTORIAL_LEVEL}=await import('../src/rules/tutorial');
  // PLAT-034: even an unchanged phase/provider must invalidate bounds after resize.
  const picking={...view,phase:'pick' as const};
  screen?.update({view:picking,width:1920,height:1080,contentBounds:publishBounds});
  publishBounds.mockClear();
  screen?.update({view:picking,width:1280,height:720,contentBounds:publishBounds});
  expect(publishBounds).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
  publishBounds.mockClear();
  screen?.update({view:picking,width:1280,height:720,contentBounds:publishBounds});
  expect(publishBounds).not.toHaveBeenCalled();
  screen?.update({view:picking,width:1920,height:1080,contentBounds:publishBounds});
  expect(publishBounds).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
  screen?.update({view:{...view,level:TUTORIAL_LEVEL,phase:'tutorial'},width:1920,height:1080});
  // PLAT-034: the picker still holds the old fit; reserve the tutorial destination too.
  const { kitchenDrawnBounds, tutorialKitchenFit } = await import('./content-bounds');
  const source = kitchenDrawnBounds(TUTORIAL_LEVEL.width, TUTORIAL_LEVEL.height);
  const start = { x: source.x * fitted.scale + fitted.x, y: source.y * fitted.scale + fitted.y,
    width: source.width * fitted.scale, height: source.height * fitted.scale };
  const target = tutorialKitchenFit(source).bounds;
  const x = Math.min(start.x, target.x), y = Math.min(start.y, target.y);
  expect((provider as unknown as ContentBounds)()).toContainEqual({ x, y,
    width: Math.max(start.x + start.width, target.x + target.width) - x,
    height: Math.max(start.y + start.height, target.y + target.height) - y });
  expect(labels.every(n=>!n.visible)).toBe(true);
  screen?.destroy();
});
it.each([1,2])('TR-050 keeps its cart sign between the cups and wheels and clear of occupied counters at divisor %i', async divisor => {
  const manifest = JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json', import.meta.url),'utf8')) as AssetManifest;
  const frame = required(manifest.atlases.find(a => a.frames['station-trolley'])?.frames['station-trolley']);
  const {Texture} = await import('pixi.js');
  const texture = new Texture();
  const itemFrame = required(manifest.atlases.find(a => a.frames['item-chicken-raw'])?.frames['item-chicken-raw']);
  const itemTexture = new Texture();
  const frames = new Map([['station-trolley',{frame, texture, divisor}], ['item-chicken-raw',{frame:itemFrame, texture:itemTexture, divisor}]]);
  assetConfig.override = { frames, animations: new Map(), portraits: new Map(), divisor, destroy(){} };
  const trolleyText: {baseline:number;font:string}[] = [];
  const drawing = {font:'', fillText:(word:string,_x:number,baseline:number) => {
    if (word==='Trolley') trolleyText.push({baseline,font:drawing.font});
  }, measureText:(word:string) => ({width:word==='Trolley'?85:34,actualBoundingBoxAscent:27,actualBoundingBoxDescent:8}), ...imageReadback, createLinearGradient:() => ({addColorStop(){}})};
  const ctx = new Proxy(drawing,{get:(target,key) => key in target ? target[key as keyof typeof target] : () => {}});
  vi.stubGlobal('document',{fonts:{load:async()=>[], ready:Promise.resolve()}, createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:false}));
  vi.spyOn(performance,'now').mockReturnValue(0);
  let render:FrameRequestCallback = () => {};
  vi.stubGlobal('requestAnimationFrame',(fn:FrameRequestCallback)=>{render=fn;return 1;});
  vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {LEVELS} = await import('../src/levels/catalogue');
  const {createScreen} = await import('./screen');
  for (const level of LEVELS.filter(level => level.twists.some(t => t.kind === 'moving-trolley'))) {
    const path = level.twists.find(t => t.kind === 'moving-trolley')?.path;
    if (!path) throw Error('Trolley path required');
    const state = required(loadLevel(level,808,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state);
    const initial = tabaoRush.publicView(state) as View;
    const counterTiles = [...new Set(path.flatMap(tile=>[tile-1,tile+1,tile-level.width,tile+level.width]))]
      .filter(tile=>initial.level.tiles[tile]?.kind==='counter');
    if (level.ordinal===6) expect(counterTiles).toEqual(expect.arrayContaining([70,71]));
    const items = counterTiles.map((tile,index)=>({id:index+1,kind:'raw' as const,ingredient:'chicken' as const,place:{kind:'counter' as const,tile}}));
    const view = {...initial,items,phase:'play' as const,roundLevelId:level.id};
    trolleyText.length=0;
    const root = {append(){},dataset:{},style:{}} as unknown as HTMLElement;
    const screen = required(await createScreen(root,{view,width:1920,height:1080,detail:divisor===1?'full':'half'},()=>false));
    const stage = apps.stages.at(-1)?.children[1] as unknown as {children:Pixi.Sprite[]};
    expect(trolleyText).toEqual([]);
    for (const [index,tile] of path.entries()) {
      screen.update({view:{...view,trolley:{index,tile}},width:1920,height:1080});
      render(performance.now()); // Sample the move immediately, including its first display frame.
      const body = required(stage.children.find(child=>child.visible && child.texture===texture));
      const plaque = required(stage.children.find(child=>child.visible && child.zIndex===30000));
      const top = plaque.y-plaque.pivot.y;
      const bottom = top+plaque.texture.source.pixelHeight;
      const bodySourceTop = body.y-frame.trim[1];
      expect(body.x).toBeCloseTo(projectX(tile%level.width+0.5,level.width)+frame.trim[0]-frame.anchor[0]);
      expect(body.y).toBeCloseTo(projectY(Math.floor(tile/level.width)+0.5,level.height)+frame.trim[1]-frame.anchor[1]);
      expect(plaque.x).toBe(projectX(tile%level.width,level.width));
      // Source pixels 103 and 148 are the lower cups' edge and the front wheels' upper edge.
      expect(top-bodySourceTop).toBeGreaterThan(103);
      expect(bottom-bodySourceTop).toBeLessThan(148);
      const packedItems = stage.children.filter(child=>child.visible && child.texture===itemTexture);
      expect(packedItems).toHaveLength(counterTiles.length);
      for (const packed of packedItems) {
        const right=packed.x+itemFrame.rect[2]/divisor*packed.scale.x;
        const lower=packed.y+itemFrame.rect[3]/divisor*packed.scale.y;
        expect(packed.x>=plaque.x+TILE || right<=plaque.x || packed.y>=bottom || lower<=top,
          `Level ${String(level.ordinal)} trolley on ${String(tile)} overlaps counter item`).toBe(true);
      }
    }
    screen.destroy();
  }
});

it('TR-050 selected kitchen survives a tutorial mount; rush does not repeat on remount and trolley is announced', async () => {
  const words: string[] = [];
  const ctx = new Proxy({ fillText: (word: string) => words.push(word), measureText: () => ({width:0}), ...imageReadback,createLinearGradient: () => ({addColorStop(){}}) }, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document', {fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:false}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const { LEVELS, FIRST_KITCHEN } = await import('../src/levels/catalogue');
  const { TUTORIAL_LEVEL } = await import('../src/rules/tutorial');
  const { createScreen } = await import('./screen');
  const { TROLLEY_WARNING } = await import('../src/rules/trolley');
  const player = {id:'a',name:'A',seat:1,colour:'seat-1' as const};
  const root = () => ({append(){},dataset:{},style:{}} as unknown as HTMLElement);
  const selected = required(LEVELS[7]);
  const state = required(loadLevel(selected,808,[player]).state);
  const view = {...tabaoRush.publicView(state) as View,phase:'play' as const,roundLevelId:selected.id};
  const screen = await createScreen(root(),{view:{...view,phase:'tutorial',level:TUTORIAL_LEVEL},width:1920,height:1080},()=>false);
  expect(() => screen?.update({view,width:1920,height:1080})).not.toThrow();
  screen?.update({view:{...view,tick:TROLLEY_WARNING},width:1920,height:1080});
  expect(words).toContain('Trolley coming');
  const slot = coopNoticeSlot;
  expect(slot.width).toBe(239);
  expect(slot.x).toBe(cardPosition(false, 0, 3) + 191 + 21);
  screen?.destroy();
  const { createPanels } = await import('./panels');
  const { Container } = await import('pixi.js');
  const panels = createPanels(new Container(), { frames: new Map(), animations: new Map() } as unknown as Assets, 0);
  const served = { type: 'served' as const, step: TROLLEY_WARNING, kitchen: required(view.kitchens[0]).id,
    order: 1, dish: 'satay', cook: player.id, seat: 1, points: 100, tip: 5, delta: 105 };
  panels.update({ ...view, tick: TROLLEY_WARNING - 1 }, false);
  const together = { ...view, tick: TROLLEY_WARNING, orderEvents: [served] };
  words.length = 0;
  panels.update(together, false);
  expect(words).toEqual(expect.arrayContaining(['+100', 'Tip +5', 'Trolley coming']));
  panels.update(together, false);
  expect(words.filter(word => word === 'Trolley coming')).toHaveLength(1);
  for (const reduced of [false, true]) {
    panels.render(TROLLEY_WARNING + 8, reduced);
    const visible = panels.pops.filter(pop => pop.sprite.visible && pop.sprite.alpha > 0);
    expect(visible).toHaveLength(2);
    for (const pop of visible) {
      const bounds = pop.order === -1 ? coopNoticeSlot : scorePopPlacement(false, 0);
      expect(pop.sprite.x).toBe(bounds.x);
      expect(pop.sprite.y).toBeGreaterThanOrEqual(bounds.y);
      expect(pop.sprite.y + pop.texture.frame.height).toBeLessThanOrEqual(bounds.y + bounds.height);
      expect(pop.texture.frame.width).toBe(bounds.width);
    }
  }
  panels.render(TROLLEY_WARNING + 60, true);
  expect(panels.pops.some(pop => pop.sprite.visible)).toBe(false);
  panels.destroy();
  const rushState = required(loadLevel(FIRST_KITCHEN,808,[player]).state);
  const rush = {...tabaoRush.publicView(rushState) as View,phase:'play' as const,tick:8999};
  const before = words.filter(w=>w==='Lunch rush!').length;
  const first = await createScreen(root(),{view:rush,width:1920,height:1080},()=>false);
  first?.update({view:{...rush,tick:9005},width:1920,height:1080});
  expect(words.filter(w=>w==='Lunch rush!')).toHaveLength(before+1);
  first?.destroy();
  const remounted = await createScreen(root(),{view:{...rush,tick:9010},width:1920,height:1080},()=>false);
  remounted?.update({view:{...rush,tick:9015},width:1920,height:1080});
  expect(words.filter(w=>w==='Lunch rush!')).toHaveLength(before+1);
  remounted?.destroy();
  const defaultTutorial = await createScreen(root(),{view:{...rush,tick:0,phase:'tutorial',level:TUTORIAL_LEVEL},width:1920,height:1080},()=>false);
  expect(() => defaultTutorial?.update({view:{...rush,tick:0},width:1920,height:1080})).not.toThrow();
  defaultTutorial?.destroy();
});

it('gates versus rasters and renders gold exit, score pulse and clear pop slots (TR-052, TR-058)',async()=>{
  const drawn:{value:string;x:number;textAlign:unknown;font:unknown;ink:unknown}[]=[];
  const recorded=new WeakMap<object,typeof drawn>();
  let actualAdvances=false;
  vi.stubGlobal('document',{createElement:()=>{
    const runs:typeof drawn=[];
    const ctx=new Proxy({fillText:(value:string,x:number)=>{const run:(typeof drawn)[number]={value,x,textAlign:Reflect.get(ctx,'textAlign'),font:Reflect.get(ctx,'font'),ink:Reflect.get(ctx,'fillStyle')};drawn.push(run);runs.push(run);},measureText:(value:string)=>({width:actualAdvances?Array.from(value).reduce((sum,char)=>sum+(glyphWidths[/([0-9]+)px/.exec(String(Reflect.get(ctx,'font')))?.[1] ?? '34']?.[char] ?? 0),0):value.length*10}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get(target,key){return key in target?target[key as keyof typeof target]:()=>{};}});
    const canvas={width:0,height:0,getContext:()=>ctx};recorded.set(canvas,runs);return canvas;
  }});
  const {createPanels}=await import('./panels'),{Container}=await import('pixi.js'),{createRound}=await import('../src/rules/game');
  const game=createRound({versus:true,levelId:'arena-1'});
  const v=game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true})) as View;
  const assets={frames:new Map(),animations:new Map()} as Parameters<typeof createPanels>[1];
  const coop=createPanels(new Container(),assets,0);expect(coop.gold).toBeUndefined();expect(coop.teamPanels).toHaveLength(0);
  const panels=createPanels(new Container(),assets,v.stations.length,[v.level],true);
  const active={...v,tick:100,gold:{dish:'chicken-rice',nextAt:1000}} as View;
  panels.update(active,false);
  const gold=panels.gold;if(!gold)throw new Error('Missing gold');
  const start={x:gold.sprite.x,y:gold.sprite.y};let previousDistance=Infinity;
  for(const step of [100,103,106,110,120]){panels.render(step,false);const sprite=gold.sprite;const distance=Math.hypot(sprite.x-HUD_GOLD.x,sprite.y-HUD_GOLD.y);expect(distance).toBeLessThanOrEqual(previousDistance);previousDistance=distance;expect(sprite.x).toBeGreaterThanOrEqual(55);expect(sprite.y).toBeGreaterThanOrEqual(55);expect(sprite.x+HUD_GOLD.width).toBeLessThanOrEqual(1865);expect(sprite.y+HUD_GOLD.height).toBeLessThanOrEqual(1025);}
  expect(start.y).not.toBe(HUD_GOLD.y);expect(previousDistance).toBe(0);
  expect(panels.gold?.sprite.y).toBe(HUD_GOLD.y);expect(panels.gold?.canvas.height).toBe(89);
  const pantryIndex=panels.versus.pieces.findIndex(piece=>piece.kind==='shared-pantry'&&piece.label==='chicken');
  expect(pantryIndex).toBeGreaterThanOrEqual(0);
  const pantry=panels.pieces[pantryIndex];if(!pantry)throw new Error('Missing pantry plaque');
  const pantryWords=recorded.get(pantry.canvas)?.map(run=>run.value);
  expect(pantryWords).toEqual(['0','0']);expect(drawn.map(d=>d.value)).toContain('Gold · 200');
  for(const value of ['Chicken rice','Gold · 200'])expect(drawn).toContainEqual(expect.objectContaining({value,ink:THEMES['peek-poker'].accent.ink}));
  panels.update({...active,tick:121,gold:{dish:null,nextAt:1200},standings:[{team:0,place:1,score:200,extras:{rawPoints:200,stars:0,cooks:1}}]},false);
  panels.render(125,false);expect(panels.teamPanels[0]?.sprite.scale.x).toBeLessThan(1);
  expect(panels.goldExit?.sprite.visible).toBe(true);expect(panels.goldExit?.sprite.alpha).toBeLessThan(1);expect(panels.goldExit?.sprite.scale.x).toBeLessThan(1);
  panels.render(125,true);expect(panels.goldExit?.sprite.visible).toBe(false);expect(panels.teamPanels[0]?.sprite.scale.x).toBe(1);
  panels.update({...active,tick:130,standings:[{team:0,place:1,score:300,extras:{rawPoints:300,stars:0,cooks:1}}],orderEvents:[{type:'served',step:130,kitchen:v.kitchens[0]?.id ?? '',order:1,dish:'chicken-rice',cook:'a',seat:1,points:100,tip:0,delta:100}]},false);
  const pop=panels.pops.find(p=>p.sprite.visible);expect(pop?.sprite.x).toBe(scorePopPlacement(true,0).x);expect(pop?.sprite.y).toBe(scorePopPlacement(true,0).y+13);
  if(!pop)throw new Error('Missing pop');expect(pop.sprite.alpha).toBe(0);
  expect(recorded.get(pop.canvas)?.map(run=>run.value)).toEqual(['+100']);
  const slot=scorePopPlacement(true,0),startY=pop.sprite.y;
  panels.render(136,false);expect(pop.sprite.alpha).toBeGreaterThan(0);expect(pop.sprite.alpha).toBeLessThan(1);expect(pop.sprite.y).toBeLessThan(startY);expect(pop.sprite.y).toBeGreaterThan(slot.y);
  expect(pop.sprite.y+pop.texture.frame.height).toBeLessThanOrEqual(slot.y+slot.height);
  const {duration,exitDuration}=await import('../../../packages/ui/src/motion-tokens');
  panels.render(130+(duration.slow+1000+exitDuration('base')/2)*60/1000,false);
  expect(pop.sprite.alpha).toBeGreaterThan(0);expect(pop.sprite.alpha).toBeLessThan(1);
  panels.render(136,true);expect(pop.sprite.y).toBe(slot.y);expect(pop.sprite.alpha).toBe(1);
  const served=(team:number,step:number)=>({type:'served' as const,step,kitchen:v.kitchens[team]?.id ?? '',order:step,dish:'chicken-rice',cook:team===0?'a':'b',seat:team+1,points:100,tip:20,delta:120});
  panels.update({...active,tick:131,standings:[{team:0,place:1,score:420,extras:{rawPoints:420,stars:0,cooks:1}},{team:1,place:2,score:60,extras:{rawPoints:120,stars:0,cooks:2}}],orderEvents:[served(0,130),served(0,131),served(1,131)]},true);
  expect(panels.pops.filter(p=>p.sprite.visible&&p.kitchen===v.kitchens[0]?.id)).toHaveLength(1);
  expect(panels.pops.find(p=>p.sprite.visible&&p.kitchen===v.kitchens[0]?.id)?.step).toBe(131);
  // D-509: red's chip moves 300 -> 420; both serves land in one pop showing the chip delta.
  // The red pop canvas is reused: it keeps tick 130's '+100', then each of this update's two serves draws the same delta.
  expect(recorded.get(required(panels.pops.find(p=>p.sprite.visible&&p.kitchen===v.kitchens[0]?.id)).canvas)?.map(run=>run.value)).toEqual(['+100','+120','+120']);
  const blue=panels.pops.find(p=>p.sprite.visible&&p.kitchen===v.kitchens[1]?.id);
  expect(blue?.sprite.x).toBe(scorePopPlacement(true,1).x);
  expect(recorded.get(required(blue).canvas)?.map(run=>run.value)).toEqual(['+60']);
  expect(drawn).toContainEqual(expect.objectContaining({value:'+60',x:0,textAlign:'left'}));
  expect(blue?.sprite.y).toBe(scorePopPlacement(true,1).y);
  const {kitchenFit}=await import('./content-bounds'),{versusProjectY}=await import('./versus-model');
  const fit=kitchenFit(v.level.width,v.level.height,true),cook=required(v.cooks[0]);
  const carried={...active,tick:131,cooks:[{...cook,x:((slot.x-fit.x)/fit.scale-projectX(0,v.level.width))/TILE,y:1}],orderEvents:[served(0,131)]};
  panels.update(carried,true,[(slot.y-fit.y)/fit.scale]);
  const protectedPop=required(panels.pops.find(p=>p.sprite.visible&&p.kitchen===v.kitchens[0]?.id));
  expect(protectedPop.sprite.y).toBeGreaterThanOrEqual(versusProjectY(1,v.level.height)*fit.scale+fit.y+8);
  const sameStep={...active,tick:132,orderEvents:[{...served(0,132),order:20},{...served(0,132),order:21}]};
  panels.update(sameStep,true);
  const uploads=metrics.uploads,draws=drawn.length;
  panels.update(sameStep,true);
  expect(metrics.uploads).toBe(uploads);expect(drawn).toHaveLength(draws);
  panels.render(1000,true);
  panels.update(sameStep,true);
  expect(metrics.uploads).toBe(uploads);expect(drawn).toHaveLength(draws);
  // Exercise the production co-op order-card path, including its actual inset and line limit.
  actualAdvances=true;
  for(const [dish,recipe] of RECIPE_LABELS){
    drawn.length=0;
    coop.update({...v,versus:false,kitchens:[{id:'coop',score:0,expired:0,tips:0,completed:0,stars:0,orders:[{id:100,dish,remaining:100,total:100,arrivalStep:0,warning:false}]}]},true);
    expect(drawn.filter(d=>String(d.font).startsWith('34px')).map(d=>d.value).join(' ')).toContain(recipe.name);
  }
  panels.destroy();coop.destroy();
});


it.each(['arena-1','arena-2','arena-3'].flatMap(arena=>[1,2].map(divisor=>({arena,divisor}))))('draws and uploads $arena bake at divisor $divisor before ready (TR-052, TR-057, TR-058)',async({arena,divisor})=>{
  const {readFileSync}=await import('node:fs');
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
  const record=required(manifest.levelBackgrounds?.[arena]);
  const atlas=required(manifest.atlases.find(a=>a.set===record.set));
  const anchors=JSON.parse(readFileSync(new URL('../../../assets/dist/'+record.stationAnchors,import.meta.url),'utf8')) as {stations:{id:string;tile:number;screen:[number,number]}[]};
  const {Texture}=await import('pixi.js');const texture=new Texture();
  const frame=required<Packed['frame']>(atlas.frames[record.set]);
  assetConfig.override={frames:new Map([[record.set,{texture,frame}]]),animations:new Map(),portraits:new Map(),divisor,levelBackgrounds:{[arena]:record},stationAnchors:{[arena]:anchors},destroy(){}};
  const canvases:{width:number;height:number}[]=[];
  const ctx=new Proxy({measureText:()=>({width:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>{const canvas={width:0,height:0,getContext:()=>ctx,toDataURL:()=>''};canvases.push(canvas);return canvas;}});
  vi.stubGlobal('matchMedia',()=>({matches:false}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {createRound}=await import('../src/rules/game');const game=createRound({versus:true,levelId:arena});
  const view=game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true})) as View;
  const {versusProjectY}=await import('./versus-model');
  const offset=versusProjectY(0,view.level.height)-projectY(0,view.level.height);
  const {createScreen}=await import('./screen');
  const screen=await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,detail:divisor===1?'full':'half',width:1920,height:1080},()=>false);
  expect(preloadCalls).toHaveBeenLastCalledWith(divisor===1?'full':'half',arena);
  const stage=apps.stages.at(-1)?.children[1] as unknown as {children:{texture:unknown;position:{x:number;y:number};scale:{x:number};zIndex:number}[]};
  const background=stage.children.find(n=>n.zIndex===-1);
  expect(background?.texture).toBe(texture);expect(background?.scale.x).toBe(divisor);
  expect(background?.position).toMatchObject({x:frame.trim[0],y:frame.trim[1]+offset});
  expect(preparedTextures.values).toContain(texture);
  // Console backdrop and tutorial only: no generated arena floor.
  expect(canvases.filter(c=>c.width===1920&&c.height===1080)).toHaveLength(2);
  for(const anchor of anchors.stations){
    const tile=view.level.tiles[anchor.tile];expect(tile?.kind==='station'&&tile.stationId).toBe(anchor.id);
    expect(projectX(anchor.tile%view.level.width+0.5,view.level.width)).toBeCloseTo(anchor.screen[0],0);
    expect(Math.abs(versusProjectY(Math.floor(anchor.tile/view.level.width)+0.5,view.level.height)-(anchor.screen[1]+offset))).toBeLessThanOrEqual(2);
  }
  const before=preloadCalls.mock.calls.length;screen?.update({view:{...view,tick:view.tick+1},width:1920,height:1080});
  expect(preloadCalls.mock.calls).toHaveLength(before);screen?.destroy();
  // An invalid arena cannot become ready with a placeholder floor.
  const preparedApps=apps.stages.length;
  assetConfig.override.stationAnchors={};
  await expect(createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080},()=>false)).rejects.toThrow('Arena bake unavailable before ready');
  expect(apps.stages).toHaveLength(preparedApps);
});

it('keeps the packed done plaque pulse on the art container and drops it under reduced motion (TR-030)',async()=>{
  const ctx=new Proxy({measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get(target,key){return key in target?target[key as keyof typeof target]:()=>{};}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const {createPanels}=await import('./panels'),{Container,Texture}=await import('pixi.js');
  const {duration,PULSE_SCALE}=await import('../../../packages/ui/src/motion-tokens');
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const view=tabaoRush.publicView(state) as View;
  const frame={rect:[0,0,44,44],trim:[0,0],sourceSize:[44,44],anchor:[0,0],anchors:{},metadata:{stateLayers:{empty:[],working:[],done:['station-cue-done']}}} satisfies Packed['frame'];
  const packed={texture:new Texture(),frame};
  const assets:Assets={frames:new Map([['station-chop',packed],['station-cue-done',packed]]),animations:new Map(),divisor:1,portraits:new Map(),destroy(){}};
  const panels=createPanels(new Container(),assets,view.stations.length);
  const transition=(status:string)=>({...view,stations:view.stations.map(s=>s.type==='chop'?{...s,status}:s)}) as View;
  panels.update(transition('working'),false);panels.update(transition('done'),false);
  const station=panels.stations.find(s=>s.type==='chop');expect(station).toBeDefined();
  for(const [ms,scale] of [[0,1],[duration.base/2,PULSE_SCALE],[duration.base,1]]){
    panels.render(view.tick+(ms ?? 0)*60/1000,false);
    expect(station?.art[0]?.visible).toBe(true);expect(station?.art[0]?.texture).toBe(packed.texture);
    expect(station?.cue.sprite.scale.x).toBeCloseTo(scale ?? 0);
    panels.render(view.tick+(ms ?? 0)*60/1000,true);expect(station?.cue.sprite.scale.x).toBe(1);
  }
});

it('TR-001 keeps real full-detail kitchen items the same size on half hosts',async()=>{
  const {readFileSync}=await import('node:fs');
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
  const frame=manifest.atlases.find(a=>a.set==='tabao-rush-items')?.frames['item-chicken-raw'];
  if(!frame)throw new Error('Missing item fixture');
  const ctx=new Proxy({measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:true}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {Texture}=await import('pixi.js'),{createScreen}=await import('./screen');
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const view={...tabaoRush.publicView(state) as View,items:[{id:1,kind:'raw' as const,ingredient:'chicken' as const,place:{kind:'held' as const,cook:'a'}}]};
  const sizes=[];
  for(const divisor of [1,2]){
    const texture=new Texture();texture.source.pixelWidth=frame.rect[2];texture.source.pixelHeight=frame.rect[3];
    const bodyTexture=new Texture(),handsTexture=new Texture();
    const bodyFrame={...frame,anchors:{root:[128,220] as [number,number],hands:[149,89] as [number,number]}};
    assetConfig.override={frames:new Map([['item-chicken-raw',{frame,texture,divisor:1}],['carry',{frame:bodyFrame,texture:bodyTexture,divisor:1}],['hands',{frame:bodyFrame,texture:handsTexture,divisor:1}]]),animations:new Map(['carry-walk','carry-walk-hands'].map(action=>['tabao-rush-cook-body:'+action,{action,fps:1,loop:true,directions:Object.fromEntries(['s','se','e','ne','n','nw','w','sw'].map(d=>[d,[action==='carry-walk'?'carry':'hands']]))}])),portraits:new Map(),divisor,destroy(){}};
    const screen=await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080,detail:divisor===2?'half':'full'},()=>false);
    const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
    const sprite=stage.children.find(s=>(s as Pixi.Sprite).texture===texture) as Pixi.Sprite;
    const hands=stage.children.find(s=>(s as Pixi.Sprite).texture===handsTexture) as Pixi.Sprite;
    expect(hands).toBeDefined();expect(hands.zIndex).toBeGreaterThan(sprite.zIndex);
    const cook=view.cooks[0];if(!cook)throw new Error('Missing cook');
    expect(sprite.x+frame.rect[2]*sprite.scale.x/2).toBeCloseTo(projectX(cook.x,view.level.width)+21);
    expect(sprite.y+frame.rect[3]*sprite.scale.x/2).toBeCloseTo(projectY(cook.y,view.level.height)-131);
    const badge=stage.children.find(s=>s.zIndex===30000+projectY(cook.y,view.level.height));
    expect(badge).toBeDefined();
    expect((badge?.y ?? Infinity)+55/2+21).toBeLessThanOrEqual(sprite.y-8);
    expect(sprite).toBeDefined();sizes.push(frame.rect[2]*sprite.scale.x);expect(sprite.scale.x).toBe(Math.min(89/frame.rect[2],89/frame.rect[3]));
    // Release geometry survives later publications with a moved/turned thrower.
    const flight={...view,tick:view.tick+1,items:[{id:1,kind:'raw' as const,ingredient:'chicken' as const,
      place:{kind:'flight' as const,start:{x:cook.x,y:cook.y},end:{x:cook.x+2,y:cook.y},
        rest:{kind:'floor' as const,tile:0},startStep:view.tick+1,duration:30,thrower:'a'}}]};
    screen?.update({view:flight,width:1920,height:1080});
    const released=stage.children.find(s=>(s as Pixi.Sprite).texture===texture) as Pixi.Sprite;
    const releaseX=released.x,releaseY=released.y,releaseScale=released.scale.x;
    const releaseBadge=required(stage.children.find(s=>s.visible&&s.zIndex===30000+projectY(cook.y,view.level.height)));
    const initialBadgeY=releaseBadge.y;
    expect(initialBadgeY+55/2+21).toBeLessThanOrEqual(released.y-8);
    screen?.update({view:{...flight,cooks:flight.cooks.map(c=>({...c,x:c.x+1,y:c.y+1,facing:4 as const}))},width:1920,height:1080});
    const latched=stage.children.find(s=>(s as Pixi.Sprite).texture===texture) as Pixi.Sprite;
    expect([latched.x,latched.y,latched.scale.x]).toEqual([releaseX,releaseY,releaseScale]);
    expect(latched.x+frame.rect[2]*latched.scale.x/2).toBeCloseTo(projectX(cook.x,view.level.width)+21);
    expect(latched.y+frame.rect[3]*latched.scale.x/2).toBeCloseTo(projectY(cook.y,view.level.height)-131);
    // Sweep the continuous release arc: the release badge reserves its peak
    // while the item overlaps it, even between integer simulation steps.
    let peak=Infinity;
    for(let step=0;step<=15;step+=0.125){
      screen?.update({view:{...flight,tick:flight.tick+step},width:1920,height:1080});
      const flying=stage.children.find(s=>(s as Pixi.Sprite).texture===texture) as Pixi.Sprite;
      const badgeX=projectX(cook.x,view.level.width);
      if(flying.x<=badgeX+21&&flying.x+frame.rect[2]*flying.scale.x>=badgeX-21)peak=Math.min(peak,flying.y);
    }
    expect(initialBadgeY+55/2+21).toBeLessThanOrEqual(peak-8+1e-8);
    const later={...flight,tick:flight.tick+14};
    screen?.update({view:{...later,items:[]},width:1920,height:1080});
    const normalBadgeY=releaseBadge.y;
    screen?.update({view:later,width:1920,height:1080});
    const clear=stage.children.find(s=>(s as Pixi.Sprite).texture===texture) as Pixi.Sprite;
    expect(clear.x).toBeGreaterThan(projectX(cook.x,view.level.width)+21);
    expect(releaseBadge.y).toBe(normalBadgeY);
    screen?.destroy();
  }
  const width=frame.rect[2]*Math.min(89/frame.rect[2],89/frame.rect[3]);
  expect(sizes).toEqual([width,width]);expect(width).toBeGreaterThan(frame.rect[2]);
});

it.each([false,true])('TR-032 caches only the chosen route rows and fixed card pool (versus=%s)',async versus=>{
  const {readFileSync}=await import('node:fs');
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
  const draws:number[][][]=[];
  const ctxBase={measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})};
  vi.stubGlobal('document',{createElement:()=>{const calls:number[][]=[];draws.push(calls);const ctx=new Proxy({...ctxBase,drawImage:(_source:unknown,...args:number[])=>calls.push(args)}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});return {width:0,height:0,getContext:()=>ctx};}});
  const {Container,Texture}=await import('pixi.js'),{createPanels}=await import('./panels');
  const frames=new Map(manifest.atlases.filter(a=>['tabao-rush-items','tabao-rush-step-icons'].includes(a.set)).flatMap(a=>Object.entries(a.frames).map(([id,frame])=>[id,{frame,texture:new Texture(),divisor:1}] as const)));
  const stage=new Container(),panels=createPanels(stage,{frames,animations:new Map(),portraits:new Map(),divisor:2,destroy(){}},0,[],versus);
  expect(panels.routeRows.size).toBe(7);
  const {queueGeometry,QUEUE_TICKET_HEIGHT,QUEUE_ROUTE_HEIGHT}=await import('./order-queue');
  const queue=queueGeometry(versus);
  const cardTextures=panels.textures.filter(texture=>texture.source.pixelWidth===queue.width&&texture.source.pixelHeight===QUEUE_TICKET_HEIGHT);
  expect(cardTextures).toHaveLength(12);
  expect(cardTextures.reduce((bytes,texture)=>bytes+texture.source.pixelWidth*texture.source.pixelHeight*4,0)).toBe(12*queue.width*QUEUE_TICKET_HEIGHT*4);
  for(const row of panels.routeRows.values()){
    expect(row.canvas.width).toBe(queue.routeWidth);expect(row.canvas.height).toBe(QUEUE_ROUTE_HEIGHT);
  }
  expect(draws.every(calls=>calls.length===0)).toBe(true);
  if(!versus){
    const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
    const view=tabaoRush.publicView(state) as View;
    const kitchen=view.kitchens[0];if(!kitchen)throw new Error('Fixture');
    panels.update({...view,kitchens:[{...kitchen,orders:[{id:1,dish:'chicken-rice',remaining:2400,total:3600,warning:false,arrivalStep:0}]}]},true);
    const layer=stage.children.find(s=>s.zIndex===100000);
    const row=layer?.children.find(s=>s.visible&&(s as Pixi.Sprite).texture===panels.routeRows.get('chicken-rice')?.texture) as Pixi.Sprite;
    expect(row.visible).toBe(true);expect(row.texture).toBe(panels.routeRows.get('chicken-rice')?.texture);
    const active={...view,tick:179,kitchens:[{...kitchen,orders:[{id:1,dish:'chicken-rice',remaining:2400,total:3600,warning:false,arrivalStep:0}]}]};
    panels.update(active,false);expect(row.texture).toBe(panels.routeRows.get('chicken-rice')?.texture);
    const allocated={rasters:metrics.rasters,textures:metrics.textures};
    panels.update({...active,tick:180},false);
    expect(row.texture).toBe(panels.routeRows.get('chicken-rice')?.texture);
    panels.render(180,false);panels.render(186,true);
    expect(row.alpha).toBe(1);
    expect({rasters:metrics.rasters,textures:metrics.textures}).toEqual(allocated);
    const count=draws.slice(0,7).map(c=>c.length);panels.update(view,true);expect(draws.slice(0,7).map(c=>c.length)).toEqual(count);
  }
  if(versus){
    const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;
    if(!state)throw Error('Missing test kitchen');
    const view=tabaoRush.publicView(state) as View;
    const kitchen=required(view.kitchens[0]);
    const order=(id:number,dish:string,remaining:number)=>({id,dish,remaining,total:3600,warning:false,arrivalStep:0});
    const red=[order(1,'rojak',300),order(2,'satay',120)];
    const blue=[order(1,'kopi-teh',240),order(2,'chicken-rice',240)];
    const show=(redOrders:typeof red)=>{panels.update({...view,versus:true,kitchens:[{...kitchen,id:'red',orders:redOrders},{...kitchen,id:'blue',orders:blue}]},true);};
    const visibleRoutes=()=>panels.layer.children.filter(s=>s.visible&&[...panels.routeRows.values()].some(row=>row.texture===(s as Pixi.Sprite).texture)).map(s=>(s as Pixi.Sprite).texture);
    show(red);
    expect(visibleRoutes()).toEqual(['satay','kopi-teh'].map(dish=>panels.routeRows.get(dish)?.texture));
    show(red.slice(0,1));
    expect(visibleRoutes()).toEqual(['rojak','kopi-teh'].map(dish=>panels.routeRows.get(dish)?.texture));
    const crowded=[...red,order(3,'kopi-teh',200),order(4,'kaya-toast',60)];
    show(crowded.slice(0,3));
    show(crowded);
    panels.render(view.tick+1,false);
    expect(panels.observeTickets().filter(t=>t.kitchen==='red').map(t=>t.dish)).toEqual(['kaya-toast','satay','kopi-teh']);
    show(crowded.slice(0,3));
    panels.render(view.tick+60,false);
    expect(panels.observeTickets().filter(t=>t.kitchen==='red').map(t=>t.dish)).toEqual(['satay','kopi-teh','rojak']);
    show([]);
    expect(visibleRoutes()).toEqual([panels.routeRows.get('kopi-teh')?.texture]);
  }
  panels.destroy();
});

it.each([false,true])('PERF-001 patience-only card updates preserve titles without text measurement (versus=%s)',async versus=>{
  const fillText=vi.fn(),measureText=vi.fn((word:string)=>({width:word==='→'?21:55,actualBoundingBoxAscent:25,actualBoundingBoxDescent:0}));
  const ctx=new Proxy({fillText,measureText,...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const {createPanels}=await import('./panels');const {Container}=await import('pixi.js');
  const panels=createPanels(new Container(),{frames:new Map(),animations:new Map()} as unknown as Assets,0,[],versus);
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const view=tabaoRush.publicView(state) as View;
  const publication=(remaining:number,dish='chicken-rice')=>({...view,versus,stations:[],kitchens:[{id:'coop',score:0,tips:0,stars:0,completed:0,expired:0,orders:[{id:1,dish,remaining,total:3600,warning:false,arrivalStep:0}]}]});
  panels.update(publication(3500),false);
  const before={...metrics};fillText.mockClear();measureText.mockClear();
  panels.update(publication(3400),false);
  expect(fillText).not.toHaveBeenCalled();expect(measureText).not.toHaveBeenCalled();
  expect(metrics.uploads).toBe(before.uploads+1);
  const uploaded=metrics.uploads;
  panels.update(publication(3400),false);panels.render(1,false);
  expect(metrics.uploads).toBe(uploaded);expect(measureText).not.toHaveBeenCalled();
  panels.update(publication(1),false);
  expect(fillText).toHaveBeenCalled();expect(measureText).toHaveBeenCalled();
  fillText.mockClear();panels.update(publication(3500,'kopi'),false);
  expect(fillText).toHaveBeenCalled();
  expect(metrics.rasters).toBe(before.rasters);expect(metrics.textures).toBe(before.textures);
  panels.destroy();
});

it.each([false,true])('TR-032 overflow follows its own row and only rerasterises on count changes (%s)',async versus=>{
  const inks:unknown[]=[];const fillText=vi.fn((value:string)=>{if(value.startsWith('+'))inks.push(Reflect.get(ctx,'fillStyle'));});
  const ctx=new Proxy({fillText,measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const {createPanels}=await import('./panels'),{Container,Sprite}=await import('pixi.js');
  const panels=createPanels(new Container(),{frames:new Map(),animations:new Map()} as unknown as Assets,0,[],versus);
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
  const view=tabaoRush.publicView(state) as View;
  const kitchen=view.kitchens[0];if(!kitchen)throw new Error('Fixture');
  const orders=Array.from({length:6},(_,id)=>({id,dish:'laksa',remaining:2400,total:3600,warning:false,arrivalStep:0}));
  const publication={...view,versus,stations:[],kitchens:versus?[{...kitchen,id:'red',orders},{...kitchen,id:'blue',orders}]:[{...kitchen,orders}]};
  fillText.mockClear();inks.length=0;panels.update(publication,true);
  const {teamTheme}=await import('./versus-model');if(versus)expect(inks).toEqual([teamTheme(0).colour,teamTheme(1).colour]);
  expect(fillText.mock.calls.filter(c=>c[0].startsWith('+')).map(c=>c[0])).toEqual(versus?['+3','+3']:[]);
  const badges=panels.layer.children.filter(c=>c instanceof Sprite&&c.visible&&c.texture.source.pixelWidth===55);
  expect(badges.map(c=>[c.x,c.y])).toEqual(versus?[0,1].map(team=>[cardPosition(true,team,0)+cardLayout(true).width+8,cardLayout(true).y]):[]);
  for(const factor of [1,2/3])for(const badge of badges){
    const badgeWidth=55;
    expect((badge.x+badgeWidth)*factor).toBeLessThanOrEqual(1865*factor);
    expect(badge.x*factor).toBeGreaterThanOrEqual(55*factor);expect(badge.y*factor).toBeGreaterThanOrEqual(55*factor);expect((badge.y+55)*factor).toBeLessThanOrEqual(1025*factor);
    for(const box of panels.contentReservations()){
      if(box.x===badge.x&&box.y===badge.y&&box.width===badgeWidth)continue;
      expect(badge.x+badgeWidth<=box.x||box.x+box.width<=badge.x||badge.y+55<=box.y||box.y+box.height<=badge.y).toBe(true);
    }
  }
  fillText.mockClear();panels.update(publication,true);expect(fillText).not.toHaveBeenCalled();
  panels.destroy();
});
it('TR-033 previews only changed cook/station pairs and reuses prepared level state',async()=>{
  const ctx=new Proxy({measureText:(value:string)=>({width:value.length*8})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const {Container}=await import('pixi.js'),{createStationGlows}=await import('./station-glow');
  const acceptance=await import('../src/rules/route-acceptance'),initial=await import('../src/rules/initial');
  const players=Array.from({length:8},(_,i)=>({id:`p${String(i)}`,name:'Cook',seat:i+1,colour:'seat-1' as const}));
  const loaded=loadLevel(FULL_KITCHEN,707,players).state;if(!loaded)throw new Error('Kitchen');
  const items=loaded.cooks.map((cook,index):Item=>({id:100+index,kind:'raw',ingredient:'chicken',place:{kind:'held',cook:cook.id}}));
  const view={...tabaoRush.publicView(loaded) as View,items};
  const preview=vi.spyOn(acceptance,'stationAcceptsHeld'),prepare=vi.spyOn(initial,'initialLevelState');
  try{
    const glows=createStationGlows(new Container(),view.stations.length);glows.update(view);
    const {plaqueDepth}=await import('./cook-drawing');
    for(let si=0;si<view.stations.length;si++)for(const sprite of glows.sprites[si] ?? [])expect(sprite.zIndex).toBeCloseTo(plaqueDepth(Math.floor(required(view.stations[si]).tile/view.level.width),view.level.height)-0.05,8);
    preview.mockClear();prepare.mockClear();
    glows.update({...view,tick:view.tick+1});expect(preview).not.toHaveBeenCalled();expect(prepare).not.toHaveBeenCalled();
    const {ARENAS}=await import('../src/levels/catalogue'),{advanceVersus}=await import('../src/rules/versus');
    const arena=required(ARENAS.find(arena=>arena.twists.some(twist=>twist.kind==='shared-pantry')));
    const versusState=required(loadLevel(arena,707,players.map((player,index)=>({...player,team:index%2 as 0|1}))).state);
    let ticking=advanceVersus({...versusState,versus:true});
    const stable=tabaoRush.publicView(ticking) as View;
    const versusGlows=createStationGlows(new Container(),stable.stations.length);versusGlows.update(stable);
    const rebuilds=versusGlows.rebuilds;
    for(let tick=1;tick<=100;tick++){
      ticking=advanceVersus({...ticking,tick:ticking.tick+1});
      versusGlows.update(tabaoRush.publicView(ticking) as View);
    }
    expect(versusGlows.rebuilds).toBe(rebuilds);versusGlows.destroy();preview.mockClear();prepare.mockClear();
    const changed=items.map((item,index)=>index===0?{...item,kind:'chopped' as const,processes:['chop' as const]}:item);
    glows.update({...view,items:changed});expect(preview).toHaveBeenCalledTimes(view.stations.length);expect(prepare).not.toHaveBeenCalled();
    preview.mockClear();
    const stations=view.stations.map((station,index)=>index===0?{...station,fire:!station.fire}:station);
    glows.update({...view,items:changed,stations});expect(preview).toHaveBeenCalledTimes(8);expect(prepare).not.toHaveBeenCalled();
    let context:View={...view,items:changed,stations};
    const flight={item:required(items[0]),sink:0,start:{x:0,y:0},end:{x:1,y:1},startStep:0,due:100};
    const flights=[flight,{...flight,sink:1}];
    const hopped={...required(flights[1]),end:{x:2,y:1},due:120};
    for(const change of [{tutorial:{step:1}},{pantry:{ingredient:0,plates:0,refillAt:1000}},{gold:{dish:'satay',nextAt:1000}},{sabo:[flight]},{sabo:[{...flight,due:120}]},{sabo:flights},{sabo:[flight,hopped]}]){
      preview.mockClear();context={...context,...change};glows.update(context);
      const teaching=context.stations.filter(station=>station.type==='serving'||station.type==='dish-rack');
      expect(preview).toHaveBeenCalledTimes(teaching.length*8);
      for(const station of teaching)expect(preview.mock.calls.some(call=>call[2]===station.tile)).toBe(true);
      expect(prepare).not.toHaveBeenCalled();
    }
    glows.destroy();
  }finally{preview.mockRestore();prepare.mockRestore();}
});

it.each([false,true])('NFR-A11Y TR-032 HUD keeps main’s 55px values and star icons with 34px labels (%s)',async versus=>{
  const drawn:{value:string;font:string;x:number;y:number;width:number}[]=[];
  const ctx=new Proxy({font:'',fillText:(value:string,x:number,y:number,maxWidth?:number)=>{expect(maxWidth).toBeUndefined();drawn.push({value,font:ctx.font,x,y,width:ctx.measureText(value).width});},measureText:(value:string)=>{const size=Number(/(\d+)px/.exec(ctx.font)?.[1] ?? 34),known=glyphWidths[String(size)],advances=known??glyphWidths['34'];return {width:Array.from(value).reduce((sum,c)=>sum+(advances?.[c]??34),0)*(known?1:size/34)};},...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const {createPanels}=await import('./panels'),{Container}=await import('pixi.js'),{createRound}=await import('../src/rules/game');
  const {FIRST_KITCHEN}=await import('../src/levels/catalogue');
  const game=createRound({versus,levelId:versus?'arena-1':FIRST_KITCHEN.id});
  const players=[{id:'a',name:'A',seat:1,colour:'seat-1' as const,team:0 as const},{id:'b',name:'B',seat:2,colour:'seat-2' as const,team:1 as const}];
  const view=game.publicView(game.init(808,players,{}, {data:{},saved:null,teams:versus})) as View;
  const panels=createPanels(new Container(),{frames:new Map(),animations:new Map()} as unknown as Assets,0,[],versus);
  const active:View={...view,stations:[],cooks:[],tick:100,kitchens:view.kitchens.map(k=>({...k,score:9999,stars:2,orders:[]})),...(view.standings?{standings:view.standings.map(row=>({...row,score:9999}))}:{}),gold:versus?{dish:'chicken-rice',nextAt:1000}:null};
  drawn.length=0;panels.update(active,true);
  const labels=versus?[]:['Time','Score'];
  for(const value of labels){const label=drawn.find(d=>d.value===value);expect(label?.font).toMatch(/(?:^| )34px /);expect(label?.y).toBe(29);}
  expect(drawn.some(d=>d.value.includes(':')&&d.font.startsWith(versus?'34px':'55px'))).toBe(true);
  expect(drawn.filter(d=>d.value==='9999'&&d.font.startsWith(versus?'34px':'55px'))).toHaveLength(versus?2:1);
  if(!versus){
    const stars=drawn.filter(draw=>draw.value==='★' && draw.font.startsWith('55px'));
    expect(stars.map(({x,y})=>[x,y])).toEqual([[13,47],[68,47],[123,47]]);
  }
  for(const panel of panels.hud.filter(p=>p.sprite.visible))expect(panel.drawnBox.height).toBe(versus||panel===panels.hud[2]?55:89);
  if(versus)for(const panel of panels.teamPanels){expect(panel.canvas.width).toBe(377);expect(panel.canvas.height).toBe(55);}
  for(const value of drawn.filter(entry=>(entry.value.includes(':')||entry.value==='9999'||entry.value==='★')&&entry.font.startsWith(versus?'34px':'55px'))){expect(value.value).not.toBe('');expect(value.x).toBeGreaterThanOrEqual(13);expect(value.y).toBe(versus?42:value.value==='★'?47:76);expect(value.x+value.width).toBeLessThanOrEqual((value.value==='★'?191:value.value==='9999'?(versus?377:177):185)-13);}
  drawn.length=0;panels.update(active,true);expect(drawn).toEqual([]);
  for(const seconds of [208,599]){
    drawn.length=0;panels.update({...active,timer:{...active.timer,remaining:seconds*60}},true);
    const value=drawn.find(entry=>entry.value===(seconds===208?'3:28':'9:59'));expect(value).toBeDefined();
    expect(value?.x).toBe(13);expect(value?.y).toBe(versus?42:76);expect((value?.x ?? 0)+(value?.width ?? 0)).toBeLessThanOrEqual((panels.hud[0]?.drawnWidth ?? 0)-13);
  }
  panels.destroy();
});

it('TR-032 stage snaps first publication and animates two levels with the same x but different y',async()=>{
 const ctx=new Proxy({measureText:()=>({width:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
 vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
 vi.stubGlobal('matchMedia',()=>({matches:false}));let frame:FrameRequestCallback=()=>{};
 vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback)=>{frame=callback;return 1;});vi.stubGlobal('cancelAnimationFrame',()=>{});
 let now=1000;const time=vi.spyOn(performance,'now').mockImplementation(()=>now);
 const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw new Error('Fixture');
 const base=tabaoRush.publicView(state) as View;
 const first={...base.level,id:'stage-first',width:15,height:4,tiles:Array.from({length:60},()=>({kind:'floor' as const}))};
 const second={...first,id:'stage-second',height:5,tiles:Array.from({length:75},()=>({kind:'floor' as const}))};
 const rules=await import('../src/levels/round'),selection=vi.spyOn(rules,'roundLevel').mockReturnValue(second);
 try{
  const {kitchenFit}=await import('./content-bounds'),{createScreen}=await import('./screen');
  const a=kitchenFit(15,4),b=kitchenFit(15,5);expect(a.x).toBe(b.x);expect(a.y).not.toBe(b.y);
  const view={...base,level:first,roundLevelId:second.id,phase:'play' as const,stations:[],cooks:[],items:[],kitchens:[],orderEvents:[]};
  const screen=await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080},()=>false);
  const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
  expect(stage.position.x).toBe(a.x);expect(stage.position.y).toBe(a.y);expect(stage.scale.x).toBe(a.scale);
  now=1100;screen?.update({view:{...view,level:second,tick:1},width:1920,height:1080});
  frame(now+100);expect(stage.position.x).toBe(b.x);expect(stage.position.y).toBeGreaterThan(Math.min(a.y,b.y));expect(stage.position.y).toBeLessThan(Math.max(a.y,b.y));
  frame(now+1000);expect(stage.position.y).toBe(b.y);expect(stage.scale.x).toBe(b.scale);
  screen?.destroy();
 }finally{selection.mockRestore();time.mockRestore();}
});
// Use the selected source metadata before the integrator repacks assets/dist.
it('TR-041/TR-042 D-453 composes chicken rice with the exact A serving anchors', async () => {
  const source = JSON.parse(readFileSync(new URL('../../../assets/src/pipeline.json', import.meta.url), 'utf8')) as {sets:{id:string;frames:({id:string;anchor:[number,number];anchors?:Record<string,[number,number]>;composition?:{frame:string;slot:string;order:number}[]})[]}[]};
  const frames = source.sets.find(set=>set.id==='tabao-rush-items')?.frames;
  const plate = frames?.find(frame=>frame.id==='container-plate-clean');
  const dish = frames?.find(frame=>frame.id==='dish-chicken-rice-plated');
  expect(plate?.anchor).toEqual([44.5,44.5]);
  expect(dish?.composition).toEqual([
    {frame:'portion-rice-cooked',slot:'rice',order:10},
    {frame:'portion-chicken-chopped',slot:'chicken',order:20},
    {frame:'portion-cucumber-chopped',slot:'cucumber',order:30},
  ]);
  expect(dish?.composition?.map(layer=>plate?.anchors?.[layer.slot])).toEqual([[31.5,36.5],[56.5,51.5],[60.5,27.5]]);
});

it.each([false,true])('TR-035 retains every row plaque above its own counter crop (versus=%s)',async versus=>{
  const words:string[]=[];
  const ctx=new Proxy({fillText:(s:string)=>words.push(s),measureText:()=>({width:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(t,k)=>k in t?t[k as keyof typeof t]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:true}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {createRound}=await import('../src/rules/game');
  const game=createRound(versus?{versus:true,levelId:'arena-1'}:{});
  const view=versus ? game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{},{data:{},saved:null,teams:true})) as View : tabaoRush.publicView(required(loadLevel(FULL_KITCHEN,808,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state)) as View;
  const {Texture}=await import('pixi.js');
  const texture=new Texture();
  const frame={rect:[0,0,1920,1080],trim:[0,0],sourceSize:[1920,1080],anchor:[0,0],anchors:{},metadata:{}} satisfies Packed['frame'];
  const bodies=view.level.tiles.flatMap((t,i)=>t.kind==='station'&&t.stationId?[{id:t.stationId,tile:i}]:[]);
  assetConfig.override={frames:new Map([['kitchen',{texture,frame}]]),animations:new Map(),portraits:new Map(),divisor:1,levelBackgrounds:{[view.level.id]:{set:'kitchen',bakedBodies:bodies.map(b=>b.id)}} as Assets['levelBackgrounds'],stationAnchors:{[view.level.id]:{stations:bodies}},destroy(){}};
  const {createScreen}=await import('./screen');
  const screen=await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080},()=>false);
  const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
  const {floorTagRun}=await import('./floor-tags');
  const tagCount=view.level.twists?.flatMap(t=>t.tiles??[]).filter(tile=>floorTagRun(view.level,tile)?.first===tile).length ?? 0;
  const expected=Number(view.level.extinguisherTile!==undefined)+view.stations.filter(s=>s.type!=='dish-rack'&&s.type!=='return-counter').length;
  const floorLayer=stage.children.find(s=>s.zIndex===FLOOR_TAG_DEPTH);
  expect(floorLayer).toBeDefined();
  const decals=(floorLayer as unknown as Pixi.Container).children.filter(s=>s.visible);
  expect(decals).toHaveLength(tagCount);
  expect(floorLayer?.zIndex).toBeGreaterThan(-1);
  for(const actor of stage.children.filter(s=>s.visible&&s.zIndex>=0))expect(stage.children.indexOf(required(floorLayer))).toBeLessThan(stage.children.indexOf(actor));
  const camera=versus?(await import('./versus-model')).versusProjectY:projectY;
  const keys=Array.from({length:view.level.height},(_,row)=>camera(row+1,view.level.height)*10+0.25);
  const plaques=stage.children.filter(s=>s.visible&&keys.some(key=>Math.abs(key-s.zIndex)<.001));
  expect(plaques).toHaveLength(expected);
  expect(expected).toBeGreaterThan(0);
  const fronts=stage.children.filter(s=>s.visible&&s.zIndex>0&&s.zIndex<10000);
  expect(fronts.length).toBeGreaterThan(20);
  for(const plaque of plaques){
    const {DEPTH,TILE}=await import('./model');
    const front=fronts.find(f=>f.x===plaque.x&&Math.abs(f.zIndex-(plaque.zIndex-0.25-TILE*DEPTH*10))<.01);
    expect(front).toBeDefined();
    if(!front)throw new Error('Missing tile crop');
    expect(stage.children.indexOf(plaque)).toBeGreaterThan(stage.children.indexOf(front));
  }
  expect(words.filter(word=>word==='Throw across'||word==='Sabo hatch'||word==='Gold order')).toEqual([]);
  screen?.update({view:{...view,tick:view.tick+1},width:1920,height:1080});
  expect(stage.children.filter(s=>s.visible&&keys.some(key=>Math.abs(key-s.zIndex)<.001))).toHaveLength(expected);
  screen?.destroy();
});

it('TR-034 mounted badges clear real held compositions across every carry facing/sample',async()=>{
  const ctx=new Proxy({measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(t,k)=>k in t?t[k as keyof typeof t]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  const media={matches:true};vi.stubGlobal('matchMedia',()=>media);vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
  const {Texture}=await import('pixi.js'),{createScreen}=await import('./screen');
  const {createItemModels}=await import('./item-model'),{servedDishes}=await import('../dev/served-dishes.fixture');
  const {MARKER_OUTER_RADIUS}=await import('./panels');
  const frames=new Map(manifest.atlases.filter(a=>['tabao-rush-items','tabao-rush-cook-body','tabao-rush-cook-heads'].includes(a.set)).flatMap(a=>Object.entries(a.frames).map(([id,frame])=>{
    const texture=new Texture();texture.source.pixelWidth=frame.rect[2];texture.source.pixelHeight=frame.rect[3];
    return [id,{frame,texture,divisor:1}] as const;
  })));
  const animations=new Map(manifest.sets['tabao-rush-cook-body']?.animations.map(a=>{const animation={...a,loop:a.loop ?? false,fps:60};delete animation.strideTiles;return ['tabao-rush-cook-body:'+a.action,animation] as const;}));
  const assets:Assets={frames,animations,portraits:new Map(),divisor:1,destroy(){}};assetConfig.override=assets;
  const models=createItemModels(assets);
  const state=required(loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state);
  const base={...tabaoRush.publicView(state) as View,tick:0,orderEvents:[]};
  const items:Item[]=[
    {id:1,kind:'raw',ingredient:'chicken',place:{kind:'held',cook:'a'}},
    ...(['extinguisher','plate','chopped'] as const).map((kind,i)=>({id:10+i,kind,...(kind==='chopped'?{ingredient:'cucumber' as const}:{}),place:{kind:'held' as const,cook:'a'}})),
    {id:20,kind:'plate',container:'cup',place:{kind:'held',cook:'a'}},
    {id:21,kind:'plate',container:'cup',contents:[{id:22,kind:'cooked',ingredient:'kopi'}],place:{kind:'held',cook:'a'}},
    ...servedDishes().map(i=>({...i,place:{kind:'held' as const,cook:'a'}})),
  ];
  const screen=required(await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view:{...base,items:[required(items[0])]},width:1920,height:1080},()=>false));
  const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
  const bodies=manifest.atlases.filter(a=>a.set==='tabao-rush-cook-body').flatMap(a=>Object.entries(a.frames)).filter(([id])=>/^carry-walk-[a-z]+-\d+$/.test(id));
  expect(bodies).toHaveLength(64);
  const directions=['e','se','s','sw','w','nw','n','ne'];
  for(const reduced of [false,true])for(const [id,sampledBody] of bodies)for(const item of items)for(const y of [1.5,3]){
    media.matches=reduced;
    const [,,direction,sample]=id.split('-');
    const body=reduced?required(frames.get(`carry-walk-${required<string>(direction)}-0`)).frame:sampledBody;
    const cook={...required(base.cooks[0]),x:3,y,vx:0,vy:0,facing:directions.indexOf(required<string>(direction)) as View['cooks'][number]['facing']};
    const tick=Number(sample),view={...base,tick,cooks:[cook],items:[item]};
    screen.update({view,width:1920,height:1080});
    const model=models(item),fit=Math.min(89/(model.right-model.left),89/(model.bottom-model.top));
    const hand=required(body.anchors.hands),root=required(body.anchors.root);
    const top=projectY(y,base.level.height)+hand[1]-root[1]-(model.top+model.bottom)*fit/2+model.top*fit;
    const textures=model.draws.slice(0,model.used).map(d=>d.packed?.texture);
    const sprites=stage.children.filter(n=>n.visible&&textures.includes((n as Pixi.Sprite).texture));
    expect(sprites.length).toBe(model.used);
    expect(Math.min(...sprites.map(n=>n.y))).toBeCloseTo(top);
    const badge=required(stage.children.find(n=>n.visible&&n.zIndex===30000+projectY(y,base.level.height)));
    expect(badge.y+55/2+MARKER_OUTER_RADIUS).toBeLessThanOrEqual(top-8+1e-8);
  }
  screen.destroy();
});

it('TR-034 a fire worker draws the clip canister once and resumes the held prop when fire stops',async()=>{
  const ctx=new Proxy({measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(t,k)=>k in t?t[k as keyof typeof t]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:true}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {Texture}=await import('pixi.js'),{createScreen}=await import('./screen');
  const clip=new Texture(),item=new Texture();
  const frame={rect:[0,0,89,89],trim:[0,0],sourceSize:[89,89],anchor:[0,0],anchors:{root:[0,0],hands:[0,-55]},metadata:{}} satisfies Packed['frame'];
  assetConfig.override={frames:new Map([['clip',{texture:clip,frame}],['item-extinguisher',{texture:item,frame}]]),animations:new Map(['extinguish','carry-walk'].map(action=>['tabao-rush-cook-body:'+action,{action,fps:8,loop:true,directions:{e:['clip']}}])),portraits:new Map(),divisor:1,destroy(){}};
  const base=tabaoRush.publicView(required(loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state)) as View;
  const view={...base,cooks:base.cooks.map(c=>({...c,facing:0 as const})),items:[{id:1,kind:'extinguisher' as const,place:{kind:'held' as const,cook:'a'}}],stations:[{...required(base.stations[0]),fire:true,worker:1}]};
  const screen=required(await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080},()=>false));
  const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
  expect(stage.children.filter(n=>n.visible&&(n as Pixi.Sprite).texture===clip)).toHaveLength(1);
  expect(stage.children.filter(n=>n.visible&&(n as Pixi.Sprite).texture===item)).toHaveLength(0);
  screen.update({view:{...view,stations:[]},width:1920,height:1080});
  expect(stage.children.filter(n=>n.visible&&(n as Pixi.Sprite).texture===item)).toHaveLength(1);
  screen.destroy();
});

it('TR-030 publishes the rendered stage scale with world-space done plaque bounds',async()=>{
  const ctx=new Proxy({measureText:()=>({width:34}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:true}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {Texture}=await import('pixi.js'),{createScreen}=await import('./screen');
  const {kitchenFit}=await import('./content-bounds');
  const state=loadLevel(FULL_KITCHEN,707,Array.from({length:8},(_,i)=>({id:String(i),name:String(i),seat:i+1,colour:'seat-1' as const}))).state;
  if(!state)throw new Error('Fixture');
  const base=tabaoRush.publicView(state) as View;
  const view={...base,stations:base.stations.map(s=>s.type==='chop'?{...s,status:'done'}:s)} as View;
  const frame={rect:[0,0,48,40],trim:[0,0],sourceSize:[48,40],anchor:[0,0],anchors:{},metadata:{stateLayers:{empty:[],working:[],done:['station-cue-done']}}} satisfies Packed['frame'];
  const packed={texture:new Texture(),frame};
  assetConfig.override={frames:new Map([['station-chop',packed],['station-cue-done',packed]]),animations:new Map(),portraits:new Map(),divisor:1,destroy(){}};
  const root={append(){},dataset:{},style:{}} as unknown as HTMLElement&{__trDonePlaque():{width:number;height:number;restWidth:number;restHeight:number;stageScaleX:number;stageScaleY:number}|null};
  const screen=await createScreen(root,{view,width:1920,height:1080},()=>false);
  const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
  const sprite=stage.children.flatMap(c=>c.children).find(c=>(c as Pixi.Sprite).texture===packed.texture&&c.visible);
  if(!sprite)throw new Error('Missing done plaque');
  const fit=kitchenFit(view.level.width,view.level.height);
  expect(fit.scale).toBeCloseTo(1810/(view.level.width*120+42),6);
  // The Node Pixi stub omits ancestor transforms: provide world bounds explicitly.
  vi.spyOn(sprite,'getBounds').mockReturnValue({x:100,y:100,width:48*fit.scale,height:40*fit.scale} as ReturnType<typeof sprite.getBounds>);
  let plaque=root.__trDonePlaque();
  expect(plaque).toEqual({x:100,y:100,width:48*fit.scale,height:40*fit.scale,restWidth:48,restHeight:40,stageScaleX:fit.scale,stageScaleY:fit.scale});
  // Read the live renderer value, including an in-flight transition, on both axes.
  stage.scale.set(0.8,0.9);plaque=root.__trDonePlaque();
  expect(plaque?.stageScaleX).toBe(0.8);expect(plaque?.stageScaleY).toBe(0.9);
  screen?.destroy();
});


it.each([1920,1280])('TR-032 co-op HUD chips draw above every order card through entrance and viewport resizes (start %i)',async startWidth=>{
  const ctx=new Proxy({measureText:(value:string)=>({width:value.length*8,actualBoundingBoxAscent:25,actualBoundingBoxDescent:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get(target,key){return key in target?target[key as keyof typeof target]:()=>{};}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:false}));
  vi.spyOn(performance,'now').mockReturnValue(1000);
  let frame:FrameRequestCallback=()=>{};
  vi.stubGlobal('requestAnimationFrame',(callback:FrameRequestCallback)=>{frame=callback;return 1;});vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {createScreen}=await import('./screen');
  const state=required(loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state);
  const original=tabaoRush.publicView(state) as View;
  const serving=required(original.level.tiles.find(t=>t.kind==='station'&&t.stationType==='serving'));
  const base={...original,level:{...original.level,tiles:original.level.tiles.map((t,i)=>i===(original.level.height-1)*original.level.width-1?serving:t.kind==='station'&&t.stationType==='serving'?{kind:'floor' as const}:t)}},kitchen=required(original.kitchens[0]);
  const orders=Array.from({length:3},(_,id)=>({id,dish:'kopi-teh',arrivalStep:id===2?950:0,remaining:2400,total:2400,warning:false}));
  const publication=(tick:number,count:number)=>({...base,tick,kitchens:[{...kitchen,orders:orders.slice(0,count)}],orderEvents:[]});
  const screen=required(await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view:publication(935,2),width:startWidth,height:startWidth*9/16},()=>false));
  const scene=apps.stages.at(-1) as unknown as Pixi.Container;
  const hudLayer=required(scene.children.find(child=>child.zIndex===100000));
  // The pool is the first 12 groups with two children (paper and dish picture).
  const cards=hudLayer.children.filter(child=>child.zIndex===0&&child.children.length===2).slice(0,12);
  expect(cards).toHaveLength(12);
  const chips=required(hudLayer.children.find(child=>child.zIndex===1));
  expect(chips.children).toHaveLength(3);
  for(const chip of chips.children){expect(chip.parent).toBe(chips);expect(hudLayer.sortableChildren).toBe(true);}
  // Main puts chips and cards in the same parent, with cards later in draw order.
  for(const card of cards)expect(card.parent).toBe(hudLayer);
  let checkedEntranceStart=false;
  for(const width of [startWidth,1920,1280,1920,1280])for(const [tick,count] of [[935,2],[950,3],[970,3]] as const){
    screen.update({view:publication(tick,count),width,height:width*9/16});
    frame(performance.now());
    const visible=cards.filter(card=>card.visible);
    expect(visible).toHaveLength(count);
    if(tick===950&&!checkedEntranceStart){expect(required(visible[2]).scale.x).toBe(0.95);checkedEntranceStart=true;}
    for(const card of cards)for(const chip of chips.children)expect(required(chip.parent ?? undefined).zIndex).toBeGreaterThan(card.zIndex);
  }
  expect(checkedEntranceStart).toBe(true);
  screen.destroy();
});

it('TR-034 D-272 keeps bot pills centred on their cooks through nearby cue and cook updates',async()=>{
  const ctx=new Proxy({measureText:(word:string)=>({width:word==='→'?21:55,actualBoundingBoxAscent:25,actualBoundingBoxDescent:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(t,k)=>k in t?t[k as keyof typeof t]:()=>{}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const base=tabaoRush.publicView(required(loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'},{id:'b',name:'B',seat:2,colour:'seat-2'}]).state)) as View;
  const {Container}=await import('pixi.js'),{createPanels,MARKER_OUTER_RADIUS}=await import('./panels');
  const stage=new Container(),panels=createPanels(stage,{frames:new Map(),animations:new Map(),divisor:1,destroy(){}} as Assets,base.stations.length);
  for(let tick=0;tick<12;tick++){
    const view={...base,players:base.players.map(p=>({...p,bot:true})),tick,cooks:base.cooks.map((c,i)=>({...c,x:2+tick/20+i/10,y:1.5+i/20})),stations:base.stations.map(s=>({...s,status:tick%2?'working':'done',progress:tick,total:60}))} as View;
    const heldTops=[400,200];
    panels.update(view,true,heldTops);
    const badges=stage.children.filter(s=>s.visible&&s.zIndex>=30000&&s.zIndex<40000);
    expect(badges).toHaveLength(2);
    for(const [i,cook] of view.cooks.entries()){
      const badge=required(badges.find(s=>s.zIndex===30000+projectY(cook.y,view.level.height)));
      expect(badge.x+115/2).toBeCloseTo(projectX(cook.x,view.level.width));
      expect(badge.y+55/2+MARKER_OUTER_RADIUS).toBeLessThanOrEqual(required(heldTops[i])-8);
      // Pin the lower bound too: moving every pill to the most restrictive top must fail.
      expect(badge.y+55/2).toBeGreaterThanOrEqual(i===0?projectY(cook.y,view.level.height)-144+55/2:200-8-MARKER_OUTER_RADIUS);
    }
  }
  panels.destroy();
});


it.each([false,true])('TR-035 rejection obstacles track each team pop (versus=%s)',async versusMode=>{
  const ctx=new Proxy({measureText:(word:string)=>({width:word==='→'?21:55,actualBoundingBoxAscent:25,actualBoundingBoxDescent:0}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})}, {get:(t,k)=>k in t?t[k as keyof typeof t]:()=>{}});
  vi.stubGlobal('document',{createElement:()=>({width:0,height:0,getContext:()=>ctx})});
  const cue=await import('./station-cue'),original=cue.rejectionBox;
  let captured:{x:number;y:number;width:number;height:number}[]=[];
  const spy=vi.spyOn(cue,'rejectionBox').mockImplementation((...args)=>{captured=args[7].map(box=>({...box}));original(...args);});
  const {createRound}=await import('../src/rules/game'),{Container}=await import('pixi.js');
  const {createPanels,screenBoxToStage}=await import('./panels'),{kitchenFit}=await import('./content-bounds');
  const game=createRound(versusMode?{versus:true,levelId:'arena-1'}:{versus:false});
  const base=game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:versusMode})) as View;
  const panels=createPanels(new Container(),{frames:new Map(),animations:new Map()} as Assets,base.stations.length,[base.level],versusMode);
  const orderEvents=base.kitchens.map((k,i)=>({type:'served' as const,step:100,kitchen:k.id,order:i,dish:'chicken-rice',cook:i?'b':'a',seat:i+1,points:100,tip:20,delta:120}));
  panels.update({...base,tick:100,orderEvents,stations:base.stations.map(s=>({...s,rejection:{code:'dirty' as const}}))},true);
  expect(captured.length).toBeGreaterThan(0);
  const fit=kitchenFit(base.level.width,base.level.height,versusMode);
  const tracked=captured.slice(-2);
  if(!versusMode){
    const reservedNotice={...(fit.sideHud ? sideNoticeSlot : coopNoticeSlot)};
    screenBoxToStage(reservedNotice,fit);
    expect(tracked[1]).toEqual(reservedNotice);
  }
  for(const [team,kitchen] of base.kitchens.entries()){
    const pop=required(panels.pops.find(p=>p.sprite.visible&&p.kitchen===kitchen.id));
    const expected={x:pop.sprite.x,y:pop.sprite.y,width:pop.texture.frame.width,height:pop.texture.frame.height};
    screenBoxToStage(expected,fit);expect(tracked[team]).toEqual(expected);
  }
  panels.destroy();spy.mockRestore();
});


it.each([false,true].flatMap(versus=>['present','missing-anchors','missing-frame'].map(anchors=>({versus,anchors}))))('TR-034 TR-041 resting extinguisher anchor or main fallback ($versus, $anchors)',async ({versus,anchors})=>{
  const ctx=new Proxy({measureText:(value:string)=>({width:value.length*8}),...imageReadback,createLinearGradient:()=>({addColorStop(){}})},{get:(target,key)=>key in target?target[key as keyof typeof target]:()=>{}});
  vi.stubGlobal('document',{fonts:{load:async()=>[],ready:Promise.resolve()},createElement:()=>({width:0,height:0,getContext:()=>ctx,toDataURL:()=>''})});
  vi.stubGlobal('matchMedia',()=>({matches:true}));vi.stubGlobal('requestAnimationFrame',()=>1);vi.stubGlobal('cancelAnimationFrame',()=>{});
  const {Texture}=await import('pixi.js');
  const manifest=JSON.parse(readFileSync(new URL('../../../assets/dist/manifest.json',import.meta.url),'utf8')) as AssetManifest;
  const frames=new Map(manifest.atlases.flatMap(a=>Object.entries(a.frames).map(([id,frame])=>{const texture=new Texture();texture.source.pixelWidth=frame.rect[2];texture.source.pixelHeight=frame.rect[3];return [id,{frame,texture}] as const;})));
  assetConfig.override={frames,animations:new Map(),portraits:new Map(),divisor:1,destroy(){}};
  const state=loadLevel(FULL_KITCHEN,707,[{id:'a',name:'A',seat:1,colour:'seat-1'}]).state;if(!state)throw Error('Fixture');
  const base=tabaoRush.publicView(state) as View,view={...base,versus,cooks:[]};
  const stations=view.level.tiles.flatMap((t,tile)=>t.kind==='station'&&t.stationId?[{id:t.stationId,tile}]:[]);
  const bake=required(frames.values().next().value);frames.set('fixture-bake',bake);
  assetConfig.override.levelBackgrounds={[view.level.id]:{type:'level-background',set:'fixture-bake',look:'terrazzo',bakedBodies:stations.map(s=>s.id),stationAnchors:'',collisionMap:''}};
  assetConfig.override.stationAnchors={[view.level.id]:{stations}};
  const item=required(view.items.find(i=>i.kind==='extinguisher'));if(item.place.kind!=='counter')throw Error('Resting fixture');
  const tile=item.place.tile,row=Math.floor(tile/view.level.width),camera=versus?(await import('./versus-model')).versusProjectY:projectY;
  if(anchors==='missing-anchors'){const crate=required(frames.get('station-ingredient-crate'));frames.set('station-ingredient-crate',{...crate,frame:{...crate.frame,anchors:{}}});}
  if(anchors==='missing-frame')frames.delete('station-ingredient-crate');
  const {createScreen}=await import('./screen');
  const screen=await createScreen({append(){},dataset:{},style:{}} as unknown as HTMLElement,{view,width:1920,height:1080},()=>false);
  const stage=apps.stages.at(-1)?.children[1] as unknown as Pixi.Container;
  const packed=required(frames.get('item-extinguisher'));
  const sprite=required(stage.children.find(s=>s.visible&&(s as Pixi.Sprite).texture===packed.texture));
  const fit=Math.min(89/packed.frame.rect[2],55/packed.frame.rect[3]);
  if(anchors!=='present'){
    expect(sprite.x).toBeCloseTo(projectX(tile%view.level.width+0.5,view.level.width)+13-packed.frame.rect[2]*fit/2);
    expect(sprite.y).toBeCloseTo(camera(row+0.5,view.level.height)-34-packed.frame.rect[3]*fit/2);
    screen?.destroy();return;
  }
  const crate=required(frames.get('station-ingredient-crate'));
  const anchor=required(crate.frame.anchors.item),root=required(crate.frame.anchors.root);
  expect(sprite.x).toBeCloseTo(projectX(tile%view.level.width+0.5,view.level.width)+anchor[0]-root[0]+(packed.frame.trim[0]-packed.frame.anchor[0])*fit);
  expect(sprite.y).toBeCloseTo(camera(row+0.5,view.level.height)+anchor[1]-root[1]+(packed.frame.trim[1]-packed.frame.anchor[1])*fit);
  const {targetPlaque}=await import('./target-geometry'),{plaqueDepth,cookDepth}=await import('./cook-drawing');
  const plaque=required(targetPlaque(view.level,tile,versus)),top=camera(row,view.level.height)+plaque.top;
  const bottom=sprite.y+packed.frame.rect[3]*fit;
  const covered=Math.max(0,Math.min(bottom,top+plaque.height)-Math.max(sprite.y,top));
  expect(covered/(packed.frame.rect[3]*fit)).toBeLessThanOrEqual(0.13);
  expect(sprite.zIndex).toBeLessThan(plaqueDepth(row,view.level.height,camera(0,view.level.height)-projectY(0,view.level.height)));
  expect(sprite.zIndex).toBeLessThan(cookDepth(camera(row+1,view.level.height),0));
  screen?.destroy();
});
