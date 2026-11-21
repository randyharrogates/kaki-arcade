# C-47 validation record

This is a manual record of local tool results, not browser/UAT evidence.

Original evidence inspected: X-14/uat/evidence/C-15-console-e2e/rerun4-1122,
images 66–71; /tmp/claude-502-rerun4-logs/C-15-console-e2e.log.

Regression before app fix:
`pnpm exec vitest run apps/web/src/picker-integration.test.ts`
failed at the authenticated Enter assertion: number of calls 0.

After app fix:
`pnpm exec vitest run apps/web/src/phone.test.ts apps/web/src/picker-integration.test.ts apps/web/src/view-channel.test.ts`
passed: 3 files, 127 tests.

After test-fixture lint correction, picker integration passed: 1 file, 1 test.
`pnpm exec tsc -b` passed.
`pnpm exec eslint apps/web/src/phone.ts apps/web/src/phone.test.ts apps/web/src/picker-integration.test.ts --max-warnings 0` passed after fixture lint corrections.
`pnpm run lint:design` passed: 735 files scanned.

Environment: VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
No browser/DOM tests, UAT or performance runs. No git commands or network.
