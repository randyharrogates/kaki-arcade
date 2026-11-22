# C-99 validation evidence

All runs use `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; test runs also use
`VITEST_MAX_WORKERS=2`. Only targeted non-DOM tests ran.

- `initial-targeted-tests.log`: initial 9-file run; 5 files passed, 4 failed.
  Passing files were phone, game drive, platform session, session-links.rabakz,
  and retired-answer. Intermediate failures are retained for transparency.
- `rules-protocol-retest.log`: all 4 initially failing files pass after fixes
  (295 tests), including the existing Rabakz conformance check.
- `bridge-session-tests.log`: final bridge, integration, platform session and
  retired-answer checks pass (93 tests), including added timing boundaries
  and original question identity preservation.
- `platform-expiry-test.log`: platform tests pass (46 tests) after improving
  the expiry fixture to keep the replacement layout stable while time advances.
- Empty typecheck/ESLint logs mean success (commands exited zero).
- `design-lint.log`: design lint passed.

No browser, UAT, performance or git commands were run.


Round 2 (round 1 logs retained):

- `round2-targeted.log`: nine targeted files, 255 passing tests, including real
  bridge/session retired taps, cycle fencing, private closed receipts, 499/501 ms
  validator boundaries, epoch schema/output handling and receipt backpressure.
- `round2-rules.log`: all 50 Rabakz rules tests pass, including conformance.
- `round2-tsc.log`: `pnpm exec tsc -b`, exit 0.
- `round2-tsc-build.log`: `pnpm exec tsc -b tsconfig.build.json`, exit 0.
- `round2-eslint.log`: ESLint on changed TypeScript files, exit 0.
- `round2-design-lint.log`: design lint, exit 0.

The optional layout `inputEpoch` / host action `layoutEpoch` preserves cycle
identity without changing the monotonic question/phase revision contract. Tests
confirm audience filtering retains it and output comparison notices epoch changes.
