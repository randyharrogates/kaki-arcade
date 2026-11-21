# T-21 round 9 check evidence

D-386; TR-001, TR-058. Checks run sequentially with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.

- Targeted Vitest: text.test.ts and assets.test.ts — 2 files, 40 tests passed.
  Initial run exposed three stale mock-width assertions; canvas stubs were fixed
  to respect fillText maxWidth, then the targeted run passed.
- pnpm exec tsc -b — exit 0.
- ESLint --max-warnings 0: assets.ts, assets.test.ts, panels.ts, text.ts,
  text.test.ts — exit 0.
- pnpm run lint:design — exit 0, 729 files scanned.

No browser/DOM tests or UAT ran. Visual review remains with the integrator.
