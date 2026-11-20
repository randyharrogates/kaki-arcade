import { expect, it } from 'vitest';
import { checkLayout } from './layout';
it('CTRL-007 requires a non-motion alternative visible to every tilt audience', () => {
  const tilt = { kind:'tilt', id:'lean' };
  expect(checkLayout({ revision:1, controls:[tilt] }).filter(problem => problem.includes('tilt needs'))).toHaveLength(1);
  for (const alternative of [{ kind:'stick',id:'move' }, { kind:'dpad',id:'move' }, { kind:'button',id:'move',button:'face-bottom',label:'Move' }]) {
    expect(checkLayout({ revision:1, controls:[tilt,alternative] })).toEqual([]);
    expect(checkLayout({ revision:1, controls:[tilt,{ ...alternative,audience:'leader' }] }).join()).toContain('tilt needs');
  }
});
