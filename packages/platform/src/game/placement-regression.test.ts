import { expect, it } from 'vitest';
import { cook,tutorial,picker,cards,answers,score,boundary } from './fixtures/controller-layouts.fixture';
import { placeController,motionStatusHeight } from './private-placement';

// D-465(1): the 844 landscape snapshots reserve the motion row on every standard screen.
it.each([[390,844],[844,390],[844,369]])('CTRL-002 existing controller boxes at %i × %i', (width,height) => {
  const boxes = [
    {name:'cook',layout:cook,view:null}, {name:'tutorial',layout:tutorial,view:null},
    {name:'picker',layout:picker,view:null}, {name:'cards',layout:{revision:0,controls:[]},view:cards},
    {name:'answers',layout:answers,view:score}, {name:'boundary',layout:boundary,view:null},
    {name:'audience-boundary',layout:{...boundary,controls:boundary.controls.map(c => c.id === 'b' ? {...c,audience:'leader' as const} : c)},view:null},
  ].flatMap(({name,layout,view}) => [false,true].map(leader => {
    const placed = placeController(layout,view,{width,height:height-68},leader,{}, {width,height},motionStatusHeight(layout,leader));
    return {name,leader,parts:placed.parts.map(({control,...box}) => ({id:control.id,...box})),panel:placed.panel,status:placed.status,required:placed.required,fits:placed.fits};
  }));
  expect(boxes).toMatchSnapshot();
});
