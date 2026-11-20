# C-31 — UAT fixes

Goal: make the existing start-game and picker UAT checks meaningful against the shipped games.

Requirement IDs: PLAT-020 (picker header), PLAT-031 and PLAT-033 (three games through one interface),
CTRL-002 (per-phase controller layouts), CTRL-008 (phone seat, name and Connected).

Acceptance: each of the three games reaches its real first TV screen and phone controller;
controller seat, player name and Connected remain checked; the picker count aligns with the
first heading line at 1920 × 1080 and 1280 × 720.

Changes:

- `uat/slices/C-16-start-game.mjs`: retain Rabakz's real question and require four answer
  buttons on each phone. Wok Kaki waits for “Pick your cook on your phone” and eight cook
  buttons (including Cap). Add Ali Bomb to the same room/start loop: TV “Round 1 of …” heading and “Memorise the cards” phase label,
  phone “Watch the TV”, its actual first controller before card picking. Reset stored sessions
  between all games and navigate to Ali Bomb's tile. Existing steps and screenshot names remain;
  Ali Bomb adds its own equivalent captures.
- Retire only Wok Kaki's placeholder TV name-list assertion: the real cook picker shows
  portraits and, after selection, seat badges, rather than a player-name list. Both phones still
  assert seat, name and Connected. No whole UAT step is retired.
- `uat/slices/C-09-game-picker.mjs`: keep the first-line alignment measurement; document its
  design basis. `apps/web/src/style.css` adds `--ka-space-21` top padding to the header side column.
- `apps/web/src/picker-header.dom.test.ts`: render the real GamePicker with decoded pictures
  stubbed out, measure the same incoming h1/count top difference (≤1 physical pixel) at both TV
  sizes, for picker and start headings. Check that each remains one line: production explicitly
  uses nowrap and the 89/55 fitter, so no two-line heading is supported. Written, not run.

Cause and evidence:

`git log -p 014a48b5..main -- apps/web/src/picker-route.tsx apps/web/src/style.css`
shows `1dff42a60cfcd2a35753e4dbf2be54aa62838a21` (C-12) introduced both the right-hand
`.picker-header-side` wrapper and 21px top padding on `.incoming`/`.outgoing` heading layers.
It omitted that padding from the side column, leaving the count 21 board pixels above h1
(14 physical pixels at 1280). This is a layout fault, not an intentional alignment change.
DESIGN §4.3 chooses board 3's 2A; its `phead()` keeps heading and player indicators in one row.
D-162 places hints under the picker count, and D-165(3) preserves heading left/count right and
the existing fitter/stage. Neither authorises lifting the count above the heading. The fix
preserves the heading's deliberate safe-margin clearance and moves the side column together.
Latest prior reports read: C-16 `round14/REPORT.md` (2026-11-18, old placeholder-era success)
and C-09 `c32-round2/REPORT.md` (a30cc9be, fails during real picker interaction).

Out of scope: gameplay, other UAT steps, trackers, dependencies, commits and UAT execution.

## Check results

All checks ran serially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, each subprocess capped at 900 seconds.

- `node --check` on both UAT scripts: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed after final code changes.
- ESLint on both UAT scripts and the new DOM test: passed, zero warnings. CSS and Markdown
  have no ESLint configuration and were passed with `--no-warn-ignored`; CSS is covered below.
  Initial lint found two void-expression shorthand callbacks in the new test; both were fixed.
- `pnpm exec vitest run apps/web --exclude '**/*.dom.test.ts' --exclude '**/*browser*'
  --exclude apps/web/src/layout-fixtures.test.ts --exclude apps/web/src/team-polish.test.ts`:
  **61 files, 613 tests passed**. The last two exclusions launch Playwright despite lacking a
  `.dom` filename; all browser tests were excluded.
- `pnpm run lint:design`: passed, 606 files scanned.
- `git diff --check`: passed.

No UAT, DOM test or browser was run. The new DOM test remains for the integrator.

## Close-out

Implementation ready for integrator review after the checks below. Visual acceptance remains
pending the integrator's batched UAT; no new screenshot evidence was produced in this round.

## Requests

Integrator: run the new DOM test and existing C-09/C-16 UATs, review their captures, and record
acceptance in the shared trackers. No changes to requirements or design decisions requested.

## Round 1b

Corrected the requirement IDs above and in the DOM test title. Ali Bomb now waits for
`.pp-table[data-phase="memorise"]`, checks both names in `.pp-players`, and requires the
phone's `watch` part plus the private panel's Seconds stat (D-164(4)). The C-09 alignment
comment now cites board 3 option 2A (DESIGN §4.3).

The DOM fixture uses the 12-character leader name `WWWWWWWWWWWW`. At both 1920 × 1080
and 1280 × 720, picker assertions cover the unchanged 175.2 board-pixel header height,
21 board pixels between count and hints, and at least 21 board pixels between hints and
subtitle on one axis. The height reference comes from pre-fix `d4a3cf11^` `style.css`:
`--picker-copy-band` and the fixed overlap height, using `89 × 1 + 34 × 1.3 + 21 + 21`.

Round 1b validation: both `node --check` commands, `pnpm exec tsc -b tsconfig.build.json`,
and ESLint on the changed scripts/test passed. Markdown has no ESLint configuration and
was passed with `--no-warn-ignored`. Checks ran one at a time with
`VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, each capped at
900 seconds. No dependencies were installed and no commit was made.
No UAT, DOM test or browser is run; the integrator retains those acceptance checks.
