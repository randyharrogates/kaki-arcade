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

## Round 5 — review 4 / D-337 (TR-050, TR-051, PERF-024)

The supplied D-337 ruling authorises full trolley-path exclusion for loose items, off-path access for every counter, and production publication of the station-anchor sidecars. Only the requested source/test paths and this slice note are changed; no commits, installs, network, DOM/browser tests or persistent generated-dist changes are made.

- `apps/web/atlas-assets.ts` publishes every distinct `levelBackgrounds[*].stationAnchors` beside the manifest. JSON is allowed only for those explicit references, with the existing safe basename restriction. The real-manifest regression compares every published sidecar's bytes and verifies that no other JSON is emitted; negative cases reject an unreferenced JSON atlas and an unsafe anchor path.
- `rules/items.ts` excludes the entire path from drop/throw resting places and emergency floor selection. Path landings use the nearest free non-path floor by squared distance, with ascending tile index breaking ties; occupied and reserved floor is avoided before the existing conservation fallback. Redirected flights publish the destination tile centre. Backtracking throws also redirect a selected path tile. The current-tile guard remains for isolated states without a path. D-336's deterministic two-second reversal is retained for reserved landings.
- The validator requires every counter to have a cardinally adjacent, walkable, non-station access tile off the path, on all eight levels. Inaccessible counters become walls; pass-counter hooks retain only actual counters. Stations, spawn tiles, work-floor routes and trolley paths are unchanged. Tests validate all eight levels and reject inaccessible-counter variants.
- The level 1/2 regression is renamed to describe its actual baked-source and spawn-fixture comparisons.

Re-laid surfaces (zero-based counter → wall tiles): level 3 [3,4,13,29,44,58,59,73,74,87,88]; level 4 [1,2,10,15,16,30,45,60,76,79,80]; level 5 [3,74,79,87,88]; level 6 [6,45,60,61,62,76,77,78,79,85,86]; level 8 [5,6,13,29,60,76,77,78,83]. Levels 1, 2 and 7 are unchanged, including their source JSON.

### Close-out

Evidence and the exact trolley/plating probes are under `uat/evidence/T-11-coop-levels/round5/`. Each command uses VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, has a 1,200-second cap and excludes DOM/browser testing. Final Vitest uses an explicit two-worker limit as well.

| Check | Result |
|---|---|
| Final games/tabao-rush + atlas-assets Vitest, excluding *.dom.test.ts | PASS — 51 files, 608 tests, 384.25 s |
| Final independent trolley + original review plating probes | PASS — 38 tests: 12 complete eight-bot rounds and all 35 plating journeys |
| Follow-up after lint-only edits | PASS — 2 files, 27 tests |
| pnpm exec tsc -b tsconfig.build.json | PASS; repeated by production build after lint-only edits |
| ESLint, all seven changed TypeScript files | PASS — zero warnings |
| Design lint | PASS — 651 files |
| node tools/assets/export_levels.mjs --check | PASS |
| Production compilation and actual output sidecars | PASS — both sidecars present and byte-identical to assets/dist source |
| Round asset budgets, `pipeline.py --check assets/dist/manifest.json` | PASS — PERF-023/024 on the production source manifest |
| Production transfer budgets | FAIL — deploy shell 1,504,752 gzip bytes / 1,500,000 (4,752 over); host entry 809,262 / 1,500,000 and controller entry 171,186 / 300,000 PASS |

The two published JSON sidecars add 25,578 raw / 2,461 gzip bytes to deployment. Level 1's `data-514b1e6af6c83b74.json` and the legacy test kitchen's `data-acecefc716c4d86c.json` are both present in the actual production output. No unrelated JSON is added by the publisher. The shell failure stops the standard build before its round-asset budget phase, so the exact production source manifest is checked separately with `python3 tools/assets/pipeline.py --check assets/dist/manifest.json`. An unnecessary scratch repack into `/private/tmp/t11-round5-assets` was stopped in favour of this direct production-manifest check; no rendering or persistent assets/dist changes were made. No threshold is changed.

Final complete-round trolley probe: each cell is moves / longest still spell in simulation steps (60 Hz), including initial warning and movement cadence. Every round ended normally. All 12 rounds had zero floor items or reserved landings anywhere on the trolley path, and zero reversals. Bots served no dishes; this is movement evidence, with dish servability covered separately by the plating journeys.

| Level | Seed 808 | Seed 809 | Seed 810 | Seed 811 |
|---|---:|---:|---:|---:|
| 4 | 49 / 719 | 53 / 719 | 40 / 1499 | 43 / 899 |
| 6 | 53 / 660 | 46 / 959 | 60 / 719 | 54 / 539 |
| 8 | 39 / 899 | 50 / 1079 | 55 / 539 | 51 / 1079 |

Level 8 seed 811 improves from the review's 8 moves / 4,859 still steps to 51 moves / 1,079 still steps (17.98 seconds). Cook occupancy continues to delay the trolley. The initial suite exposed the isolated no-path trolley regression; the restored current-tile fallback passed its rerun and the final full suite. ESLint's type/assertion fixes passed the follow-up tests and final lint.


### Requests

A-06b/integrator: reflect the counter-to-wall surfaces in levels 3/4/5/6/8 in the next bake, alongside the previous station/footprint bake requests. Claude owns the visual review and integration UAT. The shell transfer budget needs 4,752 gzip bytes reclaimed by the owning lane/integrator; optimisation outside this brief and any threshold change are not authorised. This round is not fully verified until that production-budget failure is resolved.

## Round 6 — review 5 (TR-009, TR-050; D-337)

- `rules/items.ts` keeps the flight endpoint at `throwEnd`, so swept catches follow the aimed segment and stay within THROW_RANGE. Only the uncaught resting tile is redirected. The level 4 tile-20/down → tile-65 teammate regression catches successfully. Existing endpoint tests now distinguish the aimed flight endpoint from the resting tile.
- Off-path floor selection traverses cardinal floor adjacency from the aimed endpoint, excludes stations/walls/counters, and rejects direct relocation segments that cut through those surfaces (including corner ties). It prefers free/unreserved tiles, then nearest floor-adjacent distance, squared distance and ascending tile index; a full eligible area conserves the item on an occupied off-path tile. Level 8 tile 22/facing 3 and tile 36/down with six nearer choices occupied are covered by reachability and segment-obstruction assertions.
- `rules/stations.ts` checks path exclusion before using the cook's floor tile for a separated cup, otherwise using the same off-path selector. The regression uses a bin cardinally adjacent to a path tile with neighbouring counters unavailable, exercising the floor fallback.

### Close-out

The supplied `flight` and `flightold` probes both pass. Catch misses exclude the trolley's current tile:

| Level | HEAD~1 (`flightold`) | Round 6 (`flight`) |
|---|---:|---:|
| 4 | 1 | 1 |
| 6 | 2 | 2 |
| 8 | 7 | 7 |

Both probes report zero flight segments crossing a wall/station and zero flights beyond THROW_RANGE. The focused landing/trolley/edge rerun passes 33 tests; the final explicit six-tile crowded fixture rerun passes all three landing tests. The supplied `settle` and `crowd` probes pass (two tests), with no obstruction crossings in the crowd relocation sequences. The initial complete suite exposed old redirected-endpoint assertions and a cup fixture that selected an available counter instead of the intended floor fallback; both are corrected before the final run.

All commands run sequentially with a 1,200-second cap, VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and the supplied ports; Vitest explicitly excludes `*.dom.test.ts` and uses `--maxWorkers=2`. Logs are under `/private/tmp/t11-{vitest-final,focused,flight,settle-crowd,landing-final,tsc,eslint,design,export}.log`.

| Check | Result |
|---|---|
| Final games/tabao-rush non-DOM Vitest | PASS — 51 files, 606 tests, 243.79 s |
| `pnpm exec tsc -b tsconfig.build.json` | PASS |
| ESLint on all five changed TypeScript files | PASS — zero warnings |
| Design lint | PASS — 652 files |
| `node tools/assets/export_levels.mjs --check` | PASS |
| `git diff --check` | PASS |

No layout, asset, contract, tracker or dependency changes. No DOM/browser tests, production build, network, installs or commits. The existing untracked evidence folder is left untouched. Visual UAT remains with Claude/integrator.

### Requests

None added in this round. Earlier bake/integration requests remain with their owners; this round does not assess or change the separately owned PERF-022 measurement.

## Round 7 — review 6 (TR-009, TR-050; D-337, DESIGN §3)

- Restored main's resting-point walk-back, including occupied endpoints and the extinguisher counter. The first leg and its swept catch segment end at that same walked-back point.
- Only a main-compatible rest on a trolley path adds a second leg. Its published start equals the first endpoint; its end is the selected off-path floor centre. It uses the D-051 fast token (144 ms), reserves the final tile, rejects throws too late to complete both legs, and disables catches after the first leg.
- The TV evaluates both arcs and the following shadow directly at the render clock, bypassing straight-line sprite interpolation for flight sprites. The shared endpoint has zero arc height on both sides; the hop ends exactly at the floor centre.
- Restored the occupied-edge assertion and the trolley test's same-tile rule when no hop exists. Added clear/full-occupancy sweeps over all actual floor tiles and eight facings on all eight levels, checking hop continuity, floor-only segments, no path rests, no hop catches, and end/rest gaps without a hop. The tile 20 → 65 level 4 catch regression remains covered. Pure host-model tests check the shared boundary and both arcs.

### Close-out

Probe logs: `/private/tmp/t11-r7-probes.log`; adapted probe sources and main reference: `/private/tmp/t11-round7-probes/`. The catch probe includes both clear and occupied endpoints and path landings (the supplied probe omitted path landings); both implementations are stepped over the first leg. There are no catch differences, including on the trolley levels.

| Level | Catch differences from main | Round 7 only | Main only |
|---|---:|---:|---:|
| 1 | 0 | 0 | 0 |
| 2 | 0 | 0 | 0 |
| 3 | 0 | 0 | 0 |
| 4 | 0 | 0 | 0 |
| 5 | 0 | 0 | 0 |
| 6 | 0 | 0 | 0 |
| 7 | 0 | 0 | 0 |
| 8 | 0 | 0 | 0 |

The jump probe excludes second-leg flights when measuring end/rest gaps. Every remaining end/rest pair shares a tile; main's maximum is unchanged. Distances rounded to two decimals.

| Level | Clear maximum, no hop | Occupied maximum, no hop | Main clear / occupied |
|---|---:|---:|---:|
| 1 | 0.71 | 0.71 | 0.71 / 0.71 |
| 2 | 0.71 | 0.71 | 0.71 / 0.71 |
| 3 | 0.71 | 0.71 | 0.71 / 0.71 |
| 4 | 0.71 | 0.71 | 0.71 / 0.71 |
| 5 | 0.71 | 0.71 | 0.71 / 0.71 |
| 6 | 0.71 | 0.71 | 0.71 / 0.71 |
| 7 | 0.71 | 0.71 | 0.71 / 0.71 |
| 8 | 0.71 | 0.71 | 0.71 / 0.71 |

The first exhaustive-sweep run exceeded the default five-second test timeout; its assertions completed successfully and it now has a 60-second limit. The first full run passed 607 tests and flagged four per-frame allocation sites in the new host code; reusable pose storage and a fixed tracking pool fix those sites. All 30 focused tests then passed, including the allocation guard.

Checks ran one at a time under the 1,200-second wrapper with VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and ports 6270/6271/6272. Early exploratory full-suite attempts were interrupted before results; the completed runs and final cleanup validation are listed here.

| Check | Result |
|---|---|
| games/tabao-rush non-DOM Vitest | PASS — 51 files, 608 tests, 300.30 s |
| Focused tests after type-only lint cleanup | PASS — 3 files, 30 tests |
| Adapted catch/jump probes | PASS — 2 files, 2 tests |
| `pnpm exec tsc -b tsconfig.build.json` after cleanup | PASS |
| ESLint on eight changed TypeScript files | PASS — zero warnings |
| Design lint | PASS — 652 files |
| `node tools/assets/export_levels.mjs --check` | PASS |
| `git diff --check` | PASS |

Final logs: `/private/tmp/t11-r7-{vitest-final,lint-cleanup-tests,probes,tsc-final,eslint-final,design,export}.log`. Branch remains `issue/T-11-coop-levels` at `d9d38e93`, with no commit. No layout, asset, contract, tracker, lockfile or dependency changes. No DOM/browser tests, network, installs or commits. Existing untracked evidence is untouched. Visual review remains with Claude/integrator.

### Requests

None added.

## Round 8 — bots and the trolley (TR-050, TR-053; D-336, D-337; DESIGN §3)

### Close-out

Bots exclude every trolley-path tile from parking, work approaches and yielding. BFS prefers routes off the track, permits crossings when needed, and blocks the trolley's current and next tiles (including reverse direction). A cook on the track takes the shortest off-track exit before reconsidering work. Work reservations cannot erase that evacuation route. Cooks clear the track with their full collision radius before waiting. Empty routes on trolley levels are reconsidered when an obstruction clears. Recipe and order selection are unchanged.

Round 8b traced the 148-tick failure to a cook circling another cook while centring on a track waypoint, then following the old crossing along the track before reversing. Prioritising the shortest exit fixes that case. Evacuation uses its own route so ordinary idle/work reservations cannot replace it with an empty path. Physical cook collision and the current/next trolley blocks still apply.

The hop's peak is `0.25 × distance in tiles × TILE`; a one-tile hop peaks at 30 px. Leg 1 retains its existing height. The model test covers shared endpoints, the diagonal hop and a one-tile hop.

`trolley-bots.test.ts` runs full eight-bot rounds on levels 4, 6 and 8, seeds 808–811. It checks at least 40 trolley moves, a longest still spell under 10 s, no continuous bot occupancy of the path over 2 s, safe cached routes/goals and parking. The stuck diagnostic follows review 7's progress-anchor method; it does not count cooks already at a goal. General bot stalls away from the path remain outside this round (T-12b).

`l1-parity.test.ts` checks seeds 808/809, team sizes 4/8 with an idle human, both with the authored lunch rush and with main's cadence in the fixture. **Exact authored-level parity conflicts with D-330:** the required lunch rush changes the seed-808/team-4 score by one point. Removing only that twist in the comparison fixture matches main exactly. Production lunch-rush behaviour is retained; no recipe/order logic or level data was changed.

Full-round results, seeds listed individually; cook-blocked share uses all 12,600 round ticks. “Stuck” counts bots with a route that made no progress for over 10 s; the one stall is away from the trolley path and remains T-12b.

| Level | Seed | Moves | Longest still (s) | Cook-blocked | Bots stuck >10 s | Longest path occupancy (ticks) |
|---|---:|---:|---:|---:|---:|---:|
| 4 | 808 | 69 | 5.02 | 0.032% | 0 | 20 |
| 4 | 809 | 69 | 5.02 | 0% | 0 | 12 |
| 4 | 810 | 69 | 5.02 | 0.111% | 0 | 0 |
| 4 | 811 | 69 | 5.02 | 0.111% | 0 | 20 |
| 6 | 808 | 68 | 6.00 | 1.270% | 0 | 60 |
| 6 | 809 | 69 | 5.02 | 0% | 0 | 0 |
| 6 | 810 | 69 | 5.02 | 0.627% | 1 | 22 |
| 6 | 811 | 69 | 5.02 | 0.032% | 0 | 0 |
| 8 | 808 | 69 | 5.02 | 0% | 0 | 0 |
| 8 | 809 | 69 | 5.02 | 0% | 0 | 0 |
| 8 | 810 | 69 | 5.02 | 0.841% | 0 | 23 |
| 8 | 811 | 69 | 5.02 | 0.032% | 0 | 4 |

| Seed | Team | Authored dishes / score | Main-cadence dishes / score |
|---|---:|---:|---:|
| 808 | 4 | 12 / 1151 | 12 / 1152 |
| 808 | 8 | 14 / 1343 | 14 / 1343 |
| 809 | 4 | 12 / 1151 | 12 / 1151 |
| 809 | 8 | 14 / 1346 | 14 / 1346 |

Checks ran one at a time under the 1,200-second process-group cutoff with `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and ports 6270/6271/6272. The initial ESLint run found unfinished-test typing/output issues and dynamic deletion; these were corrected, then lint and the affected tests/typecheck reran successfully.

| Check | Result |
|---|---|
| games/tabao-rush non-DOM Vitest | PASS — 55 files, 679 tests, 413.95 s |
| Focused tests after lint cleanup | PASS — 3 files, 13 tests |
| `pnpm exec tsc -b tsconfig.build.json` after cleanup | PASS |
| ESLint on all five changed TypeScript files | PASS — zero warnings |
| Design lint | PASS — 657 files |
| `node tools/assets/export_levels.mjs --check` | PASS |
| `git diff --check` | PASS |

Evidence: [round 8 logs](../../uat/evidence/T-11-coop-levels/round8/). Branch remains `issue/T-11-coop-levels`; work is uncommitted as the brief requires. No DOM/browser tests, installs, network, layout changes, recipe/order changes, commits or pushes. All pre-existing work and evidence were preserved. The literal authored-level main-score parity is the single outstanding brief conflict described above; it is not reported as an exact parity pass.

### Requests

Integrator: reconcile the literal main-score parity requirement with D-330's level-1 lunch rush. The known one-point difference is retained rather than changing the authored twist or bot recipe/order logic. Batch visual review still needs the landing/hop frame strip noted in review 7; no DOM/browser test is authorised for this round.
