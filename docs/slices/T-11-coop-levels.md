# T-11 — Co-op levels, round 4

Goal: eight distinct co-op kitchens with working twists, eight-cook plating capacity and the chosen kitchen on the TV.

Scope: TR-050, TR-051, TR-040, TR-010, TR-057, D-093(j), PERF-024, PERF-040; D-334/OQ-063 govern this round. Level 1's source JSON remains byte-identical. No installs, network, commits, Blender, DOM tests or browser tests.

The seven new kitchens have authored floor footprints, rather than rotated station lists. Pairwise compiled floor sets must differ by at least thirteen tiles. The pass-counter kitchens use counter clusters with alternate circulation routes; pantry ingredients and plating remain on opposite sides. Round 3 widens links in levels 3–8 to satisfy the articulation-point rule and the thirteen-tile layout difference. The item put/pick-up rules are unchanged, and real-input tests leave a cucumber on a pass counter and retrieve it from the opposite side.

Lunch rush applies only to levels 1–2: the final minute halves the arrival interval, rounded up to an integer step. The TV catches a skipped publication across the boundary but suppresses a catch-up pop when first mounted after that boundary.

Trolleys apply to levels 4, 6 and 8. The seed chooses an initial index in each level's fixed cyclic path. A warning uses the existing score-pop raster at two seconds; the first move is at five seconds, then every three seconds. A cook's collision footprint makes that move wait until a later cadence after the cook leaves. A floor item or reserved throw landing starts a two-second wait, then reverses the trolley along its four-tile loop. Movement treats the occupied tile as a counter; the authored level stays immutable. The TV draws station-plating with the existing plaque raster labelled “Trolley”. The validator checks path floor, cardinal moves including wraparound, safe spawns, connected floor without single-tile chokepoints and station access at every occupied position. No final trolley artwork is supplied.

Levels 5–8 each have two plating counters. The legacy all-dish test kitchen also converts a spare plate rack to plating, preserving its collision footprint and ample plate stock. It remains outside progression; its source JSON has a parity assertion in the game suite.

## Level catalogue

Menus are cumulative in this order: chicken-rice, kopi-teh, char-kway-teow, satay, laksa, rojak, kaya-toast. Level 8 retains all seven.

| Id | Venue | Dishes | Twist | Layout | Plating | Fires |
|---|---|---|---|---|---|---|
| kopitiam-first-shift | kopitiam | 1 | lunch rush | original 11 × 6 perimeter, unchanged | 1 | No |
| kopitiam-coffee-break | kopitiam | 2 | lunch rush | square island with circulation on both sides | 1 | No |
| hawker-wok-line | hawker centre | 3 | pass counter | north/central pass clusters with alternate routes; plating south | 1 | No |
| hawker-satay-supper | hawker centre | 4 | trolley | staggered northern/western counters; southern trolley loop | 1 | No |
| pasar-laksa-lane | pasar malam | 5 | pass counter | southern pass clusters with alternate routes | 2 | Yes |
| pasar-rojak-night | pasar malam | 6 | trolley | western/southern counter clusters; central trolley loop | 2 | Yes |
| zi-char-toast-shift | zi char | 7 | pass counter | northern pass clusters with alternate routes | 2 | Yes |
| zi-char-full-house | zi char | 7 | trolley | southern/eastern counter clusters; northern trolley loop | 2 | Yes |

## TV and batch UAT hand-off

The dev host accepts `?level=<id>` through its game-launch registry. Production ignores this parameter. The chosen id survives picker and tutorial. The TV preloads the chosen round and tutorial only, uses that round's manifest decoded-byte total (undefined if absent), and prepares that level's plaques before readiness. Levels 2–8 retain generated backgrounds until A-06b supplies their bakes. Level 1 retains its T-20 bake.

Batch UAT must inspect every kitchen, pass-counter hand-offs, moving trolleys and their warnings, all dishes on levels 5/8, washing, extinguishing on level 5, no fire on level 4, and rush/remount behaviour. Visual correctness is pending that inspection; no screenshots were produced here.

## Round 2 validation (historical)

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

Round 3 resolves the export-script scope request: its two-line change now exports/checks all eight progression kitchens and FULL_KITCHEN. A-06b must regenerate all three test-kitchen looks (terrazzo/tile/golden): anchors.json still lists dish-rack-28 at tile 45, which is now plating-extra. Re-bake the background bodies and anchor sidecars, then repack manifest bakedBodies; collision stays the same. Re-bake the changed progression layouts (levels 3–8) as well as supplying the remaining unbaked levels. Until matching bodies and frames exist, the TV uses the generated kitchen and never decodes a mismatched background atlas.

## Round 3 fixes and validation

TR-050/TR-051/PERF-024: background selection and preload require exact station ids and an existing frame. The FULL_KITCHEN dev state (play, no roundLevelId) retains its generated background; level 1 retains its valid bake. Tests cover both drawing and decode exclusion, plus chosen DEV round construction and production ignoring the query, without a browser.

Every level now rejects any articulation point in its static work-floor graph: removing any one floor tile must leave all remaining floor connected. This covers spawns and station access throughout the floor. Trolley validation additionally requires each station's facing access tile to remain reachable at every path position. Level 1's layout and JSON are unchanged. Levels 3–8 were widened/rearranged to pass that rule and differ pairwise by at least thirteen floor tiles; level 2 is unchanged.

Level 4: central island at 35–40 / 50–55; north and south routes link through both ends, with the trolley at 56–58.
Level 6: columns 1–2 remain open through rows 1–4; islands/edge counters at 26–28, 34, 36–39, 55, 65–66, 72–73; trolley at 40–42.

The trolley cannot share a tile with a dropped item or thrown landing. Its collision view no longer allocates a 90-tile array each step: a weak cache owns one immutable Level/tiles buffer per authored level and visited trolley tile, allocating only on first use of a position. Repeated steps reuse that view, and the authored tiles remain unchanged. The sprite capacity includes an explicit trolley slot, with a saturation test covering capped cook/item/shadow/fire reservations. Trolley plaques pre-render each path tile's label geometry and select the current tile's texture without per-step raster work.

The cue clearance sweep now excludes ingredient-only tiles, which never render progress cues, and uses the unclamped numeral expectation where no northern cue band exists. Existing overlap, numeral-cover and head-clearance limits remain unchanged.

Round 3 checks:

| Check | Result |
|---|---|
| Vitest, games/tabao-rush plus game-registry.test.ts | PASS — 51 files, 588 tests, 264.29 s |
| Final registry type narrowing / asset-fixture lint fix | PASS — focused reruns, 4 + 7 tests |
| pnpm exec tsc -b tsconfig.build.json | PASS |
| ESLint on all 19 changed TypeScript/MJS files | PASS — zero warnings |
| pnpm run lint:design | PASS — 651 files scanned |
| node tools/assets/export_levels.mjs --check | PASS — eight progression sources plus test kitchen |
| git diff --check; levels 1–2 source diffs | PASS; empty source diffs |

Final full-suite PERF-040: 12,600 eight-cook steps on zi-char-full-house, p95 0.030250 ms / p99 0.049917 ms, no detected contention. Seed 807 completed 0 / expired 16; measured seed 808 completed 0 / expired 15. The same walking/order-arrival limits described above apply; this does not establish dish throughput.

Logs: /private/tmp/t11-tests-pass.log, /private/tmp/t11-registry-final.log, /private/tmp/t11-assets-final.log, /private/tmp/t11-cue-final.log, /private/tmp/t11-tsc-round3.log, /private/tmp/t11-eslint-round3.log, /private/tmp/t11-design-round3.log and /private/tmp/t11-export-round3.log.
 All checks run sequentially with a 1,200-second cap, VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; no DOM/browser tests, network, installs, commits or Blender.

Integrator/Randy notes retained: “Trolley coming” remains on the existing order-card pop slot. The plating-counter trolley body needs its own design board. Pass counters invite hand-over but do not force it; forcing it needs split kitchens (T-14/OQ-063). PERF-024 for levels without manifest rounds remains unassessed until A-06b; no GPU-byte budget claim or visual UAT claim is made here.


## Round 4 — TR-050, TR-051

Acceptance: removing the trolley tile and then any cook tile leaves all remaining floor connected at every path position; all eight layouts remain distinct by at least thirteen tiles; every dish remains servable; levels 1–2 stay byte-identical. Items and reserved throw landings trigger reversal after two seconds of continuous waiting; cooks keep the trolley waiting until they move. Baked backgrounds require matching station ids and tiles from their manifest station-anchor sidecar, fetched during preload. A missing or mismatched sidecar falls back to the generated kitchen. The screen caches that comparison per level id.

The round 3 parked-trolley chokepoints have regression tests isolated from station placement. Levels 4, 6 and 8 are re-laid and their source JSON regenerated; no other level source changed. The level 4 path moves away from the east edge, where parking at 57/58 unavoidably leaves a single-link spur. Interior counter/island tiles (15 × 6, zero-based):

- Level 4: [16,17,25,31,35,36,38,46,53,56,57,61]; trolley [49,50,65,64].
- Level 6: [21,38,46,47,51,52,53,61,62,63,64,70,71]; trolley [40,41,56,55].
- Level 8: [28,33,40,41,51,55,56,61,62,63,68]; trolley [20,21,36,35].

All three trolleys now use four-tile loops: the previous backtracking paths could still strand a trolley at an endpoint when its only neighbour held a plate. A test puts a plate on the next tile from every starting position and confirms movement away after reversal. The trolley keeps its three-second movement cadence. Item-wait timing is deterministic simulation state; clearing the obstruction resets the wait and cooks suppress reversal. Regression tests cover a dropped plate, reserved landing, two-second boundary and indefinite cook waiting. The pool saturation test now expects the literal 3,147 slots, and the plaque loop uses `candidateLevel` to avoid shadowing.

No DOM/browser tests or visual UAT are authorised this round. Integrator UAT should inspect the three re-laid kitchens and the reversal cue/body, then serve dishes from both plating counters.

### Close-out

All checks ran sequentially with VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and a 1,200-second cap per command:

| Check | Result |
|---|---|
| Vitest games/tabao-rush, excluding *.dom.test.ts | PASS — 50 files, 592 tests, 304.25 s |
| Final asset/trolley tests after lint-only test edits | PASS — 2 files, 19 tests |
| pnpm exec tsc -b tsconfig.build.json | PASS |
| ESLint on all 13 changed TypeScript files | PASS — zero warnings |
| pnpm run lint:design | PASS — 651 files scanned |
| node tools/assets/export_levels.mjs --check | PASS |
| Independent topology, item and secondary-plating probes | PASS — 29 tests; all 25 secondary-plating dishes served |
| git diff --check; levels 1–2 source diffs | PASS; empty source diffs |

The independent topology probe finds no articulation points with any trolley parked, including FULL_KITCHEN. The minimum pairwise floor difference is 13. The secondary-plating probe uses a stash counter outside the trolley loop: its original first-counter stash could ask the sampled routing fixture to enter the currently occupied trolley tile while the cook itself prevented its next move. Using another legal counter serves all 25 dishes without changing simulation rules or moving a cook artificially.

Eight-bot complete-round trolley moves, in seed order 808 / 809 / 810:

| Level | 808 | 809 | 810 |
|---|---:|---:|---:|
| 4 hawker-satay-supper | 25 | 36 | 25 |
| 6 pasar-rojak-night | 40 | 30 | 29 |
| 8 zi-char-full-house | 19 | 17 | 17 |

Across all nine matches, the trolley never shared its tile with a floor item, reserved landing or in-flight floor destination. Cook waits still suppress movement. The full-suite PERF-040 case measured 12,600 eight-cook steps at p95 0.029000 ms / p99 0.055500 ms, with no detected contention. This remains a walking/order-arrival simulation, not a dish-throughput claim.

Final logs and the exact probes are saved in `uat/evidence/T-11-coop-levels/round4/`. No DOM/browser tests, commits, installs, network, generated dist changes or out-of-lane edits.

### Requests

A-06b must bake the latest level 4/6/8 station positions and footprint; the round 3 re-bake requests remain. Claude/integrator owns visual UAT and merge.
