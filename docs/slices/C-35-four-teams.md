# C-35 — Two to four teams

PLAT-025, TR-061; D-349 and D-350 (option B Quadrants). Round 1 on
`issue/C-35-four-teams`. Rabakz's rule changes remain R-23.

## Built

- `packages/platform/src/game/types.ts`: TeamId 0–3; optional maxTeams (default 2),
  maxTeamSize (unlimited), teamsFromPlayers (no threshold). TeamResultExtras.detail
  is a game-supplied plain-text line; other JSON extras remain available.
- `teams.ts`: deterministic pairs capped by game maximum, seat-order balance,
  capacity refusals, non-empty validation, reconciliation and threshold policy.
  Host state retains manual count and the leader's below-threshold preference.
- Room state, reconnect snapshots/messages, saved results, session admission and
  pause checks, headless harness and conformance understand all four teams.
  Conformance remembers the initial team count when leaves empty a team.
- TV keeps the two-team centre line; three/four use fixed quadrants and a middle
  unassigned strip. The fourth panel stays empty for three teams. Numbered seat
  colours stay personal identity (TR-061). Panels use the existing kit gradient.
  Multi-team moves use 233 ms ease-in-out; reduced motion changes state directly.
- Phone choices show team names, colour marks, membership ticks and player counts.
  Leader controls add/remove teams within the game limit. Existing move/back/start
  controls remain. Results list all teams, arbitrary ties and generic details;
  individual player rows remain. Multi-team results use compact token padding.
- UI Gold/Green themes reuse seat-3/seat-4. Wok Kaki adds maxTeamSize: 4 and keeps
  meta.teams unchanged. Ali Bomb retains all defaults. Rabakz changes are only
  tuple-index compile fixes; Wok Kaki's participant team type follows TeamId.

## Checks

All checks are targeted, serial, with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; check processes have a 15-minute limit.
No installs, servers, network, commits, DOM or browser tests.

- Targeted run: 18 files / 292 tests passed, including each game's conformance,
  Wok Kaki host/screen.test.ts, changed non-DOM tests, team/session/reconnect tests
  and UI tokens. Initial regressions in results child shape and conformance's
  empty-team handling were corrected before this passing run.
- Focused additions: persistence, session, harness and threshold files passed;
  full four-team conformance fixture subsequently passed (seven/eight players,
  replay, membership changes, leaves through empty teams, result completeness).
- Final results run: 29 passed, including three/four-team ordering and partial
  ties. TypeScript, ESLint on every changed TypeScript file (including unrun DOM
  tests), and design lint passed. Logs: `uat/evidence/C-35-four-teams/`.
  The initial full four-team fixture used min=max=8, preventing the required
  membership exercise; min=7/max=8 with both scenarios now passes every gate.
- `apps/web/src/four-teams.dom.test.ts` adds DOM fit assertions for fixed quadrants,
  phone choice controls and reduced motion. Written and typechecked, not run.

## Batch UAT

- TV at 1920 × 1080: two teams retain D-143; three/four teams in light and dark.
  Confirm fixed corner positions, empty fourth panel, unassigned middle strip,
  55 px safe margins, long names, numbered personal colours and leader controls.
- Join/leave across default count boundaries; change count manually; verify no
  empty team can start. Fill a capped team and verify “Teams hold up to 4”.
- Cross teamsFromPlayers in both directions: force/lock on above threshold and
  restore the leader's own choice below. Check settings refresh with that choice.
- Phone 390 × 844 and 844 × 390: four choices, Your team/Join team and counts;
  move players, add/remove, back/start; long names, refusal notices and reconnect.
- Results with four teams and eight player rows: single winner, two/three/four
  shared winners, names/colours, game-supplied details, ordering, light/dark fit.
- Reduced motion: team assignments change immediately; normal motion remains
  233 ms ease-in-out without a loop. Confirm two-team behaviour remains D-143.

## Close-out

Implementation is available for review; visual fit is unverified pending batch UAT.
No commit was made, as requested. The pre-existing/generated `_board/` is untracked.

## Requests

- **Wire-contract scope approval pending:** `packages/protocol/src/channel.ts:332`
  validates room.team.id with int(0, 1). Gold/Green room messages need int(0, 3).
  The brief permits a minimal packages/contracts change, but this repository owns
  that contract in packages/protocol, outside the named paths. A one-line scope
  extension has been requested; the file is untouched. Until applied, phones can
  reject Gold/Green room messages. No packages/contracts change was made.
- R-23 should set Rabakz maxTeams/teamsFromPlayers and implement its multi-team
  game rules. T-14a/T-14b should supply TeamResult.extras.detail for the Wok Kaki
  points/stars line; the platform does not interpret rawPoints or stars.
- Integrator: independent review and the batch UAT above; shared trackers remain
  untouched in this issue lane.
