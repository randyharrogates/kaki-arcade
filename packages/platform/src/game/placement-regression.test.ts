import { expect, it } from 'vitest';
import { layoutFixtures } from '../../../../apps/web/src/layout-fixtures';
import { privateFixtures } from '../../../../apps/web/src/private-fixtures';
import { placeController } from './private-placement';

it.each([[390,844],[844,390]])('CTRL-002 existing controller boxes at %i × %i', (width,height) => {
  const boxes = Object.fromEntries(Object.entries(layoutFixtures).map(([name,layout]) => [name,
    [null,...Object.values(privateFixtures)].flatMap(view => [false,true].map(leader => {
      const placed = placeController(layout,view,{width,height:height-68},leader,{}, {width,height});
      return {parts:placed.parts.map(({control,...box}) => ({id:control.id,...box})),panel:placed.panel,status:placed.status,required:placed.required,fits:placed.fits};
    })),
  ]));
  expect(JSON.stringify(boxes)).toMatchSnapshot();
});
