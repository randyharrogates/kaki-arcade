import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { conformanceTimeout, formatReport, runConformance } from '@kaki/platform/kit';
import { liftLobby } from './index';

it('conforms for solo, full co-op and two versus crews through the closing seconds', () => {
  const module: typeof liftLobby = {
    ...liftLobby,
    init(...args) {
      const state = liftLobby.init(...args);
      return {...state,tick:(state.remaining-2)*60,remaining:2};
    },
  };
  const report = runConformance(module, [
    {name:'solo',players:1},{name:'full crew',players:8},{name:'versus',players:8,teams:true},
  ].map(s => ({...s,settings:{stage:1},steps:150})),{sources: ['index.ts','rules.ts','geometry.ts','stages.ts','meta.ts'].map(path=>({path,text:readFileSync(new URL(path,import.meta.url),'utf8')}))});
  expect(report.ok,formatReport(report)).toBe(true);
},conformanceTimeout(20_000));
