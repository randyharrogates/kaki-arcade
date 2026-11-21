# T-21 round 3 checks

Environment: VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
Checks executed sequentially; no git or browser/DOM tests/UAT.

- Initial screen + station-cue unit run: 31 passed, 1 failed; allocation guard caught
  round-2 station-art's known-status array. Replaced with direct comparisons.
- vitest run games/tabao-rush/host/screen.test.ts games/tabao-rush/host/station-cue.test.ts
  games/tabao-rush/host/station-art.test.ts: 3 files, 46 tests passed.
- pnpm exec tsc -b: passed.
- Changed-file ESLint (screen.ts, screen.test.ts, station-art.ts,
  uat/slices/T-07-tv-renderer.mjs): passed, zero warnings.
- pnpm run lint:design: passed, 729 files.

Read-only visual inspection: integrator's T-07-tv-renderer/t21-r2/36-strip-done.jpg.
New browser evidence is pending integrator UAT. Unit regression confirms the packed
plaque's container pulse and reduced-motion suppression; no runtime pulse change required.
