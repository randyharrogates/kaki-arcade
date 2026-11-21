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

## Round 3 — review 1 (D-371)

Requirements: RZ-006, RZ-007, RZ-008, RZ-012, RZ-016 and PLAT-025.

| Review finding | Fix or retained ruling (file:line) | Test |
|---|---|---|
| 1. Missing reveal/streak at 3–4 teams | `games/rabakz/host/Screen.tsx:262` draws `.rz-outcome` for every team reveal; `host/view-model.ts:140` keeps winner/time-out text and the streak/bonus, shortening names to “N got it” if necessary. `host/view-model.ts:188` budgets the 55 px line plus 8 px gap. | `src/rules/four-teams.test.ts:87`: real four-team streak-3 reveal and real timer expiry; unrun DOM extension below. |
| 2. Uneven splits overflow | `host/view-model.ts:172` gives multi-team member lists two columns and sizes each row of team blocks to its largest membership; `host/screen.css:199` applies those rows. Multi-team headers use the 34 px token; compact member cells show personal totals, with winner/award/status retained in accessible copy and awards in team headers. `host/Screen.tsx:268` elides names with full-name titles. No team-size cap. | `src/rules/four-teams.test.ts:69` enumerates every ordered non-empty split of 5–8 players into 2–4 teams, in question and reveal. Asserts footer and whole-screen fit at 1920 × 1080; real scaled renders remain batch UAT. Includes 3-1-1, 4-1, 3-2-1-1, 5-1-1-1, 2-2-2-2, 4-4 and their permutations. |
| 3. Ambiguous scoreboard player places | `host/standings.ts:18` uses overall score order and overall competition places for 3–4 teams. Player rows retain their team colour bar; two-team grouping remains. | `src/rules/four-teams.test.ts:107` checks overall order, shared first places and retained two-team grouping; existing host screen tests cover row presentation. |
| 4. Footer jumps between corners | `host/view-model.ts:219` retains team-id order throughout question and reveal; scoreboard/podium ranking stays separate. | `src/rules/four-teams.test.ts:87` checks id order across a real wrong-answer cost and winning award that change totals. |
| 5. Running FFA joins / removed fixture | Per D-371 the starting mode survives running joins. `src/rules/views.test.ts:20` restores the eight-player FFA phone-view fixture; no platform change needed. | `src/session.test.ts:120` starts FFA with four, joins seats 5–8, and checks eight players, no teams, player-mode results and no leaks. |
| 6. Two-team place span | Kept deliberately at `host/Results.tsx:79`, including “=N” for tied totals, as requested. This is a visible addition to the original two-team scoreboard. | Existing host screen checks plus `src/rules/four-teams.test.ts:107` preserve two-team model/group behaviour. Two-team visual rendering remains a batch UAT check. |
| 7. Tie wording differs by count | Kept per D-371 at `host/standings.ts:35`: “Tied for first” for two teams reads naturally; 3–4 teams use compact “=1”. | `src/rules/four-teams.test.ts:107` asserts the two-team wording; existing three/four-team step cases assert “=1”. |

Paths abbreviated as `host/…` and `src/…` above are under `games/rabakz/`.

The existing unrun DOM check is extended at
`apps/web/src/four-teams.dom.test.ts:81,118` with a real Rabakz four-team
streak-3 reveal and a 5-1-1-1 question footer at 1920 × 1080. It checks the
streak/bonus text, eight member rows, fit status, team block overflow and the
55 px safe margin. Written only; no DOM/browser tests run and no visual pass claimed.

### Round-3 batch UAT additions

- Question and reveal: 3-1-1, 3-2-1-1 and 5-1-1-1, including permutations
  that put the largest team in each corner; also 4-1, 2-2-2-2 and 4-4.
- Four-team reveal with streak 3: read the winner, “Streak 3 · +50 bonus”,
  personal totals and team awards. Test long names and inspect name titles.
- Time-out: “Nobody got it right” at every team count.
- Confirm fixed footer corners after wrong costs and reveal awards; inspect
  overall player order and “=N” ties on three/four-team scoreboards.
- Confirm the retained two-team place span and “Tied for first” wording.
- Run at 1920 × 1080 and 1280 × 720, with reduced motion; inspect safe margins,
  row ink/descenders and the final reveal transition. Capture the batch evidence
  required by D-318 and assess performance before closure.

### Round-3 checks and close-out

Commands run serially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No installs, git, commits, network,
DOM or browser tests. `layout-fixtures.test.ts` was never run.

- Targeted four-team tests: 7 passed. The first exhaustive run found 1-2-5 reveal
  too tall; using two member columns for all multi-team blocks fixed it.
- Targeted session, views and host screen tests: 3 files / 167 tests passed
  after fixing a new result-mode assertion (`players`), preserving team fixtures
  outside the restored FFA case, and moving grid rows into a CSS custom property
  to satisfy the existing final-geometry source check.
- Rabakz conformance (`src/rules/rules.test.ts`): 50 tests passed in the initial
  targeted run; that run had the three failures above, all corrected.
- `pnpm exec tsc -b tsconfig.build.json`: passed after correcting new test types.
- ESLint on all seven changed TypeScript files: passed after removing one
  unnecessary nullish fallback. CSS is covered by design lint.
- Design lint: passed, 711 files scanned.

Implementation is ready for integrator review. Visual fit and performance still
need the batch UAT above; deterministic fit tests do not replace rendered evidence.
Shared trackers and decisions remain integrator-owned.

- Requested merge layer, run once after the corrections:
  `pnpm exec vitest run games/rabakz --exclude '**/*.dom.test.ts'`:
  **24 files passed; 422 tests passed; no failures** (51.47 s). This includes
  the final four-team cost/award regression and the corrected targeted files.

## Round 4 — footer DOM regressions (RZ-008, RZ-012; D-371)

- Restored the two-team footer's original fixed four-track member grid: the
  explicit two-column override and membership-sized rows apply only to three
  and four teams. Two-team names retain their full text without title attributes.
- Multi-team sections take their own height directly from `teamFooterFit.needed`
  via `--rz-team-height`. Header line boxes are bounded to 34 px; member rows
  are 55 px, with 5 px gaps. The visible status wrapper is block-level so its
  nested copy block cannot create an extra inline baseline/descender line box.
  The fit calculation retains the 13 px team-row gap and, on reveal, the 55 px
  outcome plus 8 px gap. A budget one pixel below the sum reports failure.
- Added unit coverage for the CSS constraints and block/footer sums for
  5-1-1-1, 4-4, 3-3-2 and 3-2-1-1 in both question and reveal.

Checks ran serially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Footer and team-chip tests: 2 files / 23 tests passed.
- Four-team rules: 1 file / 7 tests passed.
- Host screen: 1 file / 126 tests passed.
- TypeScript build: passed after correcting the new fixture's TeamId type.
- ESLint on the three changed TypeScript files: passed.
- Design lint: passed, 711 files scanned.

Close-out: implementation and permitted static/unit checks completed. Requests:
integrator to rerun both reported DOM failures, including the reveal outcome
budget at 1080p and 720p, and inspect the resulting renders. No git, commits,
installs, network, DOM or browser tests were run. Changes are confined to
`games/rabakz` and this slice note; visual acceptance remains with the integrator.

Requested final non-DOM Rabakz run, executed once:
`pnpm exec vitest run games/rabakz --exclude '**/*.dom.test.ts'` —
**24 files passed; 427 tests passed; zero failures** (40.65 s).

## Round 5 — review 2 (RZ-005, RZ-006, RZ-009, RZ-012, RZ-016, RZ-031; D-371)

| Finding | Fix (file:line) | Test |
|---|---|---|
| A: hidden status glyph | `games/rabakz/host/screen.css:204` restores every multi-team marker, including ⊘, •••, → and reveal awards. Integrator commit 937a7be2 places marker and score on one 34 px line within the existing 55 px row, dropping visible “pts” at 3–4 teams and retaining it in accessible text. Two-team CSS stays unchanged. | `apps/web/src/four-teams.dom.test.ts:132` checks the locked-out glyph text, non-zero box and display; written only. |
| B: unmeasured score width | `games/rabakz/host/view-model.ts:125` measures both marker and score with the supplied font measure. The round-5 maximum-of-marker-and-score reserve was superseded by 937a7be2’s inline rendering; round 6 corrects it to marker plus 8 px gap plus digits. Two teams retain their sum plus gap. `:175` feeds that width into the name budget and fit rejection. | `games/rabakz/src/rules/four-teams.test.ts:69` checks 1000 and 15000 points at every ordered 3/4-team split of 5–8 players, question/reveal, and rejects an oversized score measurement. |
| C: hint clearance | `games/rabakz/host/view-model.ts:202` uses the entire footer height minus the hidden header (34 px multi, 60 px two). | `games/rabakz/host/team-footer.test.ts:66` checks the 374 px reveal and the exact hint-band boundary (651 passes, 652 fails). |
| D: two-team track count | `games/rabakz/host/view-model.ts:180` reserves four tracks, retaining columns/data-columns behaviour. | `games/rabakz/host/team-footer.test.ts:41` adds 3–2 and 3–3 question/reveal budgets. |
| E: weak assertions | `games/rabakz/src/rules/four-teams.test.ts:69,111` removes the scaled arithmetic claim and pins all eight ids/places. `games/rabakz/host/team-footer.test.ts:33` scopes CSS checks to multi-team selectors; CSS explicitly sets its 5 px row gap. Historical round-3 scale claim above corrected. | Targeted footer/four-team unit tests; real 720p remains batch UAT. |
| F: missing rendered cases | `apps/web/src/four-teams.dom.test.ts:81,120` draws clean-screen 5–1–1–1 and 1–1–1–5 reveals, a 3–3–2 question and a locked-out four-team question, all with 1500-point scores. Each checks fit, safe-margin bounds for blocks/member rows/name/status/score/outcome nodes, and no block scroll overflow. | DOM tests extended, deliberately unrun. |

### Round-5 batch UAT

- Three teams: 3–3–2 question and reveal, readable names, visible thinking/answered markers.
- Uneven reveal: 5–1–1–1 and 1–1–1–5, largest team in the top/bottom row; check every row and the 55 px safe margin.
- Locked-out marker: verify ⊘ is visible in that player's row without relying on colour; verify ✓ and the score at reveal, with +N in the team header and accessible text.
- Four-digit scores: 1000 and 1500 points, plus long-match five-digit totals, with names and glyphs visible and no overflow.
- Reveal → podium: inspect the 374 px footer crossfade against the hint band, with multi-team headers hidden by 34 px and two-team headers by 60 px. Capture real 1080p and 720p renders and inspect the single-line 34 px status ink.

### Round-5 checks, Close-out and Requests

All checks run serially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

- Targeted host screen and Rabakz conformance passed (126 + 50 tests). Initial combined run: 197 passed, one new score-fixture failure in two-team 1–5; corrected to apply high scores to 3–4 teams as requested.
- Corrected changed unit files: 2 files / 22 tests passed.
- `tsc -b tsconfig.build.json`: passed.
- ESLint on the four changed TypeScript files: passed, zero warnings.
- Design lint: passed, 711 files scanned.

Close-out: A–F implementation and test additions complete within the authorised lane. No git, commits, installs, network, DOM/browser tests or layout-fixtures tests run. Requests: integrator to run the written DOM cases, inspect batch UAT above and assess performance; visual acceptance remains open.

Requested final run, once: `pnpm exec vitest run games/rabakz --exclude '**/*.dom.test.ts'` — **24 files passed, 430 tests passed, zero failures** (46.49 s). Final changed-file ESLint and design lint also passed after pinning literal ids and fixing the marker track height.


## Round 6 — review 3 (RZ-009, RZ-012, PLAT-025; D-345)

Integrator choice under D-345: at three/four teams a reveal winner’s member row
shows only “✓ 1500”. The +N gain stays in the team header, outcome line and
accessible text; two-team rows are unchanged. This implements the supplied ruling.

- `games/rabakz/host/Screen.tsx`: omit visible `wonLabel` only in multi-team member rows.
- `games/rabakz/host/view-model.ts`: reserve exactly the widest of ✓ / ••• / ⊘ / →,
  plus the 8 px gap and widest reachable score digits, without “ pts”. Two-team
  measurement keeps its existing mark, gain, gap and “ pts” suffix.
- `games/rabakz/host/team-footer.test.ts`: pin the exact inline reserve and unchanged
  two-team formula.
- `games/rabakz/src/rules/four-teams.test.ts`: enumerate every ordered non-empty
  split of 5–8 players into three/four teams (and existing two-team coverage),
  question/reveal, at 0, 150, 1000, 1500, 9999 and 15000 points. Reveal fixtures
  include a 150-point gain. Assert every name retains `minimumNameWidth`; inflated
  digit measurements must reject both footer and screen fit when names cannot fit.
- `apps/web/src/four-teams.dom.test.ts`: written, deliberately unrun reveal cases
  have a four-team winner with gained 150 and score 1500. Assert visible ✓ / 1500,
  no visible +150, accessible +150 / pts, and at least six average characters plus
  ellipsis of name width, measured using the rendered font.

### Round-6 checks, Close-out and Requests

All checks run one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

- Targeted changed-file and named checks: **3 files / 149 tests passed**
  (`host/screen.test.ts`, `host/team-footer.test.ts`, `src/rules/four-teams.test.ts`).
  All ordered splits retain `minimumNameWidth`; oversized digits reject fit.
- `tsc -b tsconfig.build.json`: passed, including after removing multi-team
  marker trailing spaces so the 8 px margin is the exact rendered gap.
- ESLint on all five changed TypeScript files: passed, zero warnings.
- Design lint: passed, 711 files scanned.
- Requested final run, once: `pnpm exec vitest run games/rabakz --exclude '**/*.dom.test.ts'`: **24 files / 431 tests passed**, zero failures (61.21 s).

Close-out: review-3 rendering, width model, regression coverage and slice corrections
implemented within the authorised lane. No git, commits, installs, network or
DOM/browser tests run.
Requests: integrator to run the written DOM cases and inspect batch UAT; visual
acceptance remains open.
