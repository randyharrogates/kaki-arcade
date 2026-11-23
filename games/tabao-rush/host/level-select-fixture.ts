// Shared virtual entry source for browser checks and the one-chunk guard.
export const levelSelectFixture = (path: (value: string) => string): string => `
import { h, render } from 'preact';
import { phoneLayout } from '${path('../../../packages/platform/src/game/layout.ts')}';
import { LayoutEngine } from '${path('../../../packages/controller-kit/src/layout-renderer.ts')}';
import { createLevelSelectScreen } from '${path('./level-select.ts')}';
import { createLevelSelect } from '${path('../src/level-select.ts')}';

const game = createLevelSelect();
const state = game.init(808, [{id:'p1',seat:1,name:'Mei',colour:'seat-1'}], {}, {data:{},saved:null,teams:false});
const screen = createLevelSelectScreen(document.body, new Map());
screen.update(game.publicView(state), 1920, 1080);
Reflect.set(window, 'renderPhone', (isLeader) => {
  screen.destroy();
  render(h(LayoutEngine, {layout:phoneLayout(game.controllerLayout(state,'p1'), {leader:isLeader}), privateView:null, isLeader, area:{width:innerWidth-26,height:innerHeight-76}, viewport:{width:innerWidth,height:innerHeight}, onOutput:()=>{}}), document.body);
});
`;
