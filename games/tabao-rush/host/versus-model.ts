/* eslint-disable @typescript-eslint/prefer-for-of -- Publication uses fixed storage. */
import { twistHasPlaque } from './plaque-layout';
import { teamHudPlacement } from './card-layout';
import { FLOOR_TAG_DEPTH } from './floor-tags';
import { TEAM_THEMES } from '../../../packages/ui/src/colour';
import { projectX, projectY, TILE, DEPTH } from './model';
import type { View } from './model';

export const WALL_Z=1.2;
export function teamTheme(team:number){return TEAM_THEMES[team===0?'red':'blue'];}
/** Anchor the south trim to the order row: 13 px trim, then an 8 px gap. */
export function versusCameraCentreY(height:number):number {return 881-8-13-height*DEPTH*TILE/2;}
export function versusProjectY(y:number,height:number,z=0):number {
  return versusCameraCentreY(height)-(height/2-y)*DEPTH*TILE-z*0.5*TILE;
}
export function kitchenTop(height:number):number {
  return Math.min(versusProjectY(0,height,WALL_Z),versusProjectY(0.5,height)-120,versusProjectY(1,height)-144);
}
export function trimPlacement(team:number,width:number,height:number,out:{x:number;y:number;width:number;height:number;colour:string;depth:number}){
  out.width=7*TILE;out.height=13;out.colour=teamTheme(team).colour;out.depth=30001;
  out.x=projectX(team===0?0:8,width);out.y=versusProjectY(height,height);return out;
}
export function hatchPosition(view:View,kitchen:string,out:{x:number;y:number}){
  for(let i=0;i<view.stations.length;i++){const station=view.stations[i];if(!station)continue;const tile=view.level.tiles[station.tile];if(station.type==='serving'&&tile?.kind==='station'&&tile.kitchen===kitchen){out.x=projectX(station.tile%view.level.width+0.5,view.level.width);out.y=(view.versus?versusProjectY:projectY)(Math.floor(station.tile/view.level.width)+0.5,view.level.height);return out;}}
  out.x=0;out.y=0;return out;
}
/** Fixed draw model: kitchen identity follows authored kitchen IDs, never ranking order. */
export class VersusModel {
  readonly trims=Array.from({length:2},()=>({x:0,y:0,width:0,height:0,colour:'',depth:0}));
  readonly teams=Array.from({length:2},(_,team)=>({team,kitchen:'',name:teamTheme(team).label,colour:teamTheme(team).colour,...teamHudPlacement(team),score:0,delta:0,raw:0,stars:0,place:1,orders:0,dirty:true,servedAt:-1000}));
  readonly pieces=Array.from({length:8},()=>({kind:'',tile:-1,x:0,y:0,stock:-1,index:-1,label:'',depth:0,dirty:true}));
  count=0; visible=false; winner=-1;
  /** The pop reports the same rounded standing change as the chip, including tips.
   * Use published standings: the divisor may be a time-weighted cook count (D-347).
   */
  scorePopText(kitchen:string,points:number):string {
    // Fixed storage (PERF-001); an unknown kitchen keeps its raw points rather than a silent +0.
    let delta=points;
    if(this.visible)for(let i=0;i<this.teams.length;i++){const row=this.teams[i];if(row?.kitchen===kitchen){delta=row.delta;break;}}
    return `${delta>=0?'+':''}${String(delta)}`;
  }
  update(view:View):void {
    this.visible=!!view.versus;
    if(!this.visible)return;
    for(let i=0;i<2;i++){
      const row=this.teams[i],trim=this.trims[i];if(!row||!trim)continue;trimPlacement(i,view.level.width,view.level.height,trim);
      let standing:NonNullable<View['standings']>[number]|undefined;
      for(let j=0;j<(view.standings?.length ?? 0);j++){const candidate=view.standings?.[j];if(candidate?.team===i)standing=candidate;}
      const kitchenId=view.level.kitchenIds?.[i] ?? '';
      let kitchen:View['kitchens'][number]|undefined;
      for(let j=0;j<view.kitchens.length;j++){const candidate=view.kitchens[j];if(candidate?.id===kitchenId)kitchen=candidate;}
      const score=standing?.score ?? 0,raw=standing?.extras.rawPoints ?? kitchen?.score ?? 0,stars=standing?.extras.stars ?? kitchen?.stars ?? 0;
      row.delta=score-row.score;
      row.dirty=row.kitchen!==kitchenId||row.score!==score||row.raw!==raw||row.stars!==stars;
      if(score>row.score)row.servedAt=view.tick;
      row.kitchen=kitchenId;row.score=score;row.raw=raw;row.stars=stars;row.place=standing?.place ?? 1;row.orders=kitchen?.orders.length ?? 0;
    }
    this.winner=this.teams[0]?.place===this.teams[1]?.place?-1:this.teams[0]?.place===1?0:1;
    let count=0;
    for(let i=0;i<(view.level.twists?.length ?? 0);i++){
      const twist=view.level.twists?.[i];if(!twist||!twistHasPlaque(view.level,twist.kind,true))continue;
      for(let j=0;j<(twist.tiles?.length ?? 0);j++){
        const tile=twist.tiles?.[j],piece=this.pieces[count++];if(tile===undefined||!piece)continue;
        const stock=twist.kind==='shared-pantry'?(j===0?view.pantry?.ingredient:view.pantry?.plates) ?? 0:twist.kind==='gold-order'&&view.gold?.dish?1:0;
        piece.dirty=piece.tile!==tile||piece.kind!==twist.kind||piece.stock!==stock||piece.index!==j||piece.label!==(twist.kind==='shared-pantry'?(j===0?twist.ingredient ?? '':'plates'):'');
        piece.label=twist.kind==='shared-pantry'?(j===0?twist.ingredient ?? '':'plates'):'';
        if(piece.tile!==tile)piece.depth=FLOOR_TAG_DEPTH;
        piece.tile=tile;piece.kind=twist.kind;piece.stock=stock;piece.index=j;
        piece.x=projectX(tile%view.level.width,view.level.width);piece.y=versusProjectY(Math.floor(tile/view.level.width),view.level.height);
      }
    }
    this.count=count;
  }
}
