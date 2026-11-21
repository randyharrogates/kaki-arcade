# C-37a round 7 — TR-064, PERF-040; D-362

- `before.log`: reproduces session.step 1 versus expected 6500.
- `diagnosis.log`: temporary diagnostic output shows ended=true, paused=false,
  phase=pick, and error event at step 1, operation=controllerLayout. Diagnostic
  logging was removed from the final test.
- Cause: test observer's duplicate-layout assertion throws during a legitimate
  picker status layout update. The session contains the exception and ends.
- Fix: shared takeCooks fixture drives eight Circle frames before gameplay measurement;
  asserts eight ready cooks and play. All existing diagnostic assertions retained.
- Regression: real session holding eight sticks advances 30 picker steps without errors,
  pause or end. No production game change.
- `targeted.log`: diagnostic file passes, 3 tests.
- `session-picker.log`: requested non-DOM session/picker run passes, 13 files / 116 tests.
- `typecheck.log`: tsc -b tsconfig.build.json passes (exit 0).
- `eslint.log`: changed TypeScript file, --max-warnings 0, passes (exit 0).

All checks use VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
No DOM/browser tests, git commands or commits. No visual acceptance claimed.
