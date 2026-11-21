# C-37a round 4 — review 1 fixes

TR-064, TR-061, TR-053; D-355, D-359, D-362. Read the full supplied review brief and
main's read-only D-362 ruling. No git commands, commits, DOM/browser tests, dependency
changes, shared-tracker changes or full verification runs were performed.

Implemented B1/B2, S1–S5, S7/S9 and N1/N2. D-362 supplies the S6 ruling: TV cook
selection follows D-355; picker tests again cite TR-064 with TR-061. All listed callers
and both development fixtures use controller input. The old phone-grid DOM tests and
T-09/T-17 steps have been rewritten. Portraits reclaim the heading/footer height; the
unrun rendered assertions enforce ≥233 px at 1920 and ≥155 px at 1280. Cursor discs
use 34 px, outside outlines and 13 px gaps. Tutorial gameplay does not get the
selection-remote portrait exception. Cook pictures are removed from the phone manifest.

## Verification

Commands ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Final results:

| Non-DOM test file | Result |
| --- | --- |
| `src/rules/cook-picker.test.ts` | 14 passed, including 11 held steps with stable picks/revision, unchanged-status revision and joiner's lowest free head |
| `host/cook-picker.test.ts` | 9 passed, including focus copy, watchers, reduced motion and cursor positions |
| `src/rules/tutorial.test.ts` | 9 passed |
| `src/one-level.test.ts` | 10 passed; development FirstShift fixture reaches play |
| `src/levels/coop.test.ts` | 32 passed |
| `src/rules/l1-parity.test.ts` | 1 passed |
| `src/rules/trolley-bots.test.ts` | 1 passed |
| `src/rules/bots-diagnostic.test.ts` | 8 passed |
| `src/replay-picker.test.ts` | 2 passed |
| `src/tutorial-conformance.test.ts` | 1 passed |
| `src/conformance.test.ts` | Whole-match test passed on initial file run; corrected selector test passed on targeted rerun, explicitly observing play and completed rounds |
| `src/controller.test.ts` | 12 passed |
| `src/cook-picker-conformance.test.ts` | 1 passed |
| `packages/controller-kit/src/shell.test.ts` | 12 passed |
| `apps/web/src/phone-heading.test.ts` | 2 passed; includes actual Wok Kaki tutorial layout |

Game-relative test paths above are under `games/tabao-rush/`. Final coverage is 116
passing tests across 15 files. `selector-final.log` skips the already-passing, unchanged
whole-match test under D-344; its earlier pass is retained in the original file-run log.

- `tsc -b tsconfig.build.json`: passed, including UAT slices; rerun after the final UAT
  hand-off predicate correction (`typecheck-uat-final.log`, empty success output).
- ESLint `--max-warnings 0`: 29 changed TS/TSX/MJS files, zero errors and warnings.
  `eslint.log` contains actual ESLint JSON output; the final UAT predicate also has its
  own real JSON result in `eslint-uat-final.log`.
- Design lint: passed, 692 files scanned (`design-lint.log`).
- `final-checks.json` records final command arguments and exit codes; per-file `.log`
  files retain actual Vitest output. `phone-heading-final.log` is the final actual-layout
  regression check.

Two initial failures are retained for audit: the first picker check exposed an idle
leadership hand-off needing a cursor update; the original selector script kept Circle
held from level selection and could not finish. Both were fixed and pass in
`rules-cook-picker-final.log` and `selector-final.log`. No thresholds were loosened.

## Deferred to the integrator

All three picker `*.dom.test.ts` files were edited but deliberately not run. Run these
and T-09/T-17 in the authorised batch. Inspect portrait pixels, eight-badge clearance,
rail/team focus, themes, reduced motion and phone orientations. No new screenshots,
rendered size measurements or performance results are claimed. Prior round-3 evidence
and S8's visual/performance acceptance remain for batch UAT. D-362 wording/tracker
amendments remain with the integrator and Randy.
