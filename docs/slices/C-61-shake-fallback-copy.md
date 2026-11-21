# C-61 — Shake fallback copy

## Goal

Name the actual fallback button in the phone's motion status (CTRL-007, TR-020; D-340).

## Acceptance

- A refused/unavailable shake names its configured fallback face: ○ Circle, × Cross,
  □ Square or △ Triangle when no visible action label is supplied.
- A visible layout button on that face supplies its action label, e.g.
  `Shake off. Use the ○ Act button.` Hidden buttons cannot supply another player's label.
- Tilt keeps `Tilt off. Use the buttons.` Active and starting copy stay as before.

## Implementation

`packages/controller-kit/src/motion-parts.ts` resolves the fallback from the shake part's
`button` and the current visible layout. A non-empty button label replaces the shape name
beside the symbol; absent/blank labels use the shape name. Existing shoulder fallbacks also
retain meaningful names (or their visible action label).

`packages/controller-kit/src/motion-parts.test.ts` updates the old expectation and covers all
four labelled/unlabelled/blank-label faces, unrelated buttons, audience filtering and changed
layout labels. Existing tests cover tilt, active/starting states and permission steps.

## UAT script and affected slices

Integrator rerun: T-08-controller (failure reported in rerun5-1122): decline motion, check
`Shake off. Use the ○ Act button.` against the actual Circle/Act face and confirm the fallback
still works. Inspect the status row in landscape and portrait for clipping.

K-06-motion-parts / K-07 real-phone permission coverage: check refused/unavailable shake
against the configured face and visible action label; keep the existing tilt expectation.
`docs/slices/K-06-motion-parts.md` Round 3 still records the obsolete literal; this historical
slice is outside C-61's edit lane. No executable UAT expectation of the old literal was found
under `uat/` (excluding evidence). No UAT files or evidence were edited or generated.

## Out of scope

Motion behaviour, placement, styling, game layouts, contracts and shared trackers.

## Validation

Checks run one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Targeted Vitest: 16 tests passed in `motion-parts.test.ts`.
- `pnpm exec tsc -b`: passed after the explicit shake type guard correction.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the two changed TypeScript files: passed, zero warnings.
- Design lint: passed (742 files scanned).

The initial build type-check caught insufficient union narrowing; the explicit shake guard
corrects it. Targeted tests were rerun after that correction. No browser/DOM tests, full verify,
UAT, performance runs, installs, network or git commands were run.

## Close-out

CTRL-007 and TR-020: fallback status copy implemented in `motion-parts.ts`, covered by
`motion-parts.test.ts`. Automated checks as above; visual UAT and independent review remain
with the integrator. No commit made, per the round's no-git instruction.

## Requests

Integrator: rerun the affected motion refusal UAT and inspect the status row; reconcile the
K-06 historical copy expectation if that slice note is maintained as a current reference.
