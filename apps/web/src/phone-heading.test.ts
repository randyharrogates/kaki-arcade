import { expect,it } from 'vitest';
import type { ControllerLayout } from '@kaki/platform';
import { phoneHeaderHeading } from './phone-heading';
it('TR-054 reserves the selection heading for the leader', () => {
  const layout:ControllerLayout = {revision:0,controls:[{id:'header-heading',kind:'text',audience:'leader',text:'You choose the level'}]};
  expect(phoneHeaderHeading(layout,true)).toMatchObject({text:'You choose the level'});
  expect(phoneHeaderHeading(layout,false)).toBeUndefined();
});
