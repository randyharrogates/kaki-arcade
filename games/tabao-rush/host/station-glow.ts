/* eslint-disable @typescript-eslint/prefer-for-of -- Fixed storage in publication and animation paths. */
import { Rectangle, Sprite, Texture, type Container } from 'pixi.js';
import { stationAcceptsHeld } from '../src/rules/route-acceptance';
import { initialLevelState } from '../src/rules/initial';
import { prepareStations } from '../src/rules/stations';
import { ensureOrders } from '../src/rules/orders';
import { inventory, type Item, type Station, type TabaoState } from '../src/rules/state';
import { THEMES } from '../../../packages/ui/src/themes';
import { space } from '../../../packages/ui/src/scale';
import { TILE, DEPTH, projectX, projectY, type View } from './model';
import { plaqueDepth } from './cook-drawing';
import { teamTheme, versusProjectY } from './versus-model';
import { fontStack } from '../../../packages/ui/src/type';
import { playerFor } from './view-model';
import { PLAYER_COLOURS, SEAT_NUMERAL } from '../../../packages/ui/src/colour';
import { acceptanceLane, acceptanceBracket } from './acceptance-geometry';
import { fireSlot, leftRimSlot, occupiedCrop, occupiedSlots, progressSlot, rightRimSlot } from './occupied-acceptance';
export type GlowVariant = 'brackets';
/** Reconstruct only published inputs to acceptance; seed/timing tuning cannot decide a transfer. */
export function acceptanceState(view: View, prepared?: TabaoState): TabaoState {
  const base = prepared ?? ensureOrders(prepareStations({...initialLevelState(view.level, 0, view.players),versus:!!view.versus}));
  const stations: Record<number, Station> = {};
  for (const published of view.stations) {
    const station = base.stations?.[published.tile]; if (!station) continue;
    stations[published.tile] = {...station,content:published.contents,supply:published.supply,progress:published.progress,total:published.total,fire:published.fire,turned:published.turned};
  }
  return {...base,versus:!!view.versus,...(view.pantry?{pantry:{plateRefillAt:view.pantry.refillAt,...view.pantry}}:{}),...(view.gold?{gold:view.gold}:{}),...(view.sabo?{sabo:view.sabo}:{}),phase:view.phase ?? 'play',...(view.tutorial?{tutorial:view.tutorial}:{}),cooks:view.cooks,players:view.players,tick:view.tick,stations,inventory:inventory(view.items),
    kitchens:base.kitchens?.map(kitchen=>({...kitchen,...view.kitchens.find(published=>published.id===kitchen.id)})) ?? []};
}
/** TR-033 presentation filter; transfer acceptance still belongs to the simulation. */
export function meaningfulGlow(view: View, tile: number): boolean {
  const target=view.level.tiles[tile];
  return target?.kind==='station';
}
/** TR-033: same kitchen ownership filter as bot station selection; an unowned tile stays eligible; centre counters never glow (D-507). */
export function reachableGlow(view: View, cook: View['cooks'][number], tile: number): boolean {
  const target = view.level.tiles[tile];
  const kitchen = target?.kind === 'station' ? target.kitchen : undefined;
  return !view.versus || !kitchen || kitchen === cook.kitchen;
}
export function createAcceptanceGrid(capacity:number) {
  const heldItems: (Item | undefined)[] = Array.from({length:8});
  const contents: (Item | null | undefined)[] = Array.from({length:capacity});
  const fires = new Uint8Array(capacity), done = new Uint8Array(capacity);
  const orderIds = new Int32Array(12).fill(-1);
  const flights:(NonNullable<View['sabo']>[number]|undefined)[]=Array.from({length:capacity*8});
  let tutorialStep:number|undefined,ingredient:number|undefined,plates:number|undefined,goldDish:string|null|undefined,saboLength=0;
  let level: View['level'] | undefined;
  let cachedCount = -1, rebuilds = 0, prepared:TabaoState|undefined;
  const dirtyCooks=new Uint8Array(8),dirtyStations=new Uint8Array(capacity);
  const accepted = new Uint8Array(capacity * 8);
  return {
    accepted,
    get rebuilds(){return rebuilds;},
    update(view: View) {
      const reset=level!==view.level || cachedCount!==view.cooks.length;
      let contextChanged=tutorialStep!==view.tutorial?.step||ingredient!==view.pantry?.ingredient||plates!==view.pantry?.plates||goldDish!==view.gold?.dish||saboLength!==(view.sabo?.length ?? 0);
      tutorialStep=view.tutorial?.step;ingredient=view.pantry?.ingredient;plates=view.pantry?.plates;goldDish=view.gold?.dish;saboLength=view.sabo?.length ?? 0;
      // Fixed storage; an overflow stays conservatively dirty without growing the array.
      for(let i=0;i<saboLength;i++){
        const flight=view.sabo?.[i];
        if(i>=flights.length||flights[i]!==flight)contextChanged=true;
        if(i<flights.length)flights[i]=flight;
      }
      let acceptanceChanged=reset||contextChanged,ordersChanged=false;dirtyCooks.fill(reset?1:0);dirtyStations.fill(reset?1:0);
      for(let ci=0;ci<8;ci++){
        let held: Item | undefined;
        const cook=view.cooks[ci];
        for(let ii=0;ii<view.items.length;ii++){const item=view.items[ii];if(item?.place.kind==='held'&&item.place.cook===cook?.id){held=item;break;}}
        if(heldItems[ci]!==held){acceptanceChanged=true;dirtyCooks[ci]=1;heldItems[ci]=held;}
      }
      for(let si=0;si<capacity;si++){
        const station=view.stations[si],fire=station?.fire?1:0,finished=station?.status==='done'?1:0;
        if(contents[si]!==station?.contents||fires[si]!==fire||done[si]!==finished){acceptanceChanged=true;dirtyStations[si]=1;}
        if(contextChanged&&(station?.type==='serving'||station?.type==='dish-rack'))dirtyStations[si]=1;
        contents[si]=station?.contents;fires[si]=fire;done[si]=finished;
      }
      let oi=0;
      for(let ki=0;ki<view.kitchens.length;ki++){const kitchen=view.kitchens[ki];if(!kitchen)continue;for(let i=0;i<kitchen.orders.length&&oi<orderIds.length;i++){const id=kitchen.orders[i]?.id ?? -1;if(orderIds[oi]!==id){acceptanceChanged=true;ordersChanged=true;}orderIds[oi++]=id;}}
      while(oi<orderIds.length){if(orderIds[oi]!==-1){acceptanceChanged=true;ordersChanged=true;}orderIds[oi++]=-1;}
      if(acceptanceChanged){
        rebuilds++;
        if(reset)prepared=ensureOrders(prepareStations({...initialLevelState(view.level,0,view.players),versus:!!view.versus}));
        const state=acceptanceState(view,prepared);
        for(let si=0;si<view.stations.length;si++){const station=view.stations[si];if(!station)continue;for(let ci=0;ci<view.cooks.length;ci++){const cook=view.cooks[ci];if(!dirtyCooks[ci]&&!dirtyStations[si]&&!(ordersChanged&&station.type==='serving'))continue;accepted[si*8+ci]=cook&&heldItems[ci]&&meaningfulGlow(view,station.tile)&&reachableGlow(view,cook,station.tile)&&stationAcceptsHeld(state,cook,station.tile)?1:0;}}

        level=view.level;cachedCount=view.cooks.length;
      }
      return reset;
    },
  };
}
/** NFR-A11Y: numbered seat lanes keep simultaneous colours distinct. All pixels exist before ready. */
export function createStationGlows(stage: Container, capacity: number) {
  const rasters = Array.from({ length: 24 }, (_, index) => {
    const lane = index % 8;
    const colour = index < 8 ? PLAYER_COLOURS[lane]?.colour ?? '' : teamTheme(Math.floor(index / 8) - 1).colour;
    const canvas = document.createElement('canvas'); canvas.width = TILE + 2 * space[21]; canvas.height = Math.ceil(TILE * DEPTH) + 2 * space[21];
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
    const box = acceptanceLane(lane), badge = box.badge;
    ctx.strokeStyle = colour; ctx.lineWidth = THEMES.console.panel.edge.width;
    ctx.beginPath();
    for (const [x, y, sx, sy] of [[box.x,box.y,1,1],[box.x+box.width,box.y,-1,1],[box.x+box.width,box.y+box.height,-1,-1],[box.x,box.y+box.height,1,-1]]) {
      if (x === undefined || y === undefined || sx === undefined || sy === undefined) continue;
      ctx.moveTo(x + sx * box.arm, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * box.arm);
    }
    ctx.stroke();
    // Prepaint seat/team colours so sprite tint cannot change SEAT_NUMERAL ink.
    ctx.beginPath(); ctx.arc(badge.x, badge.y, badge.radius, 0, Math.PI * 2);
    ctx.fillStyle = colour; ctx.fill();
    ctx.font = `bold ${String(badge.fontSize)}px ${fontStack.body}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = SEAT_NUMERAL;
    ctx.fillText(String(lane + 1), badge.x, badge.y);
    const texture = Texture.from(canvas); texture.source.update(); return texture;
  });
  const tabs=rasters.map((raster,index)=>{
    const crop=occupiedCrop(index%8);
    return new Texture({source:raster.source,frame:new Rectangle(crop.x,crop.y,crop.width,crop.height)});
  });
  // Prepaint station cues too: no runtime canvas work or multiply tint.
  const bracketColours = [...PLAYER_COLOURS.map(seat => seat.colour), teamTheme(0).colour, teamTheme(1).colour, SEAT_NUMERAL];
  const bracketTextures = bracketColours.map(colour => {
    const canvas=document.createElement('canvas'); canvas.width=TILE+42; canvas.height=Math.ceil(TILE*DEPTH)+42;
    const ctx=canvas.getContext('2d'); if(!ctx)throw Error('Canvas unavailable');
    const box=acceptanceBracket;
    ctx.strokeStyle=colour;ctx.lineWidth=THEMES.console.panel.edge.width;ctx.beginPath();
    for(const [x,y,sx,sy] of [[box.x,box.y,1,1],[box.x+box.width,box.y,-1,1],[box.x+box.width,box.y+box.height,-1,-1],[box.x,box.y+box.height,1,-1]]) {
      if(x===undefined||y===undefined||sx===undefined||sy===undefined)continue;
      ctx.moveTo(x+sx*box.arm,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*box.arm);
    }
    ctx.stroke();const texture=Texture.from(canvas);texture.source.update();return texture;
  });
  const brackets=Array.from({length:capacity},()=>{const sprite=new Sprite(bracketTextures[0]);sprite.visible=false;stage.addChild(sprite);return sprite;});
  const sprites = Array.from({ length: capacity }, () => Array.from({ length: 8 }, (_, lane) => {
    const sprite = new Sprite(rasters[lane]); sprite.visible = false;
    stage.addChild(sprite); return sprite;
  }));
  const acceptance=createAcceptanceGrid(capacity);
  const {accepted}=acceptance;
  return {
    textures: rasters, tabs, sprites, brackets, bracketTextures,
    get rebuilds(){return acceptance.rebuilds;},
    update(view: View) {
      const reset=acceptance.update(view);
      for (let si = 0; si < sprites.length; si++) {
        const bracket=brackets[si];
        if(bracket) {
          let first=-1, lowestSeat=Infinity, mixed=false;
          for(let ci=0;ci<view.cooks.length;ci++)if(accepted[si*8+ci]===1) {
            const cook=view.cooks[ci];if(!cook)continue;
            const player=playerFor(view,cook.id);
            const palette=player?.team===undefined?(player?.seat ?? ci+1)-1:8+player.team;
            if(first>=0&&first!==palette)mixed=true;
            const seat=player?.botSeat ?? player?.seat ?? ci+1;
            if(seat<lowestSeat){lowestSeat=seat;first=palette;}
          }
          bracket.visible=first>=0;
          const texture=bracketTextures[mixed?10:first];if(texture)bracket.texture=texture;
          const station=view.stations[si];
          if(station) {
            bracket.position.set(projectX(station.tile%view.level.width,view.level.width)-21,(view.versus?versusProjectY:projectY)(Math.floor(station.tile/view.level.width),view.level.height)-21);
            bracket.zIndex=plaqueDepth(Math.floor(station.tile/view.level.width),view.level.height,view.versus?versusProjectY(0,view.level.height)-projectY(0,view.level.height):0)+0.05;
          }
        }
        const row = sprites[si], station = view.stations[si]; if (!row) continue;
        const occupied=!!station?.contents;
        const column=station ? station.tile%view.level.width : -1;
        const side=station && station.tile>=view.level.width && station.tile<(view.level.height-1)*view.level.width;
        const rim=side && column===0 ? leftRimSlot : side && column===view.level.width-1 ? rightRimSlot : undefined;
        const eighth=rim ?? (station?.status==='working' ? progressSlot : occupiedSlots[7]);
        for (let ci = 0; ci < row.length; ci++) {
          const sprite = row[ci], cook = view.cooks[ci]; if (!sprite) continue;
          sprite.visible = false; if (!station || !cook) continue;
          const player=playerFor(view,cook.id), seat=player?.botSeat ?? player?.seat ?? ci+1;
          const palette=(player?.team === undefined ? 0 : (player.team === 0 ? 1 : 2)*8)+seat-1;
          const texture=occupied ? tabs[palette] ?? tabs[ci] : rasters[palette] ?? rasters[ci];
          if(texture)sprite.texture=texture;
          if(reset)sprite.zIndex=plaqueDepth(Math.floor(station.tile/view.level.width),view.level.height,view.versus?versusProjectY(0,view.level.height)-projectY(0,view.level.height):0)-0.05;
          sprite.visible=accepted[si*8+ci]===1;
          if (!sprite.visible) continue;

          const slot=occupied ? (station.fire ? fireSlot : seat===8 ? eighth : occupiedSlots[seat-1]) : undefined;
          sprite.position.set(projectX(station.tile % view.level.width, view.level.width) + (slot?.x ?? -space[21]), (view.versus ? versusProjectY : projectY)(Math.floor(station.tile / view.level.width), view.level.height) + (slot?.y ?? -space[21]));
        }
      }
    },
    destroy() { for(const tab of tabs)tab.destroy(false); for (const texture of [...rasters,...bracketTextures]) texture.destroy(true); },
  };
}
