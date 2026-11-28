import { compactStationRoute, orderByDeadline, paintQueueRoute, queueGeometry, QUEUE_GAP, QUEUE_ROUTE_HEIGHT, QUEUE_TICKET_HEIGHT } from './order-queue';
import type { Order } from '../src/rules/orders';
import { assemblyAction } from '../src/rules/recipes';
import { paintTicketSymbol } from './ticket-symbol';
import { matchingBake } from './bake';
import { TUTORIAL_LEVEL } from '../src/rules/tutorial';
import { TIMBER_LEVEL, stationName } from './station-hints';
import { paintStationSymbol } from './station-symbol';
import { FLOOR_TAG_DEPTH, plaqueFillRect, floorTagLeader, floorTagPiece, floorTagRun, floorTags } from './floor-tags';
import { condensedText, rejectionTypeSize, seatTypeSize } from './type-layout';
import { PLAQUE_Y, twistHasPlaque } from './plaque-layout';
export { PLAQUE_Y, VERSUS_PLAQUE_Y, twistHasPlaque } from './plaque-layout';
import { paintTimberRoute, TIMBER_ROUTE_Y, TIMBER_TICKET_HEIGHT } from './timber-ticket';
import { createTargetHighlights } from './target-highlight';
import { cardLayout, cardPosition, scorePopPlacement, coopNoticeSlot, sideNoticeSlot, roomSlot } from './card-layout';
import { kitchenFit, kitchenDrawnBounds, tutorialKitchenFit, tvTopReservations, tvHudPlacement, teamHudPlacement, HUD_VALUE_SIZE, HUD_LABEL_SIZE, HUD_GOLD } from './content-bounds';
import { trolleyFrame, TROLLEY_SIGN } from './trolley-sprite';
import { createStationGlows } from './station-glow';
import { heldBadgeY } from './cook-drawing';
import { stationLayers } from './station-art';
import { DISH_POINTS } from '../src/rules/orders';
import { VersusModel, teamTheme, versusProjectY, hatchPosition } from './versus-model';
import { TROLLEY_CADENCE, TROLLEY_WARNING } from '../src/rules/trolley';
/* eslint-disable @typescript-eslint/prefer-for-of -- Indexed hot loops avoid iterator allocation. */
import { processing, fittedText, goldDishTitle, stationPlaqueText, plaqueNameLayout, pantryStockLayout, displayName, rejectionText } from './text';
import { type Box, cueLayout, stationCuePosition, hasCue, levelBox, rejectionBox, markerPosition, markerBand, filledCells, placeCue, cuePulse, intersects } from './station-cue';
import { Container, Sprite, Texture } from 'pixi.js';
import { THEMES } from '../../../packages/ui/src/themes';
import { TIMBER_WORK_RING, ON_COLOUR, SEAT_NUMERAL, SHAPE_BUTTONS } from '../../../packages/ui/src/colour';
import { space } from '../../../packages/ui/src/scale';
import { fontStack } from '../../../packages/ui/src/type';
import { duration, exitDuration, bezierAt, bezier, PULSE_SCALE, POPOVER_START_SCALE } from '../../../packages/ui/src/motion-tokens';
import { projectX, projectY as coopProjectY, orderUrgency, TILE, DEPTH } from './model';
import type { View } from './model';
import type { Assets } from './assets';
import { RECIPE_LABELS, ViewModel, playerFor, colourFor, lunchRushStep } from './view-model';
const GOLD_BOX=HUD_GOLD;
const theme=THEMES['tabao-rush'];
export const MARKER_RADIUS=19.5,MARKER_LINE_WIDTH=3,MARKER_OUTER_RADIUS=MARKER_RADIUS+MARKER_LINE_WIDTH/2,MARKER_NUMERAL_SIZE=34;
const STATION_WIDTH=TILE;
const PLAQUE_HEIGHT=space[34];
const entranceCurve=Array.from({length:duration.base+1},(_,i)=>bezierAt(bezier.out,i/duration.base));
const moveCurve=Array.from({length:duration.base+1},(_,i)=>bezierAt(bezier.inOut,i/duration.base));
const exitCurve=Array.from({length:duration.base+1},(_,i)=>bezierAt(bezier.in,i/duration.base));
/** The urgent ticket and a nearly burnt meal share the same exclamation pictogram. */
function paintWarning(ctx:CanvasRenderingContext2D,x:number,y:number,ink:string,fill?:string){
  ctx.strokeStyle=ink;ctx.lineWidth=5;
  ctx.beginPath();ctx.moveTo(x+17,y);ctx.lineTo(x+34,y+34);ctx.lineTo(x,y+34);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+17,y+8);ctx.lineTo(x+17,y+21);ctx.stroke();
  ctx.fillStyle=ink;ctx.fillRect(x+15,y+26,5,5);
}
/** Paint into the station's retained texture only when the public progress changes eighths. */
function paintWorkRing(ctx:CanvasRenderingContext2D,assets:Assets,operation:string,plaque:Box,cells:number){
  const radius=plaque.width/2;
  ctx.clearRect(0,0,TILE,TILE*DEPTH);
  ctx.save();
  ctx.translate(plaque.x+radius,radius);
  ctx.scale(radius/23,radius/23);
  ctx.strokeStyle=TIMBER_WORK_RING.tool;
  ctx.lineWidth=4;
  paintTicketSymbol(ctx,assets,operation,-12,-12,24);
  ctx.globalCompositeOperation='source-in';
  ctx.fillStyle=TIMBER_WORK_RING.tool;ctx.fillRect(-13,-13,26,26);
  ctx.globalCompositeOperation='destination-over';
  ctx.lineCap='round';ctx.lineWidth=4;
  if(cells>0){
    ctx.strokeStyle=cells===8?TIMBER_WORK_RING.full:TIMBER_WORK_RING.gold;
    ctx.beginPath();ctx.arc(0,0,17,-Math.PI/2,-Math.PI/2+cells*Math.PI/4);ctx.stroke();
  }
  ctx.strokeStyle=TIMBER_WORK_RING.track;
  ctx.beginPath();ctx.arc(0,0,17,0,2*Math.PI);ctx.stroke();
  ctx.fillStyle=TIMBER_WORK_RING.face;
  ctx.beginPath();ctx.arc(0,0,21,0,2*Math.PI);ctx.fill();
  ctx.fillStyle=TIMBER_WORK_RING.rim;
  ctx.beginPath();ctx.arc(0,0,23,0,2*Math.PI);ctx.fill();
  ctx.restore();
}
function raster(width:number,height:number){
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');
  const texture=Texture.from(canvas);
  // Pixi sprites subscribe to frame/UV updates only for dynamic textures. Source uploads alone
  // leave the rendered quad using the old width while getBounds reads the new orig width.
  texture.dynamic=true;const sprite=new Sprite(texture);
  return {canvas,ctx,texture,sprite};
}
export function paper(ctx:CanvasRenderingContext2D,w:number,h:number){
  ctx.clearRect(0,0,w,h);const gradient=ctx.createLinearGradient(0,0,w,h);gradient.addColorStop(0,theme.panel.from);gradient.addColorStop(1,theme.panel.to);
  ctx.fillStyle=gradient;ctx.beginPath();ctx.roundRect(0,0,w,h,13);ctx.fill();ctx.strokeStyle=theme.panel.edge.colour;ctx.lineWidth=theme.panel.edge.width;ctx.setLineDash([8,5]);ctx.beginPath();ctx.roundRect(0,0,w,h,13);ctx.stroke();ctx.setLineDash([]);
}
function text(ctx:CanvasRenderingContext2D,value:string,x:number,y:number,size:number,width:number,display=false){ctx.fillStyle=theme.panel.ink;fittedText(ctx,value,x,y,size,width,display);}
/** Fix the texture view while retaining its preallocated canvas/source. */
export function setHudWidth(texture:Texture,width:number){texture.noFrame=false;texture.frame.width=width;texture.orig.width=width;texture.update();}
/** Counter front: projected tile depth minus the 34 px strip, snapped to the 34 px token. */
export function drawPlaque(ctx:CanvasRenderingContext2D,level:View['level'],tile:number,name:string,y=PLAQUE_Y,versusPrepared=false){
  const fit=kitchenFit(level.width,level.height,versusPrepared).scale;
  const layout=plaqueNameLayout(level,tile,name,fit);
  const tags=floorTagPiece(level,tile)?floorTags(level,tile,layout.height-space[13]):[layout];
  for(const tag of tags){
    const dx=tag.x-layout.x,top=y+tag.top;
    const leader=floorTagLeader(level,tile,tag.x,top);
    if(leader){ctx.fillStyle=THEMES.console.chip.fill;ctx.fillRect(leader.x,leader.y,leader.width,leader.height);}
    const fill=plaqueFillRect(tag,y);
    ctx.fillStyle=THEMES.console.chip.fill;ctx.fillRect(fill.x,fill.y,fill.width,fill.height);
    ctx.save();ctx.translate(dx,0);ctx.fillStyle=ON_COLOUR;stationPlaqueText(ctx,level,tile,name,y,fit);ctx.restore();
  }
}
/** Preparation only: retain every pixel above/alongside the original counter band. */
function sizePlaqueRaster(r:ReturnType<typeof raster>,level:View['level'],tile:number,name:string,versus:boolean,stock=false){
  const layout=plaqueNameLayout(level,tile,name,kitchenFit(level.width,level.height,versus).scale);
  const count=stock?pantryStockLayout(level,tile,name,kitchenFit(level.width,level.height,versus).scale):undefined;
  const tags=floorTagPiece(level,tile)?floorTags(level,tile,layout.height-space[13]):[layout];
  const left=Math.min(0,...tags.map(tag=>tag.x-space[5])),top=Math.min(0,PLAQUE_Y+layout.top,count?count.y-count.size:0);
  const right=Math.max(TILE,...tags.map(tag=>tag.x+tag.width+tag.rightInset),count?count.x-space[5]+count.width:0);
  const bottom=Math.max(TILE*DEPTH,PLAQUE_Y+layout.top+layout.height,count?count.y+space[13]:0);
  r.canvas.width=Math.ceil(right-left);r.canvas.height=Math.ceil(bottom-top);
  r.texture.source.resize(r.canvas.width,r.canvas.height);
  r.ctx.setTransform(1,0,0,1,-left,-top);r.sprite.pivot.set(-left,-top);
  r.texture.frame.width=r.canvas.width;r.texture.frame.height=r.canvas.height;
  r.texture.orig.width=r.canvas.width;r.texture.orig.height=r.canvas.height;r.texture.update();
}
/** Separate raster regions. Position/scale changes never upload text again. */
export function createPanels(stage:Container,assets:Assets,stationCount:number,levels:readonly View['level'][]=[],versusPrepared=false){
  const layer=new Container();stage.addChild(layer);layer.zIndex=100000;
  let currentView:View|undefined;
  const practiceFit=tutorialKitchenFit(kitchenDrawnBounds(TUTORIAL_LEVEL.width,TUTORIAL_LEVEL.height));
  let playFit=practiceFit,currentFit=practiceFit;
  function projectY(y:number,height:number,z=0){return (currentView?.versus ?? versusPrepared)?versusProjectY(y,height,z):coopProjectY(y,height,z);}
  const hudLayer=versusPrepared?layer:new Container();
  if(!versusPrepared){layer.sortableChildren=true;hudLayer.zIndex=1;}
  const selected=levels.find(level=>level.id!=='tutorial');
  const sideHud=!!selected && kitchenFit(selected.width,selected.height,versusPrepared).sideHud;
  const layout=cardLayout(versusPrepared,sideHud),cardY=layout.y;
  const queue=queueGeometry(versusPrepared),cardWidth=queue.width;
  const cardHeight = QUEUE_TICKET_HEIGHT;
  const orderBox={x:55,y:cardY,width:cardWidth,height:cardHeight};
  const cardX=(ki:number,index:number)=>cardPosition(versusPrepared,ki,0)+index*(cardWidth+QUEUE_GAP);
  const badgeWidth=55;
  const glows=createStationGlows(stage,stationCount);
  const bakedLevels = new Set(levels.filter(level=>{
    const bake=matchingBake(level,assets.levelBackgrounds,assets.stationAnchors);
    return bake && assets.frames.has(bake.set);
  }).map(level=>level.id));
  function fallbackName(level:View['level'],tile:number){
    const cell=level.tiles[tile];
    return !bakedLevels.has(level.id) && cell?.kind==='station' && !!cell.ingredient &&
      !assets.frames.get('item-'+cell.ingredient+'-raw')?.texture.source.resource;
  }
  const targetHighlights=createTargetHighlights(stage,levels,versusPrepared,fallbackName);
  const guideTexture = targetHighlights.variants[targetHighlights.heights.indexOf(0)]?.[0]?.[0];
  const vesselRings = Array.from({length:8}, () => {
    const sprite = new Sprite(guideTexture);
    sprite.pivot.set(TILE / 2, TILE * DEPTH / 2);
    sprite.tint = TIMBER_WORK_RING.gold;
    sprite.visible = false;
    sprite.zIndex = 20001;
    stage.addChild(sprite);
    return { sprite, origin: -1, target: -1, until: 0 };
  });
  const routeRows=new Map<string,ReturnType<typeof raster>>();
  const shortRoutes=new Map<string,string[]>();
  const firstShift = !versusPrepared && levels.length > 0 && levels.every(level => level.id === TIMBER_LEVEL || level.id === 'tutorial');
  for (const dish of firstShift ? ['chicken-rice', 'satay'] : RECIPE_LABELS.keys()) {
    const route = raster(queue.routeWidth, QUEUE_ROUTE_HEIGHT);
    shortRoutes.set(dish,compactStationRoute(route.ctx,dish,cardWidth-2*space[8]));
    paintQueueRoute(route.ctx, assets, dish, queue.routeWidth);
    route.texture.source.update();
    routeRows.set(dish, route);
  }

  const tutorialRoute=versusPrepared?undefined:raster(cardLayout().width,TIMBER_TICKET_HEIGHT-TIMBER_ROUTE_Y);
  if(tutorialRoute)paintTimberRoute(tutorialRoute.ctx,assets,'satay',cardLayout().width);
  const laneOrders:Order[]=[];
  const routes=Array.from({length:versusPrepared?2:1},(_,ki)=>{
    const sprite=new Sprite();
    sprite.position.set(cardX(ki,0),cardY+cardHeight+QUEUE_GAP);
    sprite.visible=false;layer.addChild(sprite);return sprite;
  });
  const overflows=Array.from({length:versusPrepared?2:1},(_,ki)=>{
    const r=raster(badgeWidth,55);layer.addChild(r.sprite);r.sprite.visible=false;
    r.sprite.position.set(cardX(ki,0)+queue.laneWidth+(versusPrepared?8:13),cardY);
    return {...r,count:-1};
  });
  let visibleOrders=0;
  const cueOrigin={x:0,y:0};
  const vm=new ViewModel();
  const versus=new VersusModel();
  const teamPanels=Array.from({length:versusPrepared?2:0},()=>{const r=raster(teamHudPlacement(0).width,55);layer.addChild(r.sprite);return r;});
  const trim=Array.from({length:versusPrepared?2:0},(_,i)=>{const r=raster(7*TILE,13);r.ctx.fillStyle=teamTheme(i).colour;r.ctx.fillRect(0,0,7*TILE,13);r.texture.source.update();stage.addChild(r.sprite);r.sprite.zIndex=30001;return r;});
  const pieces=Array.from({length:versusPrepared&&levels.length===0?8:0},()=>{const r=raster(space[377],space[233]);r.ctx.translate(space[55],space[89]);r.sprite.pivot.set(space[55],space[89]);stage.addChild(r.sprite);return r;});
  const floorLayer=new Container();floorLayer.zIndex=FLOOR_TAG_DEPTH;stage.addChild(floorLayer);
  for(const piece of pieces)floorLayer.addChild(piece.sprite);
  const pieceRasters=new Set(pieces);
  type PieceRaster=ReturnType<typeof raster> & {paints:boolean};
  const pantryShelves:{level:string;tile:number;ingredient:string;plates:boolean;sprite:Sprite}[]=[];
  const preparedPieces=new Map<View['level'],Map<number,PieceRaster>>();
  function drawPiece(r:ReturnType<typeof raster>, candidate:View['level'], tile:number, action:string, label:string, stock:number){
    r.ctx.clearRect(-r.sprite.pivot.x,-r.sprite.pivot.y,r.canvas.width,r.canvas.height);
    const layout=plaqueNameLayout(candidate,tile,label,kitchenFit(candidate.width,candidate.height,true).scale);
    const tags=floorTagPiece(candidate,tile)?floorTags(candidate,tile,layout.height-space[13]):[layout];
    const width=stock>=0?2*space[34]:space[34];
    for (const tag of tags) {
      const top=PLAQUE_Y+tag.top;
      const fill=plaqueFillRect(tag,PLAQUE_Y);
      const centre=tag.x>0?fill.x+width/2:fill.x+fill.width-width/2;
      const leader=floorTagLeader(candidate,tile,tag.x,top);
      const badgeTop=leader?leader.y+leader.height/2-space[34]/2:top+(tag.height-space[34])/2;
      if(leader){r.ctx.fillStyle=THEMES.console.chip.fill;r.ctx.fillRect(leader.x,leader.y,leader.width,leader.height);}
      paintStationSymbol(r.ctx,assets,action,centre,badgeTop,stock);
    }
  }
  function preparePieces(candidate:View['level']){
    if(preparedPieces.has(candidate))return;
    const prepared=new Map<number,PieceRaster>();
    for(const twist of candidate.twists??[])if(twistHasPlaque(candidate,twist.kind,true))for(const [index,tile] of (twist.tiles??[]).entries()){
      if(twist.kind==='shared-pantry'){
        const plates=index===1,ingredient=twist.ingredient??'';
        const packed=assets.frames.get(plates?'container-plate-clean':'item-'+ingredient+'-raw');
        if(packed){
          const sprite=new Sprite(packed.texture),divisor=packed.divisor??assets.divisor;
          const width=packed.frame.rect[2],height=packed.frame.rect[3];
          sprite.pivot.set(width/(2*divisor),height/(2*divisor));
          sprite.scale.set(divisor*Math.min(space[89]/width,space[55]/height));
          const row=Math.floor(tile/candidate.width);
          // The baked top shelf is centred 0.20 tiles towards the camera, at height 1.09.
          const top=bakedLevels.has(candidate.id)?versusProjectY(row+0.7,candidate.height,1.09):versusProjectY(row+0.5,candidate.height);
          sprite.position.set(projectX(tile%candidate.width+0.5,candidate.width),top);
          sprite.zIndex=versusProjectY(row,candidate.height)*10+0.5;
          sprite.visible=false;stage.addChild(sprite);
          pantryShelves.push({level:candidate.id,tile,ingredient:plates?'plates':ingredient,plates,sprite});
        }
      }
      const label=twist.kind==='shared-pantry'?displayName(index===0?twist.ingredient??'':'plates'):twist.kind==='gold-order'?'Gold order':twist.kind==='trade-across'?'Throw across':'Sabo hatch';
      const r={...raster(STATION_WIDTH,Math.ceil(TILE*DEPTH)),paints:floorTagRun(candidate,tile)?.first===tile};sizePlaqueRaster(r,candidate,tile,label,true,twist.kind==='shared-pantry');r.sprite.visible=false;floorLayer.addChild(r.sprite);prepared.set(tile,r);pieceRasters.add(r);
    }
    preparedPieces.set(candidate,prepared);
  }
  if(versusPrepared)for(const candidate of levels)preparePieces(candidate);
  const gold=versusPrepared?raster(GOLD_BOX.width,GOLD_BOX.height):undefined;if(gold){layer.addChild(gold.sprite);gold.sprite.visible=false;}
  const goldExit=versusPrepared?raster(GOLD_BOX.width,GOLD_BOX.height):undefined;if(goldExit){layer.addChild(goldExit.sprite);goldExit.sprite.visible=false;}
  let goldExitAt=-1000,goldArrivalAt=-1000;
  let goldNextAt=-1;
  let goldDish:string|null=null;
  function updateVersus(view:View){
    versus.update(view);
    for(let i=0;i<pantryShelves.length;i++){
      const shelf=pantryShelves[i];if(!shelf)continue;
      const stock=shelf.plates?view.pantry?.plates:view.pantry?.ingredient;
      shelf.sprite.visible=versus.visible&&view.level.id===shelf.level&&(stock??0)>0;
    }
    for(let i=0;i<teamPanels.length;i++){
      const r=teamPanels[i],row=versus.teams[i],edge=trim[i];if(!r||!row||!edge)continue;
      r.sprite.visible=versus.visible;edge.sprite.visible=versus.visible;
      const box=teamHudPlacement(i);r.sprite.position.set(box.x+box.width/2,box.y+box.height/2);r.sprite.pivot.set(box.width/2,box.height/2);
      const placement=versus.trims[i];if(placement){edge.sprite.position.set(placement.x,placement.y);edge.sprite.zIndex=placement.depth;}
      if(versus.visible&&row.dirty){
        paper(r.ctx,box.width,box.height);r.ctx.save();r.ctx.beginPath();r.ctx.roundRect(0,0,box.width,box.height,space[13]);r.ctx.clip();r.ctx.fillStyle=row.colour;r.ctx.fillRect(0,0,box.width,box.height);r.ctx.globalAlpha=0.08;r.ctx.fillStyle=ON_COLOUR;for(let y=13;y<box.height;y+=21)for(let x=13;x<box.width;x+=21){r.ctx.beginPath();r.ctx.arc(x,y,1,0,Math.PI*2);r.ctx.fill();}r.ctx.restore();r.ctx.fillStyle=ON_COLOUR;
        fittedText(r.ctx,String(row.score),13,55-13,34,box.width-26,true,34,1);r.texture.source.update();
      }
    }
    for(let i=0;i<versus.pieces.length;i++){
      const piece=versus.pieces[i];if(!piece)continue;
      const prepared=preparedPieces.get(view.level)?.get(piece.tile);
      const changedPiece=!!prepared&&pieces[i]!==prepared;
      if(changedPiece){piece.dirty=true;const previous=pieces[i];if(previous)previous.sprite.visible=false;pieces[i]=prepared;}
      const r=pieces[i];if(!r)continue;
      r.sprite.visible=versus.visible&&i<versus.count&&twistHasPlaque(view.level,piece.kind,versusPrepared)&&(prepared?.paints??true);r.sprite.position.set(piece.x,piece.y);r.sprite.zIndex=piece.depth;
      if(versus.visible&&i<versus.count&&piece.dirty){
        if(!r.sprite.visible)continue;
        const label=piece.kind==='shared-pantry'?displayName(piece.label):piece.kind==='gold-order'?'Gold order':piece.kind==='trade-across'?'Throw across':'Sabo hatch';
        drawPiece(r,view.level,piece.tile,piece.kind==='shared-pantry'?piece.label:piece.kind,label,piece.kind==='shared-pantry'?piece.stock:-1);
        r.texture.source.update();
      }
    }
    const dish=view.gold?.dish ?? null;
    if(gold&&(goldDish!==dish||goldNextAt!==(view.gold?.nextAt ?? -1))){
      if(goldExit&&gold.sprite.visible){goldExit.ctx.clearRect(0,0,GOLD_BOX.width,GOLD_BOX.height);goldExit.ctx.drawImage(gold.canvas,0,0);goldExit.texture.source.update();goldExit.sprite.visible=true;goldExitAt=view.tick;}
      goldArrivalAt=view.tick;goldDish=dish;goldNextAt=view.gold?.nextAt ?? -1;
      if(dish){paper(gold.ctx,GOLD_BOX.width,GOLD_BOX.height);gold.ctx.fillStyle=THEMES['peek-poker'].accent.fill;gold.ctx.beginPath();gold.ctx.roundRect(0,0,GOLD_BOX.width,GOLD_BOX.height,13);gold.ctx.fill();gold.ctx.save();gold.ctx.clip();gold.ctx.globalAlpha=0.08;gold.ctx.fillStyle=theme.panel.ink;for(let y=13;y<GOLD_BOX.height;y+=21)for(let x=13;x<GOLD_BOX.width;x+=21){gold.ctx.beginPath();gold.ctx.arc(x,y,1,0,Math.PI*2);gold.ctx.fill();}gold.ctx.restore();gold.ctx.fillStyle=THEMES['peek-poker'].accent.ink;fittedText(gold.ctx,`Gold · ${String(2*(DISH_POINTS[dish] ?? 0))}`,8,34,34,GOLD_BOX.width-16,false,34,1);goldDishTitle(gold.ctx,RECIPE_LABELS.get(dish)?.name ?? dish,GOLD_BOX.width);gold.texture.source.update();}
    }
    if(gold)gold.sprite.visible=versus.visible&&!!dish;
  }
  const cueGeometries=new Map(Array.from(assets.frames,([id,packed])=>[id.replace(/^station-/,''),cueLayout(packed.frame.anchors)]));
  const stationFrames=new Map(Array.from(assets.frames,([id,packed])=>[id.replace(/^station-/,''),packed]));
  const emptyLayers:readonly string[]=[];
  const defaultGeometry=cueLayout();
  const layoutWidths=new Float64Array(3);
  const hud=Array.from({length:3},(_,i)=>{const box=tvHudPlacement(versusPrepared,i,{x:0,y:0,width:0,height:0,visible:true},sideHud),w=box.width,h=box.height;const region=raster(w,h);hudLayer.addChild(region.sprite);region.sprite.pivot.set(w/2,h/2);region.sprite.position.set(box.x+w/2,box.y+h/2);return {...region,drawnWidth:0,drawnBox:{x:0,y:0,width:0,height:0,visible:true}};});
  const cards=Array.from({length:12},()=>{const region=raster(cardWidth,cardHeight);const group=new Container();const icon=new Sprite();group.addChild(region.sprite,icon);layer.addChild(group);group.visible=false;return {...region,sprite:group,icon,id:-1,kitchen:'',dish:'',patience:-1,warning:false,urgency:-1,seen:false,exiting:false,arrival:0,fromX:0,fromY:0,toX:0,toY:0,moved:0,exitAt:0,hatchX:0,hatchY:0};});
  if(!versusPrepared)layer.addChild(hudLayer);
  const warningArt=raster(44,44);
  warningArt.ctx.lineJoin='round';
  paintWarning(warningArt.ctx,5,5,SEAT_NUMERAL,TIMBER_WORK_RING.gold);
  warningArt.texture.source.update();
  const stations=Array.from({length:stationCount},()=>{const region=raster(STATION_WIDTH,TILE*DEPTH);stage.addChild(region.sprite);const cueRaster=raster(TILE,TILE*DEPTH);const cue={...cueRaster,sprite:new Container()};const art=Array.from({length:11},()=>new Sprite());const burnWarning=new Sprite(warningArt.texture);burnWarning.visible=false;cue.sprite.addChild(cueRaster.sprite,...art,burnWarning);cueRaster.sprite.visible=false;stage.addChild(cue.sprite);cue.sprite.zIndex=20000;const note=raster(377,144);stage.addChild(note.sprite);note.sprite.zIndex=20002;return {...region,cue,burnWarning,workingBadge:cueRaster.sprite,art,body:undefined as ReturnType<Assets['frames']['get']>,layers:[] as readonly string[],note,geometry:cueLayout(),worldCue:cueLayout(),noteBox:{x:0,y:0,width:0,height:0},cells:-1,nameLevel:undefined as View['level']|undefined,nameTile:-1,nameType:'',rackStock:-1,guideTile:-1,guideSource:'',notePending:false,doneAt:-1000,noteWidth:0,noteHeight:0,status:'',fire:false,rejection:'',rejectionRef:null as View['stations'][number]['rejection'],tile:-1,type:''};});
  // Small, pre-Ready plaque strips; their bounds are already covered by the kitchen rectangle.
  const washDirections = new Map(levels.map(level => [level.id,level.tiles.map((cell,tile) => {
    if (cell.kind !== 'station' || cell.stationType !== 'dish-rack') return undefined;
    const sink = level.tiles.findIndex(s => s.kind === 'station' && s.stationType === 'sink' && s.kitchen === cell.kitchen);
    if (sink < 0) return undefined;
    return Math.atan2((Math.floor(sink/level.width)-Math.floor(tile/level.width))*DEPTH,sink%level.width-tile%level.width);
  })]));
  const labels=levels.flatMap(level=>level.tiles.flatMap((_,index)=>{
    const extinguisher=index===level.extinguisherTile;
    const pass=level.twists?.some(t=>t.kind==='pass-counter'&&t.tiles?.includes(index));
    const operation=extinguisher?'extinguisher':pass?'trade-across':'';
    if(!operation && !fallbackName(level,index))return [];
    const name=operation?'':stationName(level,index);
    const r=raster(STATION_WIDTH,TILE*DEPTH);
    if(operation)paintStationSymbol(r.ctx,assets,operation,TILE/2,PLAQUE_Y);
    else {sizePlaqueRaster(r,level,index,name,versusPrepared);drawPlaque(r.ctx,level,index,name,PLAQUE_Y,versusPrepared);}
    r.texture.source.update();
    r.sprite.pivot.y+=PLAQUE_Y;r.sprite.position.set(projectX(index%level.width,level.width),projectY(Math.floor(index/level.width),level.height)+PLAQUE_Y);
    r.sprite.zIndex=-0.5;r.sprite.visible=false;stage.addChild(r.sprite);
    return [{...r,level:level.id,tile:index,name,operation}];
  }));
  const seats=Array.from({length:8},()=>{const region=raster(space[89]+2*space[13],55);stage.addChild(region.sprite);region.sprite.zIndex=30000;return {...region,colour:'',seat:-1,bot:false};});
  const pops=Array.from({length:12},()=>{const r=raster(377,89);layer.addChild(r.sprite);r.sprite.visible=false;return {...r,step:-1000,kitchen:'',order:-1,x:0,y:0};});
  const hudOffset=cards.length,cookOffset=hudOffset+hud.length,cueOffset=cookOffset+8;
  const obstacles=Array.from({length:cueOffset+2*stationCount},()=>({x:-10000,y:-10000,width:0,height:0}));
  const markerObstacles=Array.from({length:stationCount+8},()=>({x:0,y:0,width:0,height:0}));
  const screenBounds={x:5,y:5,width:1910,height:1070};
  const popSlots: readonly [Box, Box] = versusPrepared ? [scorePopPlacement(true,0), scorePopPlacement(true,1)] : [scorePopPlacement(false,0), sideHud ? sideNoticeSlot : coopNoticeSlot];
  const feedbackReservations=[...panelContentReservations(versusPrepared,true,layout.height,sideHud),roomSlot(versusPrepared),...popSlots];
  const feedbackObstacles=feedbackReservations.map(box=>({...box}));
  obstacles.push(...feedbackObstacles);
  let currentHeldTops:readonly number[]|undefined;
  let bounds=levelBox(1,1),band=-Infinity;
  let level:View['level']|undefined;
  const cart = trolleyFrame(assets);
  const trolleyPlaques = new Map<string,ReturnType<typeof raster>>();
  for (const candidateLevel of levels) {
    if (!candidateLevel.twists?.some(twist=>twist.kind==='moving-trolley') || trolleyPlaques.has(candidateLevel.id)) continue;
    const plaque = raster(TILE, TROLLEY_SIGN.height);
    paintStationSymbol(plaque.ctx,assets,'trolley',TILE/2,(TROLLEY_SIGN.height-space[34])/2);
    if (cart) {
      const root = cart.frame.anchors.root ?? cart.frame.anchor;
      plaque.sprite.pivot.y = root[1] - TROLLEY_SIGN.top - TILE*DEPTH/2;
    }
    plaque.texture.source.update();
    trolleyPlaques.set(candidateLevel.id,plaque);
  }
  const trolleyPlaque=raster(STATION_WIDTH,PLAQUE_HEIGHT);
  stage.addChild(trolleyPlaque.sprite);trolleyPlaque.sprite.visible=false;
  const rushEvent={type:'lunch-rush' as const,step:0,kitchen:''};
  let rushShownStep=-1,currentViewSeen=false;
  let hudSeconds=-1,hudScore=-1,hudStars=-1,servedAt=-1000,triggerX=0,triggerY=0,tick=0;
  function fitHud(index:number){
    const r=hud[index];if(!r)return;
    const width=tvHudPlacement(!!currentView?.versus,index,r.drawnBox,sideHud).width;
    r.texture.frame.height=r.drawnBox.height;r.texture.orig.height=r.drawnBox.height;r.texture.update();r.drawnWidth=width;layoutWidths[index]=width;setHudWidth(r.texture,width);
    for(let i=0;i<hud.length;i++){const panel=hud[i];if(!panel)continue;const box=tvHudPlacement(!!currentView?.versus,i,panel.drawnBox,sideHud);panel.sprite.pivot.set(box.width/2,box.height/2);panel.sprite.position.set(box.x+box.width/2,box.y+box.height/2);panel.sprite.visible=box.visible;}
  }
  function update(view:View,reduced:boolean,heldTops?:readonly number[]){
    layer.visible = view.phase !== 'tutorial';
    const levelChanged=level!==view.level;
    if(level!==view.level)playFit=kitchenFit(view.level.width,view.level.height,!!view.versus);
    currentFit=view.phase==='tutorial' ? practiceFit : playFit;
    currentView=view;currentHeldTops=heldTops;
    if(level!==view.level){
      {
        for(let i=0;i<seats.length;i++){const seat=seats[i];if(seat)seat.colour='';}
        for(let i=0;i<stations.length;i++){const station=stations[i];if(station)station.rejection='';}
      }
    }
    glows.update(view);
    targetHighlights.update(view,reduced);
    for (let seat=0; seat<vesselRings.length; seat++) {
      const ring=vesselRings[seat], cook=view.cooks[seat];
      if (!ring) continue;
      let rack: View['stations'][number] | undefined;
      if (cook && cook.targetTile !== null) {
        for (let i=0; i<view.stations.length; i++) {
          const station=view.stations[i];
          if (station?.tile===cook.targetTile && station.type==='dish-rack') { rack=station; break; }
        }
      }
      const guide=rack?.rackGuide;
      let canUse=!!guide && !!cook;
      if (canUse && cook) {
        for (let i=0; i<view.items.length; i++) {
          const place=view.items[i]?.place;
          if (place?.kind==='held' && place.cook===cook.id) { canUse=false; break; }
        }
      }
      const tile=canUse && guide ? guide.tile : -1;
      if (ring.target===tile && ring.origin===(rack?.tile ?? -1) && !levelChanged && view.tick>=tick) continue;
      ring.origin=rack?.tile ?? -1;
      ring.target=tile;
      ring.sprite.visible=tile>=0;
      if (!ring.sprite.visible) continue;
      const floor=guide?.source==='floor';
      ring.sprite.position.set(projectX(tile%view.level.width+.5,view.level.width)+(floor?0:space[13]),
        projectY(Math.floor(tile/view.level.width)+.5,view.level.height)-(floor?0:space[34]));
      ring.sprite.scale.set(0.8);
      ring.until=view.tick+90;
    }
    for(let i=0;i<labels.length;i++){const r=labels[i];if(r)r.sprite.visible=r.level===view.level.id;}
    if(level!==view.level||view.tick<tick){for(let cardIndex=0;cardIndex<cards.length;cardIndex++){const card=cards[cardIndex];if(!card)continue;card.sprite.visible=false;card.id=-1;}servedAt=-1000;rushShownStep=-1;for(let pi=0;pi<pops.length;pi++){const pop=pops[pi];if(pop){pop.sprite.visible=false;pop.step=-1000;}}}
    if(!currentViewSeen){rushShownStep=lunchRushStep(view) ?? -1;currentViewSeen=true;}
    const tickBefore=tick;
    vm.update(view);tick=view.tick;
    updateVersus(view);
    if(level!==view.level){level=view.level;bounds=levelBox(level.width,level.height);bounds.y=projectY(0,level.height);let serving=0;for(let i=0;i<level.tiles.length;i++){const tile=level.tiles[i];if(tile?.kind==='station'&&tile.stationType==='serving'){serving=i;break;}}triggerX=projectX(serving%level.width+0.5,level.width);triggerY=projectY(Math.floor(serving/level.width)+0.5,level.height);}
    for(let eventIndex=0;eventIndex<view.orderEvents.length;eventIndex++){const event=view.orderEvents[eventIndex];if(event?.type==='served')servedAt=event.step;}
    if(hudSeconds!==vm.seconds){const r=hud[0];if(r){const value=`${String(Math.floor(vm.seconds/60))}:${String(vm.seconds%60).padStart(2,'0')}`;fitHud(0);paper(r.ctx,r.texture.frame.width,versusPrepared?55:89);if(!versusPrepared)text(r.ctx,'Time',13,space[34]-space[5],HUD_LABEL_SIZE,r.texture.frame.width-26);text(r.ctx,value,13,(versusPrepared?55:89)-13,versusPrepared?34:HUD_VALUE_SIZE,r.texture.frame.width-26,true);r.texture.source.update();}hudSeconds=vm.seconds;}
    if(hudScore!==vm.score){const r=hud[1];if(r){fitHud(1);paper(r.ctx,r.texture.frame.width,89);text(r.ctx,'Score',13,space[34]-space[5],HUD_LABEL_SIZE,r.texture.frame.width-26);text(r.ctx,String(vm.score),13,89-13,HUD_VALUE_SIZE,r.texture.frame.width-26,true);r.texture.source.update();}hudScore=vm.score;}
    if(hudStars!==vm.stars){const r=hud[2];if(r){fitHud(2);paper(r.ctx,r.texture.frame.width,r.drawnBox.height);for(let star=0;star<3;star++){r.ctx.globalAlpha=star<vm.stars?1:0.3;text(r.ctx,'★',space[13]+star*space[55],space[55]-space[8],HUD_VALUE_SIZE,space[55],true);}r.ctx.globalAlpha=1;r.texture.source.update();}hudStars=vm.stars;}
    for(let i=0;i<cards.length;i++){const card=cards[i];if(card)card.seen=false;}
    for(let ki=0;ki<overflows.length;ki++){
      const overflow=overflows[ki];if(!overflow)continue;
      let count=0;
      if(view.versus)count=view.kitchens[ki]?.orders.length ?? 0;
      else for(let k=0;k<view.kitchens.length;k++)count+=view.kitchens[k]?.orders.length ?? 0;
      const hidden=Math.max(0,count-queue.count);
      overflow.sprite.visible=hidden>0;
      if(hidden!==overflow.count){
        if(hidden>0){paper(overflow.ctx,badgeWidth,55);overflow.ctx.fillStyle=versusPrepared?teamTheme(ki).colour:theme.panel.ink;fittedText(overflow.ctx,'+'+String(hidden),5,34,34,badgeWidth-5);overflow.texture.source.update();}
        overflow.count=hidden;
      }
    }
    let index=0;
    for(let ri=0;ri<routes.length;ri++){const route=routes[ri];if(route)route.visible=false;}
    for(let ki=0;ki<view.kitchens.length;ki++){
      const kitchen=view.kitchens[ki];if(!kitchen)continue;
      orderByDeadline(kitchen.orders,laneOrders);
      for(let oi=queue.count;oi<laneOrders.length;oi++){
        const pending=laneOrders[oi];if(!pending)continue;
        for(let ci=0;ci<cards.length;ci++){
          const card=cards[ci];
          if(card?.kitchen===kitchen.id&&card.id===pending.id){card.sprite.visible=false;card.id=-1;}
        }
      }
      const first=laneOrders[0],route=routes[ki],row=first?routeRows.get(first.dish):undefined;
      if(route&&row){route.texture=row.texture;route.visible=true;}
      for(let oi=0;oi<laneOrders.length;oi++){const order=laneOrders[oi];if(!order)continue;
      if(view.versus?oi>=queue.count:index>=queue.count)break;
      let card:typeof cards[number]|undefined;for(let ci=0;ci<cards.length;ci++){const candidate=cards[ci];if(candidate?.id===order.id&&candidate.kitchen===kitchen.id&&candidate.dish===order.dish&&!candidate.seen){card=candidate;break;}}
      if(!card){for(let ci=0;ci<cards.length;ci++){const candidate=cards[ci];if(candidate?.sprite.visible===false){card=candidate;break;}}if(!card)continue;card.id=order.id;card.kitchen=kitchen.id;card.dish=order.dish;card.icon.visible=false;card.patience=-1;card.arrival=order.arrivalStep;card.fromX=triggerX;card.fromY=triggerY;
        if(view.versus){const hatch=hatchPosition(view,kitchen.id,card.sprite.position);card.fromX=hatch.x;card.fromY=hatch.y;}card.hatchX=card.fromX;card.hatchY=card.fromY;card.toX=cardX(ki,view.versus?oi:index);card.toY=cardY;card.moved=order.arrivalStep;card.exiting=false;}
      const x=cardX(ki,view.versus?oi:index),y=cardY;index++;card.seen=true;card.exiting=false;
      if(card.toX!==x||card.toY!==y){card.fromX=card.sprite.x;card.fromY=card.sprite.y;card.toX=x;card.toY=y;card.moved=tick;}
      card.sprite.visible=true;
      const patience=Math.ceil(order.remaining/order.total*89),urgency=orderUrgency(order.remaining,order.total);
      if(card.patience!==patience||card.urgency!==urgency){
        // Patience changes repaint the opaque bar only; the title and paper stay intact.
        if(card.patience===-1||card.urgency!==urgency){
          paper(card.ctx,cardWidth,cardHeight);
          const ink = versusPrepared ? teamTheme(ki).colour : theme.panel.ink;
          card.ctx.fillStyle = theme.panel.to;
          card.ctx.beginPath();
          card.ctx.roundRect(space[5], space[5], space[55], space[34], space[8]);
          card.ctx.fill();
          const packed=assets.frames.get('icon-'+order.dish);
          card.icon.visible=!!packed;
          if(packed){
            card.icon.texture=packed.texture;
            const size=packed.texture.orig;
            const scale=space[34]/Math.max(1,size.width,size.height);
            card.icon.scale.set(scale);
            card.icon.position.set(space[5]+(space[55]-size.width*scale)/2,space[5]+(space[34]-size.height*scale)/2);
          }
          const stampX = space[55] + space[13];
          const number = String(order.id + 1).padStart(2, '0');
          card.ctx.font = 'bold ' + String(space[21]) + 'px ' + fontStack.mono;
          const stampWidth = card.ctx.measureText(number).width + 2 * space[5];
          card.ctx.fillStyle = ink;
          card.ctx.beginPath();
          card.ctx.roundRect(stampX, space[8], stampWidth, space[21] + space[5], space[5]);
          card.ctx.fill();
          card.ctx.fillStyle = versusPrepared ? teamTheme(ki).ink : theme.panel.from;
          card.ctx.fillText(number, stampX + space[5], space[34] - space[5]);
          card.ctx.strokeStyle = theme.panel.edge.colour;
          card.ctx.setLineDash([space[5], space[5]]);
          card.ctx.beginPath();
          card.ctx.moveTo(stampX + stampWidth + space[5], space[21]);
          card.ctx.lineTo(cardWidth - space[55], space[21]);
          card.ctx.stroke();
          card.ctx.setLineDash([]);
          card.ctx.fillStyle=THEMES.console.panel.ink;
          fittedText(card.ctx,RECIPE_LABELS.get(order.dish)?.name??order.dish,space[8],space[55]+space[8],
            space[34],cardWidth-2*space[8],true,space[34],1);
          card.ctx.font=String(space[21])+'px '+fontStack.body;
          const short=shortRoutes.get(order.dish);
          if(short)for(let si=0;si<short.length;si++){const line=short[si];if(line)condensedText(card.ctx,line,space[8],space[89]-space[5]+si*space[21],cardWidth-2*space[8]);}
          if(urgency===2)paintWarning(card.ctx,cardWidth-34-8,5,theme.panel.ink);
        }
        card.ctx.fillStyle=THEMES.console.panel.edge.colour;card.ctx.fillRect(8,cardHeight-space[8],cardWidth-16,space[5]);
        card.ctx.fillStyle=urgency===2?SHAPE_BUTTONS.cross.colour:urgency===1?SHAPE_BUTTONS.square.colour:SHAPE_BUTTONS.triangle.colour;
        card.ctx.fillRect(8,cardHeight-space[8],(cardWidth-16)*patience/89,space[5]);
        card.texture.source.update();card.patience=patience;card.warning=order.warning;card.urgency=urgency;
      }
    }
    }
    visibleOrders=index;
    trolleyPlaque.sprite.visible=!!view.trolley;
    if(view.trolley){const tile=view.trolley.tile;const prepared=trolleyPlaques.get(view.level.id);trolleyPlaque.sprite.texture=prepared?.texture ?? trolleyPlaque.texture;if(prepared)trolleyPlaque.sprite.pivot.set(prepared.sprite.pivot.x,prepared.sprite.pivot.y);trolleyPlaque.sprite.position.set(projectX(tile%view.level.width,view.level.width),projectY(Math.floor(tile/view.level.width),view.level.height));trolleyPlaque.sprite.zIndex=30000;}
    const trolleyWarning=!!view.trolley&&view.tick>=TROLLEY_WARNING&&view.tick<TROLLEY_WARNING+TROLLEY_CADENCE&&tickBefore<TROLLEY_WARNING;
    const rush=lunchRushStep(view);
    rushEvent.step=view.tick; rushEvent.kitchen=view.kitchens[0]?.id ?? 'coop';
    for(let ei=0;ei<=view.orderEvents.length;ei++){
      const event=ei===view.orderEvents.length
        ? (rush!==undefined&&rushShownStep!==rush)||trolleyWarning?rushEvent:undefined
        : view.orderEvents[ei]?.type==='served'?view.orderEvents[ei]:undefined;
      if(event?.type!=='served'&&event?.type!=='lunch-rush')continue;
      const order=event.type==='served'?event.order:-1;
      let known=false;for(let pi=0;pi<pops.length;pi++){const pop=pops[pi];if(pop?.step===event.step&&pop.kitchen===event.kitchen&&pop.order===order)known=true;}
      if(known)continue;
      if(view.versus)for(let pi=0;pi<pops.length;pi++){const pop=pops[pi];if(pop?.kitchen===event.kitchen){if(pop.step>event.step||(pop.step===event.step&&pop.order>order))known=true;else pop.sprite.visible=false;}}
      if(known)continue;
      for(let pi=0;pi<pops.length;pi++){const pop=pops[pi];if(!pop||pop.sprite.visible)continue;
        const secondSlot = view.versus ? event.kitchen === versus.teams[1]?.kitchen : event.type === 'lunch-rush';
        const slot = popSlots[secondSlot ? 1 : 0];
        pop.step=event.step;pop.kitchen=event.kitchen;pop.order=order;pop.x=slot.x;pop.y=slot.y;
        pop.ctx.clearRect(0,0,377,89);pop.ctx.fillStyle=theme.panel.ink;pop.ctx.textAlign='left';
        setHudWidth(pop.texture,slot.width);pop.texture.frame.height=slot.height-space[13];pop.texture.orig.height=slot.height-space[13];pop.texture.update();
        if(event.type==='lunch-rush')fittedText(pop.ctx,trolleyWarning?'Trolley coming':'Lunch rush!',0,29,34,slot.width,false,34,1);else {fittedText(pop.ctx,versus.scorePopText(event.kitchen,event.points),0,29,34,slot.width,false,34,1);if(event.tip&&!view.versus)fittedText(pop.ctx,`Tip +${String(event.tip)}`,0,63,34,slot.width,false,34,1);}
        pop.texture.source.update();pop.sprite.visible=true;if(event.type==='lunch-rush')rushShownStep=rush ?? -1;break;
      }
    }
    for(let ci=0;ci<cards.length;ci++){const card=cards[ci];if(card&&card.sprite.visible&&!card.seen&&!card.exiting){card.exiting=true;card.exitAt=tick;card.fromX=card.sprite.x;card.fromY=card.sprite.y;}}
    for(let i=0;i<stations.length;i++){
      const r=stations[i],station=view.stations[i];if(!r)continue;r.sprite.visible=!!station;if(!station){r.cue.sprite.visible=false;r.note.sprite.visible=false;continue;}
      if (station.type === 'return-counter') r.sprite.visible = false;
      const rackStock = station.type === 'dish-rack' ? station.supply.length : -1;
      const rejection=station.rejection===r.rejectionRef?r.rejection:station.rejection?rejectionText(station.rejection):'';
      r.rejectionRef=station.rejection;
      if (r.guideTile !== (station.rackGuide?.tile ?? -1) || r.guideSource !== (station.rackGuide?.source ?? '')) {
        r.nameTile = -1; // The cabinet's destination changed while its stock stayed at zero.
      }
      if(r.nameLevel!==view.level||r.nameTile!==station.tile||r.nameType!==station.type||r.rackStock!==rackStock){
        r.ctx.clearRect(0,0,r.canvas.width,r.canvas.height);
        r.rackStock = rackStock;
        const guide = station.rackGuide;
        r.guideTile = guide?.tile ?? -1;
        r.guideSource = guide?.source ?? '';
        const cell = view.level.tiles[station.tile];
        if (rackStock >= 0 && cell?.kind === 'station') {
          paintStationSymbol(r.ctx,assets,cell.container ?? 'plate',TILE/2,PLAQUE_Y,rackStock,
            guide ? Math.atan2((Math.floor(guide.tile/view.level.width)-Math.floor(station.tile/view.level.width))*DEPTH, guide.tile%view.level.width-station.tile%view.level.width) : washDirections.get(view.level.id)?.[station.tile],
            guide && guide.source!=='wash' ? cell.container ?? 'plate' : 'sink');
        } else if (r.sprite.visible) paintStationSymbol(r.ctx,assets,station.type,TILE/2,PLAQUE_Y);
        r.texture.source.update();r.nameLevel=view.level;r.nameTile=station.tile;r.nameType=station.type;
      }
      const cells=filledCells(station.status,station.total?station.progress/station.total:0);
      if(levelChanged||r.type!==station.type||r.status!==station.status||r.fire!==station.fire||r.cells!==cells){
        if(station.status==='done'&&r.status!==''&&r.status!=='done'&&!levelChanged)r.doneAt=tick;else if(levelChanged||r.status==='')r.doneAt=-1000;
        const geometry=cueGeometries.get(station.type);
        r.geometry=geometry ?? defaultGeometry;
        r.body=stationFrames.get(station.type);
        r.layers=r.body?.frame.metadata.stateLayers?stationLayers(r.body,station.status,station.fire):emptyLayers;
        r.workingBadge.visible=station.status==='working'&&!station.fire&&processing.has(station.type);
        if(r.workingBadge.visible){
          const operation=station.type==='plating' && station.contents ? assemblyAction(station.contents)?.action ?? station.type : station.type;
          paintWorkRing(r.cue.ctx,assets,operation,r.geometry.plaque,cells);
          r.cue.texture.source.update();
        }
        r.status=station.status;r.fire=station.fire;r.cells=cells;r.type=station.type;
      }
      if(r.rejection!==rejection){
        r.note.ctx.clearRect(0,0,377,144);if(rejection){
          const noteSize=rejectionTypeSize(currentFit.scale);
          r.note.ctx.font=`${String(noteSize)}px ${fontStack.body}`;
          r.noteWidth=Math.min(377,Math.ceil(r.note.ctx.measureText(rejection).width)+26);r.noteHeight=144;
          paper(r.note.ctx,r.noteWidth,r.noteHeight);text(r.note.ctx,rejection,13,noteSize,noteSize,r.noteWidth-26);setHudWidth(r.note.texture,r.noteWidth);
          r.note.texture.frame.height=r.noteHeight;r.note.texture.orig.height=r.noteHeight;r.note.texture.update();
        }
        r.note.texture.source.update();r.rejection=rejection;r.notePending=!!rejection;
      }
      // Keep the ready check while the meal can still be collected. Both marks
      // fit in the same 90 px cue reservation as progress and rejection notes.
      r.burnWarning.visible=station.status==='done'&&station.warning&&!station.fire;
      const column=station.tile%view.level.width;
      r.sprite.position.set(projectX(column,view.level.width),projectY(Math.floor(station.tile/view.level.width),view.level.height));r.sprite.zIndex=(r.sprite.y+TILE*DEPTH/2)*10;
      r.cue.sprite.visible=(station.fire||station.status!=='empty')&&hasCue(station.type,station.total);
      const g=r.geometry;
      if(r.burnWarning.visible)r.burnWarning.position.set(g.plaque.x+g.plaque.width/2+2,(g.plaque.height-44)/2);
      stationCuePosition(cueOrigin,g,column,Math.floor(station.tile/view.level.width),view.level.width,view.level.height,r.sprite.x,r.sprite.y);
      placeCue(r.worldCue,g,cueOrigin.x,cueOrigin.y,screenBounds);
      const pivotX=g.bar.x+g.bar.width/2,pivotY=(g.bar.y+g.bar.height-g.plaque.y)/2;
      r.cue.sprite.pivot.set(pivotX,pivotY);r.cue.sprite.position.set(r.worldCue.bar.x+g.bar.width/2,r.worldCue.plaque.y+pivotY);
      r.note.sprite.visible=!!station.rejection;r.notePending=r.note.sprite.visible;
      r.tile=station.tile;

    }
    if(levelChanged)band=markerBand(stations,view.level.width);
    let markerCount=0;
    for(let i=0;i<stations.length;i++){
      const r=stations[i],box=markerObstacles[markerCount];if(!r?.cue.sprite.visible||!box)continue;
      const p=r.worldCue.plaque,b=r.worldCue.bar,cx=b.x+b.width/2,cy=(p.y+b.y+b.height)/2;
      box.x=cx-b.width*PULSE_SCALE/2;box.y=cy-(b.y+b.height-p.y)*PULSE_SCALE/2;box.width=b.width*PULSE_SCALE;box.height=(b.y+b.height-p.y)*PULSE_SCALE;
      markerCount++;
    }
    for(let i=0;i<seats.length;i++){const r=seats[i],cook=view.cooks[i];if(!r)continue;r.sprite.visible=!!cook;if(!cook)continue;
      const player=playerFor(view,cook.id),colour=colourFor(view,i),seat=player?.botSeat ?? player?.seat ?? i+1;
      if(colour!==r.colour||seat!==r.seat||!!player?.bot!==r.bot){
        const width=space[89]+2*space[13],center=player?.bot ? width/2 : 55/2;
        r.ctx.clearRect(0,0,width,55);r.ctx.fillStyle=colour;r.ctx.beginPath();
        if(player?.bot)r.ctx.roundRect(space[5],55/2-MARKER_RADIUS,width-2*space[5],2*MARKER_RADIUS,MARKER_RADIUS);
        else r.ctx.arc(center,55/2,MARKER_RADIUS,0,Math.PI*2);
        r.ctx.fill();r.ctx.strokeStyle=THEMES.console.panel.ink;r.ctx.lineWidth=MARKER_LINE_WIDTH;r.ctx.stroke();
        r.ctx.fillStyle=SEAT_NUMERAL;r.ctx.font=`bold ${String(seatTypeSize(currentFit.scale))}px ${fontStack.body}`;r.ctx.textAlign='center';
        const numeral=`${player?.bot ? 'Bot ' : ''}${String(seat)}`,glyph=r.ctx.measureText(numeral);
        condensedText(r.ctx,numeral,center,55/2+(glyph.actualBoundingBoxAscent-glyph.actualBoundingBoxDescent)/2,player?.bot ? width-2*space[5] : 2*MARKER_RADIUS);
        r.texture.source.update();r.colour=colour;r.seat=seat;r.bot=!!player?.bot;
      }
      const markerY=projectY(cook.y,view.level.height)-144+55/2;
      const marker=heldBadgeY(markerPosition(markerY,band),heldTops?.[i] ?? Infinity,MARKER_OUTER_RADIUS);
      r.sprite.position.set(projectX(cook.x,view.level.width)-(player?.bot ? (space[89]+2*space[13])/2 : 55/2),marker-55/2);
      const mx=projectX(cook.x,view.level.width);
      const box=markerObstacles[markerCount];
      if(box){
        const halfWidth=player?.bot?(space[89]+2*space[13])/2-space[5]+MARKER_LINE_WIDTH/2:MARKER_OUTER_RADIUS;
        box.x=mx-halfWidth;box.y=marker-MARKER_OUTER_RADIUS;box.width=2*halfWidth;box.height=2*MARKER_OUTER_RADIUS;
        markerCount++;
      }
      r.sprite.zIndex=30000+projectY(cook.y,view.level.height);
    }
    render(tick,reduced);
  }
  const smokeAnimation=assets.animations.get('tabao-rush-stations:smoke');
  const smokeFrames=(smokeAnimation?.frames ?? []).map(id=>assets.frames.get(id));
  const reducedSmoke=assets.frames.get(smokeFrames[0]?.frame.metadata.reducedMotionFrame ?? '');
  function drawStationSprite(station:typeof stations[number],packed:ReturnType<Assets['frames']['get']>,index:number){
    const sprite=station.art[index];if(!sprite)return;sprite.visible=!!packed;if(!packed)return;
    const f=packed.frame;sprite.texture=packed.texture;sprite.scale.set(packed.divisor??assets.divisor);
    const smoke=smokeFrames.includes(packed);
    sprite.position.set(TILE/2+f.trim[0]-f.anchor[0]+(smoke?station.sprite.x-station.worldCue.plaque.x+station.geometry.plaque.x:0),TILE*DEPTH/2+f.trim[1]-f.anchor[1]-station.geometry.plaque.y+(smoke?station.sprite.y-station.worldCue.plaque.y+station.geometry.plaque.y:0));
  }
  function positionNotes(){
    const view=currentView;if(!view)return;
    const fit=currentFit;
    for(let i=0;i<stations.length;i++){const r=stations[i];if(!r)continue;
      if(r.note.sprite.visible&&r.notePending){
        for(let oi=0;oi<obstacles.length;oi++){const box=obstacles[oi];if(!box)continue;
          if(oi>=obstacles.length-feedbackObstacles.length)continue;
          const card=oi<hudOffset?cards[oi]:undefined,h=oi>=hudOffset&&oi<cookOffset&&hud[oi-hudOffset]?.sprite.visible?hud[oi-hudOffset]:undefined,cook=oi>=cookOffset&&oi<cueOffset?view.cooks[oi-cookOffset]:undefined;
          const cue=oi>=cueOffset&&oi<cueOffset+stations.length?stations[oi-cueOffset]:undefined;
          const counter=oi>=cueOffset+stations.length?view.stations[oi-cueOffset-stations.length]:undefined;
          if(counter){box.x=projectX(counter.tile%view.level.width+0.5,view.level.width)+21-34;box.y=projectY(Math.floor(counter.tile/view.level.width)+0.5,view.level.height)-34-34;box.width=68;box.height=68;continue;}
          if(cue?.cue.sprite.visible){const p=cue.worldCue.plaque,b=cue.worldCue.bar,cx=b.x+b.width/2,cy=(p.y+b.y+b.height)/2;box.x=cx-b.width*PULSE_SCALE/2;box.y=cy-(b.y+b.height-p.y)*PULSE_SCALE/2;box.width=b.width*PULSE_SCALE;box.height=(b.y+b.height-p.y)*PULSE_SCALE;continue;}
          if(cook){cookNoteObstacle(box,cook,currentHeldTops?.[oi-cookOffset] ?? Infinity,view.level,!!view.versus);continue;}
          box.x=card?.sprite.visible?card.sprite.x:h?h.sprite.x-h.texture.frame.width*(h.sprite.scale.x||1)/2:-10000;
          box.y=card?.sprite.visible?card.sprite.y:h?h.sprite.y-h.drawnBox.height/2*(h.sprite.scale.y||1):-10000;
          box.width=card?.sprite.visible?cardWidth*card.sprite.scale.x:h?h.texture.frame.width*(h.sprite.scale.x||1):0;box.height=card?.sprite.visible?cardHeight:h?h.drawnBox.height*(h.sprite.scale.y||1):0;
        }
        for(let oi=0;oi<cookOffset;oi++){const box=obstacles[oi];if(box){screenBoxToStage(box,fit);}}
        for(let i=0;i<feedbackObstacles.length;i++){const box=feedbackObstacles[i],source=feedbackReservations[i];if(box&&source){Object.assign(box,source);
          const popSlot = i >= feedbackReservations.length - popSlots.length;
          if(popSlot)for(let pi=0;pi<pops.length;pi++){const pop=pops[pi];if(pop?.sprite.visible&&pop.x===source.x){box.x=pop.sprite.x;box.y=pop.sprite.y;box.width=pop.texture.frame.width;box.height=pop.texture.frame.height;}}
          screenBoxToStage(box,fit);}}
        rejectionBox(r.noteBox,bounds,r.tile,view.level.width,view.level.height,r.noteWidth,r.noteHeight,obstacles);
        r.note.sprite.position.set(r.noteBox.x,r.noteBox.y);r.notePending=false;
      }
    }
  }
  const popHeldBox={x:0,y:0,width:0,height:0},popBox={x:0,y:0,width:0,height:0};
  function render(nowTick:number,reduced:boolean){
    targetHighlights.render(nowTick,reduced);
    for (let i=0; i<vesselRings.length; i++) {
      const ring=vesselRings[i];
      if (ring?.sprite.visible && nowTick >= ring.until) ring.sprite.visible=false;
    }
    for(let i=0;i<teamPanels.length;i++){const r=teamPanels[i],row=versus.teams[i];if(!r||!row)continue;const age=(nowTick-row.servedAt)*1000/60/duration.base;r.sprite.scale.set(reduced||age<0||age>=1?1:1-(PULSE_SCALE-1)*Math.sin(age*Math.PI));}
    if(gold){
      const progress=reduced?1:Math.max(0,Math.min(1,(nowTick-goldArrivalAt)*1000/60/duration.base));
      const ease=entranceCurve[Math.round(progress*duration.base)] ?? 1;
      let x=GOLD_BOX.x,y=GOLD_BOX.y;
      for(let i=0;i<versus.count;i++){const piece=versus.pieces[i];if(piece?.kind==='gold-order'&&currentView){const fit=currentFit;x=piece.x*fit.scale+fit.x;y=piece.y*fit.scale+fit.y;break;}}
      gold.sprite.position.set(Math.max(55,Math.min(1865-GOLD_BOX.width,x+(GOLD_BOX.x-x)*ease)),Math.max(55,Math.min(1025-GOLD_BOX.height,y+(GOLD_BOX.y-y)*ease)));
    }
    if(goldExit?.sprite.visible){
      const progress=reduced?1:Math.max(0,Math.min(1,(nowTick-goldExitAt)*1000/60/exitDuration('base')));
      const ease=exitCurve[Math.round(progress*duration.base)] ?? 1;
      goldExit.sprite.position.set(Math.max(55,Math.min(1865-GOLD_BOX.width,GOLD_BOX.x)),Math.max(55,Math.min(1025-GOLD_BOX.height,GOLD_BOX.y)));
      goldExit.sprite.alpha=1-ease;goldExit.sprite.scale.set(reduced?1:1-(1-POPOVER_START_SCALE)*ease);
      if(progress===1)goldExit.sprite.visible=false;
    }

    for(let cardIndex=0;cardIndex<cards.length;cardIndex++){const card=cards[cardIndex];if(!card)continue;if(!card.sprite.visible)continue;

      const elapsed=(nowTick-(card.exiting?card.exitAt:card.moved))*1000/60;
      const progress=reduced?1:Math.max(0,Math.min(1,elapsed/(card.exiting?exitDuration('base'):duration.base)));
      const curve=card.exiting?exitCurve:card.arrival===card.moved?entranceCurve:moveCurve;
      const ease=curve[Math.round(progress*duration.base)] ?? 1;
      const x=card.exiting?(currentView?.versus?card.hatchX:triggerX):card.toX,y=card.exiting?(currentView?.versus?card.hatchY:triggerY):card.toY;
      card.sprite.position.set(Math.max(55,Math.min(1865-cardWidth,card.fromX+(x-card.fromX)*ease)),Math.max(55,Math.min(1025-cardHeight,card.fromY+(y-card.fromY)*ease)));
      card.sprite.scale.set(reduced?1:card.exiting?1-(1-POPOVER_START_SCALE)*ease:card.arrival===card.moved?POPOVER_START_SCALE+(1-POPOVER_START_SCALE)*ease:1);
      card.sprite.alpha=card.exiting?1-ease:1;
      if(card.exiting&&progress===1){card.sprite.visible=false;card.id=-1;}
    }
    for(let pi=0;pi<pops.length;pi++){const pop=pops[pi];if(!pop?.sprite.visible)continue;
      const elapsed=(nowTick-pop.step)*1000/60;
      const progress=reduced?1:Math.max(0,Math.min(1,elapsed/duration.base));
      const ease=entranceCurve[Math.round(progress*duration.base)] ?? 1;
      const fade=reduced?0:Math.max(0,Math.min(1,(elapsed-duration.slow-1000)/exitDuration('base')));
      popBox.x=pop.x;popBox.y=pop.y+(reduced?0:space[13]*(1-ease));popBox.width=pop.texture.frame.width;popBox.height=pop.texture.frame.height;
      // Score feedback lives in screen space; reserve the complete overhead carry
      // in the fitted kitchen before placing it above that scene.
      if(currentView)for(let pass=0;pass<8;pass++)for(let ci=0;ci<currentView.cooks.length;ci++){
        const cook=currentView.cooks[ci],top=currentHeldTops?.[ci];if(!cook||top===undefined||!Number.isFinite(top))continue;
        const feet=projectY(cook.y,currentView.level.height);
        popHeldBox.x=(projectX(cook.x,currentView.level.width)-space[89]/2)*currentFit.scale+currentFit.x;
        popHeldBox.y=(top-space[8])*currentFit.scale+currentFit.y;popHeldBox.width=(space[89]+2*space[21])*currentFit.scale;popHeldBox.height=(feet-top+space[8])*currentFit.scale;
        if(intersects(popBox,popHeldBox))popBox.y=popHeldBox.y+popHeldBox.height+space[8];
      }
      pop.sprite.position.set(popBox.x,popBox.y);pop.sprite.alpha=ease*(1-(exitCurve[Math.round(fade*duration.base)] ?? 1));
      if(elapsed>=(reduced?1000:duration.slow+1000+exitDuration('base')))pop.sprite.visible=false;
    }
    const age=(nowTick-servedAt)*1000/60/duration.base;
    hud[1]?.sprite.scale.set(reduced||age<0||age>=1?1:1-(PULSE_SCALE-1)*Math.sin(age*Math.PI));
    for(let si=0;si<stations.length;si++){const station=stations[si];if(!station)continue;
      let used=0;
      for(let li=0;li<station.layers.length;li++){
        const id=station.layers[li];if(!id)continue;
        if(id==='station-cue-empty'||id==='station-cue-working'||id==='station-progress-track')continue;
        // reduced-motion: reduced argument from screen motion.matches selects reducedSmoke instead of timed frames.
        const packed=id===smokeAnimation?.frames?.[0]?(reduced?reducedSmoke:smokeFrames[Math.floor(nowTick/60*smokeAnimation.fps)%smokeFrames.length]):assets.frames.get(id);
        drawStationSprite(station,packed,used++);
        if(station.burnWarning.visible&&id==='station-cue-done'){
          const check=station.art[used-1];if(check)check.x-=space[21];
        }
      }
      for(let ai=used;ai<station.art.length;ai++){const sprite=station.art[ai];if(sprite)sprite.visible=false;}
      station.cue.sprite.scale.set(cuePulse(station.status==='done'?(nowTick-station.doneAt)*1000/60:-1,reduced));
    }
    positionNotes();
  }
  function observeTickets(){
    return cards.filter(card=>card.sprite.visible&&card.seen&&!card.exiting)
      .sort((a,b)=>a.toX-b.toX)
      .map(card=>({kitchen:card.kitchen,dish:card.dish,icon:card.icon.visible,route:shortRoutes.get(card.dish) ?? []}));
  }
  return {observeTickets,layer,glows,pantryShelves,targetHighlights,trolleySign:trolleyPlaque.sprite,routeRows,tutorialRoute,orderBox,get visibleOrders(){return visibleOrders;},contentReservations(){return panelContentReservations(versusPrepared,!!currentView?.level.twists?.some(twist=>twist.kind==='gold-order'),TIMBER_TICKET_HEIGHT,sideHud);},reservedSprites:[...routes,...cards.map(card=>card.sprite),...hud.map(panel=>panel.sprite),...teamPanels.map(panel=>panel.sprite)],update,render,vm,versus,teamPanels,gold,goldExit,pops,pieces,hud,stations,labels,layoutWidths,textures:[...(tutorialRoute?[tutorialRoute.texture]:[]),warningArt.texture,...targetHighlights.textures,...overflows.map(r=>r.texture),...Array.from(routeRows.values(),r=>r.texture),...glows.textures,...(gold?[gold.texture]:[]),...(goldExit?[goldExit.texture]:[]),...teamPanels.map(r=>r.texture),...trim.map(r=>r.texture),...Array.from(pieceRasters,r=>r.texture),...Array.from(trolleyPlaques.values(),p=>p.texture),trolleyPlaque.texture,...labels.map(r=>r.texture),...pops.map(r=>r.texture),...hud.map(r=>r.texture),...cards.map(r=>r.texture),...stations.flatMap(r=>[r.texture,r.cue.texture,r.note.texture]),...seats.map(r=>r.texture)],destroy(){tutorialRoute?.texture.destroy(true);warningArt.texture.destroy(true);for(const r of overflows)r.texture.destroy(true);glows.destroy();targetHighlights.destroy();for(const row of routeRows.values())row.texture.destroy(true);gold?.texture.destroy(true);goldExit?.texture.destroy(true);for(const r of teamPanels)r.texture.destroy(true);for(const r of trim)r.texture.destroy(true);for(const r of pieceRasters)r.texture.destroy(true);for(const plaque of trolleyPlaques.values())plaque.texture.destroy(true);trolleyPlaque.texture.destroy(true);for(const r of labels)r.texture.destroy(true);for(const r of pops)r.texture.destroy(true);for(const r of hud)r.texture.destroy(true);for(const r of cards)r.texture.destroy(true);for(const r of stations){r.texture.destroy(true);r.cue.texture.destroy(true);r.note.texture.destroy(true);}for(const r of seats)r.texture.destroy(true);}};
}

/** TR-032 / PLAT-034: the actual card row and its reserved overflow gutter. */
export function panelContentReservations(versus:boolean,gold=false,height=cardLayout(versus).height,sideHud=false) {
  const layout=cardLayout(versus,sideHud),y=layout.y;
  const boxes:{x:number;y:number;width:number;height:number}[]=[...tvTopReservations(versus,sideHud).filter(box=>gold||box!==HUD_GOLD)];
  for(let team=0;team<(versus?2:1);team++){
    const x=cardPosition(versus,team,0),width=layout.count*layout.width+(layout.count-1)*13;
    boxes.push({x,y,width,height},{x:x+width+(versus?8:13),y,width:55,height:55});
  }
  return boxes;
}

/** TR-004: card/HUD coordinates belong to the screen sibling, notes to the kitchen stage. */
export function screenBoxToStage(box:{x:number;y:number;width:number;height:number},fit:{x:number;y:number;scale:number}) {
  box.x=(box.x-fit.x)/fit.scale;box.y=(box.y-fit.y)/fit.scale;box.width/=fit.scale;box.height/=fit.scale;
}

/** TR-061: reserve the complete cook and overhead carry for rejection notes. */
export function cookNoteObstacle(box:{x:number;y:number;width:number;height:number},cook:{x:number;y:number},heldTop:number,level:{width:number;height:number},versus:boolean){
 const feet=(versus?versusProjectY:coopProjectY)(cook.y,level.height);
 box.x=projectX(cook.x,level.width)-space[89]/2;box.y=Math.min(feet-144,heldTop-space[8]);
 box.width=space[89]+2*space[21];box.height=feet-box.y;return box;
}
