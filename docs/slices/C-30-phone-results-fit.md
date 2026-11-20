# C-30 — Phone Results fit, round 1

Requirements: PLAT-022, CTRL-005. Integrator decision: D-312.
Branch: `issue/C-30-phone-results-fit`.

## Changes

- Mark the shared Results page and picker so the fix affects only Results.
- At landscape heights up to 430 px, use 8 px page padding, a 5 px shell
  gap and picker gaps, zero space between the existing summary lines, and
  smaller token padding on Results buttons and Leave. Safe-area insets remain
  respected. Existing grid placement, wrapping, type sizes, control order,
  minimum 55 px targets and Play again cross are retained. Portrait is unchanged.
- No game-specific production changes or changes to the TV Results component.
- Added `apps/web/src/phone-results-fit.dom.test.ts`, rendering the actual
  PhonePage with stubbed transport/state. It covers 667 × 375, 844 × 390,
  932 × 430 and 390 × 844, leaders/watchers, Teams on/off and the starting
  Continue branch. Peek Poker uses a three-stat fixture (Place/Score/Best);
  Rabakz uses two (Place/Score). These are layout fixtures, not game simulations.
  The test checks expected controls, viewport containment, 55 px minimum boxes,
  content overflow and clipping ancestors, and page overflow.

## Validation

Checks ran sequentially with VITEST_MAX_WORKERS=2; none exceeded 10 minutes.

- `pnpm exec vitest run apps/web --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' --exclude '**/team-polish*'`:
  passed, 60 files / 628 tests (20.74 s).
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript/TSX: passed after fixing test lint findings.
  CSS is covered by design lint.
- `pnpm run lint:design`: passed, 587 files scanned.
- No browsers, DOM tests, UAT, perf, installs or commits were run.

## Close-out

Implementation and regression test are ready for integrator execution and review.
No rendered measurements or visual pass are claimed. The spacing-only budget
allows the existing three grid rows, including the wrapping picker button;
actual font/layout and safe-area behaviour still require browser verification.

## Requests

Integrator: run `pnpm exec vitest run apps/web/src/phone-results-fit.dom.test.ts`
and inspect the Results at all four sizes with the supplied ports (web 5110,
signal 5111, UAT 5112). Confirm the original Rabakz leader final screens and
Peek Poker's three-stat summary fit with every control visible. If browser
measurements still require a new arrangement, escalate to Randy's design board
as instructed by D-312. Shared trackers and decision logging remain integrator-owned.

## Round 2 — CSS height arithmetic (PLAT-022, CTRL-005)

No browser was run. These are CSS line-box calculations, not rendered measurements.
At 667 × 375 with safe-area insets at most 8 px, the shell costs
8 + 55 + 5 + 8 = **76 px**: top padding, intrinsic header, shell gap,
bottom padding. This leaves **299 px** for the picker. The header badge and
Leave target are 55 px; the fixture name fits on one line. Larger safe-area
insets or wrapping names consume additional space and need integrator checking.

The heading is 34 × 1 = **34 px**. Each stat and “Watch the TV.” is
21 × 1.3 = **27.3 px**, with zero summary gaps. Thus Peek Poker's three stats
and watch line cost 34 + 4 × 27.3 = **143.2 px**; Rabakz's two stats and watch
line cost 34 + 3 × 27.3 = **115.9 px**.

The picker remains the existing 1 : 1.618 grid. Its 649 px inner width minus
5 px gap gives columns approximately **246 px / 398 px**. With Teams offered,
the summary occupies row 1 / column 1, Teams row 2 / column 1, Play again
row 2 / column 2, and Back to game picker row 3 / column 1. Continue replaces
the two actions in the starting branch. Teams on/off changes the visible
label, not the row or its size; the fixture offers Teams to every leader.
Non-leaders have neither Teams nor action buttons, regardless of teams state.

Round 1 accidentally applied the action's 5 px vertical padding to the Teams
toggle, whose state already has 8 px vertical padding. Its row was therefore
max(55, 27.3 + 16 + 10 + 6 border) = **59.3 px**. Inline SVGs also make action
line heights depend on the font's middle-alignment metrics. For example a
34 px SVG line plus a wrapped 27.3 px text line and 10 px padding / 6 px border
requires **at least 77.3 px** for Back. It is not sound to claim an exact
round-1 rendered height from font size alone: the inline strut may enlarge
that first line further. With this lower bound, the leader's full shell was
at least 76 + summary + 59.3 + 77.3 + 2 × 5 = **365.8 px** (Peek Poker) or
**338.5 px** (Rabakz). Starting was at least **283.5 / 256.2 px**, respectively.
Non-leaders were **219.2 / 191.9 px**. These figures apply independently to
Teams off and Teams on. The reported H2 failure alone does not prove that the
whole layout exceeded 375 px: the old test also rejected visible heading ink
whose scrollHeight exceeds its 34 px line box.

Round 2 restores Teams' original zero outer padding: max(55, 27.3 + 16 + 6)
= **55 px**. Each action now uses flex alignment inside its existing grid
cell, keeping the 34 px shape and its 13 px margin beside the text. Play again
and Continue cost max(55, 34 + 10 + 6) = **55 px**. Back's label has room for
two 27.3 px lines beside the shape, so it costs max(55, 54.6 + 10 + 6)
= **70.6 px**. This removes font-dependent inline SVG line-box expansion.

| Game | Role / branch | Teams off: total / spare px | Teams on: total / spare px |
| --- | --- | --- | --- |
| Peek Poker | Leader, two actions | 354.8 / 20.2 | 354.8 / 20.2 |
| Peek Poker | Leader, Continue | 279.2 / 95.8 | 279.2 / 95.8 |
| Peek Poker | Non-leader, either branch | 219.2 / 155.8 | 219.2 / 155.8 |
| Rabakz | Leader, two actions | 327.5 / 47.5 | 327.5 / 47.5 |
| Rabakz | Leader, Continue | 251.9 / 123.1 | 251.9 / 123.1 |
| Rabakz | Non-leader, either branch | 191.9 / 183.1 | 191.9 / 183.1 |

Two-action total = 76 + summary + 55 + 70.6 + 10.
Continue total = 76 + summary + 55 + 5.
Non-leader total = 76 + summary.
If Teams is not offered, existing auto-placement puts the first action beside
the summary and Back below: totals **294.8 / 267.5 px**; Continue totals
**219.2 / 191.9 px**. No new grid placement is needed. The same 34 px heading
and 21 px body steps apply at all three landscape sizes; larger widths give
the labels more room. Portrait CSS is unchanged.

## Round 2 — Changes and checks

- Kept grid placement, order, type steps, shape cross and 55 px targets.
  Only corrected button internal alignment and redundant Teams padding within
  the existing short-landscape Results override.
- DOM test collects failed cases and asserts once after all 64 variants.
  Failed containment diagnostics include top, bottom, line-box and scroll
  heights. H2 still must fit its viewport box and clipping ancestors; its
  own visible vertical ink overflow is allowed, as required by line-height 1.
  All other overflow assertions remain.
- Sequential checks, all with VITEST_MAX_WORKERS=2, all below ten minutes:
  apps/web Vitest with the brief's three exclusions passed **60 files / 628
  tests** (24.43 s); `pnpm exec tsc -b tsconfig.build.json` passed; ESLint on
  the changed TypeScript test passed; design lint passed **587 files**.
- No browsers, DOM tests, UAT, perf, installs or commits were run, per brief.

## Round 2 — Close-out and Requests

The CSS arithmetic permits a fix within the existing arrangement. Browser
fit and painted heading containment remain unproven. Integrator: run
`pnpm exec vitest run apps/web/src/phone-results-fit.dom.test.ts` and inspect
all four supported sizes, including heading ink and safe areas. If a real
font or safe-area case still requires a new arrangement, take that evidence
to Randy's design board; no such arrangement was built here. Shared trackers
remain integrator-owned.
