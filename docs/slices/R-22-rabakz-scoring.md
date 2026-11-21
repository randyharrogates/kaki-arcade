# R-22 — Rabakz falling worth and wrong-answer cost

Goal: discourage waiting and blind guessing with visible deterministic worth and a wrong-answer cost.

Requirements: RZ-007; preserves RZ-004/005/006/008/009/012/013/016/031/032.
Decision: D-349. Team count work belongs to C-35/R-23.

Acceptance:
- Worth starts at 100; distinct wrong options set the base to 60, 30, then 10.
- The first five seconds are free of deductions; at step 300 (5 s at 60 Hz), the first 10-point deduction applies, then every 300 steps. Deductions use total question steps and floor at half the current base.
- The first correct press freezes worth through the inclusive 15-step tie window, including time boundaries and further wrong presses.
- Each accepted wrong press costs the player 50 and, in teams, their team 50, independently floored at zero. Rejected presses cost nothing. Individual lock-out remains.
- Correct individual awards use the existing combination: (worth + 50 from the third consecutive win) × 2 in final rounds. Wrong costs stay 50 in final rounds.
- Each winning team receives the largest tied team-mate award once. Costs apply per accepted wrong press, including after an unlock.
- TV shows Worth beside question metadata using the existing masked Copy transition, respecting reduced motion. TV and phone reveal deltas are net actual question changes, including costs capped by available score.
- Solo first-answer-only behaviour remains; wrong ends the question with its cost.

## Worked example

All rows are separate examples unless stated. Time is question time; normal-round awards have no streak bonus.

| Marked wrong options | Time | Base | Time deduction | Worth / correct award |
|---|---:|---:|---:|---:|
| 0 | 0 s | 100 | 0 | 100 |
| 0 | 5 s | 100 | 10 | 90 |
| 1 | 10 s | 60 | 20 | 40 |
| 2 | 10 s | 30 | 20 | 15 (half floor) |
| 3 | 5 s | 10 | 10 | 5 (half floor) |

A wrong press from 80 leaves 30, shown as −50; from 20 it leaves 0, shown as −20.
At worth 60, a third consecutive win in the final round earns (60 + 50) × 2 = 220.
Two team-mates tying at worth 60 earn 60 individually and 60 once for their team.
A correct answer just before 5 s freezes 100 for another correct answer just after 5 s in the tie window.

## Batch UAT list

Integrator to run with KAKI_PORT_WEB=5820, KAKI_PORT_SIGNAL=5821, KAKI_PORT_UAT=5822:
1. TV and phones: fresh question Worth 100, no timer; capture 5 s drop and frame strip of mask.
2. Mark three different wrong options; capture each worth drop, seat lock-out, unlock, and half floors.
3. Seed nonzero totals; wrong answer then reveal: TV and own phone show negative actual delta; repeat with total under 50.
4. Correct answers across a worth boundary inside 0.25 s: equal awards; outside window: no award.
5. Third consecutive win and final round: verify (worth + 50) × 2.
6. Team-mate tie: one team award; wrong team press costs 50, floor zero; individual scores remain visible.
7. Solo wrong first answer: immediate reveal, cost, no retry award; correct first answer uses current worth.
8. Reduced motion and long category / final-round / solo-best header: state updates, readable Worth, no overlap at 1920 and 1280.
9. Five-question scoreboard and final shared placings still use resulting totals.

No browser/DOM tests or UAT were run in this round, per brief. Evidence remains pending batch UAT.

## Close-out

Implementation: rules/flow.ts, rules/model.ts, rules/views.ts; host/Screen.tsx and host/view-model.ts.
Automated evidence: targeted rules.test.ts (including conformance), screen.test.ts and public-view-key.test.ts.
Checks (one job at a time, each completed within 15 minutes; VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false):
- Vitest: final rules + host screen run passed 164 tests in 25.30 s, including conformance; public-view-key passed in the initial targeted run (1 additional test).
- TypeScript: pnpm exec tsc -b tsconfig.build.json passed on final files.
- ESLint: all seven changed TypeScript/TSX files passed with --max-warnings 0.
- Design lint: passed, 672 files scanned.
- git diff --check: passed.
Initial test failures in the random-match expectations and negative-zero assertion were corrected; initial typecheck tuple inference and ESLint equality findings were corrected. No thresholds were changed.
No installs, network, commits, or changes outside the allowed paths.

## Requests

None. Batch visual/UAT review remains with the integrator. No Rabakz host allocation/hot-path scanner test was found (the scanner belongs to Wok Kaki host/screen.test.ts); Rabakz host screen and public-view-key tests were selected.
