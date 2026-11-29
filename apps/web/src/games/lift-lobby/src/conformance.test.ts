import { skipTutorial } from './tutorial-test-helpers';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { conformanceTimeout, createTick, formatReport, runConformance } from '@kaki/platform/kit';
import { liftLobby } from './index';
import { advanceLift } from './rules';

it('conforms for solo, full co-op and two- and four-crew races through the closing seconds', () => {
  const module: typeof liftLobby = {
    ...liftLobby,
    init(...args) {
      const lobby = liftLobby.init(...args);
      const state = advanceLift(lobby,createTick({actions:args[1].map(p=>({control:'crew-pick',value:p.seat-1,revision:0,player:p.id}))}));
      return {...skipTutorial(state),tick:(state.remaining-2)*60,remaining:2};
    },
  };
  const report = runConformance(module, [
    {name:'solo',players:1},{name:'full crew',players:8},{name:'two crews',players:4,teams:true},{name:'four crews',players:8,teams:true},
  ].map(s => ({...s,settings:{stage:1},steps:150})),{sources: ['index.ts','rules.ts','geometry.ts','stages.ts','meta.ts','crew.ts','tutorial.ts','stage-guide.ts'].map(path=>({path,text:readFileSync(new URL(path,import.meta.url),'utf8')}))});
  expect(report.ok,formatReport(report)).toBe(true);
},conformanceTimeout(20_000));
