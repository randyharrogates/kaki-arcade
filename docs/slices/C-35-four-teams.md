# C-35 — Two to four teams

PLAT-025, TR-061; D-349, D-350 and D-353 (option B Quadrants). Review round 4 on
`issue/C-35-four-teams`. Rabakz's rule changes remain R-23.

## Built

- `packages/platform/src/game/types.ts`: TeamId 0–3; optional maxTeams (default 2),
  maxTeamSize (unlimited), teamsFromPlayers (no threshold). TeamResultExtras.detail
  is a game-supplied plain-text line; other JSON extras remain available.
- `teams.ts`: deterministic pairs capped by game maximum, seat-order balance,
  capacity refusals, non-empty validation, reconciliation and threshold policy.
  Team counts are automatic (D-353); host state preserves the leader's below-threshold preference across forced matches and results.
- Room state, reconnect snapshots/messages, saved results, session admission and
  pause checks, headless harness and conformance understand all four teams.
  Conformance remembers the initial team count when leaves empty a team.
- TV keeps the two-team centre line; three/four use fixed quadrants and a middle
  unassigned strip. The fourth panel stays empty for three teams. Numbered seat
  colours stay personal identity (TR-061). Panels use the existing kit gradient.
  Multi-team moves use 233 ms ease-in-out; reduced motion changes state directly.
- Phone choices show team names, colour marks, membership ticks and player counts.
  No team-count controls or manual override remain. Existing move/back/start
  controls remain. Results list all teams, arbitrary ties and generic details;
  individual player rows remain. Multi-team results use compact token padding.
- UI Gold/Green themes reuse seat-3/seat-4. Wok Kaki adds maxTeamSize: 4 and keeps
  meta.teams unchanged. Ali Bomb retains all defaults. Rabakz changes are only
  tuple-index compile fixes; Wok Kaki's participant team type follows TeamId.

## Checks

All checks are targeted, serial, with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; check processes have a 15-minute limit.
Issue-agent checks use no installs, servers, network, commits, DOM or browser tests.
The integrator subsequently committed round 3 and passed the DOM checks recorded below.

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
  phone choice controls and reduced motion. Passed by the integrator on ad1d400a;
  round-4 fit-loop additions are typechecked/linted and await the integrator run.

## Batch UAT

- TV at 1920 × 1080: two teams retain D-143; three/four teams in light and dark.
  Confirm fixed corner positions, empty fourth panel, unassigned middle strip,
  55 px safe margins, long names, numbered personal colours and leader controls.
- Join/leave across default count boundaries; confirm automatic counts; verify no
  empty team can start. Fill a capped team and verify “Teams hold up to 4”.
- Cross teamsFromPlayers in both directions: force/lock on above threshold and
  restore the leader's own choice below. Check settings refresh with that choice.
- Phone 390 × 844 and 844 × 390: four choices, Your team/Join team and counts;
  move players, back/start; long names, refusal notices and reconnect.
- Results with four teams and eight player rows: single winner, two/three/four
  shared winners, names/colours, game-supplied details, ordering, light/dark fit.
- Reduced motion: team assignments change immediately; normal motion remains
  233 ms ease-in-out without a loop. Confirm two-team behaviour remains D-143.

## Close-out

Implementation is available for review; visual fit is unverified pending batch UAT.
Round 2 was committed by the integrator at 08102eb2. Round 3 was committed by the integrator at b4f77724 and ad1d400a. Round 4 runs no git commands and makes no commits.

## Requests

- The integrator widened `packages/protocol/src/channel.ts` to `int(0, 3)` with
  an out-of-range rejection test and committed it in `c80ec07a`. No protocol or
  packages/contracts edits were needed in round 2.
- R-23 should set Rabakz maxTeams/teamsFromPlayers and implement its multi-team
  game rules. T-14a/T-14b should supply TeamResult.extras.detail for the Wok Kaki
  points/stars line; the platform does not interpret rawPoints or stars.
- Integrator: independent review and the batch UAT above; shared trackers remain
  untouched in this issue lane.

## Round 2 review fixes

- D-353 removes count controls, action paths and manualTeamCount. Counts follow
  2–4 players → 2 teams, 5–6 → 3, 7–8 → 4, capped by maxTeams.
- Corrected quadrant motion, pause/resume and phone team names, unique two-letter
  result marks, stable tied ordering and compact multi-team shared-first headlines.
- Option B top borders, swatches, headings/seat numbers, unassigned panel, empty
  fourth panel, phone singular copy and portrait actions are restored. Results
  detail uses 34 px; round 2 rows actually required 992 px including borders. Round 3 uses a 5 px gap,
  reserving 959 px for four detailed teams and eight players including borders
  inside the 970 px safe area. Browser fit remains unverified.
- The leader choice survives a forced match; cycling skips full teams; Start has
  a capacity/empty-team reason; threshold copy uses the game's threshold. Removed
  teams alone redistribute to smallest retained teams; lone Blue stays Blue.
- Conformance omits impossible teams-off variants, validates no-team metadata and
  the 89-character detail limit. Automatic counts cover 2, 3 and 4 teams across
  supported player counts; manual-count startup variants are superseded by D-353.
- Added rejection regressions for phone view, host snapshot room/results, room
  events, recording players and harness roster maxTeams. DOM assertions check
  the entire team layout/footer safe area and zero animation calls on a changed
  assignment with reduced motion. DOM/browser tests were not run.
- Team themes now specify mark ink; the contrast harness checks that pairing.
  Gold/Green use existing dark seat-numeral ink; no colours or thresholds changed.
  `packages/ui/src/contrast.ts` is the small supporting change outside theme data.

### Round 2 checks

- Required targeted tests passed: each game's conformance (Rabakz lives in
  `games/rabakz/src/rules/rules.test.ts`) and Wok Kaki host/screen; changed
  team, host, results, validator, reconnect and recording tests passed.
- The initial targeted run found white-on-Gold contrast failing. Theme mark ink
  and the contrast harness were corrected; the 5-file regression run passed
  81 tests including contrast and Rabakz conformance. Subsequent team/conformance
  regressions passed 44 tests; final phone/host/session-links checks passed 32.
- Final serial `tsc -b tsconfig.build.json`, ESLint on all changed TypeScript
  files, and design lint passed (676 files). Each check had a 900-second limit.
  `uat/evidence/C-35-four-teams/checks.json` names the exact logs and superseded
  failures. DOM/browser tests remain unrun, with batch UAT still required.

## Round 3 review fixes (PLAT-025; D-350, D-353)

- Multi-team results use a 5 px gap; round 4 restores 55 px team badges. The worst-case
  vertical arithmetic is 4 × 84 + 8 × 71 + 11 × 5 = 959 px including 3 px
  borders, within 970 px; the same inequality holds at 1280 × 720 scale.
  The DOM fit assertions cover both resolutions; round 4 drops the tautological arithmetic regression.
- Option B uses 34 px numerals in 55 px seat badges, rounded-square swatches,
  centred unassigned text with 21 px gap, centred single-line empty-panel copy,
  flex headings with 13 px gap, 21 px portrait phone labels and 3 px pressed outline.
- Failed loads preserve the leader choice; empty retained teams take one player
  from the largest team (three/four teams; legacy two-team behaviour retained); Start lists only applicable empty/capacity reasons.
- Two-team results retain dark R/B; three/four-team results use Re/Bl/Go/Gr.
  Multi-team phone marks use the team theme ink on its fill, checked explicitly
  in the contrast harness. Two-team phone marks retain the existing theme ink.
- Specimen team blocks use their theme ink. Details ellipsise and have full
  titles; conformance accepts 89 characters. Snapshot and validator controls,
  overall threshold conformance and normal-motion frames have regressions.

### Round 3 batch UAT additions

- Four teams, eight players, all four 89-character detail lines: check complete
  row borders within 55 px margins at 1920 × 1080 and scaled 1280 × 720.
- Check two-team R/B and three/four-team Re/Bl/Go/Gr, light/dark phone move marks,
  normal/reduced quadrant motion, the empty fourth panel and portrait pressed state.
- The integrator passed the DOM checks on ad1d400a; visual fit remains unverified pending opened batch UAT screenshots.

### Round 3 requests

Integrator: record the ruled multi-team marks in DECISIONS (outside this lane),
review these fixes and run/open the batch UAT evidence before closure.

- The stronger overall conformance regression found two-team assumptions in the
  membership minimum and return roster. These now use the match team count.

### Round 3 checks

- Initial targeted run: 194/196 passed; the legacy two-team expectation and
  stronger conformance regression exposed issues, corrected in follow-ups.
- Team regressions and Ali Bomb conformance passed in round3-regressions.log.
  Results passed all 33 tests in round3-final-tests.log.
- Final platform plus all three game conformance suites: 65 tests passed in
  round3-conformance-final.log. The initial run also passed Wok Kaki host/screen
  and all changed host, phone, recording, snapshot and contrast tests.
- Build typecheck passed (round3-tsc-pass.log); all 15 changed TypeScript files
  linted, with the sole unsafe Array spread corrected and rechecked; design lint
  passed. Explicit zero exit statuses are recorded in the check logs.
- Each check ran serially with the requested environment; none reached 15 minutes.
  The issue agent ran no git, commits, network, DOM tests or browser tests. The integrator subsequently committed round 3 and ran the DOM checks below. No round 3
  contract changes or game source changes. No shared trackers were edited.

## Round 4 review fixes (PLAT-025; D-349, D-350, D-353)

- Any team detail sets `data-detail="true"` on the results list, enabling compact
  5 px padding/gaps and line-height 1 for two, three or four teams. Team row
  badges are restored to 55 px, with 34 px multi-team marks inside the circle.
  Detailed team rows remain max(68, 55) + 10 + 6 = 84 px; player rows are
  55 + 10 + 6 = 71 px. Two detailed teams plus eight players and nine gaps use
  2 × 84 + 8 × 71 + 9 × 5 = 781 px; four detailed teams use 959 px.
  Both fit the 970 px safe area, including borders, with the 55 px badges.
- Empty quadrants retain all four panel edges. The TV header shows
  “{game} · n teams · m players” so automatic counts are visible.
- Removed the literal arithmetic test; the real DOM fit test guards layout.
  Added a non-DOM regression for the detail flag and extended the DOM fit loop
  to two, three and four teams, eight players and 89-character details at both
  TV resolutions. The integrator runs the extended DOM test.
- Historical correction: round 3 was committed by the integrator at b4f77724
  and ad1d400a. The integrator fixed the DOM fixture build with `rabakzBank()`
  and `codeSplitting: false`; four-teams, game-setup, phone-results-fit,
  team-chips and rabakz-podium DOM tests passed on ad1d400a (integrator report).
- D-355 team setup moves to the TV in C-37b (D-361) under D-359, option B outlined
  markers: phone Join team/Your team buttons, the leader's Move players roster
  and the TV footer “Tap your side on your phone” are all in that scope.
  Those controls and footer are unchanged here; round-3 phone label/pressed
  polish will be superseded by C-37. The integrator logs the two-letter mark ruling.

### Round 4 batch UAT additions

- Two teams × four players, both 89-character detail lines: inspect complete
  borders within the 55 px margins at 1920 × 1080 and scaled 1280 × 720,
  light/dark. Repeat the four-team/eight-player detail case with restored
  55 px badges; inspect Re/Bl/Go/Gr inside their circles.
- Inspect all four edges of the empty quadrant and TV header team/player counts.

### Round 4 checks

- Required targeted run: 5 files / 87 tests passed (`round4-targeted.log`).
- Typecheck initially found the new test's attribute typing; corrected to use
  `toMatchObject`. Final `tsc -b tsconfig.build.json` passed
  (`round4-tsc-pass.log`); results recheck passed 35 tests
  (`round4-results-final.log`).
- ESLint on all four changed TypeScript files passed (`round4-eslint-final.log`);
  design lint passed, 676 files (`round4-design.log`).
- Checks used VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
  No DOM/browser execution, git commands, commits or shared tracker edits.
  Visual fit remains unverified pending integrator batch UAT.


## Integrator at merge (2026-11-21)

- Review 4 clean. The round-4 DOM fit loop (2, 3 and 4 teams, including 2 teams × 4 players with an 89-character detail) passed on 48fb92a3 with four-teams, game-setup, phone-results-fit, team-chips and rabakz-podium.
- Implements D-360 item 1 (two-letter marks for 3–4 teams, 55 px badges).
- The TV header says "1 player" in the singular (`teamHeader`, tested in team-setup.test.ts).
- Round-4 tsc and ESLint logs are empty files: they show a zero exit, not output.
- Batch UAT: crop the 1280 × 720 results on a name with g/y/p to check that compact rows (line-height 1) do not clip descenders; if they do, keep line-height 1 on team names only.
