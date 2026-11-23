import { menuLayoutFor } from './menu-controller';
import { createLevelSelect } from '../../../games/tabao-rush/src/level-select';
import { tabaoRush } from '../../../games/tabao-rush/src/rules/game';
import { takeCooks } from '../../../games/tabao-rush/src/rules/picker.fixture';
import { EMPTY_SETUP } from '@kaki/platform';
import { expect,it } from 'vitest';
import type { ControllerLayout } from '@kaki/platform';
import { isSelectionRemote, phoneHeaderHeading } from './phone-heading';
it('TR-054 reserves the selection heading for the leader', () => {
  const layout:ControllerLayout = {revision:0,controls:[{id:'header-heading',kind:'text',audience:'leader',text:'You choose the level'}]};
  expect(phoneHeaderHeading(layout,true)).toMatchObject({text:'You choose the level'});
  expect(phoneHeaderHeading(layout,false)).toBeUndefined();
});

it('TR-064 TR-061 D-355 identifies the selection remote, excluding tutorial gameplay', () => {
  const controls: ControllerLayout['controls'] = [{kind:'text',id:'header-heading',text:'You are on Cap · Circle to take'}, {kind:'stick',id:'move'},
    {kind:'button',id:'circle',button:'face-right',label:'Control'}, {kind:'button',id:'cross',button:'face-bottom',label:'Control'}];
  expect(isSelectionRemote({revision:0,controls})).toBe(true);
  expect(isSelectionRemote({revision:0,controls:[...controls,{kind:'button',id:'square',button:'face-left',label:'Control'},{kind:'button',id:'triangle',button:'face-top',label:'Control'}]})).toBe(false);
  expect(isSelectionRemote(null)).toBe(false);
  // CTRL-001/002: menus now use the same stick and two active faces.
  expect(isSelectionRemote(menuLayoutFor({revision:0,controls}))).toBe(true);
  expect(isSelectionRemote({revision:0,controls:[...controls,{kind:'button',id:'square',button:'face-left',label:'Square',disabled:true},{kind:'button',id:'triangle',button:'face-top',label:'Triangle',disabled:true}]})).toBe(true);
  const selector = createLevelSelect();
  const level = selector.init(42,[{id:'p1',seat:1,name:'Cook',colour:'seat-1'}],{},EMPTY_SETUP);
  expect(level.phase).toBe('level-select');
  expect(isSelectionRemote(selector.controllerLayout(level,'p1'))).toBe(true);
  const tutorial = takeCooks(tabaoRush.init(42, [{id:'p1',seat:1,name:'Cook',colour:'seat-1'}], {}, {...EMPTY_SETUP,firstInRoom:true}));
  expect(tutorial.phase).toBe('tutorial');
  expect(isSelectionRemote(tabaoRush.controllerLayout(tutorial,'p1'))).toBe(false);
});
