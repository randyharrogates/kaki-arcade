# T-08b round 1c — automated evidence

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
