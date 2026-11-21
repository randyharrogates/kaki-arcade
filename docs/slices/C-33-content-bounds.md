# C-33 — Games report content bounds

Goal: preserve room-code placement while each game owns its visible content measurement.

Requirement ID: PLAT-034.

Acceptance: every host screen receives the contentBounds callback, games register after rendering/preparation and on layout transitions, and the shell measures once after the slow fade on a screen, viewport or provider change. No provider gives the compact fallback. Unmount withdraws the provider; outgoing cleanup cannot clear its replacement. No game selectors or measurement events remain in shell production code. No frame performs measurement or registration.

Files changed:

- packages/ui/src/board.ts, board.test.ts, index.ts: exported client-to-board conversion and size/letterbox coverage.
- apps/web/src/session-adapter.ts, host-game-screen.tsx and its test: contract forwarding to component and mounted screens and cleanup.
- apps/web/src/room-code-measure.ts and its test, room-code.tsx: provider store, replacement notification, settled placement and compact fallback.
- apps/web/src/room-code-measure.fixture.ts removed: selector fixtures now belong to game tests.
- apps/web/src/room-code.dom.test.ts: fixture registers the Rabakz provider; existing assertions unchanged.
- games/rabakz/host/Screen.tsx, games/peek-poker/host/Screen.tsx and console.ts, games/tabao-rush/host/screen.ts: provider registration and withdrawal.
- Each game's host/content-bounds.ts and content-bounds.test.ts, plus apps/web/src/room-code-{rabakz,peek-poker,tabao-rush}.dom.test.ts: game-owned selectors, exclusions, board conversion and equivalence coverage; Wok Kaki also owns raster bounds and picker suppression.

Tests: per-game unit fixtures cover every legacy selector, outgoing/hidden exclusions and zero-sized content. Wok Kaki compares raster child filtering, the full floor and diagnostic line with the old calculation and verifies picker suppression. Each game has a DOM comparison against its frozen legacy selector calculation at 1920 × 1080, 1280 × 720 and letterboxed 1600 × 1200. The existing chip DOM assertions are unchanged. The shell source regression test rejects game selectors and both retired measurement events.

Checks (2026-11-20): run sequentially with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, with a 15-minute limit per command.

- Broad Vitest: apps/web, packages/ui, games/rabakz, games/peek-poker and games/tabao-rush, with --maxWorkers=2 and exclusions **/*.dom.test.ts, **/layout-fixtures* and **/team-polish*. Completed in 494.60 seconds: 150 files / 1,709 tests passed; one new source-scan test failed because it included the existing bounds data fixture's legacy class labels. Fixed the scan to exclude test fixtures as well as tests. Earlier silent attempts were interrupted below the time limit.
- Affected Vitest rerun after that fix: six files / 30 tests passed in 825 ms, including all new provider/conversion/store tests and the screen forwarding tests. The broad suite was not rerun after this test-only correction.
- pnpm exec tsc -b tsconfig.build.json: passed on final code. Initially exposed that game packages cannot import Vite; moved DOM bundling tests to apps/web without adding dependencies.
- ESLint on every changed TypeScript/TSX file: passed with no warnings on final code. Removed unused imports and corrected test-name interpolation found in the first pass.
- pnpm lint:design: passed, 615 files scanned, on final code.
- git diff --check: passed.
- DOM/browser tests: written but not run, per brief; integrator runs them. No pnpm verify, browser/UAT or performance-browser run was attempted.

Close-out: implementation prepared for independent review; no commit, network, install, UAT or browser execution authorised in this round.

Requests: integrator to run the written DOM equivalence tests and existing room-code DOM suite, review the slice and perform batch UAT.

## Round 1b — review 1 should-fixes (PLAT-034)

- Froze Rabakz and Ali Bomb's own legacy selector lists in their unit tests. Queries must equal the complete frozen list and membership uses whole selector entries, so dropping a selector fails independently of the provider's exported list. Their DOM tests additionally query real fixture elements for every frozen selector.
- Wrapped DOM fixtures in the real game root (`.rz-viewport` or a mount div), passed that root to the provider, and placed matching content outside it. Removed the two ineffective hidden-state loops; retained Wok Kaki's meaningful picker/tutorial combinations.
- Added provider-to-`adaptiveCorner` coverage: occupied top-right selects full bottom-right, with no intersection. Added the permitted measurement-key subscription test: one active registration increments once; outgoing, disposed and late registrations do not increment it.
- Memoised Rabakz's bounds identity using the fit cache's stable boxes/options and the picture/font values. Imported its contract type from `@kaki/platform`.
- Added Ali Bomb's destroyed check after preparation awaits readiness, and compared phase/round directly when deciding registration.
- Made the unguarded registration function private and routed unit/DOM fixtures through guarded registration. A source scan confirmed neither Ali Bomb nor Wok Kaki assigns `.rz-old` or `.rz-block-old`; removed those exclusions from their providers. Removed all three no-op global cleanup hooks.

Checks (2026-11-20): sequential only, with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a 15-minute cutoff per command. The full requested Vitest areas exclude every `*.dom.test.ts`, `layout-fixtures*` and `team-polish*` browser test. DOM tests are written only and are deliberately not executed in this round.

- Full requested Vitest set: passed, 151 files / 1,712 tests, 495.65 seconds.
- TypeScript build (`pnpm exec tsc -b tsconfig.build.json`): passed, including a repeat after the DOM guard correction.
- ESLint: first pass caught three non-null assertions in DOM fixtures; replaced with explicit missing-root guards. Final rerun passed with no warnings.
- Design lint: passed, 615 files scanned.
- `git diff --check`: passed.

Close-out: changes remain uncommitted for the integrator's review. No installs, network, browser/UAT execution, tracker/contract/architecture/lockfile edits or commits.

Requests: integrator to review Round 1b and run the updated DOM tests and batch UAT. The integrator reported all four room-code DOM files passing at 58b0dd77 before this round.
