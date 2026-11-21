# T-16b — T-16 review follow-ups, round 3

Requirements: TR-006, with TR-005/TR-053 regression coverage. This round addresses review 1's should-fix items 1, 2, 4, 5, 6 and 7. No git commands, installs, network, browsers, protected-document edits, catalogue changes, threshold changes or crew-factor changes.

## Retained work and floors

Round 1 hoisted the automated-right routing flag, reused the assignment crew, counted distinct ingredient-job orders without allocating inside the ingredient predicate, and hoisted kitchen worker/job counting out of the plating loop. The 96 tuning cells run in `beforeAll`, so comparison tests can run alone.

D-379 supplies the production mixed-crew floors: **one bot: 3 dishes on every level**; one idle human plus two bots: **7 / 6 / 5 / 4** on levels **5 / 6 / 7 / 8**. The 44 original team-three/unseen fixtures retain their picker, spawn rotation and seeds: levels 5–8, team 3 on 808–810, and teams 2/3 on unseen seeds 812–815. The five new fixtures apply the one-bot floor of 3.

## Recovery rule as implemented

Ordinary waiting no longer starts `serialWork`. Entry requires co-op, exactly one bot with at least one human in its kitchen, two non-auxiliary primary plating jobs, no planned work, an empty route and at least three seconds without cook-caused progress. It also requires physical supply conflict: either empty hands and food trapped in one plating container that another primary recipe counts as supply, or held food with no free accepting processor while an accepting processor is occupied. There are no level or seed checks.

While recovering, the helper assigns one primary job, preserving toast's auxiliary cup handling. Food in a plating container whose job was abandoned is excluded from usable supply, because ordinary controls cannot extract it. Without that exclusion, removing the second job still leaves the bot waiting forever for cucumber already inside the abandoned plate. A helper holding food with no free processor can stage it on an accessible empty counter, free its hands and work the occupied processor.

The flag lasts only while the physical supply conflict remains: cross-plate supply, a held duplicate blocked by an occupied processor, or that duplicate staged on a plain counter during recovery. The three-second/no-route/two-job checks govern entry; movement and removal of the second job are expected during recovery. Once the supply conflict disappears the flag is deleted. This avoids both permanent serial policy and an alternating on/off flag that restores the abandoned job every other tick. Autonomous tuning crews, versus and kitchens with multiple bots cannot enter. The per-cook conditional spread was replaced by a conditional assignment; ordinary non-recovery steps return before constructing the detailed supply checks.

## Seed-813 trace evidence

Round-2 before traces establish the original stalls. On level 5, chicken rice at tile 78 has chicken and rice, while cucumber is trapped in the other plate at tile 82 with a stale char-kway-teow job. Sampled stillness starts near tick 7080. Level 6 has duplicate satay in hand while grill tile 9 contains another satay portion that needs turning.

| Cell | Round-2 first flag sample | Round-3 exact entry | Round-3 first flag sample | First cleared sample | Round-3 dishes |
|---|---:|---:|---:|---:|---:|
| 5/813/2 | 1500 (ordinary hatch wait, trigger about 1464) | **7217** | 7260 | **7440** | **5** |
| 6/813/2 | 4440 | **4391** | 4440 | **4980** | **3** |

The level-5 stillness anchor is tick 7037; entry is 7037 + 180, near the actual stall, with no flag during the early hatch wait. Entry ticks come from per-step transition capture; sample bounds are at one-second intervals and are not exact clear times. See `r3-recovery-{5,6}-813.json`, the selected `r3-recovery-*-snapshots.json`, and complete `r3-trace-{5,6}-813-2.json`. Historical `r2-before-trace-*` and `r2-after-trace-*` are retained under their round labels.

## Active and larger human crews

The existing deterministic cooking-script approach generates ordinary sampled controls for the human, with a separate private plan. Its shadow planner treats that seat as the sole automated worker; the real participant remains human throughout the authoritative round. Movement, Pick-up and manual-work counts establish that these humans actively move and cook. Every transition into `serialWork` is checked against the pre-step stall predicate, including the original idle-human fixtures.

| Human fixture | Dishes (floor 3) | Moving frames | Pick-up edges | Manual-work frames | Invalid entries |
|---|---:|---:|---:|---:|---:|
| Active, level 5 / 808 | 7 | 9063 | 89 | 2418 | 0 |
| Active, level 5 / 813 | 4 | 9433 | 66 | 1679 | 0 |
| Active, level 6 / 808 | 5 | 9172 | 101 | 2552 | 0 |
| Active, level 6 / 813 | 5 | 9175 | 88 | 2444 | 0 |
| Seven idle humans + one bot, level 8 / 808 | 3 | — | — | — | 0 |

The eight-seat fixture retains the seeded eight-spawn layout and has seven human participants and the seat-2 bot. One active-human entry occurs on 5/813 at tick 12114 and satisfies the stall evidence; the other new fixtures have no entries. Evidence: `r3-active-*.json`, `r3-seven-humans.json`.

## Round-1 versus round-3 one-bot comparison

All 17 one-bot matrix records are identical to round 1, including dishes, score and stars. The table lists every changed one-bot cell across that matrix and all 16 unseen one-bot cells, plus the four cells explicitly requested in review. In particular, the round-2 losses at 5/809/2, 6/808/2, 6/812/2 and 7/813/2 are reversed. “Unchanged” means unchanged against round 1.

| Level/seed/team | Dishes, r1 → r3 | Score, r1 → r3 | Stars, r1 → r3 | Result |
|---|---:|---:|---:|---|
| 5/809/2 | 7 → 7 | 506 → 506 | 1 → 1 | Unchanged; round-2 loss reversed |
| 5/813/2 | 1 → 5 | 0 → 288 | 0 → 0 | Changed |
| 6/808/2 | 5 → 5 | 406 → 406 | 1 → 1 | Unchanged; round-2 loss reversed |
| 6/812/2 | 5 → 5 | 393 → 393 | 1 → 1 | Unchanged; round-2 loss reversed |
| 6/813/2 | 1 → 3 | 0 → 118 | 0 → 0 | Changed |
| 6/814/2 | 3 → 4 | 130 → 227 | 0 → 0 | Changed |
| 7/813/2 | 5 → 5 | 429 → 429 | 1 → 1 | Unchanged; round-2 loss reversed |
| 7/815/2 | 4 → 6 | 235 → 458 | 0 → 1 | Changed |

Across the 24 one-bot cells on levels 5–8, dishes total **95 → 104**, and the minimum rises **1 → 3**. There are no dish or star regressions. Complete records, including unchanged cells and score-only changes, are in `r3-one-bot-comparison.json`.

Matrix baselines come directly from round 1's `check-bots-round2-matrix.txt`. The original unseen-cell evidence omitted scores/stars and its diagnostic traces were truncated; these fields were reconstructed by disabling the recovery trigger in the otherwise equivalent current planner and rerunning the original 16 unseen fixtures. All 16 reconstructed dish counts match `r1-team3-results.json` exactly. Those baseline scores/stars are reconstructed measurements, not values present in the original logs. See `r1-reconstruction-method.json`, `r1-reconstruction-validation.json`, `r1-reconstruction-check.txt` and `r1-reconstructed-cell-*.json`.

## Current full cell table

Every current cell includes dishes, score, stars, floor and exact recovery-entry ticks in `r3-cell-*.json`; `r3-cell-table.json` consolidates all 44. All 32 unseen-seed cells pass. A dash denotes a cell outside the original requested matrix.

| Level | Seed | One bot (floor 3) | Two bots (level floor) |
|---|---|---:|---:|
| 5 | 808 | — | 12 |
| 5 | 809 | — | 12 |
| 5 | 810 | — | 10 |
| 5 | 812 | 5 | 11 |
| 5 | 813 | 5 | 12 |
| 5 | 814 | 4 | 12 |
| 5 | 815 | 3 | 8 |
| 6 | 808 | — | 9 |
| 6 | 809 | — | 10 |
| 6 | 810 | — | 9 |
| 6 | 812 | 5 | 8 |
| 6 | 813 | 3 | 9 |
| 6 | 814 | 4 | 7 |
| 6 | 815 | 3 | 7 |
| 7 | 808 | — | 8 |
| 7 | 809 | — | 8 |
| 7 | 810 | — | 8 |
| 7 | 812 | 4 | 10 |
| 7 | 813 | 5 | 6 |
| 7 | 814 | 3 | 9 |
| 7 | 815 | 6 | 9 |
| 8 | 808 | — | 8 |
| 8 | 809 | — | 9 |
| 8 | 810 | — | 7 |
| 8 | 812 | 4 | 9 |
| 8 | 813 | 4 | 7 |
| 8 | 814 | 4 | 8 |
| 8 | 815 | 4 | 7 |

## Evidence hygiene

`bots-team3.test.ts` builds traces only for the two requested seed-813 cells, and only when `TABAO_TRACE_LABEL` is set. Both trace and cell writes require that flag; there is no default label or unconditional directory creation. Paths resolve from `import.meta.url`, independent of the working directory. This run explicitly used `TABAO_TRACE_LABEL=r3`. Ordinary merge-batch runs write no files from this test.

The obsolete round-1 `floor-source.json`, `check-bots-team3.txt`, `team3-results.json` and `checks.json` now have an **`r1-` prefix**. They predate D-379; their withdrawn floors and failing counts are historical, not current results. Round-2 files likewise retain their `r2-` names.

## Checks and fixed-evidence comparisons

Final checks ran sequentially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

| Check | Result | Evidence |
|---|---|---|
| `bots-team3.test.ts` | 49 passed (49) | `r3-check-team3.txt` |
| `bots.test.ts` | 61 passed; 1 existing expected failure (62) | `r3-check-bots.txt` |
| `bots-round2-matrix.test.ts` | 66 passed (66) | `r3-check-bots-round2-matrix.txt` |
| `bots-every-level.test.ts` | 32 passed (32) | `r3-check-bots-every-level.txt` |
| `versus-bots.test.ts` | 33 passed (33) | `r3-check-versus-bots.txt` |
| `tuning.test.ts` | 125 passed (125) | `r3-check-tuning.txt` |
| tsc | Pass | `r3-check-tsc.txt` |
| eslint | Pass | `r3-check-eslint.txt` |
| design | Pass | `r3-check-design.txt` |

**All 96 tuning records and all 18 versus balance records are identical to main’s fixed T-16 round-3 evidence (zero differences).** See `r3-tuning-comparison.json`, `r3-versus-comparison.json` and exit codes in `r3-checks.json`.

The same-process replay checks establish determinism only. Behaviour preservation is evidenced by complete, keyed record comparisons against **main's** `uat/evidence/T-16-tuning/r3-final-active-crews.json` and `r3-check-versus-bots.txt` balance output. The comparison evidence records the absolute baseline paths, SHA-256 hashes, record counts and field-level differences. No replay checkpoint or expected game value was edited.

Run-count exception: contrary to the requested once-only schedule, the changed team-three file needed **four runs**: an initial matcher/fixture failure, an alternating recovery-flag failure, a trapped-supply failure, then the final 49-pass run. Those three failed logs are explicitly named `r3-check-team3-*-failed.txt`. TypeScript also ran once during implementation before the final check batch. The other five named test files ran once each. A separate 16-cell historical reconstruction supplies missing round-1 scores/stars; it does not replace a current floor assertion. No browser/DOM check, UAT, perf or workspace verify ran.

## Close-out

Implementation and all final requested checks pass. All original 44 cells and all five new human-crew cells meet their unchanged D-379 floors. The narrowed rule restores the earlier unrelated one-bot losses, improves the worst cells and clears after supply recovery. Integrator review remains required; batch performance/GC and UAT remain outstanding.

## Requests

Integrator: review this implementation and the complete before/after records, record acceptance under rule 10 as appropriate, and own the merge-batch UAT, PERF-040 and full-round GC assessment. No merge, push or commit was attempted, as instructed.
