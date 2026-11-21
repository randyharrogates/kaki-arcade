# T-21 round 7 checks

Requirements: TR-001, TR-058.

All requested checks executed serially with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

- pnpm exec vitest run games/tabao-rush/host/text.test.ts — PASS, 17 tests.
- pnpm exec tsc -b — PASS.
- pnpm exec eslint games/tabao-rush/host/text.ts games/tabao-rush/host/text.test.ts games/tabao-rush/host/text.dom.test.ts --max-warnings 0 — PASS.
- pnpm run lint:design — PASS, 729 files.
- Additional static TypeScript parsing of both generated inline DOM scripts — PASS;
  scripts were not executed and no browser was launched.

The all-dish unit regression checks both stage scales with wider metrics than the
existing font fixture and verifies the Char kway teow maxWidth fallback explicitly.
The DOM test awaits the same display-stack load as screen.ts; no bundled display
webfont exists in the checked-in host code. Browser metric and visual validation
remain with the integrator.

No git commands, DOM/browser tests, pnpm uat or network operations ran.
