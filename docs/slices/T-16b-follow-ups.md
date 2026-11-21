# T-16b — T-16 review follow-ups

Requirement: TR-006, with TR-005/TR-053 regression coverage. Round 2 follows the D-379 ruling supplied in the brief. No git commands, installs, network, protected-document edits, catalogue changes, threshold changes or crew-factor changes.

## Round 1 retained work

Hoist the automated-right routing flag, reuse assignment crew, count distinct ingredient-job orders without allocating inside the ingredient predicate, and hoist kitchen worker/job counting out of the plating loop. The 96 tuning cells run in `beforeAll`, so comparison tests no longer depend on earlier test bodies. Production team-three coverage uses the same picker and spawn rotation as the round-two matrix.

## Corrected floors

The original brief incorrectly applied active-crew floors to idle-human fixtures. D-379 replaces those floors: team 2 (one idle human, one bot) requires **3** dishes on each of levels 5–8; team 3 (one idle human, two bots) requires **7 / 6 / 5 / 4** on levels 5 / 6 / 7 / 8. Seeds remain 808–810 for team 3 and unseen seeds 812–815 for both teams. No catalogue, tuning or existing replay expectation was edited.

## Cause and fix

The lone helper can claim two plating jobs even though it can only staff one. The unstaffed job inflates ingredient demand and captures supply needed by the primary job. Two workers already had a single-primary-job guard, but the one-bot mixed crew did not recover from this state.

Before the fix, level 5 / seed 813 stops at (3.500058, 4.498811), empty-handed, with plan target 63, empty path and no work. The primary chicken-rice plate at tile 78 contains chicken and rice; cucumber is counted as supply on the other plate at tile 82, whose stale job says char-kway-teow. The longest identical sampled position/held spell is ticks **7080–9360** (38 seconds between samples).

Level 6 / seed 813 stops at (3.501372, 1.489996), holding chopped satay item 20, plan target 18, empty path and no work. Satay item 15 is already on grill tile 9 at progress 150/300, unturned. The helper cannot put its duplicate into the occupied grill or turn the existing portion with full hands. The longest identical sampled position/held spell is ticks **4260–12600** (139 seconds between samples, through round end).

`r2-before-trace-{5,6}-813-2.json` contains one-second snapshots for both complete rounds. `r2-longest-stalls.json` extracts the preceding snapshot and the start, middle and end of each longest sampled stall, including cooks, held items, stations, jobs and plans. These intervals are sampled stillness bounds, not claimed exact tick-level onset times.

The fix records `serialWork` on a lone helper's private plan after it has no work or route for the existing `COUNTER_HANDOFF_WAIT` (three seconds). In a mixed co-op crew this limits subsequent assignments to one primary counter, retaining toast's auxiliary cup handling. The flag persists across route rebuilds so the abandoned job cannot immediately return. If the recovered helper holds food with no available processor, it shelves that food on an accessible empty counter; with hands free it can finish the occupied processor before recovering the staged food. Fully automated tuning crews and versus crews never enter this recovery mode.

Always assigning one job from round start regressed two other unseen cells, so that candidate was discarded. A pantry-obstruction hypothesis also failed and was discarded. The final recovery policy depends on crew, plan progress and station availability; it has no level or seed checks. The first after-fix snapshots showing serial recovery are ticks 1500 (level 5) and 4440 (level 6). Seed 813 now serves **6** dishes on level 5 and **3** on level 6, up from 1 each.

## Full cell table

Every value below is written synchronously by the test to its own `r2-cell-<level>-<seed>-<team>.json`, never to stdout. `r2-cell-table.json` consolidates those 44 files. A dash means the cell is outside the requested matrix.

| Level | Seed | Team 2 dishes (floor 3) | Team 3 dishes (level floor) |
|---|---|---|---|
| 5 | 808 | — | 12 |
| 5 | 809 | — | 12 |
| 5 | 810 | — | 10 |
| 5 | 812 | 5 | 11 |
| 5 | 813 | 6 | 12 |
| 5 | 814 | 5 | 12 |
| 5 | 815 | 3 | 8 |
| 6 | 808 | — | 9 |
| 6 | 809 | — | 10 |
| 6 | 810 | — | 9 |
| 6 | 812 | 3 | 8 |
| 6 | 813 | 3 | 9 |
| 6 | 814 | 4 | 7 |
| 6 | 815 | 3 | 7 |
| 7 | 808 | — | 8 |
| 7 | 809 | — | 8 |
| 7 | 810 | — | 8 |
| 7 | 812 | 4 | 10 |
| 7 | 813 | 4 | 6 |
| 7 | 814 | 4 | 9 |
| 7 | 815 | 5 | 9 |
| 8 | 808 | — | 8 |
| 8 | 809 | — | 9 |
| 8 | 810 | — | 7 |
| 8 | 812 | 4 | 9 |
| 8 | 813 | 4 | 7 |
| 8 | 814 | 4 | 8 |
| 8 | 815 | 4 | 7 |

All 44 cells pass, including all 32 unseen-seed cells. After traces are captured, the final before/after seed-813 traces remain available as separate files.

## Checks

Checks run sequentially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Only `bots-team3.test.ts` was repeated during tracing, as authorised. No DOM/browser tests, UAT, perf or workspace verify.

| Check | Result | Evidence |
|---|---|---|
| `bots-team3.test.ts` | 44 passed | `r2-check-team3.txt` |
| `tuning.test.ts` (once) | 125 passed; all 96 records exactly identical to round 1 | `r2-check-tuning.txt`, `r2-tuning-comparison.json` |
| `versus-bots.test.ts` (once) | 33 passed, unchanged replay checkpoint assertions; 18 balance records identical to round 1 | `r2-check-versus-bots.txt`, `r2-versus-comparison.json` |
| `bots.test.ts` (once) | 61 passed, 1 unchanged expected failure | `r2-check-bots.txt` |
| `bots-round2-matrix.test.ts` (once) | 66 passed | `r2-check-bots-round2-matrix.txt` |
| `tsc -b tsconfig.build.json` | Pass | `r2-check-tsc.txt` |
| ESLint on bots, team-three test and retained tuning change | Pass, zero warnings | `r2-check-eslint.txt` |
| Design lint | Pass | `r2-check-design.txt` |

`r2-checks.json` records the exit codes of the final sequential check batch. The tuning comparison checks complete JSON records, including dishes, scores, production/proposed stars and full-board seconds. No replay checkpoint or existing expected value was changed.

## Close-out

Implementation, exact cell capture and all requested checks complete. Integrator review remains required. The batch still owns PERF-040 and full-round GC assessment from review item 1.

## Requests

Integrator: review the recovery policy and evidence; handle original review items 3–5 separately.
