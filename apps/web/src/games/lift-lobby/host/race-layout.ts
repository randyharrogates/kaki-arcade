import { TEAM_KEYS, TEAM_LABELS, type TeamId } from '@kaki/platform';
import { TEAM_THEMES } from '@kaki/ui';

export function crewName(team:TeamId) {
  return TEAM_LABELS[team]+' crew';
}
export function crewColour(team:TeamId) {
  return 'var(--ka-'+TEAM_THEMES[TEAM_KEYS[team]].token+')';
}
export function raceHeadline(arenas:readonly {team:TeamId;score:number}[]) {
  const best=Math.max(...arenas.map(a=>a.score));
  const leaders=arenas.filter(a=>a.score===best).map(a=>crewName(a.team));
  if(leaders.length===arenas.length && leaders.length>1) {
    return leaders.length===2?'Both crews share first place':'All '+String(leaders.length)+' crews share first place';
  }
  if(leaders.length===1) return leaders.join('')+' wins';
  return new Intl.ListFormat('en',{style:'long',type:'conjunction'}).format(leaders)+' share first place';
}
