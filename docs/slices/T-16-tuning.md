# T-16 tuning — round 3

TR-005, TR-006, TR-053, TR-052, TR-058; OQ-032, OQ-071; D-091, D-248, D-363, D-366, D-374, D-376.

## Scope and method

The documented crew factors, threshold formula and 24 s / factor arrival rule remain unchanged. The expected-failure stars assertion and strict mean-dish growth assertion in `bots.test.ts` remain unchanged. Only game code/tests, evidence under `uat/evidence/T-16-tuning/` and this note are edited. No git, network, installs, browser or DOM checks.

The tuning matrix uses **fully active bot crews**: enter through the production team-size and character picker, then mark the initially human seat as a bot. All cooks use the existing deterministic level-1 planner and seeded, rotated spawns. This makes the solo column active play. These are not measurements of first-time humans. The existing 66-cell regression matrix remains separately measured with **one stationary human**, and keeps all round-1-minus-1 floors. Its counts must not be substituted for the active-crew calibration.

A full-board stretch is counted at each authoritative end-of-step snapshot while open cards >= target maximum; reset on a non-full snapshot and include a stretch still open at round end. One step is 1/60 s. No changed cadence is simulated or claimed as validated.

Raw measurements and check logs: `uat/evidence/T-16-tuning/`. Round-3 logs use the `r3-` prefix; earlier logs are retained as historical evidence. The game-local evidence directory has been moved out of the package.

## Before tuning: score / stars, original solo bases

| Level / seed | 1 cook | 2 cooks | 4 cooks | 8 cooks |
|---|---:|---:|---:|---:|
| 1 / 808 | 893 / 3 | 1532 / 3 | 1407 / 2 | 1707 / 1 |
| 1 / 809 | 893 / 3 | 1545 / 3 | 1658 / 2 | 1678 / 1 |
| 1 / 810 | 893 / 3 | 1063 / 3 | 1666 / 2 | 1313 / 1 |
| 2 / 808 | 642 / 3 | 940 / 2 | 902 / 1 | 775 / 0 |
| 2 / 809 | 707 / 3 | 1035 / 2 | 955 / 1 | 850 / 0 |
| 2 / 810 | 844 / 3 | 1140 / 3 | 899 / 1 | 882 / 0 |
| 3 / 808 | 761 / 3 | 1003 / 2 | 1024 / 1 | 915 / 0 |
| 3 / 809 | 595 / 2 | 1020 / 2 | 1023 / 1 | 1046 / 0 |
| 3 / 810 | 801 / 3 | 1117 / 3 | 853 / 1 | 1041 / 0 |
| 4 / 808 | 556 / 2 | 778 / 2 | 683 / 1 | 564 / 0 |
| 4 / 809 | 575 / 2 | 827 / 2 | 927 / 1 | 602 / 0 |
| 4 / 810 | 581 / 2 | 779 / 2 | 739 / 1 | 729 / 0 |
| 5 / 808 | 510 / 2 | 83 / 0 | 1563 / 2 | 1327 / 1 |
| 5 / 809 | 460 / 2 | 372 / 1 | 1390 / 2 | 1455 / 1 |
| 5 / 810 | 525 / 2 | 896 / 2 | 1282 / 2 | 1522 / 1 |
| 6 / 808 | 367 / 1 | 478 / 1 | 804 / 1 | 1011 / 0 |
| 6 / 809 | 457 / 2 | 829 / 2 | 1021 / 1 | 1083 / 1 |
| 6 / 810 | 569 / 2 | 926 / 2 | 1136 / 1 | 837 / 0 |
| 7 / 808 | 336 / 1 | 312 / 0 | 1033 / 1 | 1424 / 1 |
| 7 / 809 | 508 / 2 | 54 / 0 | 1223 / 2 | 1340 / 1 |
| 7 / 810 | 321 / 1 | 380 / 1 | 1337 / 2 | 1222 / 1 |
| 8 / 808 | 422 / 2 | 340 / 0 | 780 / 1 | 917 / 0 |
| 8 / 809 | 279 / 1 | 81 / 0 | 909 / 1 | 962 / 0 |
| 8 / 810 | 437 / 2 | 115 / 0 | 873 / 1 | 943 / 0 |

## Final measurement: score / stars under the current documented formula

Every level retains `soloThresholds: [200, 400, 600]`. The lowered level-5/7 entry stars from round 2 are reverted under D-376. Scores below are measured with the corrected two-worker planner; no production star factor changes.

| Level / seed | 1 cook | 2 cooks | 4 cooks | 8 cooks |
|---|---:|---:|---:|---:|
| 1 / 808 | 893 / 3 | 1532 / 3 | 1407 / 2 | 1707 / 1 |
| 1 / 809 | 893 / 3 | 1545 / 3 | 1658 / 2 | 1678 / 1 |
| 1 / 810 | 893 / 3 | 1063 / 3 | 1666 / 2 | 1313 / 1 |
| 2 / 808 | 642 / 3 | 940 / 2 | 927 / 1 | 775 / 0 |
| 2 / 809 | 707 / 3 | 1035 / 2 | 955 / 1 | 850 / 0 |
| 2 / 810 | 844 / 3 | 1140 / 3 | 980 / 1 | 882 / 0 |
| 3 / 808 | 761 / 3 | 1003 / 2 | 1058 / 1 | 997 / 0 |
| 3 / 809 | 595 / 2 | 1020 / 2 | 1025 / 1 | 929 / 0 |
| 3 / 810 | 801 / 3 | 1117 / 3 | 854 / 1 | 935 / 0 |
| 4 / 808 | 556 / 2 | 778 / 2 | 683 / 1 | 561 / 0 |
| 4 / 809 | 575 / 2 | 827 / 2 | 927 / 1 | 645 / 0 |
| 4 / 810 | 581 / 2 | 779 / 2 | 739 / 1 | 606 / 0 |
| 5 / 808 | 510 / 2 | 814 / 2 | 1563 / 2 | 1327 / 1 |
| 5 / 809 | 460 / 2 | 897 / 2 | 1390 / 2 | 1455 / 1 |
| 5 / 810 | 525 / 2 | 1018 / 2 | 1282 / 2 | 1522 / 1 |
| 6 / 808 | 367 / 1 | 842 / 2 | 804 / 1 | 1011 / 0 |
| 6 / 809 | 457 / 2 | 785 / 2 | 1021 / 1 | 1083 / 1 |
| 6 / 810 | 569 / 2 | 882 / 2 | 1136 / 1 | 837 / 0 |
| 7 / 808 | 336 / 1 | 799 / 2 | 1033 / 1 | 1424 / 1 |
| 7 / 809 | 508 / 2 | 863 / 2 | 1223 / 2 | 1340 / 1 |
| 7 / 810 | 321 / 1 | 988 / 2 | 1337 / 2 | 1222 / 1 |
| 8 / 808 | 422 / 2 | 788 / 2 | 780 / 1 | 917 / 0 |
| 8 / 809 | 279 / 1 | 653 / 1 | 909 / 1 | 962 / 0 |
| 8 / 810 | 437 / 2 | 678 / 1 | 873 / 1 | 943 / 0 |

## Proposal for Randy, OQ-071, not applied

Use **separate star factors**, keeping arrival factors as documented. The test-only `tuning.fixture.ts` helper reproduces production threshold rounding (nearest ten), interpolates fractional crews and accepts any eight-factor table. `PROPOSED_STAR_FACTORS` is imported only by tests.

| Cooks | Current factor (unchanged) | Proposed star factor | Reason |
|---|---:|---:|---|
| 1 | 1 | 1.5 | 893 is below the proposed third threshold of 900, above the second of 600. |
| 2 | 1.74 | 2.6 | All level-1 scores 1063–1545 sit between 1040 and 1560. |
| 3 | 2.41 | 2.8 | Linear interpolation between two and four. |
| 4 | 3.03 | 3 | Level-1 scores 1407–1666 sit between 1200 and 1800; level-6 score 1136 stays at one star. |
| 5 | 3.62 | 3.05 | Linear interpolation between four and eight. |
| 6 | 4.19 | 3.1 | Linear interpolation between four and eight. |
| 7 | 4.74 | 3.15 | Linear interpolation between four and eight. |
| 8 | 5.28 | 3.2 | All level-1 scores 1313–1707 sit between 1280 and 1920. |

Resulting proposed stars (same measured scores; production still uses current factors):

| Level / seed | 1 cook | 2 cooks | 4 cooks | 8 cooks |
|---|---:|---:|---:|---:|
| 1 / 808 | 2 | 2 | 2 | 2 |
| 1 / 809 | 2 | 2 | 2 | 2 |
| 1 / 810 | 2 | 2 | 2 | 2 |
| 2 / 808 | 2 | 1 | 1 | 1 |
| 2 / 809 | 2 | 1 | 1 | 1 |
| 2 / 810 | 2 | 2 | 1 | 1 |
| 3 / 808 | 2 | 1 | 1 | 1 |
| 3 / 809 | 1 | 1 | 1 | 1 |
| 3 / 810 | 2 | 2 | 1 | 1 |
| 4 / 808 | 1 | 1 | 1 | 0 |
| 4 / 809 | 1 | 1 | 1 | 1 |
| 4 / 810 | 1 | 1 | 1 | 0 |
| 5 / 808 | 1 | 1 | 2 | 2 |
| 5 / 809 | 1 | 1 | 2 | 2 |
| 5 / 810 | 1 | 1 | 2 | 2 |
| 6 / 808 | 1 | 1 | 1 | 1 |
| 6 / 809 | 1 | 1 | 1 | 1 |
| 6 / 810 | 1 | 1 | 1 | 1 |
| 7 / 808 | 1 | 1 | 1 | 2 |
| 7 / 809 | 1 | 1 | 2 | 2 |
| 7 / 810 | 1 | 1 | 2 | 1 |
| 8 / 808 | 1 | 1 | 1 | 1 |
| 8 / 809 | 0 | 1 | 1 | 1 |
| 8 / 810 | 1 | 1 | 1 | 1 |

The target is explicitly the fully active crew fixture. In the separate one-idle-human regression fixture, the proposed level-1 result is **1 / 2 / 2 stars at 2 / 4 / 8 cooks** on all three seeds. A single factor table cannot give two stars to both two-cook fixtures: the active crew scores up to 1545, while the idle-human crew scores as low as 788. Randy should retain this benchmark distinction when accepting the table; human playtests remain the calibration gate.

The unchanged proposal meets two stars on all 12 level-1 cells and a maximum spread of one star over all 12 cells of each other level with the fixed bots (stronger than comparing crew counts on only one seed). No low entry-star exception is needed. Three-, five-, six- and seven-cook factors are interpolated proposals, not measured outcomes.

| Cooks | Proposed level-1 thresholds | Best measured score | Points short of 3 stars |
|---|---|---:|---:|
| 1 | 300 / 600 / 900 | 893 | 7 |
| 2 | 520 / 1040 / 1560 | 1545 | 15 |
| 4 | 600 / 1200 / 1800 | 1666 | 134 |
| 8 | 640 / 1280 / 1920 | 1707 | 213 |

Three stars retain scoring headroom without being granted to these bots: the strongest 1/2/4/8-cook runs serve 8/14/16/17 dishes; those same dish counts with perfect tips and no expiry penalties yield 960/1680/1920/2040, above proposed third-star thresholds 900/1560/1800/1920. The headroom is 60/120/120/120 points. This is scoring headroom, not a claim of demonstrated three-star human play. Clean-play UAT remains required.

## Two-worker collapse and authored bases (D-376)

Every level uses the original 200/400/600 solo bases, pinned exactly by `levels/review.test.ts`. No threshold is lowered to compensate for a bot failure.

Two workers were assigned slot zero, but the planner allocated primary jobs on both plating counters. Those unstaffed jobs inflated ingredient demand. Limiting two-worker co-op kitchens to one primary recipe removed that competing demand; toast still receives its auxiliary cup job. The remaining toast collapse is visible in `r3-active-trace-7-809-2.txt`: from tick 5400 through 6000 both workers hold cooked kopi, both have no work target, bread is ready at counter 84 and the auxiliary counter 87 has no cup. At tick 11400 the same deadlock recurs. The primary toast job and auxiliary drink job counted the same drink twice, and nobody staffed the auxiliary counter to fetch its cup.

The fix in `games/tabao-rush/src/rules/bots.ts:180` assigns the second worker to the auxiliary cup counter during two-worker toast preparation and leaves bread to the primary worker. Line 346 deduplicates ingredient demand by order; line 407 limits two-worker co-op primary jobs to one per kitchen. The one-primary-job restriction is scoped per co-op kitchen; versus staffing remains unchanged. These branches depend on staffing and recipe state, never on a level or seed. All bots still use ordinary sampled controls.

`tuning.test.ts` compares two active cooks against one on all 8 levels × seeds 808/809/810, using identical setup and rotated spawns. It also retains the real-threshold proposal-spread and adjacent-level assertions. All 24 two-versus-one comparisons and both real-threshold tuning assertions pass: 125 tests passed, no new expected failures. The pre-existing `bots.test.ts` crew-star expected failure remains unchanged.

## D-248: full boards and plates (8 cooks)

Smaller crews were full for over 30 s on some cells: level 6 seed 808 with 1 cook (36.0 s), level 8 seed 809 with 1 cook (36.0 s), level 7 seed 809 with 2 cooks (32.4 s), and several other 1-cook cells near 31 s.


| Level | Active crew 808 / 809 / 810 (s) | One idle human 808 / 809 / 810 (s) |
|---|---|---|
| 1 | 14.500 / 25.867 / 14.500 | 11.383 / 14.517 / 14.500 |
| 2 | 11.983 / 11.167 / 20.883 | 18.933 / 14.117 / 19.017 |
| 3 | 19.050 / 17.250 / 19.967 | 23.500 / 24.750 / 23.600 |
| 4 | 23.600 / 21.700 / 18.700 | 21.900 / 14.900 / 17.300 |
| 5 | 23.150 / 16.217 / 23.950 | 14.617 / 18.283 / 14.050 |
| 6 | 32.700 / 24.133 / 26.300 | 32.700 / 17.817 / 23.600 |
| 7 | 14.500 / 16.567 / 28.150 | 19.050 / 15.633 / 23.600 |
| 8 | 31.617 / 19.450 / 24.983 | 19.700 / 26.933 / 20.783 |

Above 30 s: active crews **6/808/8 = 32.700 s**, **8/808/8 = 31.617 s**; the idle-human matrix also has **6/808/8 = 32.700 s**. The additional regression seed 811 stays below 30 s on every level. D-248 is therefore still blocked by the documented cadence, not marked passed.

No co-op level data declares plate scarcity as an intended twist: level 1 has four default plate racks (16 clean plates), levels 2–8 have two (8 clean plates), versus a board cap of 6. Washing and five-second returns remain part of the normal loop. Do not infer an authored plate bottleneck from low throughput alone. Outside the co-op matrix, versus arenas 1 and 3 explicitly declare the shared-pantry twist with scarce shared plates; arena 2 declares trade across.

**Proposal for Randy, OQ-071, not applied:** cap the eight-cook arrival factor at 4 (ordinary interval 6 s, compared with the documented 24/5.28 = 4.545… s before step rounding). Keep the existing one-to-four-cook cadence; interpolate the upper end of a separately approved order-rate table. This lowers eight-cook arrivals by about 24%. It needs a new bot measurement and batch playtest before acceptance, especially on lunch rush, which still halves the interval. It is a candidate to test, not proof that flooding is solved. The documented 24 s / factor rule blocks applying it in this slice.

## D-366 regression and handoff

A trace of 2/809/8 shows a prepared kopi carrier waiting while chicken rice occupies the sole plating counter. The bot now shelves prepared secondary food only after waiting one three-second chop cycle while a rice recipe occupies the counter, letting that worker help committed work. Attended wok/grill recipes retain their existing staging. No seed or level-specific planner branch was added. Immediate shelving was rejected because it broke the original floors at 2/811/8 and 4/809/8. General delayed shelving also broke 4/811/8; limiting it to unattended rice recipes recovered that floor. A first proposal with a four-cook factor of 2.8 was rejected by the one-star-spread test on level 6; the final proposal uses 3.0. All final cells must retain the original floor; the original 2/809/8 pin is raised from 16 to 17.

| Cell (level/seed/cooks) | Pre-slice dishes | Final dishes |
|---|---:|---:|
| 2/809/8 | 16 | 17 |
| 2/810/8 | 13 | 13 |
| 3/809/4 | 12 | 12 |
| 5/808/4 | 16 | 16 |
| 5/809/4 | 16 | 16 |
| 6/808/4 | 9 | 9 |
| 8/808/4 | 6 | 6 |

The round-3 re-run passes all 66 original comparison cells at round 1 minus one, with identical dish counts to round 2. The explicit original pinned cell is strengthened to 17, which now also meets its round-1-minus-1 floor. The other six named lost cells retain their pre-slice counts. The general fix also improves 2/811/8 to 16. No unmeasured improvement is claimed for the other cells.

The level-5-and-later layouts have two plating counters; the single-counter secondary-job branch does not apply to them. Round 3 separately fixes their two-worker primary-job allocation and toast cup staffing, as described above.

## Versus and D-374

Fully automated mirrored kitchens now mirror horizontal equal-length route tie breaks; kitchens with a human retain the established approach order. Applying mirrored ties to mixed crews was rejected because the stronger N2 checks caught a 354-step still spell and three holding-worker recovery yields. Four-bot versus kitchens can staff two recipes with two workers each, instead of the co-op one-recipe allocation. Co-op crews of three or more keep their established staffing policy; round 3 corrects two-worker co-op jobs as described above. No score normalisation, points, patience, warning or input/movement rule changes.

N1: independently initialise and pick the same production round from seed 808, replay identical input frames and compare state hashes initially, every 600 steps and at the final step. Assert the public view excludes `botTrade`, `botKitchenCrates` and `botPlans`.

N2: pin served floors per production configuration at observed minimum minus one: arena 1/2/3 3v1 floors 13/13/14, arena 1/3 2v1 floors 8/8. Each still spell records duration, held status and whether it ended with a recovery yield (compact tuples in the logs); round-end spells are also recorded. Any recovery while holding an item fails independently of the existing 300-step stillness limit. Arena-3 2v1 seeds 808/809 intentionally remain: human spawn coordinates differ, but the one working bot starts in the same position, its menu contains only chicken rice and neither idle-human spawn obstructs its route. Identical 9-dish/8-step outcomes therefore do not mean the seeds were accidentally duplicated.

N4: the trading human derives its crate and goal from the arena's cucumber crate and trade-across twist tile, replacing literal coordinates and tile 3.

| Arena | Size | Team 0 / team 1 score (each of seeds 808, 809, 810) | Difference / higher score |
|---|---|---|---:|
| 1 | 2v2 | 1984 / 1839 | 7.31% |
| 1 | 4v4 | 2045 / 2018 | 1.32% |
| 2 | 2v2 | 1587 / 1460 | 8.00% |
| 2 | 4v4 | 1307 / 1301 | 0.46% |
| 3 | 2v2 | 1719 / 1722 | 0.17% |
| 3 | 4v4 | 1905 / 1901 | 0.21% |

All 18 balance cells pass the strict 25% limit. Identical scores across these seeds are expected: the balanced fixture has unchanged spawns and a single chicken-rice menu. Seed variation is retained so later menu changes are covered.

| Arena / humans on larger team / seed | Served | Longest still spell (steps) | Recovery yields / holding rescues |
|---|---:|---:|---|
| 1 / 3 / 808 | 14 | 230 | 0 / 0 |
| 1 / 3 / 809 | 15 | 85 | 0 / 0 |
| 2 / 3 / 808 | 14 | 231 | 0 / 0 |
| 2 / 3 / 809 | 15 | 275 | 1 / 0 |
| 3 / 3 / 808 | 15 | 108 | 0 / 0 |
| 3 / 3 / 809 | 15 | 85 | 0 / 0 |
| 3 / 2 / 808 | 9 | 8 | 0 / 0 |
| 3 / 2 / 809 | 9 | 8 | 0 / 0 |
| 1 / 2 / 808 | 9 | 11 | 0 / 0 |

Spell tuples in `versus-production.json` are `[seat, durationSteps, holdingFlag, endedWithRecoveryFlag]`; flags are 0 or 1. The final spell at round end has no recovery flag. Every production configuration retains its observed-minimum-minus-one served floor, and no holding bot is rescued.

## Changed numbers

| File:line | Old → new | Reason |
|---|---|---|
| `games/tabao-rush/src/levels/catalogue.ts:105` | No net change from main (round 2's 30/20 reverted, D-376) | All levels keep 200/400/600. |
| `games/tabao-rush/src/rules/bots.ts:180` | Unstaffed toast auxiliary counter → second worker assigned | Free a worker to fetch the cup and complete the toast drink. |
| `games/tabao-rush/src/rules/bots.ts:346` | Toast plus auxiliary drink counted twice → one demand per order | Prevent both workers holding drinks with no cup. |
| `games/tabao-rush/src/rules/bots.ts:407` | Two primary jobs for two co-op workers → one | Match allocated jobs to the single staffed primary slot. |
| `games/tabao-rush/src/rules/bots.ts:13` | Single-dish versus parallel crew threshold 6 → 4; at four bots, active recipes / demanded portions 1 → 2 | Two workers per recipe improve mirrored 4v4 throughput and balance; co-op policy unchanged. |
| `games/tabao-rush/src/rules/bots.ts:15` | No secondary-food handoff deadline → 3 s (180 steps) | Give committed rice preparation one chop cycle before shelving a prepared secondary ingredient. Existing ready timestamps are reused. |
| `games/tabao-rush/src/rules/bots.ts:54` | Horizontal neighbour preference +1 on both sides → −1 on automated right side | Mirror equal-length route tie breaks; mixed crews retain +1 to preserve their human approaches. |
| `games/tabao-rush/src/rules/bots-round2-matrix.test.ts:24` | `2/809/8` served floor 16 → 17 | Pin the measured handoff improvement without lowering any original cell floor. |
| `games/tabao-rush/src/levels/validator.ts:108` | `24 / 8 ** 0.8` → `scaling(8).interval / STEPS_PER_SECOND` through `choppingOrderFloor` | Use documented discrete factors and simulation cadence; helper is tested at 1/8 cooks (9/47 opening-plus-arriving orders in 210 s). |
| `games/tabao-rush/src/rules/versus-bots.test.ts:13` | Served > 0 → configuration floors 13/13/14 (3v1), 8/8 (2v1) | Observed minima 14/14/15 and 9/9, minus one, preserve useful production output. |
| `games/tabao-rush/src/rules/versus-bots.test.ts:221` | No balanced all-bot assertion → low score >= high score × 0.75 | Enforce the requested 25% bound at 2v2/4v4, all arenas, three seeds. |
| `games/tabao-rush/src/rules/tuning.fixture.ts:12` | No test proposal → 1.5/2.6/2.8/3/3.05/3.1/3.15/3.2 | Test-only OQ-071 table; anchor and interpolation reasons above; production factors untouched. |

Test-only coverage also adds seeds 808/809/810 × levels 1–8 × crews 1/2/4/8 (96 cells), full-round hash checkpoints every 600 steps plus the end, and zero tolerance for holding recovery yields. These are coverage parameters, not changed gameplay numbers. At merge the integrator took recovery yields out of the stillness anchor reset, so a yield no longer restarts the clock; the 300-step limit stays unchanged. N4 replaces literal goals `(6.5,1.5)/(3.5,1.5)` and target tile `3` with runtime crate/twist geometry. Normalisation, dish points, patience, warning fraction, return delay, fire timing and 24 s / crew-factor arrivals are unchanged.

The exact authored-base regression in `games/tabao-rush/src/levels/review.test.ts` again requires `[200,400,600]` on every level. Two-worker co-op primary jobs are capped at one per kitchen; toast's auxiliary cup counter remains available and is staffed by the second worker. Ingredient demand counts distinct orders, so the toast and its cup request one drink together. No scoring, patience, warning, return, fire or arrival number changes.

## Checks

Run one at a time with `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, ports 6320/6321/6322. Targeted tests, build typecheck, changed-file ESLint and design lint precede the explicitly requested single non-DOM game/performance test command. Exploratory failed policies are reported above; final check results below are authoritative.

| Check | Round-3 result |
|---|---|
| tuning | Test Files  1 passed (1); Tests  125 passed (125) |
| bots | Test Files  1 passed (1); Tests  61 passed \| 1 expected fail (62) |
| bots-round2-matrix | Test Files  1 passed (1); Tests  66 passed (66) |
| bots-every-level | Test Files  1 passed (1); Tests  32 passed (32) |
| versus-bots | Test Files  1 passed (1); Tests  33 passed (33) |
| review | Test Files  1 passed (1); Tests  29 passed (29) |
| levels | Test Files  1 passed (1); Tests  72 passed (72) |
| conformance | Test Files  1 passed (1); Tests  2 passed (2) |
| screen | Test Files  1 passed (1); Tests  22 passed (22) |
| tsc | Pass |
| eslint | Pass |
| design | Pass |
| combined | Test Files  65 passed (65); Tests  1151 passed \| 1 expected fail (1152) |

All targeted checks run one at a time with the required environment: **442 passed and 1 unchanged expected failure** across nine files. No new `it.fails` was added: the sole expected failure is the unchanged `bots.test.ts` crew-star assertion (TR-006 / OQ-067), which measures the existing production scaling gap for larger crews. The stationary-human level-1 cells 808/8, 809/8 and 810/8 earn one production star versus two for their same-seed two-cook crews; their scores are 1705/1699/1688 against the eight-cook second threshold of 2110. The 24 two-versus-one comparisons and both tuning-spread checks pass. Round-2 logs remain historical evidence; `r3-check-*.txt`, `checks.json` and `source-sha256.json` describe the final round-3 state.

The requested combined command ran **once in round 3**: **65 files passed; 1151 tests passed and 1 unchanged expected failure**, in 1050.61 s. Its 96 active-crew cells, 66 regression cells, 18 versus balance cells and 9 versus production cells exactly reproduce the targeted measurements (`r3-repeat-comparison.json`). No DOM/browser, network, install or git operation was performed. The performance smoke is included; formal PERF-040 and visual/human UAT remain in the batch.

## Batch UAT / playtests

- First-time human crew of 2–4, level 1: complete a round and earn at least one production star; record scores, crew size and confidence with the controls.
- Clean coordinated play, level 1: demonstrate three stars and record the margin; evaluate the OQ-071 proposal after the integrator records and applies a game-doc decision.
- Eight cooks, every co-op level: watch board occupancy; confirm any approved cadence change stops continuous flooding and does not leave crews idle.
- Check patience and final-quarter warning readability/urgency on TV; no patience/warning numbers changed in this slice.
- Levels 5–8, two cooks: inspect shared recipe work and toast cup handoffs; assess the original 200/400/600 bases with the fixed bots.
- Inspect counter handoffs, washing/returns and intended pantry scarcity; human approaches must remain clear.
- Versus: 2v2/4v4, all arenas, including short-handed bot top-up, trade, shared pantry and gold orders.

## Close-out and Requests

Round 3 is complete: entry bases restored, two-worker recipe/cup staffing fixed, honest tuning assertions green, all required checks passed and evidence moved to `uat/evidence/T-16-tuning/`. Implementation and seeded evidence are prepared for integrator review; visual UAT and formal performance assessment remain in the batch. Do not mark human-playtest acceptance complete from bot scores.

Integrator: accept or revise the separate star-factor proposal and the candidate arrival-factor cap through the game doc (OQ-071). Neither factor-table change is applied. The integrator owns shared trackers and review/merge. No commit or git operation was performed, as explicitly instructed.
