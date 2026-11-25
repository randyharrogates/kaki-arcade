import type { HostSnapshotInput, Results } from '@kaki/platform';

type History = Pick<HostSnapshotInput, 'scores' | 'firstRunDone'>;
function completedGames(history: History): readonly string[] {
  // Rooms restored from before this change have no mode history; retain the score-based rule.
  return history.firstRunDone ?? [...new Set(Object.values(history.scores).flatMap(games => Object.keys(games)))];
}
export function firstInRoom(history: History, gameId: string): boolean {
  return !completedGames(history).includes(gameId);
}
/** Capture legacy history before adding this round's scores. */
export function completedFirstRun(history: History, gameId: string, results: Results): readonly string[] {
  const done = completedGames(history);
  return results.clearsFirstRun !== false && !done.includes(gameId) ? [...done, gameId] : done;
}
