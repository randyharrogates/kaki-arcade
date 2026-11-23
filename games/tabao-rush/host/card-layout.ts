/** TR-032/TR-034/TR-042: D-460 wide cards, fixed before renderer preparation. */
const layouts = [
 {width:458,height:267,count:3,x:55,y:758,gap:13},
 {width:458,height:267,count:1,x:55,y:758,gap:13},
] as const;
export function cardLayout(versus=false) { return layouts[versus?1:0]; }
export function cardPosition(versus:boolean,team:number,index:number) {
 const card=cardLayout(versus);
 return 55+(versus?team*708:0)+index*(card.width+13);
}

/** Dedicated feedback slots: no card, kitchen or HUD is covered. */
export function scorePopPlacement(versus:boolean,team:number) {
 return versus?{x:1297,y:842+team*76,width:233,height:68}:{x:1564,y:897,width:301,height:34};
}
