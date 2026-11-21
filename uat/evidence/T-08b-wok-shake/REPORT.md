# T-08b — automated evidence

## Round 2

Geometry and before/after boxes are recorded in the slice note. Harness bots now
include shakes and retain replay and undrawn-input guards (held/pressed/released
permit only four faces plus shake; all allowed inputs occur).

Each check runs alone with a 900-second cap, `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; `**/*.dom.test.ts` excluded.

- Vitest game/platform scope: passed, 106 files, 1,683 tests passed, one existing
  skip; 371.52 seconds. The conservation file passed in this broad run.
- TypeScript build: passed.
- ESLint on the three changed TypeScript files: passed with zero warnings.
- Design lint: passed, 658 files scanned.

Round 2 logs: `uat/evidence/T-08b-wok-shake/round2-{tests,tsc,eslint,design,boxes}.log`. No DOM/browser
checks, installs, commits or network access. Default-weight `pnpm perf` headless
Wok Kaki runs include shakes; perf was not rerun in this round. Only the wok
qualifies (there is no pan station); OQ-066 leaves shake equal to one Circle tap.

## Round 1c (historical)

Requirements: TR-020, CTRL-003, CTRL-007. All commands ran serially with a 900-second
limit, VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
No DOM/browser tests, network access, installs or commits.

- `tests.log`: requested game/platform scope, 106 files; 1,682 passed, one existing skip,
  one existing 5-second conservation timeout (corridor, two cooks). Conformance and
  repeat-tap checks passed unchanged. Harness bots now retain their four-face-only assertions.
- `tests-review-retry.log`: the entire conservation file passed, 34 tests, unchanged limits.
- `tests-final.log`: final affected stations/controller/harness/placement files passed,
  36 tests. Covers Circle/shake equivalence, combined input, held shake without a new
  edge, inactive and elsewhere cases (including fire with an extinguisher), layout validation,
  both requested viewport sizes and both shake/tilt placement invariance.
- `tsc.log`: final TypeScript build passed.
- `eslint.log`: all changed TypeScript files passed with zero warnings.
- `design.log`: design lint passed, 658 files scanned.

Earlier results are retained in `tests-initial.log`, `eslint-initial.log` and
`tsc-initial.log`. Initial failures and their resolution are described in the slice note.
The broad run did not exit cleanly; its timed-out file passed on the isolated retry.

Rendered UAT has not been performed. Integrator to inspect the iPhone enable step and
controller geometry at 844×390 and 390×844, then test a physical shake on K-07 over HTTPS
(OQ-064), including refusal/Not now and Circle fallback.
