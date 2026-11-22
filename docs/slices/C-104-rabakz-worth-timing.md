# C-104 — Rabakz worth timing

## Goal and requirements

Fix RZ-007 time deductions to match D-349 and D-351: the first deduction is at 10 s, and an untouched question is worth 70 at 20 s. Preserve RZ-006's 0.25 s tie window and RZ-012 team awards.

## Acceptance

- Worth at steps 0, 299, 300, 599, 600, 900 and 1200 (0, approximately 4.98, 5, approximately 9.98, 10, 15 and 20 s) matches each current elimination step.
- Expected rows: 100 → [100,100,100,100,90,80,70]; 60 → [60,60,60,60,50,40,30]; 30 → [30,30,30,30,20,15,15]; 10 → [10,10,10,10,5,5,5]. At 35 s each step is at its half floor.
- Correct answers freeze that worth, award it individually and once to their team, and preserve it through reveal.
- Existing exact tie-window admission checks still pass.

## Implementation and audit

`games/rabakz/src/rules/flow.ts` deducts `10 * max(0, floor(elapsed / secondsToSteps(5)) - 1)` from the current wrong-option base, keeping its half floor. No simulation inputs or tie-window logic changed.

Audited all worth references in Rabakz, apps/web and packages. `stepWorth`, `firstWorth`, reveal scoring and `teamAwards` all use `worth()`. `rules/views.ts` publishes live worth during questions and frozen worth during reveal; phone points use `player.gained`. `host/view-model.ts` forwards `view.worth` to `host/Screen.tsx`'s worth chip and forwards awarded points to reveal. No duplicated worth formula was found or renderer change needed.

## Corrected existing tests (D-351)

All are in `games/rabakz/src/rules/rules.test.ts`.

- `each elimination step has independent time deductions and a half floor`: replaced with explicit D-351 worth tables and award tests. Old deductions at 5, approximately 9.98 and 10 s were 10/10/20; now 0/0/10. At approximately 29.98 s the old deduction fixture was 50; D-351 requires 40 (untouched worth 50 → 60). Expanded explicit rows exercise 15 s, D-351's 20 s example and every half floor.
- `freezes worth across a time boundary and later elimination inside the tie window`: moved initial elapsed 298 → 598 steps, crossing the actual first deduction at 10 s rather than 5 s. Award expectations remain [100,100].
- `publishes live worth while scoring frozen worth and uses start-of-step wrong marks`: moved initial elapsed 298 → 598 steps. The old assertion of live 90 at 5 s would now be 100 under D-351; the test still asserts live 90 and frozen 100 at the actual 10 s drop. The same-step wrong-mark assertion remains unchanged.

## Validation

Environment: `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` for Vitest; dependency verification disabled for pnpm checks.

- `pnpm exec vitest run games/rabakz/src --exclude '**/*.dom.test.ts'`: 14 files, 197 tests passed, including unchanged RZ-006 boundary tests and deterministic replay.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on flow.ts and rules.test.ts with `--max-warnings 0`: passed.
- `pnpm run lint:design`: passed (768 files).

The initial quoted glob filter selected no tests; the directory-filter run above selected all requested non-DOM source tests. An initial TypeScript check caught a mutable inference in the new test fixture; an explicit State annotation fixed it and both requested typechecks then passed.

## UAT script

Integrator: leave an untouched question open through 5, 10, 15 and 20 s; capture the TV chip at 100, 90, 80 and 70 respectively. Answer correctly at a boundary and confirm reveal and phone gained points match; repeat with wrong options marked. Browser UAT and performance runs are deferred to the integrator as requested.

## Out of scope

UI layout, game contracts, specs, shared trackers, dependencies, full workspace verification, DOM tests, UAT and performance runs.

## Close-out

RZ-007: flow.ts worth timing; rules.test.ts explicit worth tables, award tables, boundary freeze and live/frozen checks. RZ-006: existing exact 15-step and host receive-time checks pass. RZ-012: new timing award tests include team scoring. Automated results above; no screenshots collected. Review and visual UAT remain with Claude. No git commands, commits or pushes performed.

## Requests

None.
