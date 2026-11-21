# T-21 round 4 checks

Environment: VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
Checks ran sequentially. No git, DOM/browser tests or pnpm uat ran.

- Targeted unit run: station-art.test.ts, station-cue.test.ts, text.test.ts,
  screen.test.ts and assets.test.ts — 5 files, 106 tests passed.
  Initial failures identified outdated asset mocks (no animations map), an incorrect
  measured-font expectation, missing reduced-smoke validation ordering, and top/bottom
  progress bars touching labels. Corrected these and reran the targeted files successfully.
- pnpm exec tsc -b — passed, including after the final fixture correction.
- ESLint on all changed TypeScript/JavaScript files — passed after style corrections.
- pnpm run lint:design — passed, 729 files scanned.

Files changed:
- games/tabao-rush/host/panels.ts
- games/tabao-rush/host/station-cue.ts and station-cue.test.ts
- games/tabao-rush/host/station-art.ts and station-art.test.ts
- games/tabao-rush/host/text.ts, text.test.ts and text.dom.test.ts
- games/tabao-rush/host/view-model.ts
- games/tabao-rush/host/screen.test.ts (asset mocks and requirement claim)
- games/tabao-rush/dev/renderer.fixture.ts
- uat/slices/T-07-tv-renderer.mjs
- docs/slices/T-21-station-step-art.md
- this evidence report

UAT additions are unexecuted: versus cards at 1920/1280 (Chicken rice, Char kway teow,
Kaya toast set), reduced burning smoke, and a right-column burning bin cue in the versus
arena. The full co-op kitchen has only a dish rack/extinguisher in its right column, so
that shot uses the arena rather than changing baked fixture bodies. The fixture fails
explicitly if the expected right-column bin is absent.

Visual review and review-1 re-shoots 03/07 remain with the integrator. Item 5 depth is
unchanged because smoke/cue share one container and readability was not visually assessed.
