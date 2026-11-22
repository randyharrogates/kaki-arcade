# C-79 — Second pointer on the same option

## Goal

Emit one choice per fresh pointer on a discrete option, even while another finger owns it.

Requirements: **CTRL-001, CTRL-003, PLAT-030**.

## Acceptance

- Two overlapping pointers on one option produce two choices.
- A duplicate down from an active pointer produces no additional choice.
- Release, cancellation and lost capture clear ownership without extra choices; the last owner releases feedback.
- Held buttons retain shared ownership and pointerdown recovery semantics.
- Games retain authority to reject subsequent choices.

## Implementation and diff

- `packages/controller-kit/src/button-input.ts`: opt-in discrete routing emits a press for each new owner; last-owner release is unchanged. The discrete binding ignores duplicate active-pointer downs. Default held routing and its recovery path are unchanged.
- `packages/controller-kit/src/layout-renderer.ts`: non-held targets opt into discrete routing (options and grid cells); held targets keep the default.
- `packages/controller-kit/src/buttons.test.ts`: non-DOM regressions cover overlapping owners, duplicate downs, release/cancel/lost-capture, re-press and cleanup. Existing held-button and C-54 recovery tests remain.
- `packages/controller-kit/src/layout-renderer.test.ts`: non-DOM production-wiring regressions for both options and grid cells assert exactly two choose outputs, no duplicate output, and last-owner feedback release.

Rabakz needs no game change: `games/rabakz/src/rules/flow.ts` rejects an answer when `player.pick !== null`. The existing `RZ-004 accepts an answer late without a visible countdown and never changes it` test supplies two answers in the same step and asserts that the first remains. The router contains no game-specific restriction.

Read X-08 round 19 and round 20's “Five lost soak30f inputs”. This fixes the separately confirmed router fault; it does not establish a cause or fix for those five losses.

## Validation and evidence

Logs: `uat/evidence/C-79-option-second-pointer/`.

- Targeted Vitest: `buttons.test.ts`, `layout-renderer.test.ts`, and the brief-requested Rabakz `rules.test.ts`; **3 files / 121 tests passed**, recorded in `tests.txt`. Every Vitest invocation uses `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
- Both type-checks passed: `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`.
- ESLint passed on all four changed TypeScript files, with zero warnings.
- Design lint passed (752 files scanned).

## UAT script / integrator hand-off

Integrator to run these existing DOM files (none run here):

- `apps/web/src/session-adapter.controller-lock-swap.dom.test.ts`
- `apps/web/src/rabakz-phone.dom.test.ts`
- `apps/web/src/phone-controller-resize.dom.test.ts`

In a browser, hold one Rabakz answer or Ali Bomb grid cell with pointer 1, press the same visible target with secondary pointer 2, and inspect two choose outputs. Duplicate pointer 2 down must add none. Lift pointer 1, cancel pointer 2, and confirm feedback clears without further output. Rabakz must retain its first accepted answer. Check ordinary held faces still send one press and release only after their last owner leaves. Capture phone evidence for integration review.

## Out of scope

Transport/host-entry soak losses, game rules, layout styling, shared trackers, dependencies and performance budgets.

## Close-out

Implementation ready for independent review; all requested local checks passed. Browser/UAT acceptance remains with the integrator. No git commands, commits, DOM tests, UAT/perf runs, installs or network used.

## Requests

Run the listed DOM tests and browser scenario during integration; record visual evidence and update shared trackers there. No contract or dependency changes requested.

## Integrator change at merge
The brief asked that a repeated pointerdown from an already active pointer give no choice. That would undo the C-54 lost-up recovery: a mouse or pen always uses one pointer id, so after a single lost up every later tap on an option would be dropped. The guard was removed: a repeated down without an up is a fresh tap (one choose), and the tests now say so. Router-level routing of the same pointer to the same target stays idempotent.
