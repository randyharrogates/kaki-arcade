# C-95 — Results phone stats and status

## Goal and acceptance

RZ-012, PLAT-022, CTRL-001; D-312, D-355, D-377, D-378, D-400 and the brief's D-436.
Teams final Results must retain the team's Place beside the player's own Score.
Players Results must retain Place and Score. On the game's final Results screen,
the leader sees `○ Continue`. Per the round 2 D-436 addendum, platform Results
shows the leader `○ Play again · ✕ Game picker`; non-leaders keep `<leader> chooses`.
Scoreboard statuses stay as before. TR-005 and PLAT-025 also cover the round 2
Wok Kaki shared-score phrase wrapping correction (D-131, D-401, D-348).

## Causes and changes

The Rabakz team view supplied personal points only as text. The phone's Results
snapshot keeps stat blocks labelled Place or Score, so it discarded those points.
Rabakz now supplies a personal Score stat in its `over` view. The scoreboard still
supplies its existing Team score and Your points text. Team placing still uses team
totals. No prose parsing or shell stat-filter change was needed.

The retained setup view could supply a focused setting regardless of room phase.
`selectionStatus` now returns null outside the lobby, where setup selection happens.
GameController gives the leader `○ Continue` when Results retains the active game's
`starting` picker screen. Once Continue reaches the platform screen, the picker is
no longer starting and the explicit platform Results status applies (round 2). Waiting/countdown takes priority;
non-leader and scoreboard statuses retain their existing fallback.

Read Round 74 and inspected the supplied 36-phone1-failure.png: it shows Questions:
10 and Place =1st without Score. No separate app fault was found. Ali Bomb already
supplies Place and Score stat blocks; Wok Kaki's module supplies no private view.
Their data producers and the shared Results snapshot filter are unchanged.

## Validation

Evidence logs: `uat/evidence/C-95-results-phone-stats/`.
Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` pass.
Changed-file ESLint with zero warnings and design lint pass. The build type-check
initially caught incomplete test fixture types; these were corrected and both checks
were repeated successfully.

Targeted non-DOM tests pass: views.test.ts (36 tests), phone-menu.test.ts (8 tests)
and menu-controller.test.ts (10 tests, initial targeted run). Coverage includes teams
and players tied Results with personal Score 0 against team totals 60, unchanged
scoreboard blocks, selectionStatus across phases, and the real GameController heading
precedence for final/platform Results, non-leaders, pause and waiting countdown.
The existing phone-results-fit.dom.test.ts now asserts the header status at every
existing viewport/mode case; it was deliberately not run.

## UAT script

Integrator: rerun R-19 in teams and players modes, inspect each final phone for
`Place =1st · Score 0` and the leader's `○ Continue`, then Continue and check the
platform's two-choice Results status. Check the intermediate scoreboard status and
Ali Bomb/Wok Kaki Results. Run the extended DOM test in the integrator lane.

## Close-out and Requests

Implementation and permitted checks complete; browser validation and independent
review remain with the integrator. No new browser pass is claimed. No git commands,
DOM tests, UAT/perf, installs, dependencies or network were used. Shared trackers and
contracts were not edited. No commit was made, following the explicit no-git brief.

## Round 2 — T-17 rerun 12

Kept round 1's personal Score stat, phase guard, tests and phone header assertions.
Inspected both supplied stills in X-14's
`uat/evidence/T-17-one-level/rerun12-1122/`: `23-phone1-phone-1-solo-results.jpg`
shows the retained Teams off status and `22-host-tv-solo-results.jpg` splits the
star count from “of 3 stars”. These are the two requested faults; no additional
app fault was found.

A. Round 1's brief incorrectly asked to preserve the platform Results status.
The route now explicitly chooses Results copy before selectionStatus: the leader
sees `○ Continue` on the game's final screen and `○ Play again · ✕ Game picker`
on the platform screen. Non-leaders see the leader's name followed by “chooses”.
Waiting messages/countdowns still take priority. The selectionStatus lobby guard
remains. Unit checks cover heading precedence and the unchanged console D-pad,
Choose/Enter and Back/Escape, plus the Wok Kaki console stick/arrow mapping.
No remote layout or input dispatch code changed in this round.

B. The shared co-op score was one normal text run, allowing breaks at any space.
Only co-op scores with valid stars now wrap the points and stars phrases in
separate nowrap spans; the normal ` · ` text between them provides the break
opportunity. Players/teams and co-op scores without valid stars retain their
plain score string. The 89 px type, winner column split and D-131 headline fitting
are unchanged. Non-DOM assertions check both spans, their content, separator and
nowrap rule. Extended `winner-name.dom.test.ts` covers all four star counts with
4 points at 1920×1080, 1280×720 and 3840×2160, checking unbroken phrases, winner
column width and vertical safe area. Updated the phone DOM status expectation.
Neither DOM test was run, per brief.

Round 2 evidence: `uat/evidence/C-95-results-phone-stats/round2-*.txt`.
Targeted non-DOM run: 4 files, 105 tests passed (phone-menu, results,
menu-controller and Rabakz views). ESLint initially found a void shorthand in the
new DOM test; corrected it before repeating that check. The build type-check
also caught an incomplete remote-test setup fixture; supplied the full fields
and repeated that test (10 passed), its ESLint check and both type-checks.
Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` now pass.
Changed-file ESLint (zero warnings) and design lint pass.

Integrator requests: run both extended DOM tests; visually inspect the platform
Results phone status and remote, and the co-op TV score at all three resolutions.
Independent review and browser validation remain with the integrator; no new
browser pass is claimed. No commit or git mutation was made. One read-only
`git status --short` was inadvertently run at the start of round 2 despite the
brief's no-git instruction; no further git command was used. No full verify,
UAT/perf, installs, dependencies, network or shared-tracker edits.

## Round 3 — X-12 rerun 12 scoreboard follower

Requirements: PLAT-022, PLAT-023, CTRL-001, RZ-016 and RZ-032; D-377.
Kept rounds 1 and 2. Read X-14b Round 76 and inspected the supplied
41-phone2-failure.png: X12Guest2 has Red team, Connected and Menu but no
status. No separate app fault was found.

The scoreboard detector depended on Continue, which delivery removes from
non-leader layouts. Rabakz now emits the existing `header-heading` text control
with `Watch the TV` for the not-leader audience on the scoreboard. This uses
the existing layout contract and header extraction, survives audience filtering,
and does not introduce a tappable control or duplicate panel copy. The helper
also recognises this explicit heading in a filtered layout. Continue remains
leader-only and the leader keeps its existing remote and Watch the TV status.
No shared contract, new field, layout revision encoding or text parsing is needed.

Unit coverage exercises the real Rabakz layout producer followed by `layoutFor`
for both audiences in teams and players modes, including remote selection and
Results exclusion. Route coverage checks both heading paths and the team badge.
Extended `phone-leader-header-fit.dom.test.ts` to deliver the filtered follower
layout, assert the exact status and team chip in both modes, and include the
chip in containment and pairwise overlap measurements. Its existing viewport
matrix includes 390×844, 667×375 and 844×390; the test was not run. Existing
C-92/C-94 columns and bounded status ellipsis remain unchanged.

Round 3 evidence: `uat/evidence/C-95-results-phone-stats/round3-*.txt`.
Targeted tests pass: Rabakz views (36), menu-controller (12), phone-menu (12).
The first new layout test attempted to start a match without question data;
replaced that unnecessary harness with a layout-only state fixture. The build
check caught incomplete route-fixture types; completed the picker fields and
seat type. Both type-checks, changed-file ESLint and design lint pass.

Close-out and Requests: implementation and permitted checks complete. Integrator:
run the extended header DOM test, rerun X-12, and inspect the chip, status and
connection tick at all three requested sizes. Browser containment is pending;
no new browser pass is claimed. No DOM tests, UAT/perf, installs, network,
dependencies, shared trackers or contracts were changed/run. One read-only
`git status --short` was inadvertently run before reading the no-git brief;
no further git command or git mutation was made. No commit was made under that
brief. Independent review remains with the integrator.
