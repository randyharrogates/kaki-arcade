# R-22 — Rabakz worth, wrong-answer costs and question clock

Goal: discourage waiting and blind guessing with visible deterministic worth and a wrong-answer cost.

Requirements: RZ-004/006/007/031; preserves RZ-005/008/009/012/013/016/032 and PLAT-006/CTRL-002 phone setup and layout behaviour.
Decisions: D-349, D-351. Team count work belongs to C-35/R-23.

Acceptance:
- Worth starts at 100; distinct wrong options set the base to 60, 30, then 10.
- The first five seconds are free of deductions; at step 300 (5 s at 60 Hz), the first 10-point deduction applies, then every 300 steps. Deductions use total question steps and floor at half the current base.
- The first correct press freezes worth through the inclusive 15-step tie window, including time boundaries and further wrong presses.
- Each accepted wrong press costs the player 50 and, in teams, their team 50, independently floored at zero. Rejected presses cost nothing. Individual lock-out remains.
- Correct individual awards use the existing combination: (worth + 50 from the third consecutive win) × 2 in final rounds. Wrong costs stay 50 in final rounds.
- Each winning team receives the largest tied team-mate award once. Costs apply per accepted wrong press, including after an unlock.
- TV shows Worth in its own token chip beside question metadata using the existing masked Copy transition, respecting reduced motion. Header metadata is measured in the fit model. TV and phone reveal deltas are net actual question changes, including costs capped by available score.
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
1. TV and phones: fresh question Worth 100 and full timer bar; capture linear emptying, the last 5 seconds and the worth mask.
2. Mark three different wrong options; capture each worth drop, seat lock-out, unlock, and half floors.
3. Seed nonzero totals; wrong answer then reveal: TV and own phone show negative actual delta; repeat with total under 50.
4. Correct answers across a worth boundary inside 0.25 s: equal awards; outside window: no award.
5. Third consecutive win and final round: verify (worth + 50) × 2.
6. Team-mate tie: one team award; wrong team press costs 50, floor zero; individual scores remain visible.
7. Solo wrong first answer: immediate reveal, cost, no retry award; correct first answer uses current worth.
8. Reduced motion and long category / final-round / solo-best header: state updates, readable Worth, no overlap at 1920 and 1280.
9. Five-question scoreboard: negative player and team deltas use a true minus; final shared placings use resulting totals.
10. Settings screen: 15, 20 (default), 30 seconds; all four fields plus Teams and footer fit 844 × 390 and 390 × 844 with 55 px targets.
11. Time-out: no winner or award, accepted costs stand, other streaks survive; a correct answer before the deadline keeps its tie window, but a later arrival cannot win. Announcement and reveal do not run the clock.
12. Reduced motion: TV and phone bars step once per second, last-5 numbers remain readable; no flash or shake.

No browser/DOM tests or UAT were run in this round, per brief. Evidence remains pending batch UAT.

## Round 2 implementation

- Time per question is a fourth settings row, including solo: 15 / 20 / 30 seconds, default 20. At 60 Hz these are 900 / 1,200 / 1,800 steps. The limit starts with the question; wrong answers do not reset it. Final announcements and reveals run their own phase clocks.
- Timeout reveals with no winner; existing correct presses retain the inclusive 15-step tie window, but arrivals after the deadline are rejected. Costs already paid remain, and a no-winner reveal preserves other streaks. Leader skip remains.
- Public view carries remaining and total steps. During question it publishes live worth, ignoring the frozen first worth; scoring and reveal retain the frozen value. Same-step awards use wrong options marked at the **start of the step**, matching disabled options.
- Team changes accumulate actual floored costs plus the largest tied award once. Red starting at 100 and losing to Blue after a wrong press ends at 50, with **−50** and a 100 → 50 count-up. A team at 20 pays only 20 and stops at 0.
- One signed formatter handles player/team scoreboard deltas, reveal labels and phone Points: −50, +100, 0. A wrong answer at zero shows Points 0.
- TV reserves a 21 px clock row below the prompt. Answer padding changes 8 → 5 and the answer gap 21 → 13, all tokens, so maximum copy retains fit. The same blank band remains during reveal for stable geometry. Header metadata chooses a measured token type size.
- The game-neutral phone timer uses a thin full-width row and a local linear animation, aligned to fresh remaining milliseconds. Aligned snapshots do not allocate a replacement animation every frame; a single second interval maintains labels without host updates. Reduced motion steps by whole seconds. No flash or shake.
- Phone placement tries a compact private strip before failing. Narrow tall phones stack the auxiliary action below answers; long options use full-width rows when two columns cannot retain whole-word labels at 21 px. Existing layouts without a timer retain their placement path, with an extra fitting fallback only.
- Four-row game setup uses two column-major columns in landscape and preserves other games' field content. DOM coverage was added to `apps/web/src/game-setup.dom.test.ts` for both requested sizes; **not run**, for integrator execution.

## Additional worked examples

At the default 20 s limit an untouched question reaches worth 70 during its final five seconds and times out without an award. At 15 s it reaches 80; at 30 s it reaches the 50 half floor. A wrong press at 19 s does not extend a 20 s question.
A correct press at 19.9 s freezes its worth and keeps the full 0.25 s window. A second correct press at 19.95 s may tie; one at 20.05 s is rejected. If two Red team-mates earn 100 and 150 (one streak bonus), each keeps their own award and Red receives 150 once.

## Close-out

Round 2 checks are targeted only (D-344), serial, with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Each command is capped at 15 minutes. Final checks:
- All nine targeted Vitest files passed across the final targeted runs: rules.test.ts (includes Rabakz conformance), harness.test.ts, views.test.ts, host/results.test.ts, host/screen.test.ts, platform/game/layout.test.ts, platform/game/private-placement.test.ts, controller-kit/layout-renderer.test.ts, and apps/web/game-setup.test.ts. Failures exposed by the new timer were corrected; final phone rules/placement run passed 56 tests, renderer run passed its 40 tests, and host screen passed 121 tests.
- `pnpm exec tsc -b tsconfig.build.json`: blocked only by TS2366 in the untouched session/compare.ts:34 (reported twice by build projects); timer comparison support needs the lane extension below.
- ESLint on all changed TS/TSX files, including the unrun DOM test: passed with zero warnings.
- Design lint: passed, 673 files scanned.
- `git diff --check`: passed.
No command reached its 15-minute cap. No whole-workspace verify or browser suite was run.

No installs, network, commits, browser runs or DOM tests. Visual evidence remains pending batch UAT.

## Requests

The timer union requires a read-only comparison case in `packages/platform/src/session/compare.ts:34`, outside the explicitly named lane. Permission requested; file left untouched. Without that case TypeScript reports TS2366 and the session treats timer snapshots as unequal. Exact remaining-millisecond snapshots are expected during question steps; the renderer keeps an aligned animation instead of replacing it for every snapshot. Proposed case: compare `totalMs` and `remainingMs` when both controls have kind `timer`. Add its comparison regression in `compare.test.ts` when the lane is widened.
