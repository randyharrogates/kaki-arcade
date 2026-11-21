# C-37a round 5 — TR-064, TR-061; D-355, D-362

Read the review-2 brief and integrator failure list in full. No git, commits or *.dom.test.ts tests run. The exact requested merge command also discovered misnamed browser tests; see below.
Commands use PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; Vitest uses VITEST_MAX_WORKERS=2.

- Targeted five files: 37 passed, 1 failed initially (fixture sequence collision).
- After correcting that fixture, phone-input: 7/7 passed. Other four files: 31/31 passed.
- Host cook-picker stub-only unit test: 9/9 passed.
- tsc -b tsconfig.build.json: exit 0, including UAT scripts.
- Changed-file ESLint --max-warnings 0: exit 0; real captured diagnostics/output in eslint.log.
- Design lint: pass, 702 files scanned.
- Merge layer: 147 files passed / 5 failed (152); 1767 tests passed / 8 failed (1775), 658.61 seconds, exit 1. All changed tests passed.
- Six failures are in explicitly excluded main files: host-settings (1), local-player (1), phone-integration (3), team-polish (1); left unchanged as instructed.
- Two additional failures in untouched layout-fixtures.test.ts attempt Chromium launch. Although the requested command excludes *.dom.test.ts, this file is named *.test.ts and contains browser tests. Chromium launch failed with bootstrap_check_in permission denied under the sandbox. No browser test completed; no rerun or browser escalation attempted.

The initial targeted failure and lint/type errors were corrected; logs preserve the targeted failure and successful retry.
The selection-remote shape remains inferred; level-select qualifies, tutorial and C-34 menuLayoutFor do not.
The route already guards with !menuScreen(view). Picker search and classification are in picker-audit.md/picker-search.log.

Header wrapper, rail and Team size now contribute placement bounds. Chip placement/fallback and new
241/163 px portrait assertions require integrator batch DOM/UAT inspection. No screenshots or perf.json
were created; review-2 S-f remains an integrator evidence request.
