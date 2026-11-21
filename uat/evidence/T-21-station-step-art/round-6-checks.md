# T-21 round 6 checks

Requirements: TR-001, TR-030, TR-058.

Environment: VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
Checks ran sequentially.

- `pnpm exec vitest run games/tabao-rush/host/text.test.ts`: passed, 15 tests.
- `pnpm exec tsc -b`: passed.
- `pnpm exec eslint games/tabao-rush/host/panels.ts games/tabao-rush/host/text.ts games/tabao-rush/host/text.test.ts games/tabao-rush/host/text.dom.test.ts --max-warnings 0`: passed after replacing a forbidden non-null assertion.
- `pnpm run lint:design`: passed, 729 files scanned.

Versus card height restored to 144 px. Unit geometry checks cover title fit for
Chicken rice, Char kway teow and Kaya toast set, a single row of four icons within
the card width, the 17 px atlas floor, and clearance above urgency/patience.
DOM test source expectations updated only; no DOM/browser tests, UAT or git ran.
Integrator visual checks at both output sizes remain pending.
