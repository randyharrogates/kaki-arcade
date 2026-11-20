# T-11 — Co-op levels, round 2

Goal: eight distinct co-op kitchens with working twists, eight-cook plating capacity and the chosen kitchen on the TV.

Scope: TR-050, TR-040, TR-010, TR-057, D-093(j), PERF-024, PERF-040; D-334/OQ-063 govern this round. Level 1's source JSON remains byte-identical. No installs, network, commits, Blender, DOM tests or browser tests.

The seven new kitchens have authored floor footprints, rather than rotated station lists. Pairwise compiled floor sets must differ by at least five tiles. The pass-counter kitchens use a spine with two gaps; pantry ingredients and plating are on opposite sides. Level 7 adds a southward branch. The item put/pick-up rules are unchanged, and real-input tests leave a cucumber on a pass counter and retrieve it from the opposite side.

Lunch rush applies only to levels 1–2: the final minute halves the arrival interval, rounded up to an integer step. The TV catches a skipped publication across the boundary but suppresses a catch-up pop when first mounted after that boundary.

Trolleys apply to levels 4, 6 and 8. The seed chooses an initial index in each level's fixed cyclic path. A warning uses the existing score-pop raster at two seconds; the first move is at five seconds, then every three seconds. A cook's collision footprint in the destination makes that move wait until the next cadence. Movement treats the occupied tile as a counter; the authored level stays immutable. The TV draws station-plating with the existing plaque raster labelled “Trolley”. The validator checks path floor, cardinal moves including wraparound, safe spawns, connected floor and station access at every occupied position. No final trolley artwork is supplied.

Levels 5–8 each have two plating counters. The legacy all-dish test kitchen also converts a spare plate rack to plating, preserving its collision footprint and ample plate stock. It remains outside progression; its source JSON has a parity assertion in the game suite.

## Level catalogue

Menus are cumulative in this order: chicken-rice, kopi-teh, char-kway-teow, satay, laksa, rojak, kaya-toast. Level 8 retains all seven.

| Id | Venue | Dishes | Twist | Layout | Plating | Fires |
|---|---|---|---|---|---|---|
| kopitiam-first-shift | kopitiam | 1 | lunch rush | original 11 × 6 perimeter, unchanged | 1 | No |
| kopitiam-coffee-break | kopitiam | 2 | lunch rush | square island with circulation on both sides | 1 | No |
| hawker-wok-line | hawker centre | 3 | pass counter | north spine with two gaps; plating south | 1 | No |
| hawker-satay-supper | hawker centre | 4 | trolley | L-shaped island and eastern trolley aisle | 1 | No |
| pasar-laksa-lane | pasar malam | 5 | pass counter | southern spine with two gaps | 2 | Yes |
| pasar-rojak-night | pasar malam | 6 | trolley | western L and separate middle island; northern trolley aisle | 2 | Yes |
| zi-char-toast-shift | zi char | 7 | pass counter | north spine with two gaps and a southern branch | 2 | Yes |
| zi-char-full-house | zi char | 7 | trolley | twin islands, narrow cross-aisles and central trolley route | 2 | Yes |

## TV and batch UAT hand-off

The dev host accepts `?level=<id>` through its game-launch registry. Production ignores this parameter. The chosen id survives picker and tutorial. The TV preloads the chosen round and tutorial only, uses that round's manifest decoded-byte total (undefined if absent), and prepares that level's plaques before readiness. Levels 2–8 retain generated backgrounds until A-06b supplies their bakes. Level 1 retains its T-20 bake.

Batch UAT must inspect every kitchen, pass-counter hand-offs, moving trolleys and their warnings, all dishes on levels 5/8, washing, extinguishing on level 5, no fire on level 4, and rush/remount behaviour. Visual correctness is pending that inspection; no screenshots were produced here.

## Validation

Final checks ran one at a time with VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a 900-second cap. Every DOM/browser test was excluded.

| Check | Result |
|---|---|
| Vitest, all games/tabao-rush | PASS — 50 files, 578 tests, 272.29 s |
| Final affected-area regression | PASS — 9 files, 202 tests |
| pnpm exec tsc -b tsconfig.build.json | PASS |
| ESLint, every changed TypeScript file | PASS — zero warnings |
| pnpm run lint:design | PASS — 650 files scanned |
| node tools/assets/export_levels.mjs --check | PASS — current eight progression sources |
| Level 1 source diff | Empty — original JSON byte-identical |

Earlier runs under severe machine load had timeouts in existing stress/renderer scans (one-minute load reached about 125 on eight available CPUs). The full quiet rerun above resolves those failures without changing a timeout or budget. A real extinguisher-label clearance failure was corrected in the level data. The sampled-input fixture now replans around the live trolley rather than following a route through an occupied tile.

Final full-suite PERF-040 result on zi-char-full-house: 12,600 measured eight-cook steps, p95 **0.028125 ms**, p99 **0.040458 ms**, no detected contention; limits remain 1.67 / 3.34 ms. Seed 807 completed 0 and expired 16 orders; measured seed 808 completed 0 and expired 15. The final isolated affected-area run independently measured p95 0.028416 / p99 0.053167 ms with no contention.

Raw command output is under /private/tmp/t11-vitest-quiet.log, /private/tmp/t11-levels-final.log, /private/tmp/t11-tsc.log, /private/tmp/t11-eslint.log, /private/tmp/t11-design.log and /private/tmp/t11-export.log.

The promoted reviewer probe exercises every allowed dish on every level (35 combinations), plate washing on levels 2–8 and forced-fire extinguishing on levels 5–8 through sampled inputs. The eight-cook PERF-040 sample uses a full seed-807 warm-up and seed-808 complete round, timing at least 10,000 simulation steps on zi-char-full-house. These bots are largely walking: this does not establish dish throughput, and bare pnpm perf still selects the default level.

## Close-out

In-scope implementation and automated checks complete; prepared for integrator review and batch UAT. No commit, push, merge or generated assets/dist changes. Out of scope: final art/baking, balance tuning, player-facing level selection, browser UAT and shared trackers.

## Requests

A-06b: bake the seven final source JSONs after integration, register their manifest rounds/background records and review the temporary trolley body before final art. The legacy test-kitchen bake also needs regeneration if reused visually after its spare rack conversion; its collision footprint is unchanged. T-16: assess eight-cook throughput and solo laksa timing. T-13: supply normal player-facing level selection.

Outstanding scope request: the standalone export-script guard for zi-char-test-kitchen.json needs a two-line edit under tools/assets, outside this brief's allowed paths. Import FULL_KITCHEN alongside LEVELS in tools/assets/export_levels.mjs, then iterate [...LEVELS, FULL_KITCHEN]. A parity regression in the allowed game suite currently guards its exact export fields. The explicit scope exception was requested but not granted; the script and tools/assets/level-export.test.ts remain untouched.
