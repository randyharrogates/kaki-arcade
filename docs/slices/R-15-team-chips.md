# R-15 — Team chips

## Goal

Show D-216 team chips throughout Rabakz play, with a game-provided generic phone header badge.

## Requirement IDs

PLAT-025 and RZ-012 (D-216). RZ-012 is the team presentation requirement for all rounds.

## Acceptance and implementation

- `src/rules/views.ts` supplies the existing `PrivateView.headerBadge` in every team phone phase,
  including lock-out, final announcement, scoreboard and results. Free-for-all omits it.
- `apps/web/src/phone-route.tsx` passes the generic badge to `ControllerShell`; the shell uses
  its colour token and text without game or team knowledge. Phone chips use bold ink at 21 px
  on a 34 px pill; TV chips use 34 px on a 55 px pill.
- `host/TeamChip.tsx`, `Screen.tsx` and `screen.css` render each team's half of footer C (D-283),
  headed by chips and current team totals; team question mode has no separate Answered band (Round 8). Player rows carry colour bars in question, lock-out
  and reveal. The reveal uses one body-leading outcome line in a 55 px band (Round 9). Scoreboard team panels share the chip.
- `host/view-model.ts` retains R-18's outcome and optional streak/bonus fitting, reserving chip
  padding, text width, gaps and the team award. Awards use the once-per-team maximum, including
  150 and doubled 300; game-owned public reveal data retains awards when a winner departs.
- Free-for-all retains its existing rendering and outcome copy. TV chips enter through the block crossfade;
  the phone badge retains its token fade and reduced-motion handling.
- R-08's PLAT-025 observation is now a hard text/colour assertion scoped to identity chips,
  excluding answer option labels.

PrivateView and ARCHITECTURE §3 changed in 8a83aa79 to carry the generic header badge.
Tracker and decision updates belong to the integrator. No dependency or lockfile changed.
The platform validation test covers that badge.

## Tests

- `games/rabakz/host/team-chips.test.ts`: phone badge presence/absence across phases, split order
  and totals, 100/150/300 awards, fitting with chip widths, tied-team awards and departed winners.
- `packages/platform/src/game/header-badge.test.ts`: accepts a badge; rejects over-long text,
  an unknown colour and an extra key.
- `games/rabakz/host/team-chips.dom.test.ts`: passed in the integrator’s round-6 run (review 3: 5 DOM files, 15 tests). Covers TV
  identity chips, ordering, scoreboard panels, streak award copy, 1080p/720p group bounds, both
  teams' phone badges and free-for-all absence. It reuses apps/web's installed Vite tool through
  module resolution, adding no dependency.
- Existing result tests now recognise the chip component; the existing pre-reveal privacy test
  still compares every public/model field before and after a correct press.

## UAT script and planned evidence

`uat/slices/R-15-team-chips.mjs` pairs eight phones in team mode. It captures the question on TV
and every phone, one locked-out phone per team, the split team footer at the normal viewport
and 1280 × 720, the first award, a forced third consecutive win (150 with Streak 3) and the
scoreboard. Distinct wrong options keep the second wrong press available after the first lock-out.

Run after generating the missing `content/rabakz/generated/` bank with
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm --filter @kaki/content-rabakz build`:

```sh
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false KAKI_PORT_WEB=5770 KAKI_PORT_SIGNAL=5771 KAKI_PORT_UAT=5772 R15_SPLIT=5 pnpm uat -- R-15-team-chips --phones 8 --out round7-split5
```

Review 4 inspected round7-split5 host evidence for footer C.
Round 8 needs fresh stills, a team-mode R-08 run and passing performance evidence.

## Close-out

Branch: `issue/R-15-team-chips`. Implementation complete for integrator review; visual acceptance
is outstanding. Round-1 checks ran one at a time, all within ten minutes:

- Prescribed Rabakz/controller-kit unit command with all three specified exclusions: **444 passed,
  29 files**. No DOM tests executed.
- Additional platform badge unit test: **1 passed**.
- Fresh `tsc -b tsconfig.build.json`, including UAT and DOM test typing: **passed**;
  `--clean` ran before and after the build.
- Prescribed ESLint command, including the final R-08 assertion: **passed**.
  Additional lint of the apps/web forwarding change and platform validation test: **passed**.
- `pnpm run lint:design`: **passed**, 516 files scanned.
- `git diff --check`: **passed**.

No commit, verify, UAT, performance or install command was run, following the round-1 brief.

## Requests

Integrator: rerun the DOM tests, team-mode R-08 and performance checks on round 7;
inspect fresh stills and review before merging.
No further contract change is requested.

## Review rounds and decisions

- Round 1 implemented D-216; PrivateView and ARCHITECTURE §3 changed in 8a83aa79.
- Round1c passed at 3538be08.
- Round 2 (RZ-012): added team secrecy coverage for every seat, shared the team-award helper
  between reveal scoring and public projection, and tested published awards against score deltas
  for 100, streak-3 150, final streak 300 and two tied teammates awarded once.
- Team reveal statuses show ✓, +N and score; a fixed token-width status column uses Copy
  crossfades and the free-for-all ⊘ / ••• / → glyphs. Chips sit directly after names.
- Outcome fitting now checks no-streak copy too, with eight tied winners across both teams.
  TeamChip uses the UI colour labels; pure rules retain their own labels.
- Removed the TV chip fade; retained the phone badge fade. Added a phone-route forwarding DOM
  test and a final-round R-08 phone badge assertion.
- Historical round-2 proposal, superseded by footer C (not a recorded D-283): team totals remain off reveal because the 377 px footer cannot hold header and outcome
  rows (finding 7 not taken). The outcome row remains 110 px, two 55 px tokens (finding 10 not taken).
- The integrator runs round2, R-08 r15-teams and perf. No DOM tests, UAT or perf run by this agent.

### Round-2 check results

All prescribed commands ran one at a time with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false;
none exceeded ten minutes.

- Rabakz/controller-kit/platform unit suite with the three exclusions: **77 files passed;
  1543 tests passed, 1 skipped**. The first run exposed a single-name outcome regression;
  corrected it to preserve named winners, then the full prescribed suite passed.
- `tsc -b tsconfig.build.json`: **passed**, including UAT slices and DOM test typing;
  corrected fixture type annotations after the first build. Subsequent `--clean`: **passed**.
- Prescribed ESLint command: **passed** after removing two existing unused R-08 imports.
- `pnpm run lint:design`: **passed**, 523 files scanned.
- `git diff --check`: **passed**.
- Historical round-2 status (superseded by the integrator’s passing round-6 DOM run): `games/rabakz/host/team-chips.dom.test.ts` and
  `apps/web/src/rabakz-phone.dom.test.ts` are for the integrator.

No commit, verify, UAT, perf or install was run in round 2. Existing round1c evidence was left intact.

## Round 3

PLAT-025: retired C-21's interim late-joiner team line (D-285 point 4). The existing
header badge carries the team from the first private view, including “You join at the
next question”, and throughout play.

- `games/rabakz/src/rules/views.ts`: removed the appended “You're on … team” block.
- `games/rabakz/src/rules/rules.test.ts`: replaced the interim-line assertion with the
  exact badge text and colour; added both-team coverage for the initial waiting view
  and every phase, asserting the badge and absence of “You're on” text.
- `apps/web/src/rabakz-phone.dom.test.ts`: forwards the private-view badge into the
  fixture's ControllerShell and asserts it in `late-team-reveal`; retains the long-answer
  wrapping, visibility, bounds and overflow checks.
- `uat/slices/C-21-late-joiner-team.mjs`: reads the newcomer team from
  `.ka-controller-badge` on joined, Locked in, reveal and scoreboard stills.
- `uat/slices/R-08-full-match.mjs`: checks the teams joiner's exact header badge text.

### Round-3 check results

The three prescribed checks ran one at a time with
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and a ten-minute timeout each.

- Prescribed unit suite (`games/rabakz apps/web packages`, all three exclusions,
  `VITEST_MAX_WORKERS=2`): **160 files passed; 2915 tests passed, 1 skipped**.
- `pnpm exec tsc -b`: **passed** on rerun after removing an out-of-scope extra UAT
  colour-helper call caught by the first run. No files were emitted outside dist folders.
- Prescribed ESLint command with `--max-warnings 0`: **passed**.

No commit, verify, UAT or install was run. Existing evidence was left intact.

DOM tests for the integrator (not run here): `apps/web/src/rabakz-phone.dom.test.ts`,
including `late-team-reveal` and phone-route badge forwarding, and
`games/rabakz/host/team-chips.dom.test.ts` for the existing team-chip regression coverage.


## Round 4 — superseded by rounds 6 and 7

Historical implementation below: the type stepping, ellipsis and outgoing-only shrink
were removed in round 6. Round 7 replaces the 21 px footer text with 34 px.

RZ-012, PLAT-025: each team keeps its own half of the TV footer. Up to four members
read down one column. Five to seven read down four rows, then continue at the top of
a second column inside the same half. Seat discs stay round at 55 px. Names stay on
one line: first 34 px, then the next token size, 21 px, then an ellipsis if needed;
the full name remains in the title. In two-column halves the repeated team chip uses
21 px and the fixed status area shows the status glyph, or the winner tick and award.
Full status and score remained in the accessible label (replaced in round 7). Single-column halves retain the
words and totals. The ordinary 4–4 short-name layout stays unchanged apart from the
disc correction. All spacing and type use tokens.

Only during reveal → podium does the outgoing footer reduce its outcome row from two
55 px tokens to 89 px. This lifts its members clear of FINAL_HINT_BAND without changing
the settled question or reveal layout. Team rows now reuse SeatSlot's retained copy exit
and add an ease-out row fade on entrance; departing rows leave the grid flow while their
old copy exits.

### Changes per file

- `games/rabakz/host/Screen.tsx`: team SeatSlots, name sizing and titles, accessible compact
  statuses, retained exit geometry, and the outgoing podium-transition marker.
- `games/rabakz/host/screen.css`: four-row column flow, fixed discs, one-line ellipsis,
  compact chips/statuses, and crossfade-only hint clearance.
- `games/rabakz/host/view-model.ts`: measured footer budgets join the question fit flag,
  including row height, name room, reveal copy, awards presence and crossfade clearance.
  Removed the second award formula; missing teamAwards fails fit.
- `games/rabakz/host/team-chips.test.ts`: every 7/8-player split, W/Han/emoji names,
  deliberately too-small footer budgets, missing awards, and two/three wide-name winners.
- `games/rabakz/host/team-chips.dom.test.ts`: real CSS bounds against the footer, both TV
  sizes, every split/name set in question/lock-out/reveal; disc size, row overflow,
  single-line names, retained titles and the live reveal → podium crossfade.
- `games/rabakz/host/scenarios.ts`: a real-rule 7–1 reveal fixture.
- `games/rabakz/host/screen.test.ts`: includes that fixture in the final-question expectation.
- `uat/slices/R-15-team-chips.mjs`: eight phones; R15_SPLIT=5 (default), 7 or 4; host-side
  assignments through team setup; question/reveal stills at 1920 and 1280.
- `uat/perf/rabakz-screen.mjs`: includes the 7–1 reveal in each diagnostic cycle.

### Close-out and Requests

No commit, verify, DOM test, UAT, perf or install was run. Existing evidence is untouched.
The integrator must run the DOM test and review new UAT stills before claiming visual fit.
Run UAT three times with **8 phones**, setting R15_SPLIT to 5, 7 and 4 respectively.
For split 4 all phones request 12 × W. The real room enforces unique names, so the first
keeps 12 × W and the others become 10 × W plus a space and seat suffix. Exact identical
12 × W/Han/emoji names on every seat are covered by the DOM fixture, without bypassing
host-side team assignment or the room's name policy in UAT. Perf is prepared, not run.

### Round-4 checks

All checks run one at a time, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a
600-second cap. Final results:

- Prescribed unit suite, VITEST_MAX_WORKERS=2 and all three exclusions: **164 files passed;
  2937 tests passed, 1 skipped** (61.75 seconds on the final run). The first run caught
  the new fixture's final-question expectation; corrected before the passing runs.
- `pnpm exec tsc -b`: **passed**. Corrected the UAT viewport tuple typing on the first
  attempt. No emitted files outside dist folders were found, so none needed removal.
- Prescribed ESLint command with `--max-warnings 0`: **passed**, after replacing unsafe
  fixture calls and non-null assertions with typed calls and explicit guards.
- `pnpm run lint:design`: **passed**, 555 files scanned.
- `git diff --check`: **passed**.

DOM tests for the integrator, not run here:
`games/rabakz/host/team-chips.dom.test.ts` (expanded matrix and crossfade) and
`apps/web/src/rabakz-phone.dom.test.ts` (existing phone/header regression coverage).
Use PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false for pnpm invocations.

## Round 5 — rendered footer options (RZ-012)

A remains the default. The host-only screen module reads `teamFooter=a|b|c` once,
behind `import.meta.env.DEV`; the production build removes the query read. No
player control or production option is added.

B allocates usable footer width by required columns (one through four members,
two through eight), after the shared 21 px gutter. C allocates unequal teams at
φ : 1, with the larger team receiving φ, and equal teams at 1 : 1. Both replace
row chips with a 5 px token-colour bar. The team heading remains visible during
reveal. Rows use 55 px seat discs and the 34 → 21 name step, then CSS ellipsis.
C uses the 5/8/13/21/34 scale for row gaps, inline gaps, column gutters, compact
heading type and heading height. No entrance or other motion was added.

All options retain the 377 px footer allocation. B/C compact the heading to 34 px
and use an 89 px reveal outcome band with 21 px outcome text to retain the heading
and four 55 px rows. The outgoing end-screen crossfade hides that heading as A
already does, retaining clearance for the final hint. No new assets, requests,
dependencies or animation loops; browser performance remains for Claude's review.

`tools/design/r15-footer-options.mjs` captures the 5–3, 7–1, wide-name 4–4 question
fixtures (some answered) and 7–1 reveal in all three variants. Start the normal
dev server, then run:

```sh
node tools/design/r15-footer-options.mjs /tmp/r15-footer-options http://localhost:5150
```

Pass the actual worktree dev-server URL as the last argument if its port differs.
The script uses headless Chromium at 1920 × 1080, waits for fonts and settled
fixture rendering, and writes `<scenario>-<variant>.png` without deleting files.

Width unit coverage includes 5–3, 7–1, 4–4, 8–0, 1–1 and 6–2 for B/C, both question
and reveal. The existing team-chip DOM matrix now also renders B/C, checking
footer containment, fixed discs and single-line names across splits, wide Unicode
names, question, lock-out and reveal at 1080p and 720p.

### Close-out

Implementation supplied for comparison; Randy has not selected an option.
Browser captures, DOM checks, visual review and performance evidence are pending;
no browsers, UAT, installs, verify, trackers or commits were run/changed in this round.

### Requests

Claude/Randy: run the capture script and inspect all twelve PNGs; run the team-chip
DOM matrix and existing host DOM regressions, then record Randy's choice through
the normal integration workflow. A remains the default until a choice is made.

### Round 5 checks

Run sequentially with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; no check reached
its ten-minute limit:

- Requested non-DOM unit suite: 217 files passed; 3,536 tests passed, one skipped
  (400.50 seconds).
- ESLint initially found non-null assertions in the width helper/tests. Replaced
  them with an explicit two-element tuple; the affected footer, team-chip and
  screen unit suites then passed (3 files, 141 tests).
- `pnpm exec tsc -b`: passed, including after that correction. No emitted files
  outside `dist` folders were found.
- `pnpm exec eslint games/rabakz apps/web tools/design --max-warnings 0`: passed
  after the tuple correction.
- `pnpm run lint:design`: passed (559 files).

Browser checks to run (not run by Codex):

```sh
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 pnpm exec vitest run games/rabakz/host/team-chips.dom.test.ts apps/web/src/rabakz-host.dom.test.ts apps/web/src/rabakz-podium.dom.test.ts apps/web/src/final-hint.dom.test.ts
```

## Round 6 — selected footer C (PLAT-025, RZ-012; D-216, D-283, D-315)

Randy selected C. It is now the sole footer: unequal teams divide usable width at
1.618:1 with the larger team first in that ratio; equal teams use equal widths.
Each row has a colour bar, a fixed 55 px seat disc, the full name at a uniform
21 px token size, and a compact status/award column. No name shrinks individually
or uses ellipsis. The fit flag checks every measured full name and the row budget.
Removed A/B branches, their comparison tests, the development query switch and
`tools/design/r15-footer-options.mjs`. Shared C scenarios remain for regression checks.

Review 2 items 2–7:

- Team members retain SeatSlot's ease-out entrance, retained-copy exit (20% shorter),
  and immediate reduced-motion state changes from round 4.
- Awards come only from publicView.teamAwards; missing reveal awards fail fit.
- Every winner count, including nobody and 1–8 winners, has no-streak fit coverage.
  Two/three wide-name winners retain their full names when the measured copy fits;
  optional bonus/streak text yields first.
- The outgoing reveal hides the compact team headings during the podium crossfade.
  The model reserves FINAL_HINT_BAND; DOM coverage checks outgoing rows at both sizes.
- The phone-route forwarding DOM test now combines a 12-character W nickname,
  13-character badge, “Pick your cook” heading and Menu at 667 and 844 px.
- Podium team titles and scoreboard group headings now use TeamChip. Scoreboard
  group geometry reserves the chip's full 55 px height plus a token gap.

### Merge resolution

- `apps/web/src/phone-route.tsx`: preserves the R-15 header badge together with
  main's heading, header action, C-27/C-29 controls and reconnect behaviour.
- `games/rabakz/src/rules/views.ts`: preserves main's labelled Place/Score,
  tied/team placing, revision and words-only Continue; adds the R-15 badge to
  the result view too. The late-joiner “You're on” line remains retired in all
  phases, including scoreboard and over, preserving R-19's guard intent.

### Close-out and Requests

Both conflict blocks are resolved in the working files. `git add` was attempted
but denied: the worktree index lives outside this sandbox's writable roots at
`/Users/randy/projects/personal/web-apps/kaki-arcade/.git/worktrees/R-15/index`.
The integrator must stage both resolved files and commit the merge. No commits,
installs, browsers, UAT, perf, trackers, contracts or lockfiles were changed/run.
Existing evidence was left untouched; the new layout still needs visual review.

Integrator: run these DOM tests (not executed here):

- `games/rabakz/host/team-chips.dom.test.ts`: C-only matrix for all 7/8-player
  splits, question/lock-out/reveal, W/Han/emoji names, footer containment,
  full-name overflow, uniform type, 55 px discs, and final-hint crossfade.
- `apps/web/src/rabakz-phone.dom.test.ts`: badges and expanded header clearance.
- `apps/web/src/rabakz-host.dom.test.ts`, `apps/web/src/rabakz-podium.dom.test.ts`
  and `apps/web/src/final-hint.dom.test.ts`: host/results/chip/hint regressions.

Re-shoot 5–3, 7–1 and wide-name footer stills at 1920×1080 and 1280×720,
and run the integrator's performance checks before declaring visual acceptance.

### Round-6 check results

All four requested checks ran one at a time with VITEST_MAX_WORKERS=2,
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a 900-second process-group timeout.
None reached the limit.

1. `vitest run games/rabakz apps/web`, excluding `**/*.dom.test.ts`,
   `**/layout-fixtures*` and `**/team-polish*`: **82 files, 1,000 tests passed**.
   The first run caught two optional-outcome-copy regressions; corrected before
   the passing runs. The final full run includes the chip-height and 0–8-winner checks.
2. `pnpm exec tsc -b tsconfig.build.json`: **passed**, including DOM-test typing.
3. ESLint on all 12 changed/new TypeScript/TSX files, `--max-warnings 0`: **passed**.
4. `pnpm lint:design`: **passed**, **591 files scanned**.

`git diff --check` passed. No conflict markers remain in either resolved file;
the index still reports both as unmerged because staging was sandbox-denied.

## Round 7 — review 3 corrections (PLAT-025, RZ-012; D-216, D-283, D-315, D-316)

- Round 7b (PLAT-025, RZ-012): names use body line height (1.3), two-line rows use 89 px, and the footer reserves 377 + 144 + 13 px (534 px); fit checks include line height and the DOM two-line bound follows the token.

- Footer C retains its φ widths, four-row column flow, colour bars and 55 px discs.
  Names, totals, header chips, reveal copy, status marks and individual points use 34 px.
  Full names can wrap to two 34 px display lines, without ellipsis or type stepping.
  Round 7b rows reserved 89 px; the team footer grew from 377 to 534 px, taking
  157 px from question space (superseded by Round 8 below). Free-for-all keeps its original budget. This cost needs
  the integrator’s rendered and performance review. No TV footer text remains at 21 px.
  The unchanged phone badge uses 21 px on its phone-scale 34 px pill (D-216).
- Each 144 px status column shows its status/award and individual “N pts”. Points are
  static snapshot text: no hidden Score component, count-up rAF or per-frame setState.
  Status meaning uses visually hidden text, replacing the plain-span aria-label.
- SeatSlot bounds depend on player, model identity and team mode; retained exits keep
  the measured row height. Removed the dead outgoing footer rule and merged headings.
- R-08 validates every room-players entry’s exact keys before permitting that public
  roster through either privacy check. Extra keys fail, including score/pick/answers.
- The full 7/8-player × every split × W/麗/😀 × question/lock-out/reveal × 1080/720
  DOM matrix remains, now checking 34 px, two-line names and visible points.

### Close-out and Requests

No commits, installs, UAT, perf or evidence deletion. Integrator owns review items 1,
2, 4, 5 and 10, including trackers, D-283, REPORTs and stale evidence removal.
Review 3 confirms the prior DOM suite passed; round-7 DOM changes are unexecuted.
Run `games/rabakz/host/team-chips.dom.test.ts`, `apps/web/src/rabakz-phone.dom.test.ts`,
`apps/web/src/rabakz-host.dom.test.ts`, `apps/web/src/rabakz-podium.dom.test.ts` and
`apps/web/src/final-hint.dom.test.ts`, then fresh stills, team R-08 and perf.

The first prescribed unit glob accidentally selected browser tests in layout-fixtures
and team-polish (their filenames lack `.dom`); their browser launches failed. Subsequent
unit runs explicitly exclude these two browser suites as well as `.dom.test.ts`.

### Round-7 check results

Checks ran sequentially with VITEST_MAX_WORKERS=2,
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a 900-second process-group timeout.
None timed out.

1. Non-browser Vitest suite: **82 files, 1,000 tests passed** (49.66 seconds).
   Excluded `.dom.test.ts`, `layout-fixtures*` and `team-polish*`; the latter two
   contain browser tests despite their names. Earlier failures caught the old
   377 px footer expectations and missing compact status glyph; both corrected.
2. `pnpm exec tsc -b tsconfig.build.json`: **passed**, including after typing fixes.
3. ESLint on all six changed TS/TSX/MJS files: **passed**, zero warnings, after
   correcting unknown JSON typing and an unnecessary optional chain.
4. `pnpm lint:design`: **passed**, 591 files scanned.
5. `node --check uat/slices/R-08-full-match.mjs`: **passed**.

`git diff --check` passed. No DOM/UAT/perf pass is claimed for round 7.

## Round 8 — review 4 (RZ-012, RZ-030, RZ-031; PLAT-025 unchanged)

- Finding 1: team rows use one 34 px line in 55 px rows with 5 px gaps.
  Long names ellipsise; the full name remains in accessible DOM text and on the player’s phone.
  Team question mode omits the redundant Answered band. Reveal copy uses display
  leading in a 55 + 13 = 68 px band (two 34 px lines); header chips retain 55 px.
  The worst footer needs 68 + 8 + 55 + 5 + 4×55 + 3×5 = 371 px,
  inside the 377 px reserve. Free-for-all geometry is unchanged.
- Finding 2: visible team player scores and header totals reuse Score, including
  frozenAt, stagger, reduced motion and bounded count-up. Team totals start at
  total minus the once-per-team award. Question scores are static; no new animation
  implementation or per-frame work beyond the existing Score component is added.
- Finding 5: row copy identity outside reveal depends only on that player's status
  and score. Finding 6: fit measures status/award plus points, including four-digit
  scores, before assigning the inline width. Finding 7: bounds depend on player ID
  and layout identity rather than rebuilt player objects.
- Findings 8–9: corrected the command, evidence reference and historical height
  above. r15-teams8d is free-for-all evidence, not R-15 team evidence. No evidence
  was added, deleted or committed. REPORT completion remains with the integrator.
- Finding 10: removed stray blank lines in screen.css.

Physical heights (question / footer), with the fixed 1920×1080 artboard scaled:

| Output | Before | After | Free-for-all |
| --- | --- | --- | --- |
| 1920×1080 | 347 / 534 px | 504 / 377 px | 504 / 377 px |
| 1280×720 | 231.33 / 356 px | 336 / 251.33 px | 336 / 251.33 px |
| 720×405 | 130.125 / 200.25 px | 189 / 141.375 px | 189 / 141.375 px |

### Close-out and Requests

Schema-maximum and picture fit tests cover teams and free-for-all at 1920, 1280
and 720 wide (plus the existing 3840 target). DOM additions cover maximum prompts,
wrapping options, pictures, 8250 points, count-up samples and reduced-motion stills.
DOM tests were written but not run, as requested; integrator owns browser execution,
visual acceptance, performance, findings 3–4 and all tracker/decision updates.
No installs, commits or network access.

### Round-8 check results

Checks ran one at a time, with VITEST_MAX_WORKERS=2,
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a 900-second process-group timeout.
None timed out.

1. Non-browser Vitest on games/rabakz: **22 files, 372 tests passed** (final run
   27.51 seconds). Excluded every .dom.test.ts and the layout-fixtures/team-polish
   browser suites. Expanded maxima first caught insufficient question height; fixed.
2. `pnpm exec tsc -b tsconfig.build.json`: **passed** on the final tree. The first
   run caught optional team-total typing; Score now supplies the zero fallback.
3. ESLint on all six changed TypeScript/TSX files: **passed**, zero warnings,
   after typing the browser fixture's draw calls and retaining mode in fit metadata.
4. `pnpm lint:design`: **passed**, 593 files scanned.
5. `git diff --check`: **passed**.

DOM tests, UAT and perf remain unexecuted. No browser pass is claimed.

## Round 9 — review 5 (PLAT-025, RZ-012, RZ-030)

- Team outcome uses one body-leading line in a 55 px band. TEAM_OUTCOME supplies
  CSS and measurement geometry; wide winner names fall back to “N got it”.
  Outcome overflow is now checked. Footer: 55 + 8 + 60 + 235 = 358 ≤ 377 px.
  The 60 is the 55 px heading plus 5 px gap; 235 is four 55 px rows plus three 5 px gaps.
- Final reveal footer: **55 + 8 + 60 + 235 = 358 ≤ 377 px**, leaving 19 px.
- Both halves reserve one status width per question, including “✓ +300” and the
  widest possible post-award score across both teams. Font remeasurement refreshes
  the cache; question/reveal changes retain it, so ellipsis points stay fixed.
- Name room must fit six average Latin characters (measured alphabet width / 26 × 6)
  plus “…”. If unavailable, fit fails for integrator review; the layout does not
  squeeze names below that minimum or silently hide the status. Names remain 34 px.
- Removed TV name titles; full names remain on the player's phone and in accessible
  text. DOM fixtures use the real multiple-choice type and cover three wide winners,
  12-character/duplicate-suffixed names, 7–1 splits and stable widths at 1920/1280.

### Close-out and Requests

DOM tests written, not run. Integrator owns DOM execution, rendered review, UAT,
perf and D-283's ellipsis trade-off entry. No installs, commits or network access.

### Round-9 check results

Checks ran one at a time with VITEST_MAX_WORKERS=2 and a 900-second timeout each;
none timed out. Every `.dom.test.ts` and the layout-fixtures/team-polish browser
suites were excluded from Vitest.

1. Rabakz non-browser Vitest: **22 files, 373 tests passed** (63.51 seconds).
   Updated the obsolete two-line/full-name outcome expectation after the first run.
2. `pnpm exec tsc -b tsconfig.build.json`: **passed**, after supplying the explicit
   initial value required by Preact's `useRef` type.
3. ESLint on all six changed TS/TSX files: **passed**, zero warnings, after removing
   unnecessary nullable checks from the DOM fixture.
4. Design lint: **passed**, 593 files scanned.

DOM tests remain unrun as requested. No browser, UAT or performance pass is claimed.
