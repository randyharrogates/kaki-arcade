# C-44 — Settings focus across setup loading

Requirements: PLAT-020, PLAT-025, PLAT-006. Direction: D-355.

## Changes

Settings row changes now reconcile the focused item by field id or Teams/Start/Back identity. Inserting settings above Start or Back preserves that action. Reordering fields preserves the field; removing the focused field falls back to Teams, or Start when Teams is absent. Structural row changes close any open option list; ordinary value edits retain it.

The host reconciles centrally in updateSettingsView, including loading completion/failure and room-driven refreshes. openSetup retains the previous row description until reconciliation and closes options before rebuilding. A field that disappears during a loading revision safely falls back to Teams/Start rather than selecting a different field when loading completes. Team count and player marker changes affect the separate teams screen, rather than settings choice rows. reconcileSettings changes values, with fields derived from the schema and reconciled in the same update.

Start retains its existing loading/validation guard and aria-disabled state. Disabled mirror rows now use the existing panel secondary text token.

## Validation

All commands used VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, sequentially.

- Targeted Vitest: tv-selection.test.ts, game-setup.test.ts, host.test.ts — 3 files, 74 tests passed.
- pnpm exec tsc -b — passed.
- ESLint on changed TypeScript files — passed after fixing a test loop style violation.
- pnpm run lint:design — passed, 727 files scanned.

Regression coverage exercises Circle on disabled loading Start, Start/Back focus after four fields arrive, Circle starting/returning afterwards, later schema replacement while a multi option list is open, reordered/removed fields, and Teams row removal. Existing leader/stale revision and settings validation coverage also passes.

## Close-out

Implementation and requested non-DOM checks complete. No git commands, installs, network, browser/DOM tests, UAT, or full verify run. No commit made, per the round brief. Validation summary: uat/evidence/C-44-settings-focus-load/checks.txt.

## Requests

Integrator to review and run browser UAT, including disabled Start appearance, asynchronous Start/Back focus retention and subsequent Circle actions. No browser rendering was verified in this round.
