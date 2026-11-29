import { potFoodInset } from './occupied-acceptance';
import { stationWork, workBeat, workWave } from './station-work';
import type { Work } from './station-work';
import { prepareDashStreaks } from './dash-streaks';
import { cookFrame } from './cook-motion';
import { tabaoRush } from '../src/rules/game';
import { observeSprite, resetAnnotations, lazyCrossInputs } from './uat-observer';
import { fireDepth, counterDepth, plaqueDepth, flightDepth, flightScale, cookDepth, restorePlaqueDepths, counterOccluders, ITEM_PRESENTATION } from './cook-drawing';
import { space } from '../../../packages/ui/src/scale';
import { versusProjectY } from './versus-model';
import type { Sound } from '@kaki/platform';
import { createKitchenSound } from './sound';
import type { SoundHistory } from './sound';
import { trolleyFrame, trolleyX, trolleyY } from './trolley-sprite';
import { matchingBake } from './bake';
import { roundLevel } from '../src/levels/round';
import type { ContentBoundsProps } from '../../../packages/platform/src/game/presentation';
import { wokContentBounds, rasterContentBounds, kitchenFit, kitchenDrawnBounds, tutorialKitchenFit } from './content-bounds';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { duration, bezierAt, bezier } from '../../../packages/ui/src/motion-tokens';
import { createTutorial } from './tutorial';
/* eslint-disable @typescript-eslint/prefer-for-of -- Indexed hot loops avoid iterator allocation. */
import { createItemModels, itemDrawCap } from './item-model';
import { createCookPicker } from './cook-picker';
import { ViewModel, colourFor, tintFor } from './view-model';
import { createStationHints, stationName } from './station-hints';
import { PLAQUE_Y, MARKER_OUTER_RADIUS, createPanels } from './panels';
// Registers renderer.prepare (PixiJS 8 adds it only through this extension), used to upload every texture before play.
import 'pixi.js/prepare';
import { Application, Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { THEMES } from '../../../packages/ui/src/themes';
import { ON_COLOUR, TIMBER_WORK_RING, TEAM_THEMES } from '../../../packages/ui/src/colour';
import { fontStack } from '../../../packages/ui/src/type';
import type { Item } from '../src/rules/state';
import { spriteCapacity, action, cookPosition, DIRECTIONS, FixedPool, flightPose, saboPose, transportTick, lerp, TILE, DEPTH, projectX, projectY as coopProjectY } from './model';
import type { View } from './model';
import { preload } from './assets';
import type { Packed, Animation } from './assets';
const depthOrder=(a:Container,b:Container)=>a.zIndex-b.zIndex;
// reduced-motion: prepared easing table only; draw uses motion.matches to settle kitchen movement immediately.
const kitchenMoveCurve = Array.from({ length: duration.slow + 1 }, (_, i) => bezierAt(bezier.inOut, i / duration.slow));
const coffeeTint=Number.parseInt(TIMBER_WORK_RING.face.slice(1),16);
const waterTint=Number.parseInt(TEAM_THEMES.blue.colour.slice(1),16);
const NEUTRAL_TINT=Number.parseInt(ON_COLOUR.slice(1),16);
/** PERF-024: atlas frame textures share one source; count its physical RGBA pixels once. */
export function uploadedTextureBytes(textures: readonly Texture[]): number {
  const sources = new Set(textures.map(texture => texture.source));
  let bytes = 0;
  for (const source of sources) bytes += source.pixelWidth * source.pixelHeight * 4;
  return bytes;
}
export interface Options extends ContentBoundsProps { portraits?: ReadonlyMap<string,string>; sound?: Sound | undefined; soundHistory?: SoundHistory | undefined; localLeader?: boolean; view: unknown; width: number; height: number; detail?: 'full' | 'half'; heads?: Readonly<Record<string,string>> }
const inputAcks:()=>Record<string,number>=(import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV?lazyCrossInputs(tabaoRush):()=>({});
interface Node { dashCook:number; observedItem:number|undefined; observedCook:string|undefined; observedFire:number|undefined; depth:number; sprite: Sprite; x: number; y: number; oldX: number; oldY: number; controlled: boolean; baseScale:number }
/** A single WebGL sprite scene. UI text is rasterised only at publication, never in RAF. */
export async function createScreen(root: HTMLElement, initial: Options, cancelled: () => boolean) {
  await Promise.allSettled([document.fonts.load(`34px ${fontStack.body}`, 'Time Score Stars Tips 0123456789 ★☆'),document.fonts.load(`bold 34px ${fontStack.body}`),document.fonts.load(`55px ${fontStack.display}`, 'Time Score Stars Tips 0123456789 ★☆'),document.fonts.ready]);
  const selectedId = (initial.view as View).roundLevelId;
  const selectedLevel = selectedId ? roundLevel({ levelId: selectedId, versus: !!(initial.view as View).versus }) : (initial.view as View).phase === 'tutorial' ? roundLevel() : (initial.view as View).level;
  const assets = await preload(initial.detail ?? 'full', selectedLevel.id);
  if (cancelled()) { assets.destroy(); return undefined; }
  if ((initial.view as View).versus) {
    const baked = matchingBake(selectedLevel, assets.levelBackgrounds, assets.stationAnchors);
    if (!baked || !assets.frames.has(baked.set)) {
      assets.destroy();
      throw new Error('Arena bake unavailable before ready');
    }
  }
  const app = new Application();
  await app.init({ width: 1920, height: 1080, preference: 'webgl', autoStart: false, antialias: false });
  app.stop();
  if (cancelled()) { app.destroy(true); assets.destroy(); return undefined; }
  root.append(app.canvas); app.canvas.setAttribute('aria-label', 'Wok the Fudge kitchen');
  root.style.position = 'relative';
  const picker = createCookPicker(root, initial.portraits ?? assets.portraits);
  const backdrop = new Sprite(); app.stage.addChild(backdrop);
  const stage = new Container(); stage.sortableChildren=false; app.stage.addChild(stage);
  const background = new Sprite(); stage.addChild(background); background.zIndex=-1;
  const ITEM_DRAW_CAP=itemDrawCap(assets);
  // Reserve every practice board before readiness, even when mounting the picker.
  const stationCapacity = Math.max((initial.view as View).stations.length, ...[TUTORIAL_LEVEL, selectedLevel].map(level => level.tiles.filter(tile => tile.kind === 'station' && tile.stationType && !tile.ingredient).length));
  const pool = new FixedPool<Node>(spriteCapacity(ITEM_DRAW_CAP, stationCapacity), () => {
    const sprite = new Sprite(); return { dashCook:-1, observedItem:undefined,observedCook:undefined,observedFire:undefined,depth:0, sprite, x: 0, y: 0, oldX: 0, oldY: 0, controlled: false, baseScale:1 };
  });
  const levels = [...new Map([TUTORIAL_LEVEL, selectedLevel, (initial.view as View).level].map(level=>[level.id,level])).values()];
  const hints = createStationHints(stage,levels,!!(initial.view as View).stationHints,!!(initial.view as View).versus);
  const descriptions = new Map(levels.map(level=>[level.id, 'Kitchen stations: ' + [...new Set(level.tiles.map((_,tile)=>stationName(level,tile)).filter(Boolean))].concat(level.twists?.some(t=>t.kind==='moving-trolley')?['Moving trolley']:[]).join(', ')]));
  let describedLevel: string | undefined;
  const panels=createPanels(stage,assets,Math.max(1,stationCapacity),levels,!!(initial.view as View).versus);
  const tutorial = createTutorial(root, () => { if (boundsReady) currentBounds?.(measureContent); }, panels.tutorialRoute?.canvas);
  app.stage.addChild(panels.layer);
  const emptyPlaqueKeys:readonly number[]=[];
  const plaqueKeys=new WeakMap<Sprite,number>();
  const tilePlaqueKeys=new Map<string,number[]>();
  for(const level of [TUTORIAL_LEVEL,selectedLevel,(initial.view as View).level]){
    const shift=(initial.view as View).versus?versusProjectY(0,level.height)-coopProjectY(0,level.height):0;
    tilePlaqueKeys.set(level.id,level.tiles.map((_,tile)=>plaqueDepth(Math.floor(tile/level.width),level.height,shift)));
  }
  for(const label of panels.labels)plaqueKeys.set(label.sprite,(label.sprite.y-PLAQUE_Y+TILE*DEPTH)*10+0.25);
  const stationFrames=new Map(Array.from(assets.frames,([id,packed])=>[id.replace(/^station-/,''),packed]));
  const stationBodies=Array.from({length:stationCapacity},()=>{const sprite=new Sprite();stage.addChild(sprite);return sprite;});
  const itemModels=createItemModels(assets,ITEM_DRAW_CAP,pool);
  const cookClips=new Map<string,Animation>(),maskNames=new Map<string,string>();
  for(const [name,clip] of assets.animations)if(name.startsWith('tabao-rush-cook-body:')){cookClips.set(clip.action,clip);if(!clip.action.endsWith('-mask'))maskNames.set(clip.action,clip.action+'-mask');}
  const headFrames=Array.from({length:8},()=>({name:'',frames:Array<Packed|undefined>(8),masks:Array<Packed|undefined>(8)}));
  const fireAnimation=assets.animations.get('tabao-rush-effects:fire');
  const fireFrames=fireAnimation?.frames?.map(id=>assets.frames.get(id)) ?? [];
  const workAtTile=new Int32Array(Math.max(selectedLevel.tiles.length,TUTORIAL_LEVEL.tiles.length,(initial.view as View).level.tiles.length));
  const stationJobs:(Work|undefined)[]=Array.from({length:stationCapacity});
  const turnedAt=new Float64Array(stationCapacity).fill(-1000);
  const steamFrames=assets.animations.get('tabao-rush-effects:steam')?.frames?.map(id=>assets.frames.get(id));
  const waterFrames=assets.animations.get('tabao-rush-effects:spray')?.frames?.map(id=>assets.frames.get(id));
  // The top 19 source pixels are the whisk. The lower half is the icon's
  // printed bowl; the real worktop already supplies the dish and ingredients.
  const mixIcon=assets.frames.get('step-mix');
  const whiskRect=mixIcon?.texture.frame;
  const whisk=mixIcon&&whiskRect?{...mixIcon,texture:new Texture({source:mixIcon.texture.source,
    frame:new Rectangle(whiskRect.x,whiskRect.y,whiskRect.width,Math.min(19/(mixIcon.divisor??1),whiskRect.height))})}:undefined;
  const blade=assets.frames.get('step-spread');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let heads=initial.heads;
  let view = initial.view as View, previous = view, publishedAt = performance.now(), frame = 0, destroyed = false;
  const dashes = prepareDashStreaks(stage);
  let cartNode:Node|undefined;
  let cartMovedAt = -Infinity, cartDx = 0, cartDy = 0;
  let viewportWidth=-1,viewportHeight=-1;
  let backgroundTexture: Texture | undefined;
  const bakeCache = new Map<string, ReturnType<typeof matchingBake>>();
  const bakeFor = (level: typeof selectedLevel) => {
    if (!bakeCache.has(level.id)) bakeCache.set(level.id, matchingBake(level, assets.levelBackgrounds, assets.stationAnchors));
    return bakeCache.get(level.id);
  };
  const practiceFit=tutorialKitchenFit(kitchenDrawnBounds(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height));
  const worldFits = new Map([TUTORIAL_LEVEL,selectedLevel,(initial.view as View).level].map(level=>[level.id,kitchenFit(level.width,level.height,!!(initial.view as View).versus)]));
  const kitchenTextures = new Map<string, Texture>();
  const generatedKitchens = new Set<Texture>();
  const occluders: {levelId:string;sprite:Sprite}[] = [];
  const itemBox = ITEM_PRESENTATION;
  let stagePublished=false;
  let stageFrom = 0, stageTo = 0, stageAt = 0, stageFromY=0, stageToY=0, stageFromScale=1, stageToScale=1;
  const distances=new Float64Array(8),poseStart=new Float64Array(8),poseActions=Array<string>(8).fill('idle');
  const vm=new ViewModel(pool.entries.length);
  function setDepth(node:Node,depth:number){node.depth=depth;}
  function worldX(x:number) { return projectX(x,view.level.width); }
  function projectY(y:number,height:number,z=0){return view.versus?versusProjectY(y,height,z):coopProjectY(y,height,z);}
  function worldY(y:number) { return projectY(y,view.level.height); }
  function place(packed: Packed | undefined, x: number, y: number, anchor: string | undefined, scale = 1, tint?: number, controlled = false, identity=0) {
    if (!packed) return;
    const n = pool.take(); if(!n)return; const f = packed.frame, a = (anchor===undefined?undefined:f.anchors[anchor]) ?? f.anchor;
    n.dashCook=-1; setDepth(n,y*10+pool.used/10000);if(!n.sprite.parent)stage.addChild(n.sprite); n.sprite.texture = packed.texture; n.sprite.visible = true; n.sprite.alpha=1;
    // bakedOutline pixels already contain ink; item sprites receive no extra outline.
    n.baseScale=scale*(packed.divisor??assets.divisor);n.sprite.pivot.set(0,0);n.sprite.rotation=0;n.sprite.scale.set(n.baseScale);n.sprite.tint=tint ?? NEUTRAL_TINT;
    // ART-PIPELINE §10: full-resolution source anchors (including nested anchors) at both details; scale before translation.
    n.x=x+(f.trim[0]-a[0])*scale;n.y=y+(f.trim[1]-a[1])*scale;
    const index=pool.used-1,slot=index*2,same=vm.ids[index]===identity;vm.ids[index]=identity; const oldX=vm.positions[slot],oldY=vm.positions[slot+1];n.oldX=same&&oldX!==undefined&&Number.isFinite(oldX)?oldX:n.x;n.oldY=same&&oldY!==undefined&&Number.isFinite(oldY)?oldY:n.y;vm.positions[slot]=n.x;vm.positions[slot+1]=n.y;n.controlled=controlled;
    n.sprite.position.set(n.x, n.y);
    return n;
  }
  function drawBackground() {
    const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 1080;
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = THEMES.console.background.colour; ctx.fillRect(0,0,1920,1080);
    const paints=THEMES.console.background.treatment.paints;for(let y=0;y<1080;y+=89)for(let x=0;x<1920;x+=89){for(let i=0;i<paints.length;i++){ctx.fillStyle=paints[i] ?? THEMES.console.background.colour;ctx.beginPath();ctx.arc(x+89*(i+1)/(paints.length+1),y+89*(i%2?0.62:0.3),5,0,Math.PI*2);ctx.fill();}}
    root.style.backgroundImage=`url(${canvas.toDataURL()})`;
    backgroundTexture = Texture.from(canvas); backdrop.texture = backgroundTexture;
  }
  function drawKitchen(level: View['level']) {
    const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 1080;
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
    ctx.strokeStyle = THEMES.console.panel.edge.colour;
    for (let i=0;i<level.tiles.length;i++) {
      const tile = level.tiles[i]; if (!tile) continue;
      const x=projectX(i%level.width,level.width), y=projectY(Math.floor(i/level.width),level.height);
      ctx.fillStyle = tile.kind === 'floor' ? THEMES.console.panel.to : THEMES.console.chip.fill;
      ctx.fillRect(x,y,TILE,TILE*DEPTH); ctx.strokeRect(x,y,TILE,TILE*DEPTH);
      // A missing bake/anchor sidecar leaves only the generated counter. Use the
      // prepared raw portion in each Timber bin (or its name if that frame is absent).
      if (tile.kind==='station' && tile.ingredient) {
        const ingredient = assets.frames.get('item-'+tile.ingredient+'-raw');
        const image = ingredient?.texture.source.resource as CanvasImageSource | undefined;
        if (ingredient && image) {
          const rect = ingredient.texture.frame;
          const scale = Math.min(space[89]/rect.width, space[55]/rect.height);
          const width = rect.width*scale, height = rect.height*scale;
          ctx.drawImage(image,rect.x,rect.y,rect.width,rect.height,
            x+(TILE-width)/2,y+(PLAQUE_Y-height)/2,width,height);
        }
      }
    }
    return Texture.from(canvas);
  }
  function animation(actionName:string,direction:string,index:number) {
    const anim=cookClips.get(actionName), ids=anim?.directions?.[direction];
    if (!ids?.length || !anim) return undefined;
    const elapsed=Math.max(0,view.tick-(poseStart[index] ?? 0))/60;
    const sample=anim.strideTiles ? (distances[index] ?? 0)/anim.strideTiles*ids.length : elapsed*anim.fps;
    // NFR-A11Y: keep the action/direction, drop its authored frame motion.
    const slot=cookFrame(sample,ids.length,anim.loop,motion.matches);
    return assets.frames.get(ids[slot] ?? '');
  }

  function cookIndex(id:string){for(let i=0;i<view.cooks.length;i++)if(view.cooks[i]?.id===id)return i;return -1;}
  const heldTops=Array<number>(8).fill(Infinity);
  // Publication-only cache: preserve release geometry across thrower movement/turns.
  const releaseAnchors=Array.from({length:pool.entries.length},()=>({id:-1,handHeight:0,heldScale:1,centre:0}));
  function releaseAnchor(id:number){
    let free=-1;
    for(let i=0;i<releaseAnchors.length;i++){const entry=releaseAnchors[i];if(entry?.id===id)return entry;if(entry?.id===-1)free=i;}
    const entry=releaseAnchors[free];if(entry){entry.id=id;entry.handHeight=0;entry.heldScale=1;entry.centre=0;}return entry;
  }
  // Each extent and the composition top are quadratic in flight progress. Split
  // horizontal motion at its turning point, then solve each monotonic overlap
  // interval. Reserve the minimum top across those intervals, including vertices.
  function flightBadgeTop(item:Item, badgeX:number, handHeight:number, heldScale:number, centre:number, left:number, right:number, top:number){
    if(item.place.kind!=='flight')return Infinity;
    const flight=item.place, dx=worldX(flight.end.x)-worldX(flight.start.x);
    const dy=worldY(flight.end.y)-worldY(flight.start.y);
    const x0=worldX(flight.start.x), y0=worldY(flight.start.y);
    const shift=-centre*heldScale;
    const lq=shift+left*(heldScale-1),rq=shift+right*(heldScale-1);
    const tq=-handHeight+top*(heldScale-1);
    const qa=4*TILE+tq,qb=dy-4*TILE-2*tq,qc=y0+top+tq;
    const end=Math.min(1,15/flight.duration);
    let highest=Infinity;
    // Both edges have the same turning point only when their scale is fixed;
    // split at both vertices to keep every interval monotonic.
    const lv=lq===0?-1:1-dx/(2*lq),rv=rq===0?-1:1-dx/(2*rq);
    let start=0;
    while(start<end){
      let stop=end;
      if(lv>start&&lv<stop)stop=lv;
      if(rv>start&&rv<stop)stop=rv;
      let lo=start,hi=stop;
      for(let edge=0;edge<2;edge++){
        const q=edge===0?lq:rq,base=edge===0?left:right;
        const bound=badgeX+(edge===0?MARKER_OUTER_RADIUS:-MARKER_OUTER_RADIUS);
        const v0=x0+dx*lo+base+q*(1-lo)*(1-lo);
        const v1=x0+dx*hi+base+q*(1-hi)*(1-hi);
        const ok0=edge===0?v0<=bound:v0>=bound,ok1=edge===0?v1<=bound:v1>=bound;
        if(!ok0&&!ok1){lo=hi+1;break;}
        if(ok0!==ok1){
          let a=lo,b=hi;
          for(let n=0;n<40;n++){
            const mid=(a+b)/2,value=x0+dx*mid+base+q*(1-mid)*(1-mid);
            const ok=edge===0?value<=bound:value>=bound;
            if(ok===ok0)a=mid;else b=mid;
          }
          if(ok0)hi=(a+b)/2;else lo=(a+b)/2;
        }
      }
      if(lo<=hi){
        highest=Math.min(highest,qa*lo*lo+qb*lo+qc,qa*hi*hi+qb*hi+qc);
        const peak=-qb/(2*qa);
        if(qa>0&&peak>lo&&peak<hi)highest=Math.min(highest,qa*peak*peak+qb*peak+qc);
      }
      start=stop;
    }
    return highest;
  }
  const poseBuffer = { x: 0, y: 0, height: 0, release: 0 };
  const flying = new FixedPool<{ item: Item | undefined; node: Node | undefined; x: number; y: number; handHeight: number; shadow: boolean; heldScale:number; centre:number; depthOffset:number; publishScale:number }>(
    pool.entries.length, () => ({ item: undefined, node: undefined, x: 0, y: 0, handHeight: 0, shadow: false, heldScale:1, centre:0, depthOffset:0, publishScale:1 }));
  function trackFlight(item: Item, node: Node, x: number, y: number, handHeight: number, shadow: boolean, heldScale=1, centre=0, depthOffset=0, publishScale=1) {
    const entry=flying.take();if(!entry)return;
    entry.item=item;entry.node=node;entry.x=x;entry.y=y;entry.handHeight=handHeight;entry.shadow=shadow;entry.heldScale=heldScale;entry.centre=centre;entry.depthOffset=depthOffset;entry.publishScale=publishScale;
  }
  const saboNodes=new FixedPool<{node:Node|undefined;flight:NonNullable<View['sabo']>[number]|undefined;x:number;y:number}>(2*ITEM_DRAW_CAP,()=>({node:undefined,flight:undefined,x:0,y:0}));
  function isSabo(id:number){for(let i=0;i<(view.sabo?.length ?? 0);i++)if(view.sabo?.[i]?.item.id===id)return true;return false;}
  function groundDepth(x:number,y:number){
    const tile=view.level.tiles[Math.floor(y)*view.level.width+Math.floor(x)];
    return flightDepth(worldY(y),tile?.kind==='counter'||tile?.kind==='station'?worldY(Math.floor(y))*10:undefined);
  }
  function drawItems() {
    flying.reset();saboNodes.reset();heldTops.fill(Infinity);
    for(let slot=0;slot<releaseAnchors.length;slot++){
      const entry=releaseAnchors[slot];if(!entry||entry.id===-1)continue;const id=entry.id;
      let active=false;for(let i=0;i<view.items.length;i++){const item=view.items[i];if(item?.id===id&&(item.place.kind==='held'||item.place.kind==='flight')){active=true;break;}}
      if(!active)entry.id=-1;
    }
    for (let itemIndex=0;itemIndex<view.items.length;itemIndex++) {
      const item=view.items[itemIndex];if(!item||isSabo(item.id))continue;
      let x:number,y:number,controlled=false,sourceAnchor=false,releaseHeight=0,heldScale=1,centre=0,flightKey=0;
      if (item.place.kind==='held') {
        const index=cookIndex(item.place.cook);
        const cook=view.cooks[index]; if (!cook) continue;
        const body=animation(poseActions[index] ?? 'idle',DIRECTIONS[cook.facing],index);
        // The extinguish clip already contains the canister prop.
        if(poseActions[index]==='extinguish'&&item.kind==='extinguisher')continue;
        const hand=body?.frame.anchors.hands, origin=body?.frame.anchors.root;
        if(!hand || !origin)continue;
        const model=itemModels(item),fit=Math.min(itemBox.width/Math.max(1,model.right-model.left),itemBox.heldHeight/Math.max(1,model.bottom-model.top));
        x=worldX(cook.x)+hand[0]-origin[0]-(model.left+model.right)*fit/2;
        y=worldY(cook.y)+hand[1]-origin[1]-(model.top+model.bottom)*fit/2; controlled=true;
        heldTops[index]=y+model.top*fit;
        const anchor=releaseAnchor(item.id);if(!anchor)continue;
        anchor.handHeight=origin[1]-hand[1]+(model.top+model.bottom)*fit/2;
        anchor.heldScale=fit;anchor.centre=(model.left+model.right)/2-(hand[0]-origin[0])/fit;
      } else if (item.place.kind==='flight') {
        const pose=flightPose(item,view.tick,poseBuffer);
        const groundX=worldX(pose.x),groundY=worldY(pose.y);
        let anchor;for(let slot=0;slot<releaseAnchors.length;slot++){const entry=releaseAnchors[slot];if(entry?.id===item.id){anchor=entry;break;}}
        if(!anchor){
          const thrower=cookIndex(item.place.thrower),cook=view.cooks[thrower],model=itemModels(item);
          const fit=Math.min(itemBox.width/Math.max(1,model.right-model.left),itemBox.heldHeight/Math.max(1,model.bottom-model.top));
          // A first observed flight has no held publication; sample frame zero once.
          const first=cook?cookClips.get('carry-walk')?.directions?.[DIRECTIONS[cook.facing]]?.[0]:undefined;
          const body=first?assets.frames.get(first):undefined;
          const hand=body?.frame.anchors.hands,root=body?.frame.anchors.root;
          anchor=releaseAnchor(item.id);if(!anchor)continue;
          anchor.heldScale=fit;anchor.handHeight=hand&&root?root[1]-hand[1]+(model.top+model.bottom)*fit/2:0;
          anchor.centre=(model.left+model.right)/2-(hand&&root?(hand[0]-root[0])/fit:0);
        }
        heldScale=anchor.heldScale;centre=anchor.centre;
        const handHeight=anchor.handHeight;
        flightKey=groundDepth(pose.x,pose.y);
        releaseHeight=handHeight;
        const height=pose.height+handHeight*pose.release*pose.release;
        const shadowFactor=1/(1+height/(TILE*0.5));
        const shadow=place(assets.frames.get('shadow-0'),groundX,groundY,'origin',shadowFactor,undefined,true,item.id*(ITEM_DRAW_CAP+1)+ITEM_DRAW_CAP+1);
        if(shadow){shadow.sprite.alpha=shadowFactor;setDepth(shadow,flightKey-0.01);trackFlight(item,shadow,(shadow.x-groundX)/shadowFactor,(shadow.y-groundY)/shadowFactor,handHeight,true,1,0,-0.01);}
        x=groundX-centre*heldScale*pose.release*pose.release; y=groundY-height; controlled=true;
        if(view.tick-item.place.startStep<15){
          const thrower=cookIndex(item.place.thrower),model=itemModels(item);
          const cook=view.cooks[thrower],fit=flightScale(heldScale,pose.release);
          if(cook){
            const badgeX=worldX(cook.x);
            if(x+model.left*fit<=badgeX+MARKER_OUTER_RADIUS&&x+model.right*fit>=badgeX-MARKER_OUTER_RADIUS)
              heldTops[thrower]=Math.min(heldTops[thrower] ?? Infinity,flightBadgeTop(item,badgeX,handHeight,heldScale,centre,model.left,model.right,model.top));
          }
        }
      } else {
        x=worldX(item.place.tile%view.level.width+0.5);y=worldY(Math.floor(item.place.tile/view.level.width)+0.5);
        if(item.place.kind==='counter'){
          if(item.kind==='extinguisher'&&item.place.tile===view.level.extinguisherTile){
            // Match station strips: the item's source anchor meets the crate's item socket.
            const frame=stationFrames.get('ingredient-crate')?.frame,anchor=frame?.anchors.item,root=frame?.anchors.root;
            if(anchor&&root){x+=anchor[0]-root[0];y+=anchor[1]-root[1];sourceAnchor=true;}else{x+=space[13];y-=space[34];}
          }else{
            const tile=view.level.tiles[item.place.tile];
            x+=space[13]-(tile?.kind==='station' && tile.stationType==='pot' ? potFoodInset : 0);
            y-=space[34];
          }
        }
      }
      const begin=pool.used;
      drawItem(item,x,y,controlled,item.place.kind==='counter',item.place.kind==='held',item.place.kind==='flight'?flightScale(heldScale,poseBuffer.release):1,sourceAnchor);
      if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)for(let i=begin;i<pool.used;i++){const n=pool.entries[i];if(n)n.observedItem=item.id;}
      if(item.place.kind==='counter')for(let i=begin;i<pool.used;i++){const n=pool.entries[i];if(n)setDepth(n,counterDepth(Math.floor(item.place.tile/view.level.width),view.level.height)+(view.versus?versusProjectY(0,view.level.height)-coopProjectY(0,view.level.height):0)*10+0.5+(i-begin)/10000);}
      if(item.place.kind==='flight')for(let i=begin;i<pool.used;i++){const node=pool.entries[i];if(node){const fit=flightScale(heldScale,poseBuffer.release);setDepth(node,flightKey+(i-begin)/10000);trackFlight(item,node,(node.x-x)/fit,(node.y-y)/fit,releaseHeight,false,heldScale,centre,(i-begin)/10000,fit);}}
      if(item.place.kind==='held'){
        const index=cookIndex(item.place.cook);
        const cook=view.cooks[index];
        for(let i=begin;i<pool.used;i++){const n=pool.entries[i];if(n && cook){n.dashCook=index;setDepth(n,worldY(cook.y)*10+0.4+(i-begin)/10000);}}
      }
    }
  }
  function drawSabo(){
    for(let i=0;i<(view.sabo?.length ?? 0);i++){
      const flight=view.sabo?.[i];if(!flight)continue;
      const pose=saboPose(flight,view.tick,poseBuffer);
      const x=worldX(pose.x),y=worldY(pose.y)-pose.height,begin=pool.used;
      drawItem(flight.item,x,y,true,false);
      for(let j=begin;j<pool.used;j++){const node=pool.entries[j],entry=saboNodes.take();if(!node||!entry)continue;entry.node=node;entry.flight=flight;entry.x=node.x-x;entry.y=node.y-y;setDepth(node,19999);}
    }
  }
  function drawItem(item:Item,x:number,y:number,controlled:boolean,counter:boolean,held=false,flightFit=1,stationAnchor=false){
    const model=itemModels(item);
    const fit=counter||held?Math.min(itemBox.width/Math.max(1,model.right-model.left),(held?itemBox.heldHeight:itemBox.height)/Math.max(1,model.bottom-model.top)):flightFit;
    if(counter&&!stationAnchor){x-=(model.left+model.right)*fit/2;y-=(model.top+model.bottom)*fit/2;}
    const stationIndex=counter&&!motion.matches&&item.place.kind==='counter'?workAtTile[item.place.tile]:undefined;
    const job=stationIndex===undefined?undefined:stationJobs[stationIndex];
    const beat=workBeat(view.tick);
    for(let i=0;i<model.used;i++){
      const draw=model.draws[i];if(!draw)continue;
      let dx=0,dy=0;
      if(job==='mix'&&i>0){dx=5*workWave(beat,2*i);dy=3*workWave(beat,2*i+2);}
      if(job==='wash'){dx=7*workWave(beat);dy=2*workWave(beat,2);}
      if(job==='stir'){dx=6*workWave(beat);dy=-7*Math.max(0,workWave(beat,2));}
      if(job==='turn'&&stationIndex!==undefined)dy=-14*Math.sin(Math.PI*(view.tick-(turnedAt[stationIndex] ?? view.tick))/24);
      const node=place(draw.packed,x+draw.x*fit+dx,y+draw.y*fit+dy,undefined,draw.scale*fit,undefined,controlled,item.id*(ITEM_DRAW_CAP+1)+i+1);
      if(node)setDepth(node,y*10+i/10000);
    }
  }
  /** Reuse the reserved station effect slot. Ready, paused manual work and
   * reduced motion retain the existing stationary glyph and progress segments. */
  function showWork(job:Work,tile:number){
    const beat=workBeat(view.tick),wave=workWave(beat);
    const row=Math.floor(tile/view.level.width);
    let x=worldX(tile%view.level.width+0.5)+space[13];
    let y=worldY(row+0.5)-space[34];
    let angle=0,scale:number,tint:number|undefined;
    let frame:Packed|undefined;
    if(job==='spread'||job==='mix'){
      frame=job==='spread'?blade:whisk;scale=1.25;
      x+=job==='spread'?10*wave:10*workWave(beat,2);
      y+=job==='spread'?-6:-7+5*wave;
      angle=job==='spread'?-0.25+0.25*wave:0.5*wave;
    }else if(job==='wash'||job==='brew'){
      frame=waterFrames?.[Math.floor(beat/2)];
      x+=job==='wash'?-27+6*wave:-10;
      y+=job==='wash'?-30-5*workWave(beat,2):-62+beat*3;
      tint=job==='wash'?waterTint:coffeeTint;
      angle=job==='wash'?0.75:1.72;
      scale=job==='wash'?0.74:0.68;
    }else{
      frame=steamFrames?.[Math.floor(beat/2)];
      x+=22+5*wave-(job==='simmer'?potFoodInset:0);
      y-=10+beat*2;
      scale=job==='sizzle'||job==='turn'?1.05:1.27;
    }
    const node=place(frame,x,y,undefined,scale,tint,false,-20000-tile);
    if(!node)return;
    if(angle){
      const dx=node.x-x,dy=node.y-y;
      node.x=x+dx*Math.cos(angle)-dy*Math.sin(angle);
      node.y=y+dx*Math.sin(angle)+dy*Math.cos(angle);
      node.sprite.rotation=angle;
    }
    setDepth(node,counterDepth(row,view.level.height)+(view.versus?versusProjectY(0,view.level.height)-coopProjectY(0,view.level.height):0)*10+0.9);
  }
  let publishedCards=-1,publishedOverflow=-1;
  let boundsReady = false;
  let currentBounds = initial.contentBounds;
  const playKitchen = createKitchenSound();
  function update(options:Options) {
    const next=options.view as View;
    playKitchen(next, options.sound, options.soundHistory);
    if(next.level!==view.level || next.tick<view.tick){poseActions.fill('idle');poseStart.fill(next.tick);distances.fill(0);vm.positions.fill(NaN);}
    const previousUsed=pool.used;
    if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)for(let i=0;i<pool.used;i++){const n=pool.entries[i];if(n){resetAnnotations(n);}}
    heads=options.heads ?? next.heads; previous=view; view=next; publishedAt=performance.now(); pool.reset();
    let viewportChanged = false;
    if(viewportWidth!==options.width||viewportHeight!==options.height){
    viewportChanged = true;
    viewportWidth=options.width;viewportHeight=options.height;
    const fit=Math.min(options.width/1920,options.height/1080);
    app.canvas.style.display="block";app.canvas.style.margin=`${String((options.height-1080*fit)/2)}px auto`;
    app.canvas.style.width=`${String(1920*fit)}px`; app.canvas.style.height=`${String(1080*fit)}px`;
    }
    const fit=view.phase==='tutorial' ? practiceFit : worldFits.get(view.level.id);
    if(!fit)throw new Error('Kitchen was not prepared before ready');
    const {x:destination,y:destinationY,scale:destinationScale}=fit;
    if (!stagePublished || destination!==stageTo || destinationY!==stageToY || destinationScale!==stageToScale || view.level.id!==previous.level.id || view.phase!==previous.phase) {
      stageFrom=stagePublished?stage.position.x:destination;stageFromY=stagePublished?stage.position.y:destinationY;stageFromScale=stagePublished?stage.scale.x:destinationScale;
      stageTo=destination;stageToY=destinationY;stageToScale=destinationScale;stageAt=performance.now();
      if(!stagePublished){stage.position.set(stageTo,stageToY);stage.scale.set(stageToScale);}stagePublished=true;
    }
    if (motion.matches) {stage.position.set(stageTo,stageToY);stage.scale.set(stageToScale); }
    if(view.phase==='tutorial'||previous.phase==='tutorial')tutorial.update(view, options.width, options.height);
    if(view.phase==='pick'||previous.phase==='pick')picker.update(view,options.width,options.height);
    if (boundsReady && (viewportChanged || view.phase !== previous.phase || view.tutorial?.step !== previous.tutorial?.step || currentBounds !== options.contentBounds)) { currentBounds = options.contentBounds; currentBounds?.(measureContent); }
    const kitchenTexture = kitchenTextures.get(view.level.id);
    if (!kitchenTexture) throw new Error('Kitchen was not prepared before ready');
    background.texture = kitchenTexture;
    const candidate = bakeFor(view.level);
    const baked = candidate && assets.frames.has(candidate.set) ? candidate : undefined;
    const packed = baked ? assets.frames.get(baked.set) : undefined;
    background.scale.set(packed ? (packed.divisor??assets.divisor) : 1);
    background.position.set(packed?.frame.trim[0] ?? 0, (packed?.frame.trim[1] ?? 0)+(baked&&view.versus?versusProjectY(0,view.level.height)-coopProjectY(0,view.level.height):0));
    for(let i=0;i<occluders.length;i++){const entry=occluders[i];if(entry)entry.sprite.visible=entry.levelId===view.level.id;}
    const advancing = view.level.id === previous.level.id && view.phase === previous.phase && view.tick > previous.tick;
    if (view.level.id !== previous.level.id || view.phase !== previous.phase || view.tick < previous.tick) dashes.clear();
    for(let i=0;i<view.cooks.length;i++) {
      const cook=view.cooks[i]; if(!cook) continue;
      const direction=DIRECTIONS[cook.facing];
      const old=previous.cooks[i];
      if(old && next.tick>previous.tick)distances[i]=(distances[i] ?? 0)+Math.hypot(cook.x-old.x,cook.y-old.y);
      if (!motion.matches && advancing && old?.id === cook.id && (cook.dashReadyAt ?? 0) > (old.dashReadyAt ?? 0)) {
        dashes.start(i,worldX(old.x),worldY(old.y),worldX(cook.x),worldY(cook.y),publishedAt);
      }
      let act=action(view,i);
      const last=poseActions[i] ?? 'idle';
      if(act!=='carry-walk' && (last==='serve'||last==='throw') && view.tick-(poseStart[i] ?? 0)<30)act=last;
      if(last!==act){poseActions[i]=act;poseStart[i]=view.tick;}
      const body=animation(act,direction,i);
      const colour=colourFor(view,i);
      const tint=tintFor(colour), x=worldX(cook.x),y=worldY(cook.y);
      const cookBegin=pool.used;
      place(body,x,y,'root',1,undefined,true);
      place(animation(maskNames.get(act) ?? '',direction,i),x,y,'root',1,tint,true);
      const head=body?.frame.anchors.head, origin=body?.frame.anchors.root;
      if(head && origin) {
        const cached=headFrames[i],name=heads?.[cook.id] ?? 'cap';
        if(cached){if(cached.name!==name){cached.name=name;for(let d=0;d<DIRECTIONS.length;d++){const id=`head-${name}-${DIRECTIONS[d] ?? 'e'}`;cached.frames[d]=assets.frames.get(id);cached.masks[d]=assets.frames.get(id+'-mask');}}
          place(cached.frames[cook.facing],x+head[0]-origin[0],y+head[1]-origin[1],'head',1,undefined,true);
          place(cached.masks[cook.facing],x+head[0]-origin[0],y+head[1]-origin[1],'head',1,tint,true);
        }
      }
      for(let slot=cookBegin;slot<pool.used;slot++){const n=pool.entries[slot];if(n){n.dashCook=i;setDepth(n,cookDepth(y,slot-cookBegin));if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)n.observedCook=cook.id;}}
    }
    const before = previous.trolley, after = view.trolley;
    if (!before || !after || view.phase !== previous.phase || view.level.id !== previous.level.id || view.tick < previous.tick) cartMovedAt = -Infinity;
    else if (before.tile !== after.tile) {
      const width = view.level.width;
      const dx = trolleyX(before.tile,width)-trolleyX(after.tile,width);
      const dy = trolleyY(before.tile,width)-trolleyY(after.tile,width);
      cartMovedAt = advancing && !motion.matches && Math.abs(dx)+Math.abs(dy) === 1 ? publishedAt : -Infinity;
      cartDx = dx*TILE;
      cartDy = dy*TILE*DEPTH;
    }
    cartNode = view.trolley ? place(trolleyFrame(assets),worldX(trolleyX(view.trolley.tile,view.level.width)),worldY(trolleyY(view.trolley.tile,view.level.width)),'root',1,undefined,true) : undefined;
    for(let i=0;i<stationBodies.length;i++){
      const sprite=stationBodies[i],station=view.stations[i];if(!sprite)continue;
      const packed=!baked && station ? stationFrames.get(station.type) : undefined;
      sprite.visible=!!packed;
      if(packed&&station){const f=packed.frame;sprite.texture=packed.texture;sprite.scale.set(packed.divisor??assets.divisor);sprite.position.set(worldX(station.tile%view.level.width+0.5)+f.trim[0]-f.anchor[0],worldY(Math.floor(station.tile/view.level.width)+0.5)+f.trim[1]-f.anchor[1]);sprite.zIndex=worldY(Math.floor(station.tile/view.level.width))*10;}
    }
    workAtTile.fill(-1);
    for(let i=0;i<view.stations.length;i++){
      const station=view.stations[i];if(!station)continue;
      const old=previous.stations[i];
      if(view.level.id!==previous.level.id||!station.turned||old?.tile!==station.tile||old.contents?.id!==station.contents?.id||view.tick<previous.tick)turnedAt[i]=-1000;
      else if(!old.turned)turnedAt[i]=view.tick;
      const job=stationWork(station,view.tick-(turnedAt[i] ?? -1000)<25);
      stationJobs[i]=job;
      if(job)workAtTile[station.tile]=i;
    }
    drawItems();drawSabo();
    for(let i=0;i<view.cooks.length;i++){
      const cook=view.cooks[i];if(!cook || poseActions[i]!=='carry-walk')continue;
      const node=place(animation('carry-walk-hands',DIRECTIONS[cook.facing],i),worldX(cook.x),worldY(cook.y),'root',1,undefined,true);
      if(node){node.dashCook=i;setDepth(node,worldY(cook.y)*10+0.5);}
    }
    for(let stationIndex=0;stationIndex<view.stations.length;stationIndex++){
      const s=view.stations[stationIndex];if(!s)continue;
      if(!s.fire){
        const job=stationJobs[stationIndex];
        if(!motion.matches&&job&&job!=='chop')showWork(job,s.tile);
        continue;
      }
      const frame=stationFrames.get(s.type)?.frame,root=frame?.anchors.root,anchor=frame?.anchors.fire;
      const fire=place(fireFrames[motion.matches?0:Math.floor(view.tick/60*(fireAnimation?.fps ?? 0))%fireFrames.length],worldX(s.tile%view.level.width+0.5)+(anchor?.[0] ?? 96)-(root?.[0] ?? 96),worldY(Math.floor(s.tile/view.level.width)+0.5)+(anchor?.[1] ?? 120)-(root?.[1] ?? 128),'origin',1,undefined,false,-10000-s.tile);
      if(fire){setDepth(fire,fireDepth(worldY(Math.floor(s.tile/view.level.width))));if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)fire.observedFire=s.tile;}
    }
    hints.update(view);
    if (describedLevel !== view.level.id) {
      describedLevel = view.level.id;
      app.canvas.setAttribute('aria-description', descriptions.get(view.level.id) ?? '');
    }
    panels.update(view,motion.matches,heldTops);
    restorePlaqueDepths(panels.labels,panels.stations,plaqueKeys,tilePlaqueKeys.get(view.level.id) ?? emptyPlaqueKeys);
    if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV){
      const displayedCards=panels.visibleOrders;
      if(publishedCards!==displayedCards){root.dataset.trCards=String(displayedCards);publishedCards=displayedCards;}
      if(panels.vm.dirty){const hud=`[${String(panels.vm.seconds)},${String(panels.vm.score)},${String(panels.vm.tips)},${String(panels.vm.stars)}]`;if(root.dataset.trHud!==hud)root.dataset.trHud=hud;}
      if(publishedOverflow!==pool.overflow){root.dataset.trPoolOverflow=String(pool.overflow);publishedOverflow=pool.overflow;}
    }
    for(let i=0;i<Math.max(previousUsed,pool.used);i++){const n=pool.entries[i];if(n){n.sprite.visible=i<pool.used;if(i<pool.used&&n.sprite.zIndex!==n.depth)n.sprite.zIndex=n.depth;if(i>=pool.used&&n.sprite.parent)stage.removeChild(n.sprite);}}
    // Only active pool nodes remain attached; Pixi sorting stays disabled.
    stage.sortableChildren=false;
    // Sort only if their current order is no longer valid.
    let ordered=true;for(let i=1;i<stage.children.length;i++){const a=stage.children[i-1],b=stage.children[i];if(a&&b&&a.zIndex>b.zIndex){ordered=false;break;}}
    if(!ordered)stage.children.sort(depthOrder);

  }
  let pinned:number|undefined;
  if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV){
    Object.defineProperty(root,'__trView',{configurable:true,get:()=>view});
    Object.defineProperty(root,'__trTargetHighlightView',{configurable:true,get:()=>({...view,cooks:view.cooks.map((cook,index)=>({...cook,targetHighlight:{...panels.targetHighlights.observations[index]}}))})});
  }
  // TR-033/035/036: actual renderer state, allocated only when UAT requests it.
  if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)Object.assign(root,{__trObserve(){
    return {
      acks:{...inputAcks()},
      tickets:panels.observeTickets(),
      rings: panels.targetHighlights.sprites.map((sprite,index)=>({...observeSprite(sprite),cook:view.cooks[index]?.id ?? null,tile:panels.targetHighlights.observations[index]?.tile ?? null,text:observeSprite(panels.targetHighlights.textSprites[index] ?? sprite)})),
      kitchen: observeSprite(background),
      fallbackStationTiles: stationBodies.flatMap((sprite,index)=>sprite.visible && view.stations[index] ? [view.stations[index].tile] : []),
      fronts: occluders.filter(entry=>entry.levelId===view.level.id).map(entry=>{const row=Math.round((entry.sprite.zIndex/10-worldY(0))/(DEPTH*TILE));const tile=view.level.tiles.findIndex((t,i)=>Math.floor(i/view.level.width)===row&&(t.kind==='counter'||t.kind==='station')&&Math.abs(projectX(i%view.level.width,view.level.width)-entry.sprite.x)<TILE/2);return {...observeSprite(entry.sprite),row,tile};}),
      sprites: pool.entries.slice(0,pool.used).map(entry=>({...observeSprite(entry.sprite),fireTile:entry.observedFire ?? null,item:entry.observedItem ?? null,cook:entry.observedCook ?? null})),
      brackets: panels.glows.brackets.map((sprite,si)=>({tile:view.stations[si]?.tile ?? -1,...observeSprite(sprite)})),
      glows: panels.glows.sprites.flatMap((row,si)=>row.map((sprite,ci)=>({tile:view.stations[si]?.tile ?? -1,cook:view.cooks[ci]?.id ?? '',...observeSprite(sprite)}))),
      stationHints: hints.active.map(({tile,name,sprite})=>({tile,text:name,...observeSprite(sprite)})),
      stationSymbols: [...panels.stations.filter(entry=>entry.sprite.visible).map(entry=>({tile:entry.tile,operation:entry.type,...observeSprite(entry.sprite)})),...panels.labels.filter(entry=>entry.sprite.visible&&!entry.name).map(entry=>({tile:entry.tile,operation:entry.operation,...observeSprite(entry.sprite)}))],
      rackStock:panels.stations.filter(s=>s.sprite.visible && s.rackStock>=0).map(s=>({tile:s.tile,count:s.rackStock,...observeSprite(s.sprite)})),
      dashStreaks:dashes.slots.filter(s=>s.sprite.visible).map(s=>observeSprite(s.sprite)),
      pantryStock:panels.pantryShelves.filter(s=>s.sprite.visible).map(s=>({tile:s.tile,ingredient:s.ingredient,...observeSprite(s.sprite)})),
      twistSymbols: panels.versus.pieces.slice(0,panels.versus.count).flatMap((piece,index)=>{
        const sprite=panels.pieces[index]?.sprite;
        return sprite?.visible?[{tile:piece.tile,kind:piece.kind,stock:piece.kind==='shared-pantry'?piece.stock:null,ingredient:piece.label||null,...observeSprite(sprite)}]:[];
      }),
      trolleySymbol: view.trolley&&panels.trolleySign.visible?{tile:view.trolley.tile,...observeSprite(panels.trolleySign)}:null,
      labels: panels.labels.filter(entry=>entry.sprite.visible&&entry.name).map(entry=>({tile:entry.tile,text:entry.name,...observeSprite(entry.sprite)})),
    };
  }});
  if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)Object.assign(root,{__trClock(ms:number|undefined){pinned=ms;},__trDonePlaque(){
    const station=panels.stations.find(s=>s.status==='done'&&s.cue.sprite.visible);
    const packed=assets.frames.get('station-cue-done');
    const sprite=station?.art.find(s=>s.visible&&s.texture===packed?.texture);
    if(!sprite||!packed)return null;
    const box=sprite.getBounds();
    return {x:box.x,y:box.y,width:box.width,height:box.height,restWidth:packed.frame.rect[2],restHeight:packed.frame.rect[3],stageScaleX:stage.scale.x,stageScaleY:stage.scale.y};
  }});
  function render(now:number) {
    if(pinned!==undefined)now=publishedAt+pinned;
    if(destroyed) return;
    dashes.render(now,motion.matches);
    const alpha=motion.matches?1:Math.min(1,(now-publishedAt)/(1000/60));
    for(let i=0;i<pool.used;i++) {
      const n=pool.entries[i];if(!n)continue;
      // reduced-motion: alpha above is 1 when motion.matches, settling cookPosition immediately.
      n.sprite.position.set(cookPosition(n.oldX,n.x,alpha,n.controlled),cookPosition(n.oldY,n.y,alpha,n.controlled));
      if (n.dashCook >= 0) {
        const cook=view.cooks[n.dashCook], angle=dashes.lean[n.dashCook] ?? 0, stretch=dashes.stretch[n.dashCook] ?? 1;
        // reduced-motion: dash samples settle to angle zero and unit scale.
        if (cook && (angle!==0 || stretch!==1 || n.sprite.rotation!==0 || n.sprite.scale.y!==n.baseScale)) {
          const feetX=worldX(cook.x), feetY=worldY(cook.y);
          const x=n.x-feetX, y=(n.y-feetY)*stretch;
          n.sprite.position.set(feetX+x*Math.cos(angle)-y*Math.sin(angle),feetY+x*Math.sin(angle)+y*Math.cos(angle));
          n.sprite.rotation=angle;
          n.sprite.scale.set(n.baseScale,n.baseScale*stretch);
        }
      }
    }
    // reduced-motion: settle both the cart and its shelf badge at the confirmed tile.
    const rolling = Number.isFinite(cartMovedAt);
    if (cartNode && view.trolley && rolling) {
      const t = motion.matches ? 1 : Math.min(1,Math.max(0,(now-cartMovedAt)/duration.base));
      const offset = 1-t*t*(3-2*t);
      cartNode.sprite.position.set(cartNode.x+cartDx*offset,cartNode.y+cartDy*offset);
      cartNode.sprite.zIndex=cartNode.depth+cartDy*offset*10;
      const tile=view.trolley.tile, width=view.level.width;
      panels.trolleySign.position.set(worldX(tile%width)+cartDx*offset,worldY(Math.floor(tile/width))+cartDy*offset);
      if(t===1)cartMovedAt=-Infinity;
    }
    for(let i=0;i<flying.used;i++){
      const entry=flying.entries[i];if(!entry?.item || !entry.node)continue;
      const pose=flightPose(entry.item,transportTick(view.tick,now-publishedAt,motion.matches),poseBuffer);
      const height=pose.height+entry.handHeight*pose.release*pose.release;
      const factor=entry.shadow?1/(1+height/(TILE*0.5)):flightScale(entry.heldScale,pose.release);
      // reduced-motion: flightPose uses transportTick with motion.matches above to settle transport.
      entry.node.sprite.position.set(worldX(pose.x)+entry.x*factor-(entry.shadow?0:entry.centre*entry.heldScale*pose.release*pose.release),worldY(pose.y)+entry.y*factor-(entry.shadow?0:height));
      entry.node.sprite.zIndex=groundDepth(pose.x,pose.y)+entry.depthOffset;
      if(!entry.shadow)entry.node.sprite.scale.set(entry.node.baseScale*factor/entry.publishScale);
      // reduced-motion: shadow factor derives from the preference-aware flightPose above.
      if(entry.shadow){entry.node.sprite.alpha=factor;entry.node.sprite.scale.set((assets.frames.get('shadow-0')?.divisor??assets.divisor)*factor);}
    }
    // reduced-motion: saboPose receives transportTick with motion.matches to settle transport.
    for(let i=0;i<saboNodes.used;i++){const entry=saboNodes.entries[i];if(!entry?.node||!entry.flight)continue;const tick=transportTick(view.tick,now-publishedAt,motion.matches);const pose=saboPose(entry.flight,tick,poseBuffer);entry.node.sprite.position.set(worldX(pose.x)+entry.x,worldY(pose.y)-pose.height+entry.y);}
    if(flying.used>0 || rolling && cartDy!==0){let flightOrdered=true;for(let i=1;i<stage.children.length;i++){const a=stage.children[i-1],b=stage.children[i];if(a&&b&&a.zIndex>b.zIndex){flightOrdered=false;break;}}
    if(!flightOrdered)stage.children.sort(depthOrder);}
    panels.render(view.tick+(now-publishedAt)*60/1000,motion.matches);
    const progress = motion.matches ? 1 : Math.min(1, (now-stageAt)/duration.slow);
    const ease=kitchenMoveCurve[Math.max(0, Math.round(progress * duration.slow))] ?? 1;
    // reduced-motion: progress above settles stage interpolation via motion.matches.
    stage.position.set(lerp(stageFrom,stageTo,ease),lerp(stageFromY,stageToY,ease));stage.scale.set(lerp(stageFromScale,stageToScale,ease));
    app.render(); frame=requestAnimationFrame(render);
  }
  if((import.meta as ImportMeta & {env:{DEV:boolean}}).env.DEV)root.dataset.trPoolCapacity=String(pool.entries.length);
  root.style.background=THEMES.console.background.colour;
  root.style.height="100%";
  drawBackground();
  for (const level of [TUTORIAL_LEVEL, selectedLevel, view.level]) {
    if (kitchenTextures.has(level.id)) continue;
    const candidate = bakeFor(level);
    const baked = candidate && assets.frames.has(candidate.set) ? candidate : undefined;
    if (baked) {
      const packed = assets.frames.get(baked.set);
      if (!packed) throw new Error('Baked kitchen frame unavailable');
      kitchenTextures.set(level.id, packed.texture);
      const fronts=counterOccluders(level,packed);
      const shift=view.versus?versusProjectY(0,level.height)-coopProjectY(0,level.height):0;
      for(const sprite of fronts){sprite.position.y+=shift;sprite.zIndex+=shift*10;stage.addChild(sprite);}
      for(const sprite of fronts)occluders.push({levelId:level.id,sprite});
    } else {
      const texture = drawKitchen(level);
      kitchenTextures.set(level.id, texture); generatedKitchens.add(texture);
    }
  }
  function drawnKitchenBounds() {
    const source = kitchenDrawnBounds(view.level.width, view.level.height, !!view.versus);
    return { x: source.x * stage.scale.x + stage.position.x, y: source.y * stage.scale.y + stage.position.y,
      width: source.width * stage.scale.x, height: source.height * stage.scale.y };
  }
  update(initial);
  const uploaded = [...Array.from(assets.frames.values(), packed => packed.texture),dashes.texture,...hints.textures,...panels.textures,...kitchenTextures.values(),...(backgroundTexture ? [backgroundTexture] : [])];
  const decodedBytes = uploadedTextureBytes(uploaded);
  root.dataset.trTextureBytes = String(decodedBytes);
  root.dataset.trManifestTextureBytes = String(assets.manifestDecodedBytes ?? 0);
  await app.renderer.prepare.upload(uploaded);
  app.render(); // upload and draw every active texture before readiness
  frame=requestAnimationFrame(render);
  // PLAT-034 / D-472: publish the complete wall/trim, in board coordinates.
  const measureContent = () => {
    const drawn = drawnKitchenBounds();
    const destination = view.phase === 'tutorial' ? practiceFit.bounds : kitchenFit(view.level.width, view.level.height, !!view.versus).bounds;
    // Reserve both ends of the affine move, so a new chip also clears its path.
    const swept = { x: Math.min(drawn.x, destination.x), y: Math.min(drawn.y, destination.y),
      width: Math.max(drawn.x + drawn.width, destination.x + destination.width) - Math.min(drawn.x, destination.x),
      height: Math.max(drawn.y + drawn.height, destination.y + destination.height) - Math.min(drawn.y, destination.y) };
    root.dataset.trKitchenBounds = JSON.stringify(swept);
    const reservations = view.phase === 'tutorial' ? [] : panels.contentReservations();
    root.dataset.trCardBounds = JSON.stringify(reservations);
    return wokContentBounds(root, innerWidth, innerHeight, () => rasterContentBounds(stage.children, background,
      swept, [...panels.labels.map(label => label.sprite), ...panels.reservedSprites]).concat(reservations), view.phase);
  };
  boundsReady = true;
  currentBounds?.(measureContent);
  return { update, pause() { cancelAnimationFrame(frame); }, destroy() { currentBounds?.(null); destroyed=true; cancelAnimationFrame(frame); const occluderTextures = occluders.map(entry => entry.sprite.texture); app.destroy(true,{children:true}); dashes.texture.destroy(true); panels.destroy(); hints.destroy(); picker.destroy(); tutorial.destroy(); generatedKitchens.forEach(texture => { texture.destroy(true); }); backgroundTexture?.destroy(true); for(const texture of occluderTextures)texture.destroy(); whisk?.texture.destroy(); assets.destroy(); }, capacity: pool.entries.length };
}
