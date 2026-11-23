import { expect, it } from 'vitest';
import { phoneLayout } from '@kaki/platform/layout';
import { EMPTY_SETUP } from '@kaki/platform';
import { placeController } from '../../../packages/controller-kit/src/private-panel';
import { createLevelSelect } from './level-select';
it('TR-054 CTRL-001 fits level selection for both roles and retains the portrait fault regression', () => {
  const game = createLevelSelect();
  const state = game.init(808,[{id:'p1',seat:1,name:'Mei',colour:'seat-1'}],{},EMPTY_SETUP);
  for (const [width,height] of [[390,844],[667,375],[844,390],[932,430]] as const) for (const leader of [true,false]) {
    const layout = game.controllerLayout(state,'p1');
    const area = {width:width-26,height:height-76}, viewport = {width,height};
    if (width === 390 && leader) {
      // The old menu declaration stretched the stick to 742 px and put the title at y=760.
      const old = placeController({...layout,portraitRemote:false},null,area,leader,{},viewport);
      expect(old.fits).toBe(false);
      expect(old.parts.find(p => p.control.id === 'choose-title')?.top).toBe(760);
    }
    const completed = phoneLayout(layout,{leader});
    const placed = placeController(completed,null,area,leader,{},viewport);
    expect(placed.fits, `${String(width)}×${String(height)}, leader=${String(leader)}`).toBe(true);
    if (leader) expect(placeController(layout,null,area,leader,{},viewport).fits).toBe(true);
  }
});
