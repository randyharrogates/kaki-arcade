# C-37c — C-37b review 4 follow-ups

Requirements: PLAT-020, PLAT-022, PLAT-023, PLAT-025. Decisions: D-376, D-377.
Scope: apps/web and this note. Implements review 4 should-fix items 1, 2, 4, 5 and 6.

| Item | Change (file:line) | Test / validation |
| --- | --- | --- |
| 1. Dead dimmed state | `apps/web/src/phone-route.tsx:214` removes the constant attribute; `apps/web/src/phone.css:217` removes the dead dimming and outline rules and comment. Host seat-card dimming is untouched. | `phone-setup.dom.test.ts:55`, `:60`, `:66` and `phone-coverage.dom.test.ts:218` now assert no inert attribute and computed opacity 1. Updated only; not run in this round. |
| 2. Watch the TV in play | `apps/web/src/menu-controller.ts:63` restricts the heading to a non-leader on a recognised scoreboard remote; `phone-route.tsx:211` uses it without changing board 4 header structure, portals or gameplay CSS. | `menu-controller.test.ts:158` covers scoreboard follower and leader; `:177` covers an unrelated empty audience-filtered layout. |
| 3. Stable controller layout | `apps/web/src/menu-controller.ts:68` returns the original layout when all controls are visible. `phone-route.tsx:179` memoises on layout, leader, menu classification, phase and team screen; `:181` also memoises header-control removal so the LayoutEngine receives stable identity on unrelated view updates. | `menu-controller.test.ts:68` and `:176` restore identity assertions for layouts with nothing filtered; audience-filter tests remain. Route memo dependencies reviewed against controllerLayout inputs. |
| 4. PickerHeading ownership and Unicode | `apps/web/src/picker-route.tsx:139` stores fitted text in Preact state, measures the source text and renders through Preact at `:173`. `selection-hints.ts:15` trims an Array.from code-point array. | `selection-hints.test.ts:26` covers no separator and a width that empties the name; `:32` covers a trailing emoji. Existing full-fit and action-suffix assertions remain. |
| 5. Ring corners | `apps/web/src/tv-selection.css:1` grows the radius by the tokenised 5 px offset. | `tv-selection-focus.test.ts` passes its geometry/motion checks; design lint passes. Corner appearance awaits batch UAT. |
| 6. Handoff | This note records changes, checks and outstanding visual evidence. | Batch-UAT checklist below. |

## Checks

All commands used `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, one check at a time.

- `pnpm exec vitest run apps/web/src/menu-controller.test.ts`: pass, 10 tests.
- `pnpm exec vitest run apps/web/src/selection-hints.test.ts`: pass, 4 tests.
- `pnpm exec vitest run apps/web/src/phone-message.test.ts`: pass, 5 tests.
- `pnpm exec vitest run apps/web/src/tv-selection-focus.test.ts`: pass, 3 tests.
- `pnpm exec tsc -b tsconfig.build.json`: pass. Initial run caught a test fixture typed as never; corrected to PhoneView and rerun successfully.
- ESLint on all eight changed TypeScript/TSX files, including the two DOM test files, with `--max-warnings 0`: pass. Initial run caught an optional-chain simplification; corrected. CSS has no ESLint configuration and is covered by design lint.
- `pnpm run lint:design`: pass, 724 files scanned.

No DOM/browser tests (including layout-fixtures), full verify, installs, git commands,
commits or network operations were run.

## Batch UAT — pending

Capture and inspect portrait **390 × 844** screenshots of:

- Paused phone: leader.
- Paused phone: non-leader.
- Picker phone: leader.
- Start phone: leader.
- Rabakz scoreboard phone: leader, showing the remote rather than the rotate prompt.

Also capture and inspect a focused TV player marker: the ring must sit outside the
marker border, with corners following the marker curve and no hairline gap.
Check the non-leader scoreboard heading and unchanged board 4 gameplay header during
this batch. Save evidence under `uat/evidence/C-37c-follow-ups/` when batch UAT runs.
No screenshots were captured or visually verified in this round, per the brief.

## Close-out

All requested code and DOM assertion updates are implemented. Targeted non-DOM tests,
build typecheck, changed-file ESLint and design lint pass. Visual acceptance remains
with the integrator's batch UAT; this note does not claim those screens have been seen.

## Requests

Integrator: run and inspect the batch-UAT checklist above, review the implementation,
and handle tracker updates and any commit/merge outside this round's restricted scope.
