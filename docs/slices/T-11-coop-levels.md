# T-11 — Co-op levels (round 1b)

Scope: TR-040, TR-050, TR-010, TR-057. Implements the supplied round-1 brief and D-330 ruling; no art, UI controls, dependencies or shared trackers changed.

Eight cumulative co-op menus span two venues each. Each kitchen uses lunch rush: twice the order cadence in its final 60 seconds, retaining queue limits and patience. The first kitchen's collision, stations and spawns remain byte-identical to its existing A-06 source. The old all-dish test kitchen remains exported for fixtures but is outside progression. Three chop boards cover the worst eight-cook order demand, including rush slots. Fires are enabled only from ordinal 5, with a fixed reachable extinguisher checked by the validator.

Programmatic callers use `createRound({ levelId })` (exported by the game package) with the normal session/harness flow. Empty options keep level 1. The picker and tutorial retain the chosen id. This factory supplies the choice outside the settings schema, so it adds no lobby UI. Unknown ids fail before session creation.

## A-06b hand-off

The seven new `assets/src/tabao-rush/levels/<id>.json` files use the existing `export_levels.mjs` format: id, venue, dimensions, collision, station anchors and spawns. Level 1 needs no rebake. For each new id, A-06b needs to register the render jobs, background sets and per-level rounds (extending `tabao-rush`) in its pipeline configuration, establish the venue treatment (hawker centre and pasar malam are new venues), bake static fixture bodies and the background, export anchors.json and collision.json, validate the full-screen projection and floor treatment, and publish the levelBackgrounds manifest entry. No new twist imagery is required. Until entries exist, the TV uses its generated kitchen fallback prepared before readiness. No Blender or asset packing was run here.

## Validation

Final results:

| Check | Result |
|---|---|
| Vitest, `games/tabao-rush`, excluding every DOM/browser test | PASS: 46 files, 511 tests, 248.35 s |
| `pnpm exec tsc -b tsconfig.build.json` | PASS |
| ESLint, all changed TypeScript files, zero warnings | PASS |
| `pnpm run lint:design` | PASS: 644 files scanned |
| Isolated PERF-040 regression | PASS: 12,600 timed eight-cook steps on `zi-char-full-house`, p95 0.021917 ms, p99 0.034875 ms, no detected contention |

The performance regression runs a complete unmeasured seed-807 warm-up, then a complete seed-808 match with eight seeded bots; it times only the simulation step. Limits remain p95 1.67 ms / p99 3.34 ms. The final whole-suite timing sample detected contention, so it is not used for the budget assessment; the subsequent isolated run above is the assessed sample.

Coverage includes byte parity with level 1's unchanged baked source, parity of every new bake source, catalogue validation, monotonic menus, all selected ids through picker/tutorial skip, bot-free solo first-dish cooking through sampled inputs on every real layout, forced burnt-food ignition only from level 5, doubled rush arrival counts/cadence and deterministic replay, and the TV's publication-skipping announcement hook. Existing renderer label/cue checks cover all eight layouts.

Required checks ran separately, with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false, each capped at 900 seconds. DOM and browser tests are excluded.

## Close-out

Round 1b implementation and required automated checks complete. Level 1 retains its exact collision/station/spawn source bytes. All eight levels use the one implemented small twist, lunch rush; their station arrangements and collision data are distinct. No commit, push, merge, network, installation or Blender execution. Browser/visual UAT remains with the integrator under the supplied brief.

Menu progression (cumulative):

| Ordinal | Id | Venue | Added dish | Fires |
|---|---|---|---|---|
| 1 | kopitiam-first-shift | kopitiam | chicken-rice | No |
| 2 | kopitiam-coffee-break | kopitiam | kopi-teh | No |
| 3 | hawker-wok-line | hawker centre | char-kway-teow | No |
| 4 | hawker-satay-supper | hawker centre | satay | No |
| 5 | pasar-laksa-lane | pasar malam | laksa | Yes |
| 6 | pasar-rojak-night | pasar malam | rojak | Yes |
| 7 | zi-char-toast-shift | zi char | kaya-toast | Yes |
| 8 | zi-char-full-house | zi char | None; all seven retained | Yes |

## Requests

Integrator: review layouts and tuning in batch UAT; A-06b supplies the seven baked backgrounds. T-13 supplies player-facing level selection. T-16 owns balance and star tuning; thresholds retain the existing defaults.
