import type {Load} from './rules';
import type {Stage} from './stages';

export function skillDelivery(stage:Stage,item:Load) {
  if(stage.id===1 && item.kind==='box' && item.thrown) return 'Air delivery';
  if(stage.id===4 && item.kind==='crate' && item.clearedStall) return 'Market relay';
  if(stage.id===9 && item.kind==='chiller' && item.x>=stage.truck.x+stage.truck.w*.56) return 'Cold bay parking';
  return undefined;
}
export function skillHint(stage:number,kind:Load['kind']) {
  if(stage===1 && kind==='box') return 'Throw the carton into the lorry for a stamp';
  if(stage===4 && kind==='crate') return 'Toss over the upright stall for a relay stamp';
  if(stage===9 && kind==='chiller') return 'Park the chiller behind the gold line for a stamp';
  return undefined;
}
