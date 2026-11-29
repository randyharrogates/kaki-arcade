import {expect,it} from 'vitest';
import {crewColour,crewName,raceHeadline} from './race-layout';

it('keeps four distinct crew names and platform colours on TV',()=>{
  expect(([0,1,2,3] as const).map(crewName)).toEqual(['Red crew','Blue crew','Gold crew','Green crew']);
  expect(([0,1,2,3] as const).map(crewColour)).toEqual(['var(--ka-team-red)','var(--ka-team-blue)','var(--ka-seat-3)','var(--ka-seat-4)']);
});
it('can award first place to any crew and identify all ties',()=>{
  const crews=([0,1,2,3] as const).map(team=>({team,score:team}));
  expect(raceHeadline(crews)).toBe('Green crew wins');
  const tie=crews.map(c=>({...c,score:c.team===2?3:c.score}));
  expect(raceHeadline(tie)).toBe('Gold crew and Green crew share first place');
  expect(raceHeadline(crews.map(a=>({...a,score:0})))).toBe('All 4 crews share first place');
  expect(raceHeadline(tie.slice(2))).toBe('Both crews share first place');
});
