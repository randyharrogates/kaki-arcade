# C-44 — Settings focus across setup loading

Requirements: PLAT-020, PLAT-025, PLAT-006. Direction: D-355.

## Changes

After the leader moves focus, settings row changes reconcile the focused item by field id or Teams/Start/Back identity. Until that first move, the default remains row 0, so loading completion focuses the first loaded field. Inserting settings above Start or Back preserves that action. Reordering fields preserves the field; removing the focused field falls back to Teams, or Start when Teams is absent. Structural row changes close any open option list; ordinary value edits retain it.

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

## Round 2 — Default focus after loading

The integrator reported that preserving the untouched loading default (Teams) broke the existing Rabakz DOM flow. The host now tracks focus movement explicitly: any row or option focus change marks it as moved, and expanding a tile resets the flag. Until movement, view reconciliation places focus at row 0 with no open options. Once moved, identity reconciliation remains active through loading and later schema revisions, including when focus returns to row 0.

Unit coverage now asserts default focus → first loaded field, Down/Circle → the second field's option list, and reset after leaving and expanding again. Existing loading Start/Back tests still assert identity retention and subsequent Circle actions. The later schema replacement test now moves from the restored first-field default before opening its option list.

Round-2 checks ran one at a time with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

- Targeted Vitest: game-setup.test.ts and host.test.ts — 2 files, 69 tests passed.
- pnpm exec tsc -b — passed.
- ESLint: host.ts and game-setup.test.ts, --max-warnings 0 — passed.
- pnpm run lint:design — passed, 727 files scanned.

### Close-out

Round-2 implementation and authorised checks complete. The DOM test was neither edited nor run. No git commands, browser tests, UAT, installs or network used. Evidence: uat/evidence/C-44-settings-focus-load/round-2-checks.txt.

### Requests

Integrator to rerun the existing DOM test as written, including the Rabakz Down/Enter assertion. Browser/DOM validation remains with the integrator.

## Round 3 — Fresh setup entries and accepted actions

`openSetup` now resets the interaction flag and starts without prior settings/Teams row descriptions whenever the incoming view is not a choice screen. Rebuilding an existing choice screen still retains its row descriptions for identity reconciliation. Accepted settings actions or changes also mark interaction, even when focus does not move: Teams toggles and a disabled Start attempt retain their item through loading. Removed the redundant ArrowUp test loop and extra CSS blank line.

Host regression tests in game-setup.test.ts cover moving to Start and re-entering through results/continueResults, Play again, returnToSetup and a rejected start for all three game entries. Each asserts first-field focus `{ row: 0, option: null }` with fields present. Additional tests cover Circle/Left/Right on loading Teams and Circle on Ali Bomb's loading Start without a preceding move.

Checks ran sequentially with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

- Targeted Vitest: game-setup.test.ts and host.test.ts — 2 files, 85 tests passed.
- pnpm exec tsc -b — passed.
- ESLint: host.ts and game-setup.test.ts, --max-warnings 0 — passed.
- pnpm run lint:design — passed, 727 files scanned.

### Close-out

PLAT-020, PLAT-025, PLAT-006: implementation in apps/web/src/host.ts and apps/web/src/game-setup.css; regression coverage in apps/web/src/game-setup.test.ts. Evidence: uat/evidence/C-44-settings-focus-load/round-3-checks.txt. No git commands, browser/DOM tests, UAT, installs, network or full verify run. Review remains with the integrator.

### Requests

Integrator to review and perform browser/DOM validation. The round-2 evidence and stray A-12 folder were left for the integrator as instructed.
