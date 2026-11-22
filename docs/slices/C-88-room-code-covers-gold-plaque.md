# C-88 — Room code clears the future gold-order plaque

Requirements: TR-058, PLAT-034, PLAT-002.

Goal: place the versus room code clear of the full gold plaque before the round, retaining its fixed position when gold appears.

## Cause

C-71 reserved the future order rows, clock and team chips, but omitted the gold-order plaque. The plaque was hidden when the code was placed. The chosen top-band position therefore occupied space the plaque needed about 30 seconds later. The code correctly stayed still, leaving the later plaque obscured.

Inspected the supplied `56-host-failure.png` and `55-strip-tv-gold-order-offer-shared-pantry-and-clock.jpg` under X-14's `rerun10-1122` evidence: the code obscures the left portion of the plaque throughout the strip.

## Change and acceptance

- `host/content-bounds.ts` reserves the renderer's shared `GOLD_BOX` before gold exists, with `space[21]` clearance on every side. The complete fixed raster is 234×89 at (843,55); its padded reservation is (822,34,276,131). Text content and full/half asset detail do not change that region.
- `host/screen.ts` enables that reservation for versus levels authored with a gold-order twist, independently of the current gold dish. Non-gold arenas, co-op and tutorial retain their previous reservations.
- The existing D-410 placement search chooses the next permitted free position. No plaque/code sizing, visibility, mid-round positioning or shared platform logic changes.
- The non-DOM `host/content-bounds.test.ts` regression checks the complete reservation list, non-gold/co-op behaviour and successful compact placement with at least 21 px plaque clearance.
- Extended `host/room-code-versus.dom.test.ts` (integrator only) to cover all three arenas, 2/3/4/8 players, both full/half details, and 1920×1080, 1280×720, 3840×2160 (72 cases). In every gold-capable arena, offer the full Chicken rice plaque after measuring the initial code, assert the actual Pixi plaque is full size and separated by at least 21 scaled pixels (therefore zero intersection), then require the code bounds to remain identical. Retains team-chip and all future-order checks. Screenshots include detail in their filenames. Reduced motion settles the actual plaque for measurement.

Out of scope: game rules, shared placement policy, visual redesign and unrelated faults. No separate app fault found.

## Verification

With `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` on commands and `VITEST_MAX_WORKERS=2` on Vitest:

- `pnpm exec vitest run games/tabao-rush/host/content-bounds.test.ts games/tabao-rush/host/screen.test.ts`: 44 tests passed; no DOM tests executed.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed after correcting the optional `twists` check caught by its initial run.
- ESLint on the four changed TypeScript files, `--max-warnings 0`: passed.
- `pnpm run lint:design`: passed (759 files).

## Close-out

Implementation and permitted checks complete in the supplied C-88 worktree. No git commands, commits, installs, network, DOM tests, UAT or performance runs. Browser/visual acceptance remains with the integrator. Evidence report: `uat/evidence/C-88-room-code-covers-gold-plaque/REPORT.md`.

## Requests

Integrator: run `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 KAKI_EVIDENCE_DIR=uat/evidence/C-88-room-code-covers-gold-plaque/browser pnpm exec vitest run games/tabao-rush/host/room-code-versus.dom.test.ts`, inspect the resulting full/half screenshots and rerun the reported gold-offer scenario. The changed DOM file is `games/tabao-rush/host/room-code-versus.dom.test.ts`. Review, git operations and shared tracker close-out remain with the integrator.
