# T-21 round 10 checks

Requirements: TR-001, TR-058. All commands ran individually with
VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.

- `pnpm exec vitest run games/tabao-rush/host/text.test.ts`: PASS, 25 tests.
- `pnpm exec vitest run games/tabao-rush/host/screen.test.ts`: PASS, 23 tests.
- `pnpm exec tsc -b`: PASS on final code, including uat/slices.
- `pnpm exec eslint games/tabao-rush/host/text.ts games/tabao-rush/host/text.test.ts games/tabao-rush/host/panels.ts games/tabao-rush/dev/renderer.fixture.ts uat/slices/T-07-tv-renderer.mjs --max-warnings 0`: PASS on final code.
- `pnpm run lint:design`: PASS, 729 files.

The fixture selects Kopi / teh (drinks + cup), the widest title measured in the
loaded display font at 21 px, and Kaya toast set. Existing 1920/1280 versus shots
are retained. Stored glyph advances rank Char kway teow widest at 150.765625 px.
No browser/UAT was run and no visual acceptance is claimed. Integrator review
of shots 105/106 remains pending. No git commands ran.
