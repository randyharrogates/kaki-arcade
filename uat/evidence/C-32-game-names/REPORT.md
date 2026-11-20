# C-32 round 1 checks

PLAT-001; D-316. No browsers, installs or commits. Checks ran sequentially with VITEST_MAX_WORKERS=2, the supplied ports, and a 900-second process-group timeout. No check timed out.

| Check | Result |
| --- | --- |
| Whole-repo Vitest, requested exclusions | 269 files passed, 1 failed; 4,415 tests passed, 1 failed, 1 skipped (4,417 total); 630.1 s |
| TypeScript build | Passed; 9.5 s |
| ESLint changed supported files | Passed, 43 files, zero warnings/errors; 7.6 s |
| Design lint | Passed, 586 files scanned; 0.2 s |
| node --check | Passed, all 10 changed .mjs files; 0.3 s |
| Focused asset-pipeline rerun after correction | Passed, 1 file / 7 tests; 32.9 s |

The full-run failure was `tools/assets/pipeline.test.ts` → Python `CookDecisionJobTests.test_retired_jobs_and_stamp_changes`: the cards content stamp differed after a comment rename in `packages/ui/src/themes.ts`, a hashed render input. Restored that non-visible comment instead of changing art inputs or stamps. The focused rerun passed all 7 Vitest tests (including the Python unittest suite). The whole suite was not repeated after this comment-only restoration; all 270 files have passing results across the full run and focused rerun, with one skipped test retained.

Exact commands/output: `vitest.txt`, `typecheck.txt`, `eslint.txt`, `design-lint.txt`, `node-check.txt`, `vitest-asset-recheck.txt`.

All 58 changed existing files contain only exact replacements of the two spaced game display names. Slice note: `docs/slices/C-32-game-names.md`, including full file inventory, retained-name inventory, fit assessment and DOM handoff. Browser fit and screenshots remain for the integrator.
