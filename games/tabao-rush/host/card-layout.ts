/** TR-032/TR-034/TR-042: dev board choice, fixed before renderer preparation. */
export type CardOption = 'a' | 'b' | 'c';
let selected: CardOption = 'a';
export function selectCardOption(value: string | null) { selected=value==='b'||value==='c'?value:'a'; }
export function cardOption() { return selected; }
const layouts = {
 a: [{width:411,height:322,count:4,x:55,y:703,gap:13},{width:411,height:322,count:2,x:55,y:703,gap:13}],
 b: [{width:480,height:267,count:3,x:55,y:758,gap:13},{width:640,height:267,count:1,x:55,y:758,gap:13}],
 c: [{width:411,height:199,count:4,x:55,y:826,gap:13},{width:411,height:199,count:2,x:55,y:826,gap:13}],
} as const;
export function cardLayout(option:CardOption=selected,versus=false) {
 return layouts[option][versus?1:0];
}
export function cardPosition(versus:boolean,team:number,index:number) {
  const card=cardLayout(selected,versus);
  return 55+(versus?team*(selected==='b'?708:911):0)+index*(card.width+13);
}
