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
