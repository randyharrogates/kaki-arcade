# R-23 — Rabakz teams up to four

## Goal and requirements

RZ-012, RZ-016, RZ-007 and PLAT-025; D-349–D-351. Use C-35 platform
pairing and R-22 scoring/timing with two, three or four teams.

## Built

- Metadata declares maxTeams 4 and teamsFromPlayers 5. The platform supplies
  automatic pairs (5–6 players → 3 teams, 7–8 → 4); optional two-team play
  remains available below five players.
- Team totals, question changes, scoreboard baselines and awards use arrays.
  Each wrong player costs their team up to 50, with a zero floor. Each team
  receives its largest tied winner award once; streaks and lock-out remain
  personal. Late-team selection balances every existing team.
- Phone badges and final team places use Red, Blue, Gold and Green names and
  platform colour tokens. Contract results list all initial teams, including
  teams emptied by departures, with competition places and member details.
- TV team chips support all four themes. Three/four-team question/reveal footers
  use two columns; each team's net change and personal points count up on reveal.
  The multi-team scoreboard uses two columns of team totals above compact personal
  rows. Final results include fourth place and arbitrary shared places, shown
  with '='; multi-team places run in rank order. The existing 1080p artboard
  scales to 720p. Two-team footer widths and podium ordering remain unchanged.
- Step tests cover three/four-team awards, mixed personal streaks, penalties,
  floors, end ties, phone identity and complete results. Metadata coverage checks
  platform pairs at 5–8 players; the existing conformance scenarios now exercise
  four teams through Rabakz metadata.

## Round-1 checks

All check processes run serially, with a 900-second limit,
VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.

- Targeted rules/meta/conformance: 4 files, 97 tests passed. Host/rule fit
  coverage: 175 passed with one null-team regression; after normalisation the
  affected results file passes all 28 tests. The earlier host screen/chip run
  passed all 137 tests; new four-team coverage includes four step/fit cases.
- Build TypeScript and changed-TypeScript ESLint passed; design lint passed
  (707 files). An initial lint run also supplied CSS to ESLint, which has no
  CSS configuration; CSS is covered by the design lint.
- Requested merge layer ran exactly once:
  `vitest run games/rabakz apps/web/src/team-setup.test.ts apps/web/src/session-loading.test.ts --exclude '**/*.dom.test.ts'`.
  Result: 21 files passed, 5 failed; 437 tests passed, 10 failed (447 total).
  Eight failures were game fixtures that assumed eight-player FFA or two default
  teams. Updated them to four-player FFA, explicit eight-player team sessions,
  and four default harness teams. The two web failures are outside this lane:
  team-setup.test.ts:42 expects the fifth player on team 0, but the platform
  adds team 2; :53 expects a two-team switch to team 0, but the four-team setup
  switches to team 2. Its later forced-teams/default-off assertions also need
  review against RZ-012. No web source or assertions were edited.
- After fixture corrections: all 4 affected game files / 54 tests passed.
  Final build TypeScript, ESLint on every changed TypeScript file and design
  lint (707 files) passed. The merge-layer command was not repeated.


No installs, network, commits, DOM or browser tests. No changes outside the issue lane.

## Batch UAT

- Six players: start a forced team match, confirm three platform pairs; change
  membership before Start and verify each phone's team name and colour.
- Eight players: confirm four platform pairs and all four colours/names on TV
  and phones. Also try uneven membership and long names.
- At 1920 × 1080 and 1280 × 720, inspect the team headers, personal points,
  five-question scoreboard, ordering, competition places and safe margins.
- Reveal: two team-mates win together, one with a streak; check largest award
  once, each personal award, net team change/count-up, wrong-answer costs,
  zero floors and per-player lock-out. Check reduced motion.
- Final results: distinct four places, two/three/four teams tied for first and
  a partial tie at second. Confirm every team and all eight personal scores are
  present, '=' is visible, and phone places agree.
- Replay below threshold with four players: FFA and optional two-team behaviour.

## Close-out

Implementation ready for integrator review; validation is recorded above. Visual fit
has not been verified: no screenshots or browser evidence were produced in this
round. The deterministic default four-team footer fit check passes; uneven
multi-team membership and final reveal transitions need the batch visual checks.

## Requests

Integrator: independent review, batch UAT above and performance assessment.
The obsolete web fixtures are addressed in round 2 below.
Review the four-team layout against the design direction before closure;
shared trackers and decisions remain integrator-owned.

## Round 2 — assertion ownership (PLAT-025, RZ-012; D-349, D-350)

The round-1 web failures are now in lane. Every existing assertion is retained.
`team-setup.test.ts` uses fixed optional two-team metadata (`maxTeams: 2`, no
forced-team threshold) by default; explicit Rabakz cases use the real registry
metadata. The fixture changes no production metadata.

- **Default-off / skip / clear previous split:** platform behaviour, so its
  disabled choice, skipped setup and successful start assertions keep the fixed
  two-team contract. RZ-012: "with 2–4 players team mode is optional with 2 teams."
- **Authentication / stale actions / balancing / start:** platform behaviour.
  All refusal, authorisation, revision, leave, start-room identity and privacy
  assertions remain unchanged. In particular the fifth join still expects team 0
  in this fixed two-team fixture. PLAT-025: "balanced automatically by default,
  changeable by each player on their own phone and by the leader." D-350:
  "All four keep today's two-team screen (D-143) unchanged".
- **Eight-player switching / leader move / back / default-off on reselect:**
  platform two-team cycling and discarded choice, rather than Rabakz defaults.
  Keep team 0 for both moves, eight seats, no error, picker return and disabled
  reselected choice with fixed two-team metadata. PLAT-025: "A game may declare
  team play, with two to four teams" and "changeable by each player on their own
  phone and by the leader." D-349: "each game declares its maximum".
- **No-team metadata, private refusals/attribution/notice expiry, both results
  return paths, and turning the retained choice off:** platform contracts; keep
  every assertion with fixed metadata. PLAT-025: "A game may declare team play"
  and "changeable by each player on their own phone and by the leader." The
  optional two-team fixture has no Rabakz-specific five-player threshold.
- **Phone validation, Green acceptance and TV header grammar:** unchanged
  assertions, independent of the host metadata fixture. PLAT-025: "Each team has
  a colour theme and a name ... shown on the big screen and on every phone."
- **Real Rabakz forced setup, joins and cycling:** added separate assertions for
  5, 6, 7 and 8 players: forced enabled choice, refused off toggle, pair counts,
  every initial assignment and forced enabled choice after returning/reselecting.
  The real four-player choice defaults off, then its fifth join goes to team 2.
  Real eight-player Blue cycles to Gold (team 2), and the leader cycles Green to
  Red. RZ-012: "With 5 or more players the match is played in teams" and
  "5–6 players: 3 teams; 7–8 players: 4 teams"; D-349: "5–8 players always teams,
  at most four, by default pairs" and "auto-balanced and changeable".

The added check in `apps/web/src/four-teams.dom.test.ts`, named
`RZ-012 PLAT-025 Rabakz TV scoreboard and final results fit four teams with a tie at 1080p`,
bundles the real Rabakz TV renderer with eight players, four teams and scores
300/300/200/100. At 1920 × 1080 it checks all four names, eight personal rows or
members, competition places (=1/=1/3/4 on the board; =1/3/4 podium steps), fit
status and safe margins for both scoreboard and final results. Written only;
not run. Integrator should run this check and visually inspect the batch UAT
above. No claim of visual verification is made.

### Round-2 checks and close-out

All commands used `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, serially.

- `vitest run apps/web/src/team-setup.test.ts`: **1 file / 25 tests passed**.
  An initial run had 24 passes and one new assertion incorrectly expecting
  `teamsLocked` on the teams screen; that field belongs to the choice screen.
  Corrected that new assertion to check enabled state and team count. All
  original assertions remain. The explicit choice-screen forced-lock assertions
  pass for each player count from five to eight.
- Ran the requested broad command exactly once:
  `vitest run games/rabakz apps/web --exclude '**/*.dom.test.ts'`.
  **99 files passed, 1 failed (100 total); 1,179 tests passed, 2 failed
  (1,181 total)**. Both failures are outside this lane in
  `apps/web/src/layout-fixtures.test.ts:19,33`: Chromium launch failed with
  `bootstrap_check_in ... Permission denied (1100)`.
  This file contains browser tests despite not having a `.dom.test.ts` suffix,
  so the exact requested command attempted browser launches unexpectedly.
  No broad rerun or browser retry was made. Log:
  `uat/evidence/R-23-rabakz-four-teams/round-2-non-dom-vitest.log`.
- `tsc -b tsconfig.build.json`: passed.
- ESLint `--max-warnings 0` on both round-2 changed TypeScript files: passed
  after correcting type-import and arrow-function lint issues.
- Design lint: passed, **707 files scanned**.

Round 2 changes only the two authorised test files, this slice note and its
validation evidence. No git commands or commits. The new DOM check and all
`.dom.test.ts` files remain unrun. Integrator: review the preserved platform
assertions and real Rabakz coverage, run the new DOM check in the batch browser
layer, inspect its renders, and handle the two existing browser-launch failures
in that layer. Visual acceptance and performance remain open as recorded above.
