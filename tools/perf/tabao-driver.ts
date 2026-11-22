import type { Match } from '../../packages/platform/src/harness/match';

/** Confirm the initial, distinct cooks through the same public inputs as a session. */
export function driveTabaoSetup<State, Settings extends object>(match: Match<State, Settings, unknown>): boolean {
  const view = match.publicView() as { phase?: string };
  if (view.phase === 'pick') {
    for (const player of match.players) {
      match.stick(player.id, 0, 0);
      match.release(player.id, 'faceBottom');
      match.press(player.id, 'faceRight');
    }
  } else if (view.phase === 'tutorial') {
    const leader = match.players[0];
    if (leader) match.tap(leader.id, 'header-action', 'skip-tutorial');
  } else return false;
  match.step();
  return true;
}
