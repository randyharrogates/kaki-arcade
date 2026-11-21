# T-24 — Tutorial kitchen bake (round 2)

Requirements: TR-055, TR-041, PERF-023, PERF-024; existing Blender route and no-flat-background direction.

## Implementation

- `tools/assets/export_levels.mjs` exports TUTORIAL_LEVEL, deriving collision, station
  bodies and spawns from runtime tiles and using level one's kopitiam venue.
- Tutorial tile 14 now uses the co-op simulation's `stationType: 'serving'`, with body ID
  `tutorial-serving` and no word label. The exporter regenerated `tutorial.json` with
  that body. The cucumber crate retains its normal ingredient plaque.
- A tutorial-only serving interaction accepts chopped cucumber during step 4 without
  requiring a recipe or order. Completion follows actual removal from the cook's hand;
  1, 4 and 8 cooks complete the lesson through real inputs. Normal serving rules remain
  covered by the station tests.
- `pipeline.tutorial.json` registers only the tutorial render, set and tutorial round.
  Its timeout is 600 seconds, matching other level jobs. Tutorial membership and the
  anchor sidecar for all nine co-op rounds now live in `pipeline.levels.json`, removing
  the duplicate round overrides. Arenas exclude the tutorial.
- Export tests check the canonical round membership, station body and timeout. The
  packed-bake tests require `tutorial-serving` in `bakedBodies` and a matchingBake match
  against runtime tiles and packed anchors at both detail levels. The pipeline derives
  those records from the regenerated source during render/pack.

The existing host preloads both kitchens before readiness and draws the tutorial through
its co-op baked-background path. No host rendering change is required. Its stale-bake
check correctly rejects the previous four-body tutorial bake until it is regenerated.

## Evidence and validation

The integrator's 2026-11-22 round-one render completed outside the sandbox (memory check
passed; pipeline exit 0). It produced a 1000 × 744 packed full image of 48,098 bytes and
500 × 372 half image of 15,486 bytes. The integrator inspected the full image: kopitiam
terrazzo inside a white counter ring, cucumber crate, three chopping boards and a plain
serving counter. The pipeline reported PERF-023/024 passed (32 atlases); the integrator
reported 37/37 targeted asset/export/bake tests passing after that render.

Round two replaces that plain serving counter with serving-station art. Blender was not
run in this sandbox; the previous render exists but is stale for this new body. New
compressed image bytes and visual inspection await the integrator's re-render. No generated
dist files were hand-edited. The obsolete `render-blocker.txt` has been deleted.

`uat/evidence/T-24-tutorial-bake/round-2-validation.txt` records the PERF-024 calculation
using the pipeline's actual `contact_bounds` on the new exported source. The taller serving
body changes the tutorial crop to 1000 × 746 (half 500 × 373): 2,984,000 B decoded full,
746,000 B half. Round memberships are identical to the current merged manifest. Adding
the 8,000 B full / 2,000 B half difference gives a worst co-op round of **68,851,984 B full**
and **19,475,524 B half**, below the 256,000,000 B limit. All co-op rounds except first
shift tie for this maximum (including the dev test kitchen). This is a deterministic
post-change calculation; the new render/pack must confirm it. Current worst co-op transfer
is 4,385,318 B from the prior render; updated PERF-023 totals await packing.

Checks run one at a time with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

- Targeted Vitest: 61 passed, 8 failed across 6 files. Tutorial rules, tutorial fixture,
  station rules and level-export tests passed. The eight failures are stale-bake failures:
  both tutorial-bake tests and six assets preload tests (listed in Requests).
- After adding explicit serving-body, consumed-portion and per-cook completion assertions,
  tutorial rules tests passed again: 9/9.
- `python3 -m unittest discover -s tools/assets -p test_level_pipeline.py`: 5/5 passed.
- `pnpm exec tsc -b`: passed.
- ESLint on changed TypeScript files: passed, zero warnings.
- `pnpm lint:design`: passed (736 files).
- `node tools/assets/export_levels.mjs --check`: passed.

## Close-out

All five review findings are addressed in code, configuration, documentation and the decoded
budget calculation. Render preparation is complete. The final station art, packed anchors,
`bakedBodies`, compressed bytes and eight dependent tests need the integrator render below.
No git commands, Blender, DOM/browser tests, UAT, perf, installs or network were used.

## Requests

In a render-capable environment, run sequentially:

```sh
tools/agents/memcheck.sh render
python3 tools/assets/pipeline.py --render --only level-tutorial-terrazzo
```

The pipeline renders only the tutorial and packs all sets. Inspect the serving-station art
and absence of a Serve plaque, retaining the Cucumber plaque. Record new full/half transfer
bytes and confirm the PERF-023/024 totals. Rerun:

```sh
VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run games/tabao-rush/host/tutorial-bake.test.ts games/tabao-rush/host/assets.test.ts
```

Tests waiting on the render:

- `tutorial-bake.test.ts`: packed tutorial bake at full and half detail (2).
- `assets.test.ts`: only decodes reachable backgrounds at full/half (2), chosen round
  excludes default bake at full/half (2), refuses stale dev test-kitchen atlas (1), skips
  a background with an absent named frame (1). All currently omit tutorial because
  matchingBake rejects its old body list; do not loosen these assertions.

Integrator review, visual validation and integration remain outstanding.
