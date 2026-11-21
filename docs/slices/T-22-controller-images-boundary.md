# T-22 — Controller image import boundary

## Goal
Keep Wok Kaki controller picture declarations outside host rules so phone preload cannot request a rules module.

## Requirements
PLAT-031 (controller-facing game interface), NET-001 (phones receive only controller needs), with D-355 (cook portraits remain TV assets).

## Acceptance
- Wok Kaki's controller image map is a data-only source-root leaf with no imports.
- Phone image declarations and their transitive imports/re-exports never resolve under `/rules/`.
- The host game uses the same empty declaration map; unknown games still return an empty map.

## Changes
Moved `games/tabao-rush/src/rules/controller-images.ts` to `games/tabao-rush/src/controller-images.ts`, beside the metadata entry. Rabakz demonstrates the root-level phone-safe data pattern; Wok Kaki and Ali Bomb also expose root metadata entries (which re-export rules metadata). The image leaf itself has no imports or re-exports.

Updated the phone loader, host game and existing cook-picker test. Added `apps/web/src/controller-image-declarations.test.ts`: a TypeScript AST walk recursively resolves static imports, dynamic imports and re-exports, rejects rules paths, and rejects nonliteral dynamic imports. It checks the actual source graph rather than the mocked preload dependency. Behaviour assertions cover Wok Kaki and unknown game IDs.

## Validation
Checks ran sequentially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

- Targeted unit tests: 3 files, 19 tests passed (`controller-image-declarations`, `controller-images`, `cook-picker`).
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: failed in unchanged files: `apps/web/src/host.ts:95` (optional boolean passed as boolean) and `apps/web/src/game-setup.test.ts:327` (settings-schema cast).
- ESLint on all five changed TypeScript files: passed with zero warnings.
- Design lint: passed.

Logs: `uat/evidence/T-22-controller-images-boundary/`.

## UAT hand-off
No browser/DOM tests or UAT run, per brief. Integrator should rerun C-09-game-picker and confirm phone requests contain no Wok Kaki rules module. No visual changes.

## Out of scope
Host settings/type fixes, metadata reshaping, gameplay, art, dependencies and shared trackers.

## Close-out
PLAT-031 / NET-001: implementation in `apps/web/src/controller-image-declarations.ts`, `games/tabao-rush/src/controller-images.ts` and `games/tabao-rush/src/rules/game.ts`; regression coverage in `apps/web/src/controller-image-declarations.test.ts`, existing preload and cook-picker tests. Evidence is recorded in `uat/evidence/T-22-controller-images-boundary/REPORT.md`. Review and batch UAT remain with the integrator. No git commands or commits performed, per brief.

## Requests
Integrator to resolve the two workspace typecheck errors in unchanged files and run the batch C-09 UAT. No contract or dependency changes requested.
