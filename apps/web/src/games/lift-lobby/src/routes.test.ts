import { expect, it } from 'vitest';
import { BUTTON, createTick } from '@kaki/platform/kit';
import { advanceLift, initLift } from './rules';

// Solo controller recordings. Cardinal directions include the number of held ticks.
// G is grip/drop. F is the fold-stall or lift action. Each starts at the real entrance.
const routes = [
  'R24 G R192 G L135 D27 G R153 G L168 U51 G R80 D50 R245 G',
  'R33 D15 G R69 U18 R21 U9 R93 G L99 U9 L27 U27 G L33 D51 R81 U6 R93 G L99 D3 L63 D60 G R310 U20 G',
  'R24 G R45 G R9 U12 F R15 D12 G R75 G L45 F L48 D15 G G R9 U9 F R12 D9 G R75 G L42 F L84 U48 G R75 D35 G R9 D15 F R36 U15 G R130 D20 G',
  'R30 D6 R75 F L75 U9 G R78 D9 R111 G L138 D15 G R153 G L159 U54 G R85 D80 R215 G',
  'R27 D9 G R99 D9 R90 G L123 U36 L15 U15 G R30 D39 R30 D21 R93 G L138 D30 G R75 U5 R195 U5 G L180 U84 G L50 D80 R205 D35 R190 G',
  'R42 G R75 D5 R225 G L156 D33 G R75 U10 R225 G L165 U69 G R90 D80 R225 G L177 D69 G R93 U42 R105 G',
  'R36 G R183 G L138 D27 G R153 G L159 U63 G R300 D50 G L174 D63 G R42 U9 R153 G',
  'R24 U6 G R48 G R9 D9 F R15 U9 G R75 G L48 F L54 D30 G R9 U12 G R9 U9 F R12 D9 G R75 G L42 F L54 D39 G R12 U42 G R6 U9 F R24 D9 G R75 G L54 F L75 U51 G R55 D35 G R9 D9 F R39 U12 G R130 D25 G'
];

it.each(routes.map((route,index)=>({route,stage:index+1})))('finishes job $stage before the deadline with controller input alone', ({route,stage})=>{
  let state = initLift([{id:'solo',seat:1,name:'Solo',colour:'seat-1'}],{stage},false,{});
  for(const command of route.split(' ')){
    const action=command.charAt(0);
    const x=Number(action==='R')-Number(action==='L');
    const y=Number(action==='D')-Number(action==='U');
    const pressed=action==='G' ? 1<<BUTTON.FACE_BOTTOM : action==='F' ? 1<<BUTTON.FACE_RIGHT : 0;
    const frames=new Map([['solo',{axes:[x,y,0,0],pressed,held:0,released:0,seq:0,age:0}]]);
    const ticks=Number(command.slice(1))||1;
    for(let tick=0;tick<ticks;tick++) state=advanceLift(state,createTick({frames}));
    // Preserve the archived controller inputs. Wait for hands to finish each physical set-down.
    while(state.arenas.some(a=>a.items.some(item=>item.lowering)) && !state.over) {
      state=advanceLift(state,createTick({}));
    }
  }
  // Rolling cargo can coast the final fraction of a metre after its carriers release it.
  for(let i=0;i<12 && !state.over;i++) state=advanceLift(state,createTick({}));
  const arena=state.arenas[0];

  expect(state.over).toBe(true);
  expect(state.remaining).toBeGreaterThan(0);
  expect(arena?.delivered).toBe(arena?.total);
  expect(arena?.medal).toBeTruthy();
});
