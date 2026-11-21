/* eslint-disable @typescript-eslint/prefer-for-of -- Publication uses fixed storage. */
import { TEAM_THEMES } from '../../../packages/ui/src/colour';
import { projectX, projectY } from './model';
import type { View } from './model';

export function teamTheme(team:number){return TEAM_THEMES[team===0?'red':'blue'];}
export function orderX(versus:boolean,kitchen:number,index:number):number {
  return versus && kitchen===1 ? 1920-55-5*144-4*13+index*(144+13) : 55+index*((versus?144:178)+13);
}
/** Fixed draw model: kitchen identity follows authored kitchen IDs, never ranking order. */
export class VersusModel {
  readonly teams=Array.from({length:2},(_,team)=>({team,kitchen:'',name:teamTheme(team).label,colour:teamTheme(team).colour,x:team===0?55:1920-55-377,y:55,width:377,height:144,score:0,raw:0,stars:0,place:1,orders:0,dirty:true,servedAt:-1000}));
  readonly pieces=Array.from({length:8},()=>({kind:'',tile:-1,x:0,y:0,stock:-1,dirty:true}));
  readonly clock={x:960,y:1080-55-102,count:1};
  count=0; visible=false; winner=-1;
  update(view:View):void {
    this.visible=!!view.versus;
    if(!this.visible)return;
    for(let i=0;i<2;i++){
      const row=this.teams[i];if(!row)continue;
      let standing:NonNullable<View['standings']>[number]|undefined;
      for(let j=0;j<(view.standings?.length ?? 0);j++){const candidate=view.standings?.[j];if(candidate?.team===i)standing=candidate;}
      const kitchenId=view.level.kitchenIds?.[i] ?? '';
      let kitchen:View['kitchens'][number]|undefined;
      for(let j=0;j<view.kitchens.length;j++){const candidate=view.kitchens[j];if(candidate?.id===kitchenId)kitchen=candidate;}
      const score=standing?.score ?? 0,raw=standing?.extras.rawPoints ?? kitchen?.score ?? 0,stars=standing?.extras.stars ?? kitchen?.stars ?? 0;
      row.dirty=row.kitchen!==kitchenId||row.score!==score||row.raw!==raw||row.stars!==stars;
      row.kitchen=kitchenId;row.score=score;row.raw=raw;row.stars=stars;row.place=standing?.place ?? 1;row.orders=kitchen?.orders.length ?? 0;
      for(let j=0;j<view.orderEvents.length;j++){const event=view.orderEvents[j];if(event?.type==='served'&&event.kitchen===kitchenId)row.servedAt=event.step;}
    }
    this.winner=this.teams[0]?.place===this.teams[1]?.place?-1:this.teams[0]?.place===1?0:1;
    let count=0;
    for(let i=0;i<(view.level.twists?.length ?? 0);i++){
      const twist=view.level.twists?.[i];if(!twist)continue;
      for(let j=0;j<(twist.tiles?.length ?? 0);j++){
        const tile=twist.tiles?.[j],piece=this.pieces[count++];if(tile===undefined||!piece)continue;
        const stock=twist.kind==='shared-pantry'?(j===0?view.pantry?.ingredient:view.pantry?.plates) ?? 0:twist.kind==='gold-order'&&view.gold?.dish?1:0;
        piece.dirty=piece.tile!==tile||piece.kind!==twist.kind||piece.stock!==stock;
        piece.tile=tile;piece.kind=twist.kind;piece.stock=stock;
        piece.x=projectX(tile%view.level.width,view.level.width);piece.y=projectY(Math.floor(tile/view.level.width),view.level.height);
      }
    }
    this.count=count;
  }
}
/** Results presentation data for the integrator's existing results surface. */
export function versusResultsModel(view:View){
  const model=new VersusModel();model.update(view);
  return {teams:model.teams,headline:model.winner<0?'Draw':`${teamTheme(model.winner).label} wins!`};
}
